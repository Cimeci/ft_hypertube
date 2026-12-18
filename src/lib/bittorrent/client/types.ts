import type { Socket } from "node:net"
import type { Peer } from "../tracker/types.ts"

export interface PeerSession {
    socket: Socket;
    pending: Buffer;
    bitfield: Buffer;
    choked: boolean;
    peer: Peer;
}

export interface DownloadOptions {
    peerId: Buffer;
    maxPeers?: number;
    sessionTimeoutMs?: number;
    pieceTimeoutMs?: number;
    onPiece?: (index: number) => void;
    pieces?: number[];
    onPeerError?: (peer: Peer, error: Error) => void;
    startFrom?: () => number;
}
