// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/stream/readFileRange.test.ts
//
// readFileRange lit les octets start..end (inclus) d'un fichier du torrent sur le disque,
// pièce par pièce, en attendant chaque pièce dans le suivi (pieceTracker) si elle n'est pas encore là.
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setImmediate as nextTurn } from "node:timers/promises";
import { parseTorrent } from "../../../src/lib/bittorrent/torrent/parser.ts";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import type { PieceTracker } from "../../../src/lib/bittorrent/stream/types.ts";
import { createPieceTracker } from "../../../src/lib/bittorrent/stream/pieceTracker.ts";
import { readFileRange } from "../../../src/lib/bittorrent/stream/readFileRange.ts";

// hello.torrent : un seul fichier de 18 octets, pièces de 16 → 16 + 2
const HELLO: Torrent = parseTorrent(readFileSync(new URL("../__fixtures__/hello.torrent", import.meta.url)));
const HELLO_DATA: Buffer = readFileSync(new URL("../__fixtures__/hello.txt", import.meta.url));

// Le torrent à plusieurs fichiers de writePiece.test.ts, pièces de 16 :
//
//   octets    0 ........ 10 ................... 30 ...... 36
//   fichiers  | a.txt (10) | sub/b.txt (20)      | c.txt (6) |
//   pièces    | pièce 0 (16)     | pièce 1 (16)      | p2 (4) |
//
//   b.txt = "0123456789abcdefghij" : ses octets 0 à 5 sont dans la pièce 0, 6 à 19 dans la pièce 1
const MULTI_DATA: Buffer = Buffer.from("AAAAAAAAAA" + "0123456789abcdefghij" + "CCCCCC");
const MULTI: Torrent = {
  trackers: [],
  name: "multi",
  pieceLength: 16,
  pieces: [Buffer.alloc(20), Buffer.alloc(20), Buffer.alloc(20)],
  files: [
    { path: "multi/a.txt", length: 10, offset: 0 },
    { path: "multi/sub/b.txt", length: 20, offset: 10 },
    { path: "multi/c.txt", length: 6, offset: 30 },
  ],
  totalLength: 36,
  infoHash: Buffer.alloc(20),
};
const A_TXT = 0;
const B_TXT = 1;

const LIMIT = { timeout: 2000 };

let dir: string;
let tracker: PieceTracker;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-stream-"));
  tracker = createPieceTracker();
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

// Comme downloadTorrent : écrire la pièce sur le disque, PUIS la signaler au suivi
const arrive = async (torrent: Torrent, data: Buffer, index: number): Promise<void> => {
  const piece = data.subarray(index * torrent.pieceLength, (index + 1) * torrent.pieceLength);
  await writePiece(dir, torrent, index, piece);
  tracker.markDone(index);
};

// Lit tout ce que donne le générateur : les morceaux un par un, et le tout recollé
const readAll = async (chunks: AsyncIterable<Buffer>): Promise<{ parts: Buffer[]; all: Buffer }> => {
  const parts: Buffer[] = [];
  for await (const chunk of chunks) parts.push(chunk);
  return { parts, all: Buffer.concat(parts) };
};

const isSettled = async (promise: Promise<unknown>): Promise<boolean> => {
  let settled: boolean = false;
  promise.then(() => (settled = true), () => (settled = true));
  await nextTurn();
  await nextTurn();
  return settled;
};

// =================================================================================

describe("readFileRange / toutes les pièces déjà là", () => {
  it("hello en entier (0 à 17) : le texte complet", LIMIT, async () => {
    await arrive(HELLO, HELLO_DATA, 0);
    await arrive(HELLO, HELLO_DATA, 1);
    const { all } = await readAll(readFileRange(dir, HELLO, 0, 0, 17, tracker));
    assert.deepEqual(all, HELLO_DATA);
  });

  it("b.txt en entier (0 à 19) : seulement b.txt, pas les voisins", LIMIT, async () => {
    for (const index of [0, 1, 2]) await arrive(MULTI, MULTI_DATA, index);
    const { all } = await readAll(readFileRange(dir, MULTI, B_TXT, 0, 19, tracker));
    assert.deepEqual(all, Buffer.from("0123456789abcdefghij"));
  });

  it("une tranche au milieu de b.txt (5 à 14)", LIMIT, async () => {
    for (const index of [0, 1, 2]) await arrive(MULTI, MULTI_DATA, index);
    const { all } = await readAll(readFileRange(dir, MULTI, B_TXT, 5, 14, tracker));
    assert.deepEqual(all, Buffer.from("56789abcde"));
  });

  it("un seul octet (b.txt, octet 19)", LIMIT, async () => {
    for (const index of [0, 1, 2]) await arrive(MULTI, MULTI_DATA, index);
    const { all } = await readAll(readFileRange(dir, MULTI, B_TXT, 19, 19, tracker));
    assert.deepEqual(all, Buffer.from("j"));
  });

  it("un morceau par pièce : b.txt donne 6 octets (pièce 0) puis 14 (pièce 1)", LIMIT, async () => {
    for (const index of [0, 1, 2]) await arrive(MULTI, MULTI_DATA, index);
    const { parts } = await readAll(readFileRange(dir, MULTI, B_TXT, 0, 19, tracker));
    assert.deepEqual(parts.map((part) => part.length), [6, 14]);
  });
});

describe("readFileRange / attendre les pièces", () => {
  it("la pièce 1 n'est pas encore là : donne la pièce 0, attend, puis finit quand la 1 arrive", LIMIT, async () => {
    await arrive(MULTI, MULTI_DATA, 0);
    const reading = readAll(readFileRange(dir, MULTI, B_TXT, 0, 19, tracker));
    assert.equal(await isSettled(reading), false);
    await arrive(MULTI, MULTI_DATA, 1);
    const { all } = await reading;
    assert.deepEqual(all, Buffer.from("0123456789abcdefghij"));
  });

  it("n'attend pas les pièces hors de la tranche (b.txt 0 à 5 = pièce 0 seulement)", LIMIT, async () => {
    await arrive(MULTI, MULTI_DATA, 0);
    const { all } = await readAll(readFileRange(dir, MULTI, B_TXT, 0, 5, tracker));
    assert.deepEqual(all, Buffer.from("012345"));
  });

  it("annulé pendant l'attente : rejette", LIMIT, async () => {
    await arrive(MULTI, MULTI_DATA, 0);
    const controller = new AbortController();
    const reading = readAll(readFileRange(dir, MULTI, B_TXT, 0, 19, tracker, controller.signal));
    await nextTurn();
    controller.abort();
    await assert.rejects(reading, /wait for piece 1 aborted/);
  });

  it("le lecteur s'arrête après le premier morceau : pas d'erreur, pas de blocage", LIMIT, async () => {
    for (const index of [0, 1, 2]) await arrive(MULTI, MULTI_DATA, index);
    for await (const chunk of readFileRange(dir, MULTI, B_TXT, 0, 19, tracker)) {
      assert.deepEqual(chunk, Buffer.from("012345"));
      break;
    }
  });
});

describe("readFileRange / les erreurs", () => {
  it("fichier qui n'existe pas dans le torrent : rejette", LIMIT, async () => {
    await assert.rejects(readAll(readFileRange(dir, MULTI, 3, 0, 0, tracker)), /file 3 does not exist/);
  });

  it("tranche hors du fichier : rejette", LIMIT, async () => {
    await assert.rejects(readAll(readFileRange(dir, MULTI, A_TXT, 0, 10, tracker)), /range 0-10 is outside file 0/);
    await assert.rejects(readAll(readFileRange(dir, MULTI, A_TXT, -1, 3, tracker)), /range -1-3 is outside file 0/);
  });

  it("tranche à l'envers (début après la fin) : rejette", LIMIT, async () => {
    await assert.rejects(readAll(readFileRange(dir, MULTI, A_TXT, 5, 2, tracker)), /range 5-2 is outside file 0/);
  });
});
