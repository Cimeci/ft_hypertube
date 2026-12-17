import type { BencodeValue, DecodeResult } from "./types";

const CHAR_I: number = 0x69;
const CHAR_L: number = 0x6c;
const CHAR_D: number = 0x64;
const CHAR_E: number = 0x65;
const CHAR_COLON: number = 0x3a;
const CHAR_MINUS: number = 0x2d;
const CHAR_0: number = 0x30;
const CHAR_9: number = 0x39;

export function decodeWithRawValues(data: Buffer): DecodeResult {
    let index: number = 0;
    const rawValues: Map<string, Buffer> = new Map<string, Buffer>();

    function parseValue(depth: number): BencodeValue {
        if (data[index] === CHAR_I) {
            index++;

            let digits: string = "";
            let sign: number = 1;

            if (data[index] === CHAR_MINUS) {
                sign = -1;
                index++;
            }

            while (data[index] !== CHAR_E) {
                if (index >= data.length)
                    throw new Error("bencode: unexpected end of data in integer");
                if (data[index] < CHAR_0 || data[index] > CHAR_9)
                    throw new Error(`bencode: invalid character in integer at index ${index}`);

                digits += data[index] - CHAR_0;
                index++;
            }
            if (!digits)
                throw new Error("bencode: integer has no digits");
            if (sign < 0 && digits[0] === "0")
                throw new Error("bencode: negative zero is not allowed");
            if (digits[0] === "0" && digits.length > 1)
                throw new Error("bencode: leading zeros are not allowed in integer");
            index++;

            return Number(digits) * sign;
        }

        if (data[index] >= CHAR_0 && data[index] <= CHAR_9) {
            let lengthDigits: string = "";

            while (data[index] !== CHAR_COLON) {
                if (index >= data.length)
                    throw new Error("bencode: unexpected end of data in string length");
                if (data[index] < CHAR_0 || data[index] > CHAR_9)
                    throw new Error(`bencode: invalid character in string length at index ${index}`);

                lengthDigits += data[index] - CHAR_0;
                index++;
            }
            index++;

            const length: number = Number(lengthDigits);
            if (index + length > data.length)
                throw new Error(`bencode: string of length ${length} exceeds end of data`);

            const value: Buffer = data.subarray(index, index + length);
            index += length;
            return value;
        }

        if (data[index] === CHAR_L) {
            index++;
            const list: BencodeValue[] = [];

            while (data[index] !== CHAR_E) {
                if (index >= data.length)
                    throw new Error("bencode: unexpected end of data in list");

                list.push(parseValue(depth + 1));
            }
            index++;

            return list;
        }

        if (data[index] === CHAR_D) {
            index++;
            const dictionary: Map<string, BencodeValue> = new Map<string, BencodeValue>();

            while (data[index] !== CHAR_E) {
                if (index >= data.length)
                    throw new Error("bencode: unexpected end of data in dictionary");

                const rawKey: BencodeValue = parseValue(depth + 1);
                if (!Buffer.isBuffer(rawKey))
                    throw new Error("bencode: dictionary key must be a string");

                const key: string = rawKey.toString();
                const valueStart: number = index;
                const value: BencodeValue = parseValue(depth + 1);
                if (depth === 0)
                    rawValues.set(key, data.subarray(valueStart, index))
                dictionary.set(key, value);
            }
            index++;

            return dictionary;
        }

        throw new Error(`bencode: unexpected byte ${data[index]} at index ${index}`);
    }

    const parsedValue: BencodeValue = parseValue(0);
    if (index !== data.length)
        throw new Error(`bencode: unexpected trailing data at index ${index}`);

    return { value: parsedValue, rawValues :rawValues };
}

export function decode(data: Buffer): BencodeValue {
    return decodeWithRawValues(data).value;
}