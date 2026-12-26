import { type RowComponentProps} from "react-window";
import {Typography} from "@/components/ui/Typography";
import {ColorToCSS} from "@/components/ui/utils";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export function FeedItem({ index, colors, ariaAttributes, style, activeIndex }: RowComponentProps<{ colors: string[], activeIndex: number }>) {
    const { isMobile } = useNavigation();

    const active = index === activeIndex;

    return (
        <div
            {...ariaAttributes}
            style={{
                ...style,
                scrollSnapAlign: "center",
                scrollSnapStop: "always",
                display: "flex",
                padding: isMobile ? 0 : 15,
            }}
        >
            <div
                style={{
                    flex: 1,
                    backgroundColor: `rgb(from ${ColorToCSS(colors[index])} r g b / ${active ? 50 : 30}%)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Typography
                    color={colors[index]}
                    variant={"title"}
                >
                    {index}
                </Typography>
            </div>
        </div>
    )
}