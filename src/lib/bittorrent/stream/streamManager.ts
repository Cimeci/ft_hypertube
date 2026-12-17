import type { Torrent } from "../torrent/types.ts";
import type { Peer } from "../tracker/types.ts";
import { type PieceTracker, createPieceTracker } from "./pieceTracker.ts";
import { piecesForFile } from "../pieces/piece.ts";
import { downloadTorrent } from "../client/downloadTorrent.ts";
import { getPeers } from "../tracker/getPeers.ts";
import { findCompletePieces } from "../storage/findCompletePieces.ts";

const OUR_PORT: number = 6881;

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
    seek: (octet: number) => (void);
}

// Shared through globalThis: Next can load this module twice (route and instrumentation)
const shared: typeof globalThis & { hypertubeMovies?: Map<string, Stream> } = globalThis as typeof globalThis & { hypertubeMovies?: Map<string, Stream> };
const movies: Map<string, Stream> = shared.hypertubeMovies ??= new Map();

export function getStream(id: string): Stream | undefined {
    return movies.get(id);
}

export function forgetStream(id: string): void {
    movies.delete(id);
}

export function startStream(options: StartStreamOptions): Stream {
    const movie: Stream | undefined = movies.get(options.id);
    if (movie)
        return movie;

    const { torrent, fileIndex, dir, peerId, id }: StartStreamOptions = options;

    const pieces: number[] = piecesForFile(torrent, fileIndex);

    const tracker: PieceTracker = createPieceTracker();

    let startPiece: number = pieces[0];

    const seek = (byte: number): void => {
        const fileStart: number = torrent.files[fileIndex].offset;
        const torrentByte: number = fileStart + byte;
        startPiece = Math.floor(torrentByte / torrent.pieceLength);
    };

    const findPeers: (torrent: Torrent, peerId: Buffer) => Promise<Peer[]> = options.findPeers ?? ((torrent: Torrent, peerId: Buffer) => getPeers(torrent, peerId, OUR_PORT));

    async function runDownload(): Promise<void> {
        const completePieces: number[] = await findCompletePieces(dir, torrent, pieces);

        for (const completePiece of completePieces) {
            tracker.markDone(completePiece);
        }

        const missing: number[] = pieces.filter((index) => !completePieces.includes(index));

        if (missing.length === 0)
            return;
        const peers: Peer[] = await findPeers(torrent, peerId);
        await downloadTorrent(torrent, peers, dir, { peerId, pieces: missing, onPiece: (index) => {tracker.markDone(index)}, startFrom: () => startPiece})
    }

    const download: Promise<void> = runDownload();
    download.catch(() => {movies.delete(options.id);});

    const stream: Stream = {torrent, fileIndex, dir, tracker, download, seek};
    movies.set(id, stream);
    return stream;
}