export type RangeResult =
    | { kind: "full" }
    | { kind: "partial"; start: number; end: number }
    | { kind: "unsatisfiable" };

// "bytes=" puis deux nombres optionnels séparés par un tiret : "0-499", "500-", "-300"
const RANGE_PATTERN: RegExp = /^bytes=(\d*)-(\d*)$/;

export function parseRange(header: string | null, size: number): RangeResult {
    const match: RegExpMatchArray | null | undefined = header?.trim().match(RANGE_PATTERN);
    if (!match)
        return { kind: "full" };
    const [, rawStart, rawEnd ] = match;

    if (rawStart === "" && rawEnd === "")
            return { kind: "full" };

    if (rawStart === "") {
        const suffix: number = Number(rawEnd);
        if (suffix === 0 || size === 0)
            return { kind: "unsatisfiable" };
        return { kind: "partial", start: Math.max(0, size - suffix), end: size - 1 };
    }

    const start: number = Number(rawStart);
    const end: number = rawEnd === "" ? size - 1 : Number(rawEnd);

    if (start >= size)
        return { kind: "unsatisfiable"};
    if (end < start)
        return { kind: "full" };

    return { kind: "partial", start, end: Math.min(end, size - 1) };
}
