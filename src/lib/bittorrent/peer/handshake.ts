import type { Handshake } from "./types.ts";

export const HANDSHAKE_LENGTH: number = 68;
const PROTOCOL: string = "BitTorrent protocol";
const RESERVED_LENGTH: number = 8;
const INFO_HASH_OFFSET: number = 1 + PROTOCOL.length + RESERVED_LENGTH;
const INFO_HASH_LENGTH: number = 20;
const PEER_ID_OFFSET: number = INFO_HASH_OFFSET + INFO_HASH_LENGTH;

export function buildHandshake(handshake : Handshake) : Buffer{
    return Buffer.concat([
        Buffer.from([PROTOCOL.length]),
        Buffer.from(PROTOCOL),
        Buffer.alloc(RESERVED_LENGTH),
        handshake.infoHash,
        handshake.peerId
    ]);
}

export function parseHandshake(data: Buffer): Handshake {
    if (data.length < HANDSHAKE_LENGTH)
        throw new Error("peer: handshake too short")

    if (data[0] !== PROTOCOL.length || !data.subarray(1, 1 + PROTOCOL.length).equals(Buffer.from(PROTOCOL)))
        throw new Error("peer: not a BitTorrent handshake")

    const infoHash: Buffer = data.subarray(INFO_HASH_OFFSET, INFO_HASH_OFFSET + INFO_HASH_LENGTH);
    const peerId: Buffer = data.subarray(PEER_ID_OFFSET , HANDSHAKE_LENGTH);

    return { infoHash, peerId }
}