import {useNavigation} from "@/components/navigation/NavigationProvider";
import {AnimatePresence, motion} from "motion/react";
import Logo from "@/components/ui/Logo";
import {Search, Sidebar} from "@getpapillon/papicons";
import {DESKTOP_NAVIGATION_EXPAND_TRANSITION} from "@/components/navigation/desktop/DesktopNavigation";
import {KeyboardShortcut} from "@/components/KeyboardShortcut";
import {ColorToCSS} from "@/components/ui/utils";
import {Typography} from "@/components/ui/Typography";

export function DesktopNavigationHeader() {
    const {expanded, canExpand, toggleExpanded, openPanel, panelOpened, panel} = useNavigation();

    return (
        <motion.header
            style={{
                display: "flex",
                flexDirection: "column",
                padding: "30px 30px 25px 30px",
                gap: 15,
            }}
            initial={false}
            animate={expanded ? "expanded" : "collapse"}
            variants={{ collapse: { padding: "30px 25px 25px 25px" } }}
            transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
        >
            <KeyboardShortcut keyboardKey={"b"} ctrl onShortcut={toggleExpanded}>
                <motion.div
                    style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "right",
                        height: 50,
                    }}
                    initial={false}
                    animate={expanded ? "expanded" : "collapse"}
                    variants={{
                        expanded: { width: 340 },
                        collapse: { width: 50 },
                    }}
                    transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                >
                    <AnimatePresence initial={false}>
                        {(expanded || !canExpand) && (
                            <motion.div
                                style={{
                                    position: "absolute",
                                    left: 0,
                                }}
                                key={"logo"}
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                            >
                                <Logo width={50} />
                            </motion.div>
                        )}
                        {canExpand && (
                            <motion.button
                                key={"sidebarButton"}
                                style={{
                                    width: 50,
                                    height: 50,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    background: "#FFF0",
                                    border: "none",
                                    color: ColorToCSS("textLightSecondary"),
                                    borderRadius: 10,
                                }}
                                onClick={toggleExpanded}
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 20, opacity: 0 }}
                                whileHover={{ background: "#FFFFFF18" }}
                                whileTap={{ scale: 0.9 }}
                                transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                            >
                                <Sidebar size={28}/>
                            </motion.button>
                        )}
                    </AnimatePresence>
                </motion.div>
            </KeyboardShortcut>
            <motion.button
                style={{
                    width: "100%",
                    height: 50,
                    padding: 0,
                    borderRadius: 25,
                    color: ColorToCSS("textLightSecondary"),
                    backgroundColor: "#FFFFFF18",
                    borderWidth: 1,
                    borderStyle: "solid",
                    borderColor: ColorToCSS("borderLight"),
                    margin: -1,
                    display: "flex",
                    overflow: "hidden",
                }}
                variants={{
                    expanded: {
                        borderRadius: 25,
                        backgroundColor: "#FFFFFF18",
                        borderColor: ColorToCSS("borderLight"),
                        transition: {
                            ...DESKTOP_NAVIGATION_EXPAND_TRANSITION,
                            borderRadius: { duration: 0.1 }
                        }
                    },
                    collapse: {
                        borderRadius: 10,
                        backgroundColor: "#FFFFFF00",
                        borderColor: "transparent",
                        transition: {
                            ...DESKTOP_NAVIGATION_EXPAND_TRANSITION,
                            borderRadius: { duration: 0.2, delay: 0.2 }
                        }
                    },
                }}
                whileHover={{ backgroundColor: "#FFFFFF18" }}
                whileTap={{ scale: expanded ? 0.97 : 0.9 }}
                transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                onClick={() => openPanel("search")}
            >
                <motion.div
                    animate={panelOpened && panel === "search" && !expanded ? "active" : "inactive"}
                    style={{
                        width: 50,
                        height: 50,
                        minWidth: 50,
                        minHeight: 50,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                    variants={{
                        active: { color: "#e8ff01"}
                    }}
                    transition={{ duration: 0.1 }}
                >
                    <Search />
                </motion.div>
                <motion.div
                    style={{
                        minWidth: (340 - 50),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingRight: 13,
                        transformOrigin: "center left"
                    }}
                    initial={false}
                    animate={expanded ? "expanded" : "collapse"}
                    variants={{
                        expanded: {
                            x: 0,
                            scaleX: 1,
                            opacity: 1,
                        },
                        collapse: {
                            x: -10,
                            scaleX: 0.2,
                            opacity: 0,
                        },
                    }}
                    transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
                >
                    <Typography>Search a video</Typography>
                    <KeyboardShortcut keyboardKey={"k"} ctrl onShortcut={() => openPanel("search")}/>
                </motion.div>
            </motion.button>
        </motion.header>
    )
}