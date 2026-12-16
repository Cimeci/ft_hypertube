import {IconNames} from "@getpapillon/papicons";

export type VideoTabs = {
    name: string;
    icon: IconNames;
    href: string;
}

export const VIDEO_TABS: VideoTabs[] = [
    {
        name: "Popular",
        icon: IconNames.Home2,
        href: "/popular",
    },
    {
        name: "Following",
        icon: IconNames.User,
        href: "/following",
    }
]