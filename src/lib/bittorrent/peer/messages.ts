import type { Message } from "./types.ts";

const MAX_MESSAGE_LENGTH: number = 1024 * 1024;

const LENGTH_PREFIX: number = 4;
const HAVE_LENGTH: number = 5;
const PIECE_HEADER_LENGTH: number = 9;

const CHOKE: number = 0;
const UNCHOKE: number = 1;
const INTERESTED: number = 2;
const NOT_INTERESTED: number = 3;
const HAVE: number = 4;
const BITFIELD: number = 5;
const REQUEST: number = 6;
const PIECE: number = 7;

const BEGIN_POSITION: number = 4;
const LENGTH_POSITION: number = 8;
const REQUEST_PAYLOAD_LENGTH: number = 12;


export function splitMessages(data: Buffer): { messages: Buffer[]; rest: Buffer } {
    let offset: number = 0;
    const messages: Buffer[] = [];

    while (data.length - offset >= LENGTH_PREFIX) {
        const messageLength: number = data.readUInt32BE(offset);
        if (messageLength > MAX_MESSAGE_LENGTH)
            throw new Error(`peer: message too long (${messageLength} bytes, max ${MAX_MESSAGE_LENGTH})`);
        if (data.length - offset < LENGTH_PREFIX + messageLength)
            break;
        messages.push(data.subarray(offset + LENGTH_PREFIX, offset + LENGTH_PREFIX + messageLength));
        offset += LENGTH_PREFIX + messageLength;
    }
    return { messages, rest: data.subarray(offset) };
}

export function parseMessage(message: Buffer): Message {
    if (message.length === 0)
        return { type: "keep-alive" }
    const id: number = message[0];

    switch(id) {
        case CHOKE: return { type: "choke" };
        case UNCHOKE: return { type: "unchoke" };
        case INTERESTED: return { type: "interested" };
        case NOT_INTERESTED: return { type: "not-interested" };
        case HAVE: {
            if (message.length !== HAVE_LENGTH)
                throw new Error("peer: 'have' message must be 5 bytes");
            const index: number = message.readUInt32BE(1);
            return { type: "have", index };
        }
        case BITFIELD: return { type: "bitfield", bitfield: message.subarray(1) }
        case PIECE: {
            if (message.length < PIECE_HEADER_LENGTH)
                throw new Error("peer: 'piece' message too short");
            const index: number = message.readUInt32BE(1);
            const begin: number = message.readUInt32BE(5);
            const block: Buffer = message.subarray(9);
            return { type: "piece", index, begin, block };
        }
        default: return { type: "unknown", id };
    }
}

function buildMessage(id: number, payload: Buffer): Buffer {
    const length: Buffer = Buffer.alloc(LENGTH_PREFIX);
    length.writeUInt32BE(1 + payload.length, 0);
    return Buffer.concat([length, Buffer.from([id]), payload]);
}
export function buildInterested(): Buffer {
    return buildMessage(INTERESTED, Buffer.alloc(0));

}

export function buildRequest(index: number, begin: number, length: number): Buffer {
    const payload: Buffer = Buffer.alloc(REQUEST_PAYLOAD_LENGTH);
    payload.writeUInt32BE(index, 0);
    payload.writeUInt32BE(begin, BEGIN_POSITION);
    payload.writeUInt32BE(length, LENGTH_POSITION);
    return buildMessage(REQUEST, payload);
}