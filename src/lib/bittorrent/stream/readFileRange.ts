import { open, type FileHandle } from "node:fs/promises";
import { join } from "node:path";
import type { Torrent, TorrentFile } from "../torrent/types.ts";
import type { PieceTracker } from "./pieceTracker.ts";

export async function* readFileRange(
    dir: string,
    torrent: Torrent,
    fileIndex: number,
    start: number,
    end: number,
    tracker: PieceTracker,
    signal?: AbortSignal,
): AsyncGenerator<Buffer> {
    const file: TorrentFile | undefined = torrent.files[fileIndex];
    if (!Number.isInteger(fileIndex) || !file)
        throw new Error(`file ${fileIndex} does not exist`);

    if (start < 0 || start > end || end >= file.length)
        throw new Error(`range ${start}-${end} is outside file ${fileIndex}`)

    const rubanStart: number = file.offset + start;
    const rubanEnd: number = file.offset + end + 1;

    const firstPiece: number = Math.floor(rubanStart / torrent.pieceLength);
    const lastPiece: number = Math.floor((rubanEnd - 1) / torrent.pieceLength);

    let handle: FileHandle | undefined;
    try {
        for (let piece:number = firstPiece; piece <= lastPiece; piece++) {
            await tracker.waitFor(piece, signal);

            handle ??= await open(join(dir, file.path), "r");

            const chunkStart: number = Math.max(rubanStart, piece * torrent.pieceLength);
            const chunkEnd: number = Math.min(rubanEnd, (piece + 1) * torrent.pieceLength);

            const chunk: Buffer = Buffer.alloc(chunkEnd - chunkStart);
            await handle.read(chunk, 0, chunk.length, chunkStart- file.offset);

            yield chunk;
        }
    } finally {
        await handle?.close();
    }
}
