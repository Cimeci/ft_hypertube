// Lancer : npm run torrent:test (ffmpeg doit être installé)
// Ce fichier seul : node --test tests/bittorrent/stream/convertToMp4.test.ts
//
// convertToMp4 transforme au vol une vidéo que le navigateur ne sait pas lire (.mkv, .avi...)
// en mp4 lisible : les octets d'entrée vont dans ffmpeg, le mp4 ressort au fur et à mesure.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { convertToMp4 } from "../../../src/lib/bittorrent/stream/convertToMp4.ts";

const run = promisify(execFile);
const LIMIT = { timeout: 20000 };
const CHUNK = 4096;

let dir: string;
// Un vrai petit .mkv de 2 secondes, avec des codecs que le navigateur ne lit pas (mpeg4 + mp2)
let mkv: Buffer;

before(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-convert-"));
  const path: string = join(dir, "film.mkv");
  await run("ffmpeg", [
    "-hide_banner", "-loglevel", "error",
    "-f", "lavfi", "-i", "testsrc=duration=2:size=160x120:rate=10",
    "-f", "lavfi", "-i", "sine=duration=2",
    "-c:v", "mpeg4", "-c:a", "mp2", path,
  ]);
  mkv = await readFile(path);
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

// L'entrée, comme readFileRange : des morceaux qui arrivent les uns après les autres
async function* chunksOf(data: Buffer): AsyncGenerator<Buffer> {
  for (let start = 0; start < data.length; start += CHUNK) yield data.subarray(start, start + CHUNK);
}

const readAll = async (stream: ReadableStream<Uint8Array>): Promise<Buffer> =>
  Buffer.from(await new Response(stream).arrayBuffer());

// ffprobe lit le mp4 produit et dit quels codecs il contient
const probe = async (data: Buffer): Promise<string[]> => {
  const path: string = join(dir, `out-${Date.now()}-${Math.random()}.mp4`);
  await writeFile(path, data);
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name", "-of", "csv=p=0", path]);
  return stdout.trim().split("\n").sort();
};

// =================================================================================

describe("convertToMp4 / la conversion", () => {
  it("un .mkv devient un mp4 : la sortie commence par la boîte 'ftyp'", LIMIT, async () => {
    const output: Buffer = await readAll(convertToMp4(chunksOf(mkv)));
    assert.equal(output.subarray(4, 8).toString(), "ftyp");
  });

  it("le mp4 contient de la vidéo h264 et du son aac (ce que lit le navigateur)", LIMIT, async () => {
    const output: Buffer = await readAll(convertToMp4(chunksOf(mkv)));
    assert.deepEqual(await probe(output), ["aac", "h264"]);
  });

  it("la sortie arrive par morceaux, avant la fin de la conversion (streaming)", LIMIT, async () => {
    const reader = convertToMp4(chunksOf(mkv)).getReader();
    const first = await reader.read();
    assert.equal(first.done, false);
    assert.ok(first.value && first.value.length > 0);
    await reader.cancel();
  });
});

describe("convertToMp4 / les erreurs", () => {
  it("une entrée qui n'est pas une vidéo : le flux se termine en erreur", LIMIT, async () => {
    await assert.rejects(readAll(convertToMp4(chunksOf(Buffer.from("ceci n'est pas une video".repeat(100))))), /ffmpeg/);
  });

  it("une entrée vide : le flux se termine en erreur", LIMIT, async () => {
    await assert.rejects(readAll(convertToMp4(chunksOf(Buffer.alloc(0)))), /ffmpeg/);
  });

  it("l'entrée échoue (pièce jamais arrivée, signal) : le flux se termine en erreur", LIMIT, async () => {
    async function* broken(): AsyncGenerator<Buffer> {
      yield mkv.subarray(0, CHUNK);
      throw new Error("wait for piece 3 aborted");
    }
    await assert.rejects(readAll(convertToMp4(broken())));
  });
});

describe("convertToMp4 / le lecteur s'arrête", () => {
  it("cancel : l'entrée est fermée (comme readFileRange : son finally ferme le fichier)", LIMIT, async () => {
    let closed: boolean = false;
    async function* slow(): AsyncGenerator<Buffer> {
      try {
        for (let start = 0; start < mkv.length; start += CHUNK) {
          yield mkv.subarray(start, start + CHUNK);
          await new Promise((resolve) => setTimeout(resolve, 5));
        }
      } finally {
        closed = true;
      }
    }
    const reader = convertToMp4(slow()).getReader();
    await reader.read();
    await reader.cancel();
    await new Promise((resolve) => setTimeout(resolve, 200));
    assert.equal(closed, true);
  });
});
