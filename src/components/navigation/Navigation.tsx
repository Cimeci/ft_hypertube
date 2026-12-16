"use client";
import {useMediaQuery} from "usehooks-ts";
import {ReactNode} from "react";
import {MobileNavigation} from "@/components/navigation/mobile/MobileNavigation";

export interface NavigationProps {
    children: ReactNode;
}

export function Navigation({ children }: NavigationProps) {
    const isMobile = useMediaQuery('(max-width: 600px)', {
        initializeWithValue: false,
    });

    if (isMobile) return <MobileNavigation>{children}</MobileNavigation>

    return (
        <>
            <p>Desktop</p>
            {children}
        </>
    );
}