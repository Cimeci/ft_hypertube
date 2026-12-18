// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/storage/readPiece.test.ts
//
// readPiece est le miroir de writePiece : il relit une pièce sur le disque,
// même quand elle est à cheval sur plusieurs fichiers. Pièce absente ou incomplète : undefined.
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import { readPiece } from "../../../src/lib/bittorrent/storage/readPiece.ts";

// Même torrent que writePiece.test.ts, pièces de 16, 36 octets au total :
//
//   octets    0 ........ 10 ................... 30 ...... 36
//   fichiers  | a.txt (10) | sub/b.txt (20)      | c.txt (6) |
//   pièces    | pièce 0 (16)     | pièce 1 (16)      | p2 (4) |
const DATA: Buffer = Buffer.from("AAAAAAAAAA" + "bbbbbbbbbbbbbbbbbbbb" + "CCCCCC");
const TORRENT: Torrent = {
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

const piece = (index: number): Buffer => DATA.subarray(index * 16, Math.min((index + 1) * 16, DATA.length));

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-read-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

// =================================================================================

describe("readPiece / relire ce qui a été écrit", () => {
  it("une pièce à cheval sur deux fichiers (pièce 0 : a.txt + début de b.txt)", async () => {
    await writePiece(dir, TORRENT, 0, piece(0));
    assert.deepEqual(await readPiece(dir, TORRENT, 0), piece(0));
  });

  it("la pièce du milieu (fin de b.txt + début de c.txt)", async () => {
    await writePiece(dir, TORRENT, 1, piece(1));
    assert.deepEqual(await readPiece(dir, TORRENT, 1), piece(1));
  });

  it("la dernière pièce, plus courte (4 octets)", async () => {
    await writePiece(dir, TORRENT, 2, piece(2));
    const data = await readPiece(dir, TORRENT, 2);
    assert.equal(data?.length, 4);
    assert.deepEqual(data, piece(2));
  });

  it("toutes les pièces écrites : chacune se relit à l'identique", async () => {
    for (const index of [0, 1, 2]) await writePiece(dir, TORRENT, index, piece(index));
    for (const index of [0, 1, 2]) assert.deepEqual(await readPiece(dir, TORRENT, index), piece(index));
  });
});

describe("readPiece / ce qui manque sur le disque", () => {
  it("rien n'a été téléchargé : undefined", async () => {
    assert.equal(await readPiece(dir, TORRENT, 0), undefined);
  });

  it("un des fichiers de la pièce manque (c.txt absent pour la pièce 1) : undefined", async () => {
    await mkdir(join(dir, "multi/sub"), { recursive: true });
    await writeFile(join(dir, "multi/sub/b.txt"), DATA.subarray(10, 30));
    assert.equal(await readPiece(dir, TORRENT, 1), undefined);
  });

  it("un fichier trop court (b.txt coupé avant la fin de la pièce 0) : undefined", async () => {
    await mkdir(join(dir, "multi/sub"), { recursive: true });
    await writeFile(join(dir, "multi/a.txt"), DATA.subarray(0, 10));
    await writeFile(join(dir, "multi/sub/b.txt"), DATA.subarray(10, 13));
    assert.equal(await readPiece(dir, TORRENT, 0), undefined);
  });

  it("readPiece ne vérifie pas le contenu : des octets faux sont rendus tels quels", async () => {
    const wrong: Buffer = Buffer.alloc(16, "x");
    await writePiece(dir, TORRENT, 0, wrong);
    assert.deepEqual(await readPiece(dir, TORRENT, 0), wrong);
  });
});

describe("readPiece / les erreurs", () => {
  it("numéro de pièce invalide : lance une erreur", async () => {
    await assert.rejects(readPiece(dir, TORRENT, 3), /piece 3 does not exist/);
    await assert.rejects(readPiece(dir, TORRENT, -1), /piece -1 does not exist/);
    await assert.rejects(readPiece(dir, TORRENT, 1.5), /piece 1.5 does not exist/);
  });
});
