export type BencodeValue =
  | number
  | Buffer
  | BencodeValue[]
  | Map<string, BencodeValue>;

export interface DecodeResult {
  value: BencodeValue;
  rawValues: Map<string, Buffer>;
}
export interface DecoderState {
  data: Buffer;
  index: number;
  rawValues: Map<string, Buffer>;
}
