// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/stream/pieceTracker.test.ts
//
// Le suivi des pièces : downloadTorrent appelle markDone quand une pièce est sur le disque,
// la route de streaming appelle waitFor pour attendre la pièce dont elle a besoin.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as nextTurn } from "node:timers/promises";
import { createPieceTracker } from "../../../src/lib/bittorrent/stream/pieceTracker.ts";

// Une promesse qui ne se termine jamais ferait tourner le test à l'infini
const LIMIT = { timeout: 1000 };

// Laisse tourner les promesses en attente, puis dit si `promise` est déjà terminée
const isSettled = async (promise: Promise<unknown>): Promise<boolean> => {
  let settled: boolean = false;
  promise.then(() => (settled = true), () => (settled = true));
  await nextTurn();
  return settled;
};

describe("pieceTracker / has et markDone", () => {
  it("un suivi neuf ne connaît aucune pièce", LIMIT, () => {
    const tracker = createPieceTracker();
    assert.equal(tracker.has(0), false);
    assert.equal(tracker.has(634), false);
  });

  it("markDone(3) : la pièce 3 est connue, pas les autres", LIMIT, () => {
    const tracker = createPieceTracker();
    tracker.markDone(3);
    assert.equal(tracker.has(3), true);
    assert.equal(tracker.has(2), false);
    assert.equal(tracker.has(4), false);
  });

  it("markDone deux fois sur la même pièce : pas d'erreur", LIMIT, () => {
    const tracker = createPieceTracker();
    tracker.markDone(3);
    tracker.markDone(3);
    assert.equal(tracker.has(3), true);
  });

  it("deux suivis séparés ne se mélangent pas", LIMIT, () => {
    const first = createPieceTracker();
    const second = createPieceTracker();
    first.markDone(1);
    assert.equal(second.has(1), false);
  });
});

describe("pieceTracker / waitFor", () => {
  it("pièce déjà là : se termine tout de suite", LIMIT, async () => {
    const tracker = createPieceTracker();
    tracker.markDone(5);
    assert.equal(await isSettled(tracker.waitFor(5)), true);
  });

  it("pièce pas encore là : attend, puis se termine quand markDone arrive", LIMIT, async () => {
    const tracker = createPieceTracker();
    const waiting = tracker.waitFor(5);
    assert.equal(await isSettled(waiting), false);
    tracker.markDone(5);
    assert.equal(await isSettled(waiting), true);
  });

  it("markDone d'une AUTRE pièce ne réveille pas l'attente", LIMIT, async () => {
    const tracker = createPieceTracker();
    const waiting = tracker.waitFor(5);
    tracker.markDone(4);
    tracker.markDone(6);
    assert.equal(await isSettled(waiting), false);
  });

  it("deux attentes sur la même pièce : les deux sont réveillées", LIMIT, async () => {
    const tracker = createPieceTracker();
    const first = tracker.waitFor(5);
    const second = tracker.waitFor(5);
    tracker.markDone(5);
    assert.equal(await isSettled(first), true);
    assert.equal(await isSettled(second), true);
  });

  it("des attentes sur des pièces différentes : chacune réveillée par la sienne", LIMIT, async () => {
    const tracker = createPieceTracker();
    const five = tracker.waitFor(5);
    const six = tracker.waitFor(6);
    tracker.markDone(6);
    assert.equal(await isSettled(six), true);
    assert.equal(await isSettled(five), false);
    tracker.markDone(5);
    assert.equal(await isSettled(five), true);
  });
});

describe("pieceTracker / annuler une attente (le navigateur a fermé la requête)", () => {
  it("signal déjà annulé : rejette tout de suite", LIMIT, async () => {
    const tracker = createPieceTracker();
    await assert.rejects(tracker.waitFor(5, AbortSignal.abort()), /wait for piece 5 aborted/);
  });

  it("annulé pendant l'attente : rejette", LIMIT, async () => {
    const tracker = createPieceTracker();
    const controller = new AbortController();
    const waiting = tracker.waitFor(5, controller.signal);
    controller.abort();
    await assert.rejects(waiting, /wait for piece 5 aborted/);
  });

  it("annulé, puis la pièce arrive : pas d'erreur, et les autres attentes sont quand même réveillées", LIMIT, async () => {
    const tracker = createPieceTracker();
    const controller = new AbortController();
    const cancelled = tracker.waitFor(5, controller.signal);
    const other = tracker.waitFor(5);
    controller.abort();
    await assert.rejects(cancelled);
    tracker.markDone(5);
    assert.equal(await isSettled(other), true);
  });

  it("pièce arrivée, puis annulation : l'attente reste réussie", LIMIT, async () => {
    const tracker = createPieceTracker();
    const controller = new AbortController();
    const waiting = tracker.waitFor(5, controller.signal);
    tracker.markDone(5);
    await waiting;
    controller.abort();
    assert.equal(await isSettled(waiting), true);
  });
});
