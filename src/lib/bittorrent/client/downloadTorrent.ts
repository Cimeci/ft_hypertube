import type { Torrent } from "../torrent/types.ts";
import type { Peer } from "../tracker/types.ts";
import type { PeerSession } from "./types.ts";
import { hasPiece } from "../pieces/bitfield.ts";
import { writePiece } from "../storage/writePiece.ts";
import { downloadPiece } from "./downloadPiece.ts";
import { openSession } from "./openSession.ts";

const DEFAULT_MAX_PEERS: number = 5;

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

export async function downloadTorrent(
    torrent: Torrent,
    peers: Peer[],
    dir: string,
    options: DownloadOptions,
): Promise<void> {
    const wanted: number[] = options.pieces ?? torrent.pieces.map((_, i) => i);

    for (const index of wanted) {
        if (!Number.isInteger(index) || index < 0 || index >= torrent.pieces.length)
            throw new Error(`piece ${index} does not exist`);
    }

    const queue: number[] = [...new Set(wanted)].sort((a, b) => a - b);
    const total: number = queue.length;
    const peerQueue: Peer[] = [...peers];
    let done: number = 0;

    const work = async (session: PeerSession): Promise<void> => {
        while (queue.length > 0) {
            const startPiece: number = options.startFrom?.() ?? 0;
            let position: number = queue.findIndex((index) => hasPiece(session.bitfield, index) && index >= startPiece);
            if (position === -1)
                position = queue.findIndex((index) => hasPiece(session.bitfield, index));
            if (position === -1)
                break;

            const [index]: number[] = queue.splice(position, 1);

            try {
                const data: Buffer = await downloadPiece(session, torrent, index, options.pieceTimeoutMs);
                await writePiece(dir, torrent, index, data);
                done++;
                options.onPiece?.(index);
            } catch (err) {
                options.onPeerError?.(session.peer, err as Error);
                queue.push(index);
                queue.sort((a, b) => a - b);
                break;
            }
        }
        session.socket.destroy();
    };

    const worker = async (): Promise<void> => {
        while(queue.length > 0 && peerQueue.length > 0) {
            const peer: Peer = peerQueue.shift()!;
            let session: PeerSession;
            try {
                session = await openSession(peer, torrent, options.peerId, options.sessionTimeoutMs);
            } catch (err) {
                options.onPeerError?.(peer, err as Error);
                continue;
            }
            await work(session);
        }
    };

    const workerCount: number = Math.min(options.maxPeers ?? DEFAULT_MAX_PEERS, peers.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));

    const missing: number = total - done;
    if (missing > 0)
        throw new Error(`download incomplete: ${missing} of ${total} pieces missing`);
}
