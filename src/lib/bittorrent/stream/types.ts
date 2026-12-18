import type { Torrent } from "../torrent/types.ts";
import type { Peer } from "../tracker/types.ts";

export type RangeResult =
    | { kind: "full" }
    | { kind: "partial"; start: number; end: number }
    | { kind: "unsatisfiable" };

export interface PieceTracker {
    has: (index: number) => boolean;
    markDone: (index: number) => void;
    waitFor: (index: number, signal?: AbortSignal) => Promise<void>;
}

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
