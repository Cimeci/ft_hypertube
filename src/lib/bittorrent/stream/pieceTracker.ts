export interface PieceTracker {
    has: (index: number) => boolean;
    markDone: (index: number) => void;
    waitFor: (index: number, signal?: AbortSignal) => Promise<void>;
}

// Meeting point between the download (markDone) and the stream (waitFor)
export function createPieceTracker(): PieceTracker {
    const done = new Set<number>();
    // For each piece, the callbacks of everyone waiting for it
    const waiters = new Map<number, Array<() => void>>();

    const has = (index: number): boolean => done.has(index);

    const markDone = (index: number): void => {
        done.add(index);
        const wakes: Array<() => void> = waiters.get(index) ?? [];
        waiters.delete(index);
        wakes.forEach((wake) => wake());
    };

    const waitFor = (index: number, signal?: AbortSignal): Promise<void> =>
        new Promise<void>((resolve, reject) => {
            if (done.has(index)) {
                resolve();
                return;
            }

            if (signal?.aborted) {
                reject(new Error(`wait for piece ${index} aborted`));
                return;
            }

            const wake = (): void => {
                signal?.removeEventListener("abort", onAbort);
                resolve();
            };

            // On abort, remove only our own callback from the list
            const onAbort = (): void => {
                const remaining: Array<() => void> = (waiters.get(index) ?? []).filter((other) => other !== wake);
                waiters.set(index, remaining);
                reject(new Error(`wait for piece ${index} aborted`));
            };

            waiters.set(index, [...(waiters.get(index) ?? []), wake]);
            signal?.addEventListener("abort", onAbort, { once: true });
        });

    return { has, markDone, waitFor };
}
