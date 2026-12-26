import {MotionLink} from "@/components/motion";
import {Typography} from "@/components/ui/Typography";
import {IconNames, Papicons} from "@getpapillon/papicons";
import {ColorToCSS} from "@/components/ui/utils";
import {AnimatePresence} from "motion/react";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export interface SearchSuggestionProps {
    type: "recent" | "trending",
    text: string | null;
}

export function SearchSuggestion({type, text}: SearchSuggestionProps) {
    const { closePanel } = useNavigation();

    return (
        <AnimatePresence>
            <MotionLink
                href={`/search?q=${text}`}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: 10,
                    textDecoration: "none",
                    background: `rgb(from var(--color-white) r g b / 0%)`,
                    height: 45,
                    borderRadius: 10,
                    pointerEvents: text === null ? "none" : undefined,
                }}
                whileHover={{
                    background: ColorToCSS("lightTertiary")
                }}
                whileTap={{
                    scale: 0.98,
                }}
                onClick={closePanel}
            >
                {text === null ? (
                    <span
                        className="skeleton"
                        style={{
                            width: 24,
                            height: 24,
                            borderRadius: 100,
                        }}
                    />
                ) : (
                    <Papicons
                        name={type === "recent" ? IconNames.Clock : IconNames.Trending}
                        size={24}
                        style={{minWidth: 24}}
                    />
                )}
                <Typography lineLimit={1} skeleton={text === null}>{text ?? "Lorem ipsum dolor"}</Typography>
            </MotionLink>
        </AnimatePresence>
    )
}