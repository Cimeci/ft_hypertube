// Runs once when the Next.js server starts
export async function register(): Promise<void> {
    if (process.env.NEXT_RUNTIME !== "nodejs")
        return;
    const { scheduleCleanup } = await import("@/lib/bittorrent/storage/scheduleCleanup.ts");
    scheduleCleanup();
}
