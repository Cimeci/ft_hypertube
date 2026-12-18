import type { Torrent } from "../torrent/types.ts";
import { type FileHandle, open } from "node:fs/promises";
import { join } from "node:path";
import { pieceSize } from "../pieces/piece.ts";

export async function readPiece(dir: string, torrent: Torrent, index: number): Promise<Buffer | undefined> {
    if (!Number.isInteger(index) || index < 0 || index >= torrent.pieces.length)
        throw new Error(`piece ${index} does not exist`);

    const size: number = pieceSize(torrent, index);
    const piece: Buffer = Buffer.alloc(size);

    const start: number = index * torrent.pieceLength;
    const end: number = start + size;

    for (const file of torrent.files){
        const overlapStart: number = Math.max(start, file.offset);
        const overlapEnd: number = Math.min(end, file.offset + file.length);

        if (overlapStart >= overlapEnd)
            continue;

        const path: string = join(dir, file.path);
        let handle: FileHandle;

        try {
            handle = await open(path, "r");
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT")
                return undefined;
            throw error;
        }

        try {
            const { bytesRead } : { bytesRead: number } = await handle.read(piece, overlapStart - start, overlapEnd - overlapStart, overlapStart - file.offset);
            if ( bytesRead < ( overlapEnd - overlapStart))
                return undefined;
        } finally {
            await handle.close();
        }
    }
    return piece;
}
