"use client";
import {useMediaQuery} from "usehooks-ts";
import {ReactNode} from "react";
import {MobileNavigation} from "@/components/navigation/mobile/MobileNavigation";
import {DesktopNavigation} from "@/components/navigation/desktop/DesktopNavigation";

export interface NavigationProps {
    children: ReactNode;
}

export function Navigation({ children }: NavigationProps) {
    const isMobile = useMediaQuery('(max-width: 600px)', {
        initializeWithValue: false,
    });

    if (isMobile) return <MobileNavigation>{children}</MobileNavigation>

    return  <DesktopNavigation>{children}</DesktopNavigation>
}