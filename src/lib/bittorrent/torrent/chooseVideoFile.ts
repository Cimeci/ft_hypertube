import { extname } from "node:path";
import type { Torrent, TorrentFile } from "./types.ts";

const BROWSER_VIDEO: string[] = [".mp4", ".webm", ".m4v"];
const OTHER_VIDEO: string[] = [".mkv", ".avi", ".mov", ".ogv", ".mpg", ".mpeg", ".wmv", ".flv"];

function getIndexBigFile(files: TorrentFile[], extensions: string[]): number | undefined {
    let best: number | undefined = undefined;
    for (let i: number = 0; i < files.length; i++) {
        const file: TorrentFile = files[i];
        const ext: string = extname(file.path).toLowerCase();

        if (!extensions.includes(ext))
            continue;
        if (best === undefined || file.length > files[best].length)
            best = i;
    }
    return best;
}

export function chooseVideoFile(torrent: Torrent): number | undefined {
    return getIndexBigFile(torrent.files, BROWSER_VIDEO) ?? getIndexBigFile(torrent.files, OTHER_VIDEO);
}
