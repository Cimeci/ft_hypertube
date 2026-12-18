// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/stream/streamManager.test.ts
//
// Le gestionnaire lance UN téléchargement par film, même si plusieurs requêtes le demandent,
// et branche onPiece sur le suivi des pièces. Les peers viennent de faux peers locaux
// (findPeers est remplacé dans les tests, pour ne jamais contacter de vrai tracker).
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Torrent } from "../../../src/lib/bittorrent/torrent/types.ts";
import type { Peer } from "../../../src/lib/bittorrent/tracker/types.ts";
import { startFakePeer, type FakePeer } from "../testing/fakePeer.ts";
import { writePiece } from "../../../src/lib/bittorrent/storage/writePiece.ts";
import type { StartStreamOptions } from "../../../src/lib/bittorrent/stream/types.ts";
import { forgetStream, getStream, startStream } from "../../../src/lib/bittorrent/stream/streamManager.ts";

const sha1 = (data: Buffer): Buffer => createHash("sha1").update(data).digest();

// Un torrent de 2 fichiers, pièces de 16 :
//   intro.txt (20 octets) : pièces 0 et 1
//   movie.mp4 (40 octets) : pièces 1, 2 et 3
const DATA: Buffer = Buffer.from("I".repeat(20) + "0123456789".repeat(4));
const PIECE_LENGTH = 16;
const PIECE_COUNT = Math.ceil(DATA.length / PIECE_LENGTH);
const TORRENT: Torrent = {
  trackers: [],
  name: "film",
  pieceLength: PIECE_LENGTH,
  pieces: Array.from({ length: PIECE_COUNT }, (_, i) => sha1(DATA.subarray(i * PIECE_LENGTH, (i + 1) * PIECE_LENGTH))),
  files: [
    { path: "film/intro.txt", length: 20, offset: 0 },
    { path: "film/movie.mp4", length: 40, offset: 20 },
  ],
  totalLength: DATA.length,
  infoHash: sha1(Buffer.from("film")),
};
const ALL: number[] = Array.from({ length: PIECE_COUNT }, (_, i) => i);
const MOVIE = 1;

const LIMIT = { timeout: 5000 };

let dir: string;
let fakes: FakePeer[] = [];
// Chaque test a son propre identifiant : le gestionnaire garde ses films en mémoire entre les tests
let testNumber: number = 0;
let id: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "bt-manager-"));
  testNumber++;
  id = `film-${testNumber}`;
});

afterEach(async () => {
  await Promise.all(fakes.map((fake) => fake.stop()));
  fakes = [];
  await rm(dir, { recursive: true, force: true });
});

const fake = async (has: number[] = ALL): Promise<FakePeer> => {
  const started = await startFakePeer({ torrent: TORRENT, data: DATA, has });
  fakes.push(started);
  return started;
};

const options = (peers: Peer[], overrides: Partial<StartStreamOptions> = {}): StartStreamOptions => ({
  id,
  torrent: TORRENT,
  fileIndex: MOVIE,
  dir,
  peerId: Buffer.from("-HT0001-123456789012"),
  findPeers: async () => peers,
  ...overrides,
});

// =================================================================================

describe("streamManager / lancer un film", () => {
  it("renvoie tout de suite le film, avec son torrent, son fichier et son suivi", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    assert.equal(stream.torrent, TORRENT);
    assert.equal(stream.fileIndex, MOVIE);
    assert.equal(stream.dir, dir);
    assert.equal(typeof stream.tracker.waitFor, "function");
    await stream.download;
  });

  it("les pièces du fichier arrivent dans le suivi", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.tracker.waitFor(1);
    await stream.tracker.waitFor(2);
    await stream.tracker.waitFor(3);
    await stream.download;
  });

  it("une pièce signalée au suivi est déjà sur le disque", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.tracker.waitFor(3);
    const movie = await readFile(join(dir, "film/movie.mp4"));
    assert.deepEqual(movie.subarray(28, 40), DATA.subarray(48, 60));
  });

  it("ne télécharge que les pièces du fichier choisi (pas la pièce 0, qui est dans intro.txt seulement)", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.download;
    assert.deepEqual(good.requestedPieces, [1, 2, 3]);
    assert.equal(stream.tracker.has(0), false);
  });

  it("download se termine quand toutes les pièces du fichier sont là", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.download;
    assert.ok([1, 2, 3].every((index) => stream.tracker.has(index)));
  });
});

describe("streamManager / un seul téléchargement par film", () => {
  it("deux appels avec le même id : le même film, un seul téléchargement", LIMIT, async () => {
    const good = await fake();
    let searches: number = 0;
    const findPeers = async (): Promise<Peer[]> => {
      searches++;
      return [good.peer];
    };
    const first = startStream(options([], { findPeers }));
    const second = startStream(options([], { findPeers }));
    assert.equal(second, first);
    await first.download;
    assert.equal(searches, 1);
    assert.equal(good.connections, 1);
  });

  it("getStream retrouve un film lancé, et rien pour un id inconnu", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    assert.equal(getStream(id), stream);
    assert.equal(getStream("jamais-lance"), undefined);
    await stream.download;
  });

  it("deux films différents : deux téléchargements séparés", LIMIT, async () => {
    const good = await fake();
    const first = startStream(options([good.peer]));
    const otherDir = await mkdtemp(join(tmpdir(), "bt-manager-"));
    const second = startStream(options([good.peer], { id: `${id}-bis`, dir: otherDir }));
    assert.notEqual(second, first);
    await Promise.all([first.download, second.download]);
    await rm(otherDir, { recursive: true, force: true });
  });
});

describe("streamManager / les échecs", () => {
  it("aucun peer : download rejette, sans faire planter le processus", LIMIT, async () => {
    const stream = startStream(options([]));
    await assert.rejects(stream.download, /download incomplete/);
  });

  it("findPeers échoue (aucun tracker ne répond) : download rejette", LIMIT, async () => {
    const stream = startStream(options([], { findPeers: async () => { throw new Error("tracker: no tracker answered (2 tried)"); } }));
    await assert.rejects(stream.download, /no tracker answered/);
  });

  it("un échec non attendu par personne ne déclenche pas d'unhandledRejection", LIMIT, async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown): void => { unhandled.push(reason); };
    process.on("unhandledRejection", onUnhandled);
    startStream(options([]));
    await new Promise((resolve) => setTimeout(resolve, 100));
    process.off("unhandledRejection", onUnhandled);
    assert.deepEqual(unhandled, []);
  });

  it("numéro de fichier invalide : lance une erreur et n'enregistre rien", LIMIT, () => {
    assert.throws(() => startStream(options([], { fileIndex: 9 })), /file 9 does not exist/);
    assert.equal(getStream(id), undefined);
  });
});

// Reprise : après un redémarrage du serveur, les pièces déjà sur le disque ne sont pas retéléchargées.
const piece = (index: number): Buffer => DATA.subarray(index * PIECE_LENGTH, (index + 1) * PIECE_LENGTH);
const writeOnDisk = async (indexes: number[]): Promise<void> => {
  for (const index of indexes) await writePiece(dir, TORRENT, index, piece(index));
};

describe("streamManager / reprise depuis le disque", () => {
  it("film déjà entier sur le disque : aucun peer contacté, toutes les pièces dans le suivi", LIMIT, async () => {
    await writeOnDisk([1, 2, 3]);
    const good = await fake();
    let searches: number = 0;
    const findPeers = async (): Promise<Peer[]> => {
      searches++;
      return [good.peer];
    };
    const stream = startStream(options([], { findPeers }));
    await stream.download;
    assert.equal(searches, 0);
    assert.equal(good.connections, 0);
    assert.ok([1, 2, 3].every((index) => stream.tracker.has(index)));
  });

  it("film en partie sur le disque : seules les pièces manquantes sont demandées", LIMIT, async () => {
    await writeOnDisk([1, 3]);
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.download;
    assert.deepEqual(good.requestedPieces, [2]);
    assert.ok([1, 2, 3].every((index) => stream.tracker.has(index)));
  });

  it("les pièces du disque sont disponibles tout de suite, même si les peers n'arrivent jamais", LIMIT, async () => {
    await writeOnDisk([1, 3]);
    const never = (): Promise<Peer[]> => new Promise<Peer[]>(() => {});
    const stream = startStream(options([], { findPeers: never }));
    await stream.tracker.waitFor(1);
    await stream.tracker.waitFor(3);
    assert.equal(stream.tracker.has(2), false);
  });

  it("une pièce abîmée sur le disque (mauvais SHA-1) est retéléchargée", LIMIT, async () => {
    await writeOnDisk([1, 3]);
    await writePiece(dir, TORRENT, 2, Buffer.alloc(PIECE_LENGTH, "x"));
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.download;
    assert.deepEqual(good.requestedPieces, [2]);
    const movie = await readFile(join(dir, "film/movie.mp4"));
    assert.deepEqual(movie, DATA.subarray(20, 60));
  });

  it("une pièce du disque hors du fichier choisi n'entre pas dans le suivi", LIMIT, async () => {
    await writeOnDisk([0, 1, 2, 3]);
    const stream = startStream(options([]));
    await stream.download;
    assert.equal(stream.tracker.has(0), false);
  });
});

// seek : le lecteur saute dans la vidéo. L'octet est compté dans le fichier choisi (movie.mp4 commence à l'octet 20
// du torrent) : seek(28) -> octet 48 du torrent -> pièce 3.
describe("streamManager / sauter dans la vidéo (seek)", () => {
  // findPeers qui attend notre feu vert : on peut appeler seek AVANT que le téléchargement commence
  const gate = (peers: Peer[]): { findPeers: () => Promise<Peer[]>; open: () => void } => {
    let open: () => void = () => {};
    const ready: Promise<void> = new Promise<void>((resolve) => { open = resolve; });
    return { findPeers: async () => { await ready; return peers; }, open };
  };

  it("le film a une fonction seek", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    assert.equal(typeof stream.seek, "function");
    await stream.download;
  });

  it("seek(28) avant le téléchargement : la pièce 3 d'abord, puis 1 et 2", LIMIT, async () => {
    const good = await fake();
    const { findPeers, open } = gate([good.peer]);
    const stream = startStream(options([], { findPeers }));
    stream.seek(28);
    open();
    await stream.download;
    assert.deepEqual(good.requestedPieces, [3, 1, 2]);
  });

  it("seek(0) : le début du fichier, donc l'ordre normal 1, 2, 3", LIMIT, async () => {
    const good = await fake();
    const { findPeers, open } = gate([good.peer]);
    const stream = startStream(options([], { findPeers }));
    stream.seek(0);
    open();
    await stream.download;
    assert.deepEqual(good.requestedPieces, [1, 2, 3]);
  });

  it("seek(12) : octet 32 du torrent, la pièce 2 d'abord", LIMIT, async () => {
    const good = await fake();
    const { findPeers, open } = gate([good.peer]);
    const stream = startStream(options([], { findPeers }));
    stream.seek(12);
    open();
    await stream.download;
    assert.deepEqual(good.requestedPieces, [2, 3, 1]);
  });

  it("le dernier seek gagne (le lecteur a sauté deux fois)", LIMIT, async () => {
    const good = await fake();
    const { findPeers, open } = gate([good.peer]);
    const stream = startStream(options([], { findPeers }));
    stream.seek(28);
    stream.seek(12);
    open();
    await stream.download;
    assert.deepEqual(good.requestedPieces, [2, 3, 1]);
  });
});

// Un téléchargement qui échoue (plus aucun peer, tracker muet) ne doit pas bloquer le film pour toujours :
// le film est oublié, et la requête suivante relance tout (nouveaux peers, reprise depuis le disque).
describe("streamManager / relancer après un échec", () => {
  it("download échoue : le film est oublié (getStream ne le trouve plus)", LIMIT, async () => {
    const stream = startStream(options([]));
    await assert.rejects(stream.download);
    assert.equal(getStream(id), undefined);
  });

  it("après un échec, startStream avec le même id relance un nouveau téléchargement", LIMIT, async () => {
    const good = await fake();
    let searches: number = 0;
    const findPeers = async (): Promise<Peer[]> => {
      searches++;
      return searches === 1 ? [] : [good.peer];
    };
    const first = startStream(options([], { findPeers }));
    await assert.rejects(first.download);
    const second = startStream(options([], { findPeers }));
    assert.notEqual(second, first);
    await second.download;
    assert.equal(searches, 2);
  });

  it("la relance reprend depuis le disque : seules les pièces encore manquantes sont demandées", LIMIT, async () => {
    const half = await fake([1, 2]);
    const first = startStream(options([half.peer]));
    await assert.rejects(first.download, /download incomplete/);
    const good = await fake();
    const second = startStream(options([good.peer]));
    await second.download;
    assert.deepEqual(good.requestedPieces, [3]);
  });

  it("download réussi : le film reste connu", LIMIT, async () => {
    const good = await fake();
    const stream = startStream(options([good.peer]));
    await stream.download;
    assert.equal(getStream(id), stream);
  });
});

describe("streamManager / oublier un film (son dossier a été effacé)", () => {
  it("après forgetStream, getStream ne le trouve plus et startStream le relance", LIMIT, async () => {
    const good = await fake();
    const first = startStream(options([good.peer]));
    await first.download;
    forgetStream(id);
    assert.equal(getStream(id), undefined);
    const second = startStream(options([good.peer]));
    assert.notEqual(second, first);
    await second.download;
  });

  it("oublier un id inconnu ne fait rien", () => {
    assert.doesNotThrow(() => forgetStream("jamais-vu"));
  });
});
