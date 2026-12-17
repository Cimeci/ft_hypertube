// Lancer : npm run test:bt (ffmpeg doit être installé)
// Ce fichier seul : node --test tests/bittorrent/stream/streamResponse.convert.test.ts
//
// Un .mkv (ou .avi...) ne se lit pas dans le navigateur : createStreamResponse doit
// le passer dans convertToMp4. Le navigateur reçoit alors un mp4 dont on ne connaît
// ni la taille finale ni la position des octets : pas de Content-Length, pas de Range.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import { createPieceTracker } from "../../../src/lib/bittorrent/stream/pieceTracker.ts";
import type { Stream } from "../../../src/lib/bittorrent/stream/streamManager.ts";
import { createStreamResponse, needsConversion } from "../../../src/lib/bittorrent/stream/streamResponse.ts";

const run = promisify(execFile);
const LIMIT = { timeout: 20000 };
const PIECE_LENGTH = 16384;

let dir: string;
let mkv: Buffer;
let torrent: Torrent;

// Un vrai petit .mkv (mpeg4 + mp2, illisible par le navigateur), découpé en pièces d'un torrent
before(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-response-convert-"));
  const source: string = join(dir, "source.mkv");
  await run("ffmpeg", [
    "-hide_banner", "-loglevel", "error",
    "-f", "lavfi", "-i", "testsrc=duration=2:size=160x120:rate=10",
    "-f", "lavfi", "-i", "sine=duration=2",
    "-c:v", "mpeg4", "-c:a", "mp2", source,
  ]);
  mkv = await readFile(source);
  const count: number = Math.ceil(mkv.length / PIECE_LENGTH);
  torrent = {
    trackers: [],
    name: "film",
    pieceLength: PIECE_LENGTH,
    pieces: Array.from({ length: count }, () => Buffer.alloc(20)),
    files: [{ path: "film/movie.mkv", length: mkv.length, offset: 0 }],
    totalLength: mkv.length,
    infoHash: Buffer.alloc(20),
  };
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
});

// Toutes les pièces sont déjà sur le disque, et les octets demandés à seek sont notés
const makeStream = async (seeks: number[]): Promise<Stream> => {
  const tracker = createPieceTracker();
  for (let index = 0; index < torrent.pieces.length; index++) {
    await writePiece(dir, torrent, index, mkv.subarray(index * PIECE_LENGTH, (index + 1) * PIECE_LENGTH));
    tracker.markDone(index);
  }
  return {
    torrent,
    fileIndex: 0,
    dir,
    tracker,
    download: Promise.resolve(),
    seek: (byte: number) => { seeks.push(byte); },
  };
};

const bodyOf = async (response: Response): Promise<Buffer> => Buffer.from(await response.arrayBuffer());

// =================================================================================

describe("needsConversion : le navigateur sait-il lire ce fichier ?", () => {
  it("mp4, webm, m4v : lisibles tels quels", () => {
    assert.equal(needsConversion("film/movie.mp4"), false);
    assert.equal(needsConversion("film/movie.webm"), false);
    assert.equal(needsConversion("film/movie.m4v"), false);
  });

  it("mkv, avi, mov : à convertir", () => {
    assert.equal(needsConversion("film/movie.mkv"), true);
    assert.equal(needsConversion("film/movie.avi"), true);
    assert.equal(needsConversion("film/movie.mov"), true);
  });

  it("la casse de l'extension ne compte pas", () => {
    assert.equal(needsConversion("film/MOVIE.MP4"), false);
    assert.equal(needsConversion("film/MOVIE.MKV"), true);
  });
});

describe("createStreamResponse / un .mkv est converti en mp4", () => {
  it("200, video/mp4, sans Content-Length ni Accept-Ranges", LIMIT, async () => {
    const response = createStreamResponse(await makeStream([]), null);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "video/mp4");
    assert.equal(response.headers.get("content-length"), null);
    assert.equal(response.headers.get("accept-ranges"), null);
    await response.body?.cancel();
  });

  it("le corps est un mp4 : il commence par la boîte 'ftyp'", LIMIT, async () => {
    const body: Buffer = await bodyOf(createStreamResponse(await makeStream([]), null));
    assert.equal(body.subarray(4, 8).toString("latin1"), "ftyp");
  });

  it("un Range est ignoré : 200 et conversion depuis le début du film", LIMIT, async () => {
    const response = createStreamResponse(await makeStream([]), "bytes=1000-");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-range"), null);
    const body: Buffer = await bodyOf(response);
    assert.equal(body.subarray(4, 8).toString("latin1"), "ftyp");
  });

  it("le téléchargement est prévenu qu'on lit depuis le début (seek(0))", LIMIT, async () => {
    const seeks: number[] = [];
    await bodyOf(createStreamResponse(await makeStream(seeks), "bytes=1000-"));
    assert.deepEqual(seeks, [0]);
  });
});
