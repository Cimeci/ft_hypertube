// A block is 16 KiB and a 1 MiB bitfield covers 8 million pieces
export const MAX_MESSAGE_LENGTH: number = 1024 * 1024;

export const LENGTH_PREFIX: number = 4;
export const HAVE_LENGTH: number = 5;
export const PIECE_HEADER_LENGTH: number = 9;

export const CHOKE: number = 0;
export const UNCHOKE: number = 1;
export const INTERESTED: number = 2;
export const NOT_INTERESTED: number = 3;
export const HAVE: number = 4;
export const BITFIELD: number = 5;
export const REQUEST: number = 6;
export const PIECE: number = 7;

export const BEGIN_POSITION: number = 4;
export const LENGTH_POSITION: number = 8;
export const REQUEST_PAYLOAD_LENGTH: number = 12;
