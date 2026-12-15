import type { Torrent } from "../torrent/types.ts";
import type { Peer } from "../tracker/types.ts";
import { type PieceTracker, createPieceTracker } from "./pieceTracker.ts";
import { piecesForFile } from "../pieces/piece.ts";
import { downloadTorrent } from "../client/downloadTorrent.ts";
import { getPeers } from "../tracker/getPeers.ts";
import { findCompletePieces } from "../storage/findCompletePieces.ts";

const OUR_PORT = 6881;

export interface StartStreamOptions {
    id: string;
    torrent: Torrent;
    fileIndex: number;
    dir: string;
    peerId: Buffer;
    findPeers?: (torrent: Torrent, peerId: Buffer) => Promise<Peer[]>;
}

export interface Stream {
    torrent: Torrent;
    fileIndex: number;
    dir: string;
    tracker: PieceTracker;
    download: Promise<void>;
}

const movies = new Map<string, Stream>();

export function getStream(id: string): Stream | undefined {
    return movies.get(id);
}

export function startStream(options: StartStreamOptions): Stream {
    const movie = movies.get(options.id);
    if (movie)
        return movie;

    const { torrent, fileIndex, dir, peerId, id } = options;
    
    const pieces: number[] = piecesForFile(torrent, fileIndex);

    const tracker: PieceTracker = createPieceTracker();

    const findPeers = options.findPeers ?? ((torrent: Torrent, peerId: Buffer) => getPeers(torrent, peerId, OUR_PORT));

    async function runDownload(): Promise<void> {
        const completePieces: number[] = await findCompletePieces(dir, torrent, pieces);

        for (const completePiece of completePieces) {
            tracker.markDone(completePiece);
        }

        const missing: number[] = pieces.filter((index) => !completePieces.includes(index));

        if (missing.length === 0)
            return;
        const peers = await findPeers(torrent, peerId);
        await downloadTorrent(torrent, peers, dir, { peerId, pieces: missing, onPiece: (index) => {tracker.markDone(index)}})
    }

    const download = runDownload();
    download.catch(() => {});

    const stream: Stream = {torrent, fileIndex, dir, tracker, download};
    movies.set(id, stream);
    return stream;
}