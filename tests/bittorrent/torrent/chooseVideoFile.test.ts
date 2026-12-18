// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/torrent/chooseVideoFile.test.ts
//
// chooseVideoFile trouve le film dans un torrent qui contient aussi des images, des textes...
// Elle préfère un format que le navigateur lit tout seul (mp4, webm, m4v), même s'il est plus petit :
// les autres (avi, mkv...) devront passer par ffmpeg.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseTorrent } from "../../../src/lib/bittorrent/torrent/parser.ts";
import type { Torrent, TorrentFile } from "../../../src/lib/bittorrent/torrent/types.ts";
import { chooseVideoFile } from "../../../src/lib/bittorrent/torrent/chooseVideoFile.ts";

const fixture = (name: string): Torrent =>
  parseTorrent(readFileSync(new URL(`../__fixtures__/${name}`, import.meta.url)));

// Un torrent avec ces fichiers [chemin, taille], placés bout à bout
const torrentWith = (list: Array<[string, number]>): Torrent => {
  let offset: number = 0;
  const files: TorrentFile[] = list.map(([path, length]) => {
    const file: TorrentFile = { path, length, offset };
    offset += length;
    return file;
  });
  return {
    trackers: [],
    name: "film",
    pieceLength: 16,
    pieces: [],
    files,
    totalLength: offset,
    infoHash: Buffer.alloc(20),
  };
};

// =================================================================================

describe("chooseVideoFile / le vrai torrent archive.org", () => {
  it("Big Buck Bunny : le .mp4 (fichier 10), pas le .avi pourtant plus gros", () => {
    // 8 : .avi 332 Mo, 10 : .mp4 61 Mo, 11 : .ogv 46 Mo, plus des .xml, .txt, .jpg, .gif...
    assert.equal(chooseVideoFile(fixture("big-buck-bunny.torrent")), 10);
  });

  it("un torrent sans vidéo (hello.txt) : undefined", () => {
    assert.equal(chooseVideoFile(fixture("hello.torrent")), undefined);
  });
});

describe("chooseVideoFile / les formats lus par le navigateur", () => {
  it("un seul fichier .mp4 : le fichier 0", () => {
    assert.equal(chooseVideoFile(torrentWith([["film.mp4", 1000]])), 0);
  });

  it("deux .mp4 (bande-annonce + film) : le plus gros", () => {
    const torrent: Torrent = torrentWith([["film/trailer.mp4", 500], ["film/movie.mp4", 9000], ["film/cover.jpg", 50]]);
    assert.equal(chooseVideoFile(torrent), 1);
  });

  it(".webm et .m4v sont aussi lus par le navigateur", () => {
    assert.equal(chooseVideoFile(torrentWith([["a.txt", 10], ["film.webm", 100]])), 1);
    assert.equal(chooseVideoFile(torrentWith([["a.txt", 10], ["film.m4v", 100]])), 1);
  });

  it("un format du navigateur gagne contre un .mkv plus gros", () => {
    const torrent: Torrent = torrentWith([["film.mkv", 9000], ["film.webm", 100]]);
    assert.equal(chooseVideoFile(torrent), 1);
  });

  it("l'extension en majuscules compte aussi (.MP4)", () => {
    assert.equal(chooseVideoFile(torrentWith([["notes.txt", 10], ["FILM.MP4", 100]])), 1);
  });
});

describe("chooseVideoFile / les autres vidéos (pour ffmpeg plus tard)", () => {
  it("seulement un .avi : on le prend quand même", () => {
    assert.equal(chooseVideoFile(torrentWith([["readme.txt", 10], ["film.avi", 5000]])), 1);
  });

  it(".mkv, .avi, .mov, .ogv : le plus gros d'entre eux", () => {
    const torrent: Torrent = torrentWith([["a.mkv", 300], ["b.avi", 900], ["c.mov", 200], ["d.ogv", 100]]);
    assert.equal(chooseVideoFile(torrent), 1);
  });
});

describe("chooseVideoFile / ce qui n'est pas une vidéo", () => {
  it("un nom qui contient mp4 sans finir par .mp4 n'est pas une vidéo", () => {
    const torrent: Torrent = torrentWith([["mp4.txt", 9000], ["film.mp4.part", 9000], ["sample.jpg", 50]]);
    assert.equal(chooseVideoFile(torrent), undefined);
  });

  it("un torrent sans fichier : undefined", () => {
    assert.equal(chooseVideoFile(torrentWith([])), undefined);
  });

  it("ne change pas l'ordre des fichiers du torrent", () => {
    const torrent: Torrent = torrentWith([["small.mp4", 10], ["big.mp4", 100]]);
    chooseVideoFile(torrent);
    assert.deepEqual(torrent.files.map((file) => file.path), ["small.mp4", "big.mp4"]);
  });
});
