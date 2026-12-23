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
import {useNavigation} from "@/components/navigation/NavigationProvider";
import {AnimatePresence, motion} from "motion/react";
import {Panel} from "@/components/navigation/panel/Panel";

export interface MobileNavigationProps {
    children: ReactNode;
}

export function MobileNavigation({ children }: MobileNavigationProps): JSX.Element {
    const { panelOpened, panel, closePanel } = useNavigation();
    const path = usePathname();

    const SAFE_AREA: number = (() => {
        switch (path) {
            case "/popular":
            case "/following":
                return MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP;
            default:
                return MOBILE_OTHER_NAVIGATION_SAFEAREA_TOP;
        }
    })();
    const component: ReactNode = (() => {
        switch (path) {
            case "/popular":
            case "/following":
                return <MobileVideoNavigation />;
            default:
                return <MobileOtherNavigation />;
        }
    })();

    return (
        <div
            style={{
                paddingTop: SAFE_AREA,
            }}
        >
            {component}
            {children}
            <AnimatePresence>
                {panelOpened && panel && (
                    <>
                        <motion.span
                            key={"backdrop"}
                            style={{
                                position: "fixed",
                                inset: 0,
                                zIndex: 100,
                                backgroundColor: "#000A",
                                backdropFilter: "blur(5px)"
                            }}
                            onClick={closePanel}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        />
                        <motion.div
                            key={"panel"}
                            style={{
                                backgroundColor: "#111",
                                position: "fixed",
                                top: 30,
                                left: 0,
                                right: 0,
                                bottom: -50,
                                zIndex: 150,
                                borderTopLeftRadius: 30,
                                borderTopRightRadius: 30,
                                paddingBottom: 50,
                                overflow: "hidden",
                                height: '100dvh',
                            }}
                            initial={{ y: "100vh" }}
                            animate={{ y: "0vh" }}
                            exit={{ y: "100vh" }}
                            transition={{ type: "spring", stiffness: 700, damping: 70 }}
                        >
                            <Panel panelId={panel}/>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}