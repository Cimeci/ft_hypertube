import { cleanupOldMovies, MONTH_MS } from "./cleanupOldMovies.ts";
import { DOWNLOAD_DIR } from "./downloadDir.ts";
import { forgetStream } from "../stream/streamManager.ts";

const DAY_MS: number = 24 * 60 * 60 * 1000;

async function runCleanup(): Promise<void> {
    try {
        const deleted: string[] = await cleanupOldMovies(DOWNLOAD_DIR, new Date(), MONTH_MS);
        for (const id of deleted)
            forgetStream(id);
    } catch (error) {
        console.error("cleanup of old movies failed", error);
    }
}

export function scheduleCleanup(): void {
    void runCleanup();
    setInterval(() => void runCleanup(), DAY_MS).unref();
}
