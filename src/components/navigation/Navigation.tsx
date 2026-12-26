"use client";
import {ReactNode} from "react";
import {MobileNavigation} from "@/components/navigation/mobile/MobileNavigation";
import {DesktopNavigation} from "@/components/navigation/desktop/DesktopNavigation";
import {Spinner} from "@/components/Spinner";
import Stack from "@/components/ui/Stack";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export interface NavigationProps {
    children: ReactNode;
}


export function Navigation({ children }: NavigationProps) {
    const { isMobile } = useNavigation();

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

    const NavigationContainer = isMobile ? MobileNavigation : DesktopNavigation;

    return (<NavigationContainer>{children}</NavigationContainer>)
}