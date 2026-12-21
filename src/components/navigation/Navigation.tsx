"use client";
import {ReactNode, useSyncExternalStore} from "react";
import {MobileNavigation} from "@/components/navigation/mobile/MobileNavigation";
import {DesktopNavigation} from "@/components/navigation/desktop/DesktopNavigation";
import {Spinner} from "@/components/Spinner";
import Stack from "@/components/ui/Stack";

export interface NavigationProps {
    children: ReactNode;
}

const query = "(max-width: 600px)";

function useIsMobile() {
    return useSyncExternalStore(
        (cb) => {
            const mql = window.matchMedia(query);
            mql.addEventListener("change", cb);
            return () => mql.removeEventListener("change", cb);
        },
        () => window.matchMedia(query).matches,
        () => null,
    );
}

export function Navigation({ children }: NavigationProps) {
    const isMobile = useIsMobile();

    if (isMobile === null) {
        return (
            <Stack
                vAlign={"center"}
                hAlign={"center"}
                background={"background"}
                style={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 10000,
                }}
            >
                <Spinner size={24}/>
            </Stack>
        )
    }

    if (isMobile) return <MobileNavigation>{children}</MobileNavigation>;
    return <DesktopNavigation>{children}</DesktopNavigation>;
}