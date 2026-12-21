import {ReactNode} from "react";
import {AnimatePresence, motion} from "motion/react";
import {useNavigation} from "@/components/navigation/NavigationProvider";
import {Transition} from "motion";
import {DesktopNavigationHeader} from "@/components/navigation/desktop/DesktopNavigationHeader";
import {Panel} from "@/components/navigation/panel/Panel";
import {ColorToCSS} from "@/components/ui/utils";
import {DesktopNavigationLinks} from "@/components/navigation/desktop/DesktopNavigationLinks";

export const DESKTOP_NAVIGATION_EXPAND_TRANSITION: Transition = { type: "spring", stiffness: 600, damping: 40 }

export function DesktopNavigation({ children }: { children: ReactNode }) {
    const { expanded, panel, panelOpened } = useNavigation();

    return (
        <motion.div>
            <motion.div
                style={{
                    position: "fixed",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: 100,
                    display: "flex",
                    zIndex: 1000,
                }}
                animate={expanded ? "expanded" : (panelOpened ? "panel" : "reduced")}
                variants={{
                    expanded: {
                        width: 400,
                    },
                    panel: {
                        width: 500,
                    }
                }}
                transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
            >
                <motion.div
                    style={{
                        width: 100,
                        borderWidth: 0,
                        borderRightWidth: 1,
                        borderColor: "#FFF0",
                        borderStyle: "solid",
                    }}
                    variants={{
                        reduced: { width: 100, borderColor: "#FFF0", transition: { borderColor: { delay: 0.4 } }, },
                        panel: { width: 100, borderColor: "#FFF2" },
                        expanded: { width: 400, borderColor: "#FFF0" },
                    }}
                    transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                >
                    <DesktopNavigationHeader />
                    <DesktopNavigationLinks />
                </motion.div>
                <AnimatePresence>
                    {panelOpened && panel && (
                        <motion.div
                            style={{
                                overflow: "hidden",
                                backgroundColor: ColorToCSS("background"),
                                borderWidth: 0,
                                borderRightWidth: 1,
                                borderColor: "#FFF0",
                                borderStyle: "solid",
                                boxShadow: "20px 0px 10px #0005"
                            }}
                            initial={{ width: 0, borderColor: "#FFF0" }}
                            animate={{ width: 400, borderColor: "#FFF2" }}
                            exit={{
                                width: 0,
                                borderColor: "#FFF0",
                                transition: { borderColor: { delay: 0.2 } },
                            }}
                            transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                        >
                            <div style={{ width: 400, minWidth: 400 }}>
                                <Panel panelId={panel}/>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
            <motion.div
                style={{
                    marginLeft: 100,
                    display: "flex",
                    flexDirection: "column",
                    paddingTop: 10,
                }}
                animate={expanded ? "expanded" : undefined}
                variants={{
                    expanded: {
                        marginLeft: 400,
                    }
                }}
                transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                className={"nav-centering"}
            >
                {children}
            </motion.div>
        </motion.div>
    )
}