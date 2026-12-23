import {ColorToCSS} from "@/components/ui/utils";
import {MotionTransitionLink} from "@/components/motion";
import {useSearchParams} from "next/navigation";
import {SearchType} from "@/components/search/SearchPageHeader";

export interface SearchTypeButtonProps {
    active?: boolean;
    children: SearchType;
}

const SearchTypeTranslation: Record<SearchType, string> = {
    top: "Top results",
    videos: "Videos",
    users: "Users",
    playlists: "Playlists",
    hashtags: "Hashtags",
}

export function SearchTypeButton({ active, children }: SearchTypeButtonProps) {
    const params = useSearchParams();
    const updatableParams = new URLSearchParams(params.toString());
    updatableParams.delete("t");
    if (children !== "top") updatableParams.append("t", children);

    return (
        <MotionTransitionLink
            href={`?${updatableParams.toString()}`}
            style={{
                textDecoration: "none",
                padding: "6px 15px",
                borderRadius: 20,
                color: ColorToCSS("textLightSecondary"),
            }}
            animate={active ? "active" : undefined}
            variants={{
                active: {
                    backgroundColor: ColorToCSS("lightTertiary"),
                }
            }}
            whileHover={{
                backgroundColor: active ? ColorToCSS("lightTertiaryHighlighted") : "#FFF1",
                transition: { duration: 0.1 }
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 1200, damping: 40 }}
        >
            {SearchTypeTranslation[children]}
        </MotionTransitionLink>
    )
}