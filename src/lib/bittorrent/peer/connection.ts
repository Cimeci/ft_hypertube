import type { Handshake, PeerConnection } from "./types.ts"
import type { Peer } from "../tracker/types.ts"
import { connect, type Socket } from "node:net"
import { buildHandshake, parseHandshake, HANDSHAKE_LENGTH } from "./handshake.ts"

const HANDSHAKE_TIMEOUT_MS: number = 10_000;

export function connectToPeer(peer: Peer, handshake: Handshake): Promise<PeerConnection> {
    return new Promise((resolve, reject) => {
        const socket: Socket = connect(peer.port, peer.ip);
        let received: Buffer = Buffer.alloc(0);

        const onConnect = (): void => {
            socket.write(buildHandshake(handshake));
        };
        const onData = (chunk: Buffer): void => {
            received = Buffer.concat([received, chunk]);
            if (received.length < HANDSHAKE_LENGTH)
                return;
            try {
                const parsed: Handshake = parseHandshake(received);
                if (!parsed.infoHash.equals(handshake.infoHash))
                    throw new Error(`peer ${peer.ip}:${peer.port}: info hash mismatch`);
            }  catch(err) {
                fail(err as Error);
                return;
            }
            cleanup();
            resolve({socket, leftover: received.subarray(HANDSHAKE_LENGTH)});
        }

        const onTimeout = (): void => {
            fail(new Error(`peer ${peer.ip}:${peer.port}: handshake timed out`));
        }

        const onError = (err: Error): void => {
            fail(err);
        }

        const onClose = (): void => {
            fail(new Error(`peer ${peer.ip}:${peer.port}: connection closed before handshake`));
        }

        const cleanup = (): void => {
            socket.off("timeout", onTimeout);
            socket.off("error", onError);
            socket.off("close", onClose);
            socket.off("connect", onConnect);
            socket.off("data", onData);
            socket.setTimeout(0);
        };

        const fail = (err: Error): void => {
            cleanup();
            socket.destroy();
            reject(err);
        };

        socket.setTimeout(HANDSHAKE_TIMEOUT_MS);
        socket.on("timeout", onTimeout);
        socket.on("error", onError);
        socket.on("close", onClose);
        socket.on("connect", onConnect);
        socket.on("data", onData);
    });
}