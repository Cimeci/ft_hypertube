import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { parseTorrent } from "@/lib/bittorrent/torrent/parser.ts";
import type { Torrent } from "@/lib/bittorrent/torrent/types.ts";
import type { Stream } from "@/lib/bittorrent/stream/types.ts";
import { getStream, startStream } from "@/lib/bittorrent/stream/streamManager.ts";
import { createStreamResponse } from "@/lib/bittorrent/stream/streamResponse.ts";
import { chooseVideoFile } from "@/lib/bittorrent/torrent/chooseVideoFile.ts";
import { markWatched } from "@/lib/bittorrent/storage/cleanupOldMovies.ts";
import { DOWNLOAD_DIR } from "@/lib/bittorrent/storage/downloadDir.ts";

const PEER_ID_PREFIX: string = "-HT0001-";

const peerId: Buffer = Buffer.from(PEER_ID_PREFIX + randomBytes(6).toString("hex"));

const ID_PATTERN: RegExp = /^\w[\w.-]*$/;
const ARCHIVE_DOWNLOAD_URL: string = "https://archive.org/download/";
const TORRENT_SUFFIX: string = "_archive.torrent";

function torrentUrl(id: string): string {
    return `${ARCHIVE_DOWNLOAD_URL}${id}/${id}${TORRENT_SUFFIX}`;
}

async function fetchTorrent(id: string): Promise<Torrent | undefined> {
    const res: Response = await fetch(torrentUrl(id));
    if (!res.ok)
        return undefined;
    const data: ArrayBuffer = await res.arrayBuffer();
    const torrent: Torrent = parseTorrent(Buffer.from(data));
    return torrent;
}

export async function GET(request: Request, context: RouteContext<"/api/stream/[id]">): Promise<Response> {
    const { id }: {id : string} = await context.params;

    const match: boolean = ID_PATTERN.test(id);
    if (!match)
        return new Response(null, { status: 400 });

    const movieDir: string = join(DOWNLOAD_DIR, id);
    let stream: Stream | undefined = getStream(id);

    if (!stream) {
        const torrent: Torrent | undefined = await fetchTorrent(id);
        if (!torrent)
            return new Response(null, { status: 404 });
        const fileIndex: number | undefined = chooseVideoFile(torrent);
        if (fileIndex === undefined)
            return new Response(null, { status: 404 });
        stream = startStream({id, torrent, fileIndex: fileIndex, dir: movieDir, peerId});
    }

    await markWatched(movieDir, new Date());
    return createStreamResponse(stream, request.headers.get("range"), request.signal);
}
