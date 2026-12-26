import {MotionTransitionLink} from "@/components/motion";
import {PlaylistCover} from "@/components/playlist/PlaylistCover";
import {Typography} from "@/components/ui/Typography";
import {ColorToCSS} from "@/components/ui/utils";

export interface PlaylistSearchItemProps {
    id: string;
    covers: string[];
    title: string;
    author: string;
}

export function PlaylistSearchItem({ id, covers, title, author }: PlaylistSearchItemProps) {
    return (
        <MotionTransitionLink
            href={`/playlists/${id}`}
            style={{
                width: 320,
                display: "flex",
                textDecoration: "none",
                padding: 10,
                backgroundColor: ColorToCSS("lightTertiary"),
                borderRadius: 14,
                gap: 15,
                alignItems: "center",
                flexShrink: 0,
            }}
            whileHover={{ backgroundColor: ColorToCSS("lightTertiaryHighlighted") }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 2000, damping: 50 }}
        >
            <PlaylistCover covers={covers} />
            <div>
                <Typography
                    variant={"playlistSearchItemTitle"}
                >
                    {title}
                </Typography>
                <Typography
                    variant={"playlistSearchItemUsername"}
                    color={"textLightSecondary"}
                >
                    {author}
                </Typography>
            </div>
        </MotionTransitionLink>
    )
}