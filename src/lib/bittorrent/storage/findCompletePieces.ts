import type { Torrent } from "../torrent/types.ts";
import { verifyPiece } from "../pieces/piece.ts";
import { readPiece } from "./readPiece.ts";

export async function findCompletePieces(dir: string, torrent: Torrent, pieces: number[]): Promise<number[]> {
    const complete: number[] = [];

    for(const pieceIndex of pieces){
        const data: Buffer | undefined = await readPiece(dir, torrent, pieceIndex);
        if (data && verifyPiece(torrent, pieceIndex, data))
            complete.push(pieceIndex);
    }
    return complete;
}
