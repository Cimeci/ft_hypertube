import { spawn, type ChildProcessByStdio } from "node:child_process";
import { once } from "node:events";
import type { Readable, Writable } from "node:stream";

const FFMPEG_ARGS: string[] = [
    "-hide_banner", "-loglevel", "error",
    "-i", "pipe:0",
    "-c:v", "libx264", "-preset", "ultrafast",
    "-c:a", "aac",
    "-f", "mp4", "-movflags", "frag_keyframe+empty_moov+default_base_moof",
    "pipe:1",
];

export function convertToMp4(input: AsyncIterable<Uint8Array>): ReadableStream<Uint8Array> {
    const ffmpeg: ChildProcessByStdio<Writable, Readable, null> = spawn("ffmpeg", FFMPEG_ARGS, { stdio: ["pipe", "pipe", "ignore"] });
    const exited: Promise<number | null> = new Promise((resolve) => ffmpeg.on("close", (code) => resolve(code)));
    const chunks: AsyncIterator<Uint8Array> = input[Symbol.asyncIterator]();
    let inputError: Error | undefined = undefined;

    ffmpeg.stdin.on("error", () => {});

    async function feed(): Promise<void> {
        try {
            while (true) {
                const next: IteratorResult<Uint8Array> = await chunks.next();
                if (next.done)
                    break;
                if (!ffmpeg.stdin.write(next.value))
                    await Promise.race([once(ffmpeg.stdin, "drain"), exited]);
                if (ffmpeg.exitCode !== null || ffmpeg.signalCode !== null)
                    return;
            }
            ffmpeg.stdin.end();
        } catch (error) {
            inputError = error as Error;
            ffmpeg.kill("SIGKILL");
        }
    }
    feed();

    const output: AsyncIterator<Buffer> = ffmpeg.stdout[Symbol.asyncIterator]();

    return new ReadableStream<Uint8Array>({
        async pull(controller) {
            const nextPiece: IteratorResult<Buffer> = await output.next();
            if (nextPiece.done) {
                const code: number | null = await exited;
                if (inputError)
                    controller.error(inputError);
                else if (code !== 0)
                    controller.error(new Error(`ffmpeg exited with code ${code}`));
                else
                    controller.close();
            }
            else
                controller.enqueue(nextPiece.value);
        },
        async cancel() {
            ffmpeg.kill("SIGKILL");
            await chunks.return?.(undefined);
        }
    });
}
