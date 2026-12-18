// Lancer : npm run torrent:test
// Ce fichier seul : node --test tests/bittorrent/storage/cleanupOldMovies.test.ts
//
// Sujet : un film qui n'a pas été regardé depuis un mois est effacé du disque.
// Chaque film a son dossier : downloads/<id>/. La date de modification (mtime) du dossier
// sert de "dernière fois regardé" : markWatched la remet à maintenant à chaque lecture,
// cleanupOldMovies efface les dossiers trop vieux.
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, rm, stat, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MONTH_MS, cleanupOldMovies, markWatched } from "../../../src/lib/bittorrent/storage/cleanupOldMovies.ts";

const DAY_MS = 24 * 60 * 60 * 1000;
// Des dates à la seconde près : tous les systèmes de fichiers savent les garder
const NOW: Date = new Date("2026-12-16T10:00:00Z");
const ago = (ms: number): Date => new Date(NOW.getTime() - ms);

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "bt-cleanup-"));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

// Un dossier de film avec un fichier dedans, regardé pour la dernière fois à "when"
const movieSeenAt = async (id: string, when: Date): Promise<void> => {
  const dir: string = join(root, id);
  await mkdir(join(dir, id), { recursive: true });
  await writeFile(join(dir, id, "movie.mp4"), "video");
  await utimes(dir, when, when);
};

const remaining = async (): Promise<string[]> => (await readdir(root)).sort();

// =================================================================================

describe("MONTH_MS", () => {
  it("vaut 30 jours en millisecondes", () => {
    assert.equal(MONTH_MS, 30 * DAY_MS);
  });
});

describe("markWatched : noter qu'un film vient d'être regardé", () => {
  it("met la date du dossier à maintenant", async () => {
    await movieSeenAt("old", ago(40 * DAY_MS));
    await markWatched(join(root, "old"), NOW);
    assert.equal((await stat(join(root, "old"))).mtime.getTime(), NOW.getTime());
  });

  it("crée le dossier s'il n'existe pas encore (premier visionnage)", async () => {
    const dir: string = join(root, "new");
    await markWatched(dir, NOW);
    const info = await stat(dir);
    assert.ok(info.isDirectory());
    assert.equal(info.mtime.getTime(), NOW.getTime());
  });
});

describe("cleanupOldMovies : effacer les films oubliés", () => {
  it("efface un film pas regardé depuis plus d'un mois, avec tout son contenu", async () => {
    await movieSeenAt("old", ago(40 * DAY_MS));
    const deleted: string[] = await cleanupOldMovies(root, NOW, MONTH_MS);
    assert.deepEqual(deleted, ["old"]);
    assert.deepEqual(await remaining(), []);
  });

  it("garde un film regardé récemment", async () => {
    await movieSeenAt("recent", ago(2 * DAY_MS));
    const deleted: string[] = await cleanupOldMovies(root, NOW, MONTH_MS);
    assert.deepEqual(deleted, []);
    assert.deepEqual(await remaining(), ["recent"]);
  });

  it("trie plusieurs films : seuls les vieux partent", async () => {
    await movieSeenAt("a-old", ago(31 * DAY_MS));
    await movieSeenAt("b-recent", ago(29 * DAY_MS));
    await movieSeenAt("c-old", ago(365 * DAY_MS));
    const deleted: string[] = await cleanupOldMovies(root, NOW, MONTH_MS);
    assert.deepEqual(deleted.sort(), ["a-old", "c-old"]);
    assert.deepEqual(await remaining(), ["b-recent"]);
  });

  it("pile un mois : on garde (il faut PLUS d'un mois)", async () => {
    await movieSeenAt("limit", ago(MONTH_MS));
    assert.deepEqual(await cleanupOldMovies(root, NOW, MONTH_MS), []);
    assert.deepEqual(await remaining(), ["limit"]);
  });

  it("un film regardé à nouveau (markWatched) n'est plus effacé", async () => {
    await movieSeenAt("rewatched", ago(40 * DAY_MS));
    await markWatched(join(root, "rewatched"), ago(DAY_MS));
    assert.deepEqual(await cleanupOldMovies(root, NOW, MONTH_MS), []);
  });

  it("ignore un fichier posé directement dans le dossier racine", async () => {
    const file: string = join(root, "notes.txt");
    await writeFile(file, "pas un film");
    await utimes(file, ago(40 * DAY_MS), ago(40 * DAY_MS));
    assert.deepEqual(await cleanupOldMovies(root, NOW, MONTH_MS), []);
    assert.deepEqual(await remaining(), ["notes.txt"]);
  });

  it("le dossier racine n'existe pas (aucun film téléchargé) : rien à faire, pas d'erreur", async () => {
    assert.deepEqual(await cleanupOldMovies(join(root, "missing"), NOW, MONTH_MS), []);
  });
});
