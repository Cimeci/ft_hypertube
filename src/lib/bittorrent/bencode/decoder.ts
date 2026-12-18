import type { BencodeValue, DecodeResult, DecoderState } from "./types.ts";
import { CHAR_0, CHAR_9, CHAR_COLON, CHAR_D, CHAR_E, CHAR_I, CHAR_L, CHAR_MINUS } from "./constants.ts";

const isDigit = (byte: number): boolean => byte >= CHAR_0 && byte <= CHAR_9;

function readValue(state: DecoderState, depth: number): BencodeValue {
    const byte: number = state.data[state.index];
    if (byte === CHAR_I)
        return readInteger(state);
    if (byte === CHAR_L)
        return readList(state, depth);
    if (byte === CHAR_D)
        return readDictionary(state, depth);
    if (isDigit(byte))
        return readString(state);
    throw new Error(`bencode: unexpected byte ${byte} at index ${state.index}`);
}

function readInteger(state: DecoderState): number {
    const { data }: DecoderState = state;
    let digits: string = "";
    let sign: number = 1;

    state.index++;
    if (data[state.index] === CHAR_MINUS) {
        sign = -1;
        state.index++;
    }

    while (data[state.index] !== CHAR_E) {
        if (state.index >= data.length)
            throw new Error("bencode: unexpected end of data in integer");
        if (!isDigit(data[state.index]))
            throw new Error(`bencode: invalid character in integer at index ${state.index}`);
        digits += data[state.index] - CHAR_0;
        state.index++;
    }
    if (!digits)
        throw new Error("bencode: integer has no digits");
    if (sign < 0 && digits[0] === "0")
        throw new Error("bencode: negative zero is not allowed");
    if (digits[0] === "0" && digits.length > 1)
        throw new Error("bencode: leading zeros are not allowed in integer");
    state.index++;

    return Number(digits) * sign;
}

function readString(state: DecoderState): Buffer {
    const { data }: DecoderState = state;
    let lengthDigits: string = "";

    while (data[state.index] !== CHAR_COLON) {
        if (state.index >= data.length)
            throw new Error("bencode: unexpected end of data in string length");
        if (!isDigit(data[state.index]))
            throw new Error(`bencode: invalid character in string length at index ${state.index}`);
        lengthDigits += data[state.index] - CHAR_0;
        state.index++;
    }
    state.index++;

    const length: number = Number(lengthDigits);
    if (state.index + length > data.length)
        throw new Error(`bencode: string of length ${length} exceeds end of data`);

    const value: Buffer = data.subarray(state.index, state.index + length);
    state.index += length;
    return value;
}

function readList(state: DecoderState, depth: number): BencodeValue[] {
    const list: BencodeValue[] = [];

    state.index++;
    while (state.data[state.index] !== CHAR_E) {
        if (state.index >= state.data.length)
            throw new Error("bencode: unexpected end of data in list");
        list.push(readValue(state, depth + 1));
    }
    state.index++;

    return list;
}

// At depth 0, also keeps the raw bytes of each value (needed for the info hash)
function readDictionary(state: DecoderState, depth: number): Map<string, BencodeValue> {
    const dictionary: Map<string, BencodeValue> = new Map<string, BencodeValue>();

    state.index++;
    while (state.data[state.index] !== CHAR_E) {
        if (state.index >= state.data.length)
            throw new Error("bencode: unexpected end of data in dictionary");

        const rawKey: BencodeValue = readValue(state, depth + 1);
        if (!Buffer.isBuffer(rawKey))
            throw new Error("bencode: dictionary key must be a string");

        const key: string = rawKey.toString();
        const valueStart: number = state.index;
        const value: BencodeValue = readValue(state, depth + 1);
        if (depth === 0)
            state.rawValues.set(key, state.data.subarray(valueStart, state.index));
        dictionary.set(key, value);
    }
    state.index++;

    return dictionary;
}

export function decodeWithRawValues(data: Buffer): DecodeResult {
    const state: DecoderState = { data, index: 0, rawValues: new Map<string, Buffer>() };

    const value: BencodeValue = readValue(state, 0);
    if (state.index !== data.length)
        throw new Error(`bencode: unexpected trailing data at index ${state.index}`);

    return { value, rawValues: state.rawValues };
}

export function decode(data: Buffer): BencodeValue {
    return decodeWithRawValues(data).value;
}
