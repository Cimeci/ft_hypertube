// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/stream/range.test.ts
//
// L'en-tête HTTP Range, tel que l'envoie un <video> :
//   "bytes=0-499"  → les octets 0 à 499 inclus
//   "bytes=500-"   → de l'octet 500 jusqu'à la fin
//   "bytes=-500"   → les 500 DERNIERS octets
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseRange } from "../../../src/lib/bittorrent/stream/range.ts";

// Un fichier de 1000 octets : ses octets vont de 0 à 999
const SIZE = 1000;

describe("parseRange / pas de Range → tout le fichier (réponse 200)", () => {
  it("pas d'en-tête Range", () => {
    assert.deepEqual(parseRange(null, SIZE), { kind: "full" });
  });

  it("une unité autre que bytes : ignorée", () => {
    assert.deepEqual(parseRange("items=0-5", SIZE), { kind: "full" });
  });

  it("n'importe quoi : ignoré", () => {
    assert.deepEqual(parseRange("bytes=abc", SIZE), { kind: "full" });
    assert.deepEqual(parseRange("bytes=-", SIZE), { kind: "full" });
    assert.deepEqual(parseRange("", SIZE), { kind: "full" });
  });

  it("plusieurs tranches (bytes=0-1,5-6) : pas gérées, ignorées", () => {
    assert.deepEqual(parseRange("bytes=0-1,5-6", SIZE), { kind: "full" });
  });

  it("début après la fin (bytes=500-100) : invalide, ignoré", () => {
    assert.deepEqual(parseRange("bytes=500-100", SIZE), { kind: "full" });
  });
});

describe("parseRange / une tranche (réponse 206)", () => {
  it("bytes=0-499 → 0 à 499", () => {
    assert.deepEqual(parseRange("bytes=0-499", SIZE), { kind: "partial", start: 0, end: 499 });
  });

  it("bytes=500- → 500 jusqu'au dernier octet (999)", () => {
    assert.deepEqual(parseRange("bytes=500-", SIZE), { kind: "partial", start: 500, end: 999 });
  });

  it("bytes=0- → tout le fichier, mais en 206 (c'est ce qu'envoie un <video> au démarrage)", () => {
    assert.deepEqual(parseRange("bytes=0-", SIZE), { kind: "partial", start: 0, end: 999 });
  });

  it("bytes=-300 → les 300 derniers octets : 700 à 999", () => {
    assert.deepEqual(parseRange("bytes=-300", SIZE), { kind: "partial", start: 700, end: 999 });
  });

  it("bytes=-5000 (plus que le fichier) → tout le fichier", () => {
    assert.deepEqual(parseRange("bytes=-5000", SIZE), { kind: "partial", start: 0, end: 999 });
  });

  it("fin au-delà du fichier (bytes=900-5000) → ramenée au dernier octet", () => {
    assert.deepEqual(parseRange("bytes=900-5000", SIZE), { kind: "partial", start: 900, end: 999 });
  });

  it("un seul octet (bytes=999-999)", () => {
    assert.deepEqual(parseRange("bytes=999-999", SIZE), { kind: "partial", start: 999, end: 999 });
  });

  it("espaces autour : acceptés", () => {
    assert.deepEqual(parseRange(" bytes=10-20 ", SIZE), { kind: "partial", start: 10, end: 20 });
  });
});

describe("parseRange / impossible à servir (réponse 416)", () => {
  it("début après la fin du fichier (bytes=1000-)", () => {
    assert.deepEqual(parseRange("bytes=1000-", SIZE), { kind: "unsatisfiable" });
    assert.deepEqual(parseRange("bytes=5000-6000", SIZE), { kind: "unsatisfiable" });
  });

  it("bytes=-0 : zéro octet demandé", () => {
    assert.deepEqual(parseRange("bytes=-0", SIZE), { kind: "unsatisfiable" });
  });

  it("fichier vide : toute tranche est impossible", () => {
    assert.deepEqual(parseRange("bytes=0-", 0), { kind: "unsatisfiable" });
  });
});
