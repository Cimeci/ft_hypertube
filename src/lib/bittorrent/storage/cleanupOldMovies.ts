import { mkdir, readdir, rm, stat, utimes } from "node:fs/promises";
import { join } from "node:path";
import type { Dirent } from "node:fs";

export const MONTH_MS: number = 30 * 24 * 60 * 60 * 1000;

// The folder's mtime is the last time the movie was watched
export async function markWatched(movieDir: string, now: Date): Promise<void> {
    await mkdir(movieDir, { recursive: true });
    await utimes(movieDir, now, now);
}

export async function cleanupOldMovies(rootDir: string, now: Date, maxAgeMs: number): Promise<string[]> {
    let entries: Dirent[];
    try {
        entries = await readdir(rootDir, { withFileTypes: true });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT")
            return [];
        throw error;
    }

    const deleted: string[] = [];
    for (const entry of entries) {
        if (!entry.isDirectory())
            continue;
        const dir: string = join(rootDir, entry.name);
        const age: number = now.getTime() - (await stat(dir)).mtime.getTime();
        if (age > maxAgeMs) {
            await rm(dir, { recursive: true, force: true });
            deleted.push(entry.name);
        }
    }
    return deleted;
}
