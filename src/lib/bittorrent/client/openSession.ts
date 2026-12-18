import type { PeerSession } from "./types.ts";
import type { Torrent } from "../torrent/types.ts";
import type { Peer } from "../tracker/types.ts";
import type { Message, PeerConnection } from "../peer/types.ts";
import { connectToPeer } from "../peer/connection.ts";
import { parseMessage, splitMessages } from "../peer/messages.ts";
import { applyMessage } from "./session.ts";

const BITFIELD_TIMEOUT_MS: number = 5_000;

export async function openSession(
    peer: Peer,
    torrent: Torrent,
    peerId: Buffer,
    timeoutMs = BITFIELD_TIMEOUT_MS,
): Promise<PeerSession> {
    const { socket, leftover }: PeerConnection = await connectToPeer(peer, { infoHash: torrent.infoHash, peerId });
    // downloadPiece handles the error (current or next piece); this only prevents a crash
    socket.on("error", () => {});

    const session: PeerSession = {
        socket: socket,
        pending: leftover,
        bitfield: Buffer.alloc(Math.ceil(torrent.pieces.length / 8)),
        choked: true,
        peer: peer
    };

    return new Promise((resolve, reject) => {
        const where: string = `peer ${peer.ip}:${peer.port}:`;
        let bitfieldSeen: boolean = false;

        const onData = (chunk: Buffer): void => {
            try {
                const data: Buffer = Buffer.concat([session.pending, chunk]);
                const { messages, rest }: { messages: Buffer[]; rest: Buffer } = splitMessages(data);
                session.pending = rest;

                for (const message of messages) {
                    const parsed: Message = parseMessage(message);
                    applyMessage(session, parsed);
                    if (parsed.type === "bitfield" || parsed.type === "have")
                        bitfieldSeen = true;
                }

                if (bitfieldSeen) {
                    cleanup();
                    resolve(session);
                }
            } catch (err) {
                fail(err as Error);
            }
        };

        const onTimeout = (): void => { fail(new Error(`${where} no bitfield received`)) };
        const onError   = (err: Error): void => { fail(new Error(`${where} ${err.message}`)) };
        const onClose   = (): void => { fail(new Error(`${where} connection closed before bitfield`)) };

        const cleanup = (): void => {
            socket.off("timeout", onTimeout);
            socket.off("error", onError);
            socket.off("close", onClose);
            socket.off("data", onData);
            socket.setTimeout(0);
        };

        const fail = (err: Error): void => {
            cleanup();
            socket.destroy();
            reject(err);
        };

        socket.setTimeout(timeoutMs);
        socket.on("timeout", onTimeout);
        socket.on("error", onError);
        socket.on("close", onClose);
        socket.on("data", onData);

        onData(Buffer.alloc(0));
    });
}
