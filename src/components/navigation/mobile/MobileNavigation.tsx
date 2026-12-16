"use client";
import {JSX, ReactNode} from "react";
import {usePathname} from "next/navigation";
import {useCanGoBack} from "@/components/navigation/NavigationProvider";
import {
    MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP,
    MobileVideoNavigation
} from "@/components/navigation/mobile/MobileVideoNavigation";

export interface MobileNavigationProps {
    children: ReactNode;
}

export function MobileNavigation({ children }: MobileNavigationProps): JSX.Element {
    const path = usePathname();
    const canGoBack = useCanGoBack();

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
        <div className={"app"}>
            <nav>
                <p>{canGoBack ? "CAN GO BACK" : "STAY HERE"}</p>
                <p>Other Page</p>
            </nav>
            {children}
        </div>
    )
}