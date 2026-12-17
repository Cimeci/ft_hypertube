// Lancer : npm run test:bt
// Ce fichier seul : node --test tests/bittorrent/stream/streamResponse.test.ts
//
// createStreamResponse fabrique la réponse HTTP envoyée au <video> : le code (200, 206 ou 416),
// les en-têtes, et le corps qui lit le fichier pièce par pièce. Pas de Next.js ici :
// on construit un Stream à la main, avec des pièces déjà écrites sur le disque.
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setImmediate as nextTurn } from "node:timers/promises";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import { createPieceTracker } from "../../../src/lib/bittorrent/stream/pieceTracker.ts";
import type { Stream } from "../../../src/lib/bittorrent/stream/streamManager.ts";
import { contentTypeFor, createStreamResponse } from "../../../src/lib/bittorrent/stream/streamResponse.ts";

// Un torrent de 2 fichiers, pièces de 16 :
//   intro.txt (20 octets) : pièces 0 et 1
//   movie.mp4 (40 octets) : pièces 1, 2 et 3   → ses octets 0..39 = "0123456789" x 4
const DATA: Buffer = Buffer.from("I".repeat(20) + "0123456789".repeat(4));
const MOVIE_DATA: Buffer = DATA.subarray(20);
const TORRENT: Torrent = {
  trackers: [],
  name: "film",
  pieceLength: 16,
  pieces: [Buffer.alloc(20), Buffer.alloc(20), Buffer.alloc(20), Buffer.alloc(20)],
  files: [
    { path: "film/intro.txt", length: 20, offset: 0 },
    { path: "film/movie.mp4", length: 40, offset: 20 },
  ],
  totalLength: 60,
  infoHash: Buffer.alloc(20),
};

const LIMIT = { timeout: 2000 };

let dir: string;
let stream: Stream;
// Les octets passés à stream.seek (où le lecteur veut lire)
let seeks: number[];

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-response-"));
  seeks = [];
  stream = {
    torrent: TORRENT,
    fileIndex: 1,
    dir,
    tracker: createPieceTracker(),
    download: Promise.resolve(),
    seek: (byte: number) => { seeks.push(byte); },
  };
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

// Comme le vrai téléchargement : la pièce est écrite sur le disque, PUIS signalée au suivi
const arrive = async (index: number): Promise<void> => {
  await writePiece(dir, TORRENT, index, DATA.subarray(index * 16, (index + 1) * 16));
  stream.tracker.markDone(index);
};
const arriveAll = async (): Promise<void> => {
  for (const index of [1, 2, 3]) await arrive(index);
};

const bodyOf = async (response: Response): Promise<Buffer> => Buffer.from(await response.arrayBuffer());

// =================================================================================

describe("createStreamResponse / sans Range : tout le fichier", () => {
  it("200, tout le film, et les bons en-têtes", LIMIT, async () => {
    await arriveAll();
    const response = createStreamResponse(stream, null);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-length"), "40");
    assert.equal(response.headers.get("accept-ranges"), "bytes");
    assert.equal(response.headers.get("content-type"), "video/mp4");
    assert.deepEqual(await bodyOf(response), MOVIE_DATA);
  });
});

describe("createStreamResponse / avec Range : une tranche", () => {
  it("bytes=0- (ce qu'envoie un <video> au démarrage) : 206 et tout le film", LIMIT, async () => {
    await arriveAll();
    const response = createStreamResponse(stream, "bytes=0-");
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("content-range"), "bytes 0-39/40");
    assert.equal(response.headers.get("content-length"), "40");
    assert.deepEqual(await bodyOf(response), MOVIE_DATA);
  });

  it("bytes=10-19 : 206, Content-Range et Content-Length de la tranche", LIMIT, async () => {
    await arriveAll();
    const response = createStreamResponse(stream, "bytes=10-19");
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("content-range"), "bytes 10-19/40");
    assert.equal(response.headers.get("content-length"), "10");
    assert.equal(response.headers.get("accept-ranges"), "bytes");
    assert.deepEqual(await bodyOf(response), Buffer.from("0123456789"));
  });

  it("bytes=-5 : les 5 derniers octets du film", LIMIT, async () => {
    await arriveAll();
    const response = createStreamResponse(stream, "bytes=-5");
    assert.equal(response.headers.get("content-range"), "bytes 35-39/40");
    assert.deepEqual(await bodyOf(response), Buffer.from("56789"));
  });

  it("bytes=1000- (après la fin) : 416, avec Content-Range: bytes */40 et sans corps", LIMIT, async () => {
    const response = createStreamResponse(stream, "bytes=1000-");
    assert.equal(response.status, 416);
    assert.equal(response.headers.get("content-range"), "bytes */40");
    assert.equal((await bodyOf(response)).length, 0);
  });
});

describe("createStreamResponse / pendant le téléchargement", () => {
  it("la réponse part tout de suite, le corps attend les pièces manquantes", LIMIT, async () => {
    await arrive(1);
    const response = createStreamResponse(stream, "bytes=0-");
    assert.equal(response.status, 206);
    let finished: boolean = false;
    const reading = bodyOf(response).then((body) => {
      finished = true;
      return body;
    });
    await nextTurn();
    await nextTurn();
    assert.equal(finished, false);
    await arrive(2);
    await arrive(3);
    assert.deepEqual(await reading, MOVIE_DATA);
  });

  it("le navigateur abandonne (signal) pendant l'attente : le corps s'arrête en erreur", LIMIT, async () => {
    await arrive(1);
    const controller = new AbortController();
    const response = createStreamResponse(stream, "bytes=0-", controller.signal);
    const reading = bodyOf(response);
    await nextTurn();
    controller.abort();
    await assert.rejects(reading, /aborted/);
  });
});

describe("createStreamResponse / le lecteur arrête de lire", () => {
  it("cancel après le premier morceau : s'arrête proprement, sans erreur", LIMIT, async () => {
    await arriveAll();
    const reader = createStreamResponse(stream, "bytes=0-").body!.getReader();
    const first = await reader.read();
    assert.deepEqual(Buffer.from(first.value!), MOVIE_DATA.subarray(0, 12));
    await reader.cancel();
  });
});

// Le lecteur saute dans la vidéo = une nouvelle requête Range : le téléchargement doit partir de là
describe("createStreamResponse / prévenir le téléchargement (seek)", () => {
  it("bytes=28- : seek(28)", LIMIT, () => {
    createStreamResponse(stream, "bytes=28-");
    assert.deepEqual(seeks, [28]);
  });

  it("bytes=-5 : seek(35), le début de la tranche demandée", LIMIT, () => {
    createStreamResponse(stream, "bytes=-5");
    assert.deepEqual(seeks, [35]);
  });

  it("sans Range : seek(0), le début du film", LIMIT, () => {
    createStreamResponse(stream, null);
    assert.deepEqual(seeks, [0]);
  });

  it("416 (après la fin) : pas de seek", LIMIT, () => {
    createStreamResponse(stream, "bytes=1000-");
    assert.deepEqual(seeks, []);
  });
});

describe("contentTypeFor", () => {
  it("les formats vidéo connus", () => {
    assert.equal(contentTypeFor("film/movie.mp4"), "video/mp4");
    assert.equal(contentTypeFor("a/b/clip.webm"), "video/webm");
    assert.equal(contentTypeFor("x.ogv"), "video/ogg");
    assert.equal(contentTypeFor("x.mkv"), "video/x-matroska");
  });

  it("l'extension en majuscules marche aussi", () => {
    assert.equal(contentTypeFor("FILM.MP4"), "video/mp4");
  });

  it("une extension inconnue ou absente : application/octet-stream", () => {
    assert.equal(contentTypeFor("film.avi.part"), "application/octet-stream");
    assert.equal(contentTypeFor("README"), "application/octet-stream");
  });
});
