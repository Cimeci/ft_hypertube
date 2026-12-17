import type { Stream } from "./streamManager.ts";
import type { TorrentFile } from "../torrent/types.ts";
import { extname } from "node:path";
import { parseRange, type RangeResult } from "./range.ts";
import { readFileRange } from "./readFileRange.ts";
import { convertToMp4 } from "./convertToMp4.ts";

const ACCEPT_RANGES: string = "Accept-Ranges";
const CONTENT_RANGE: string = "Content-Range";
const CONTENT_LENGTH: string = "Content-Length";
const CONTENT_TYPE: string = "Content-Type";

const CONTENT_TYPES: Record<string, string> = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".ogv": "video/ogg",
    ".mkv": "video/x-matroska",
};

const DEFAULT_CONTENT_TYPE: string = "application/octet-stream";
const BROWSER_VIDEO: string[] = [".mp4", ".webm", ".m4v"];

export function needsConversion(path: string): boolean {
    const ext: string = extname(path).toLowerCase();
    return !BROWSER_VIDEO.includes(ext);
}

export function contentTypeFor(path: string): string {
    const extension: string = extname(path).toLowerCase();
    const result: string = CONTENT_TYPES[extension] ?? DEFAULT_CONTENT_TYPE;
    return result;
}

export function createStreamResponse(stream: Stream, rangeHeader: string | null, signal?: AbortSignal): Response {
    const file: TorrentFile = stream.torrent.files[stream.fileIndex];
    const size: number = file.length;
    const range: RangeResult = parseRange(rangeHeader, size);

    function getFlux(start: number, end: number): ReadableStream<Uint8Array> {
        stream.seek(start);
        const chunks: AsyncGenerator<Buffer> = readFileRange(stream.dir, stream.torrent, stream.fileIndex, start, end, stream.tracker, signal);

        const flux: ReadableStream<Uint8Array> = new ReadableStream({
            async pull(controller) {
                const nextPiece: IteratorResult<Buffer> = await chunks.next();
                if (nextPiece.done)
                    controller.close();
                else
                    controller.enqueue(nextPiece.value);
            },
            async cancel() {
                await chunks.return(undefined);
            },
        });
        return flux;
    }

    if (needsConversion(file.path)) {
        stream.seek(0);
        const chunks: AsyncGenerator<Buffer> = readFileRange(stream.dir, stream.torrent, stream.fileIndex, 0, size - 1, stream.tracker, signal);
        return new Response(convertToMp4(chunks), {
            status: 200,
            headers: { [CONTENT_TYPE]: "video/mp4" }
        });
    }

    if (range.kind === "unsatisfiable") {
        return new Response(null, {
            status: 416,
            headers: { [CONTENT_RANGE]: `bytes */${size}` },
        });
    }

    if (range.kind === "partial") {
        return new Response(getFlux(range.start, range.end), {
            status: 206,
            headers :{
                [ACCEPT_RANGES]: `bytes`,
                [CONTENT_TYPE]: contentTypeFor(file.path),
                [CONTENT_LENGTH]: `${range.end + 1 - range.start}`,
                [CONTENT_RANGE]: `bytes ${range.start}-${range.end}/${size}`,
            }
        });
    }

    return new Response(getFlux(0, size - 1), {
        status: 200,
        headers :{
            [ACCEPT_RANGES]: `bytes`,
            [CONTENT_TYPE]: contentTypeFor(file.path),
            [CONTENT_LENGTH]: `${size}`,
        }
    });
}
