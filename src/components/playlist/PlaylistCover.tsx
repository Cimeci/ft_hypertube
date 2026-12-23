import Image from "next/image"

export interface PlaylistCoverProps {
    covers: string[];
    size?: number;
}



export function PlaylistCover({ covers, size = 70 }: PlaylistCoverProps) {
    const width = Math.floor(size / 1.75);
    const height = size;
    const spacing = (size - width) / 2;
    const borderRadius = Math.round(size * 0.11)

    const mask_border = Math.round(size * 0.05);
    const mask_width = width + (mask_border * 2);
    const mask_height = height + (mask_border * 2);

    const SVG_MASK = `<svg xmlns='http://www.w3.org/2000/svg' width='${mask_width}' height='${mask_height}'><rect width='${mask_width}' height='${mask_height}' rx='${borderRadius + mask_border}'/></svg>`.trim();

    return (
        <div
            style={{
                width: size,
                height: size,
                position: "relative",
            }}
        >
            {Array(3).fill(0).map((_, i) => (
                <Image
                    key={i}
                    width={width}
                    height={height}
                    src={covers[i]}
                    alt="cover"
                    className={"skeleton"}
                    style={{
                        position: "absolute",
                        left: spacing * i,
                        borderRadius,
                        objectFit: "cover",
                        ...(i < 2 ? {
                            maskImage: `url("data:image/svg+xml,${SVG_MASK}"), linear-gradient(#000 0 0)`,
                            maskPosition: `${spacing - mask_border}px -${mask_border}px, 0 0`,
                            maskSize: `${mask_width}px ${mask_height}px`,
                            maskRepeat: "no-repeat",
                            maskComposite: "exclude",
                        }:{}),
                        pointerEvents: 'none',
                    }}
                />
            ))}
        </div>
    )
}