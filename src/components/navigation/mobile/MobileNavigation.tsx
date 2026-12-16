"use client";
import {JSX, ReactNode} from "react";
import {usePathname} from "next/navigation";
import {
    MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP,
    MobileVideoNavigation
} from "@/components/navigation/mobile/MobileVideoNavigation";
import {
    MOBILE_OTHER_NAVIGATION_SAFEAREA_TOP,
    MobileOtherNavigation
} from "@/components/navigation/mobile/MobileOtherNavigation";

export interface MobileNavigationProps {
    children: ReactNode;
}

export function MobileNavigation({ children }: MobileNavigationProps): JSX.Element {
    const path = usePathname();

    if (path === "/popular" || path === "/following") {
        return (
            <div
                style={{
                    paddingTop: MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP,
                }}
            >
                <MobileVideoNavigation />
                {children}
            </div>
        )
    }

    return (
        <div
            style={{
                paddingTop: MOBILE_OTHER_NAVIGATION_SAFEAREA_TOP,
            }}
        >
            <MobileOtherNavigation />
            {children}
        </div>
    )
}