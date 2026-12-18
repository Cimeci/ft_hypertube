// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/storage/findCompletePieces.test.ts
//
// findCompletePieces regarde ce qui est déjà sur le disque : parmi les pièces demandées,
// elle garde celles qui se relisent en entier ET dont le SHA-1 est bon.
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import { findCompletePieces } from "../../../src/lib/bittorrent/storage/findCompletePieces.ts";

// Même torrent que readPiece.test.ts, mais avec les VRAIS SHA-1 des pièces :
//
//   octets    0 ........ 10 ................... 30 ...... 36
//   fichiers  | a.txt (10) | sub/b.txt (20)      | c.txt (6) |
//   pièces    | pièce 0 (16)     | pièce 1 (16)      | p2 (4) |
const DATA: Buffer = Buffer.from("AAAAAAAAAA" + "bbbbbbbbbbbbbbbbbbbb" + "CCCCCC");
const piece = (index: number): Buffer => DATA.subarray(index * 16, Math.min((index + 1) * 16, DATA.length));
const sha1 = (data: Buffer): Buffer => createHash("sha1").update(data).digest();

const TORRENT: Torrent = {
  trackers: [],
  name: "multi",
  pieceLength: 16,
  pieces: [sha1(piece(0)), sha1(piece(1)), sha1(piece(2))],
  files: [
    { path: "multi/a.txt", length: 10, offset: 0 },
    { path: "multi/sub/b.txt", length: 20, offset: 10 },
    { path: "multi/c.txt", length: 6, offset: 30 },
  ],
  totalLength: 36,
  infoHash: Buffer.alloc(20),
};

const ALL: number[] = [0, 1, 2];

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-complete-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

// =================================================================================

describe("findCompletePieces / ce qui est sur le disque", () => {
  it("rien n'a été téléchargé : aucune pièce", async () => {
    assert.deepEqual(await findCompletePieces(dir, TORRENT, ALL), []);
  });

  it("tout a été téléchargé : toutes les pièces", async () => {
    for (const index of ALL) await writePiece(dir, TORRENT, index, piece(index));
    assert.deepEqual(await findCompletePieces(dir, TORRENT, ALL), [0, 1, 2]);
  });

  it("téléchargement interrompu (pièces 0 et 2 seulement) : la pièce 1 manque", async () => {
    await writePiece(dir, TORRENT, 0, piece(0));
    await writePiece(dir, TORRENT, 2, piece(2));
    assert.deepEqual(await findCompletePieces(dir, TORRENT, ALL), [0, 2]);
  });

  it("une pièce abîmée sur le disque (mauvais SHA-1) n'est pas gardée", async () => {
    await writePiece(dir, TORRENT, 0, Buffer.alloc(16, "x"));
    await writePiece(dir, TORRENT, 1, piece(1));
    await writePiece(dir, TORRENT, 2, piece(2));
    assert.deepEqual(await findCompletePieces(dir, TORRENT, ALL), [1, 2]);
  });
});

describe("findCompletePieces / la liste demandée", () => {
  it("ne regarde que les pièces demandées", async () => {
    for (const index of ALL) await writePiece(dir, TORRENT, index, piece(index));
    assert.deepEqual(await findCompletePieces(dir, TORRENT, [1]), [1]);
  });

  it("garde l'ordre de la liste demandée", async () => {
    for (const index of ALL) await writePiece(dir, TORRENT, index, piece(index));
    assert.deepEqual(await findCompletePieces(dir, TORRENT, [2, 0]), [2, 0]);
  });

  it("liste vide : aucune pièce", async () => {
    assert.deepEqual(await findCompletePieces(dir, TORRENT, []), []);
  });

  it("ne modifie pas la liste reçue", async () => {
    await writePiece(dir, TORRENT, 0, piece(0));
    const pieces: number[] = [0, 1, 2];
    await findCompletePieces(dir, TORRENT, pieces);
    assert.deepEqual(pieces, [0, 1, 2]);
  });

  it("numéro de pièce invalide : l'erreur de readPiece remonte", async () => {
    await assert.rejects(findCompletePieces(dir, TORRENT, [0, 3]), /piece 3 does not exist/);
  });
});
