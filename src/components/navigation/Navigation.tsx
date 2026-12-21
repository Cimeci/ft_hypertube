"use client";
import {useMediaQuery} from "usehooks-ts";
import {ReactNode, useEffect, useState} from "react";
import {MobileNavigation} from "@/components/navigation/mobile/MobileNavigation";
import {DesktopNavigation} from "@/components/navigation/desktop/DesktopNavigation";
import {Spinner} from "@/components/Spinner";
import Stack from "@/components/ui/Stack";

export interface NavigationProps {
    children: ReactNode;
}

export function Navigation({ children }: NavigationProps) {
    const isMobile = useMediaQuery('(max-width: 600px)', {
        initializeWithValue: false,
    });

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setTimeout(() => setMounted(true), 300)
    }, [mounted]);

    return (
        <>
            {!mounted && (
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
            )}
            {isMobile ?
                <MobileNavigation>{children}</MobileNavigation>
                :
                <DesktopNavigation>{children}</DesktopNavigation>
            }
        </>
    );
}