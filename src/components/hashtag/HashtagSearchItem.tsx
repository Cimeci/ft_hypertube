import {Color, ColorToCSS} from "@/components/ui/utils";
import {MotionLink} from "@/components/motion";
import {Playlist} from "@getpapillon/papicons";
import {Typography} from "@/components/ui/Typography";
import {useId} from "react";

export interface HashtagSearchItem {
    id: string;
    color: Color;
    postCount: number;
}

export function HashtagSearchItem({id, color, postCount}: HashtagSearchItem) {
    const noiseId = useId();
    const radialId = useId();

    return (
        <MotionLink
            href={`/hashtag/${id}`}
            style={{
                position: "relative",
                width: 220,
                height: 160,
                outline: `1px solid ${ColorToCSS("borderLight")}`,
                outlineOffset: -1,
                background: `rgba(246, 247, 249, 0.03)`,
                backgroundSize: "220px 160px",
                backgroundRepeat: "no-repeat",
                padding: 15,
                borderRadius: 15,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "end",
                textDecoration: "none",
                flexShrink: 0,
            }}
            whileHover={{
                background: `rgba(246, 247, 249, 0.08)`,
            }}
            whileTap={{scale: 0.97}}
        >
            <Playlist
                size={90}
                color={ColorToCSS(color)}
                style={{
                    position: "absolute",
                    top: 0,
                    right: 10,
                    zIndex: 10,
                }}
            />
            <Typography variant={"hashtagSearchItemTitle"} style={{ zIndex: 10 }}>
                #{id}
            </Typography>
            <Typography variant={"hashtagSearchItemDescription"} color={"textLightSecondary"} style={{ zIndex: 10 }}>
                {postCount} posts
            </Typography>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    opacity: 1,
                    pointerEvents: "none",
                    zIndex: 1,
                }}
            >
                <defs>
                    <radialGradient id={radialId} cx="50%" cy="50%" r="50%" fx="35%" fy="35%">
                        <stop offset="0%" stopColor={ColorToCSS(color)} />
                        <stop offset="100%" stopColor={ColorToCSS(color)} stopOpacity={0} />
                    </radialGradient>
                </defs>
                <filter id={noiseId}>
                    <feTurbulence type="fractalNoise" baseFrequency="0.8" stitchTiles="stitch" />
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 0
                                0 0 0 0 0
                                0 0 0 0 0
                                0 0 0 -1.2 0.9"
                    />
                </filter>

                <ellipse cx="100%" cy="0" rx="120%" ry="120%" fill={`url(#${radialId})`} opacity={0.5}  />
                <rect
                    width="100%"
                    height="100%"
                    filter={`url(#${noiseId})`}
                    opacity={0.4}
                    style={{ mixBlendMode: "multiply" }}
                />
            </svg>
        </MotionLink>
    )
}