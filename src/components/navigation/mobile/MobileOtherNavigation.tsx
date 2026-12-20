import { motion, useScroll } from "motion/react";
import {MobileNavigationIconButton} from "@/components/navigation/mobile/MobileNavigationIconButton";
import {IconNames} from "@getpapillon/papicons";
import {ColorToCSS} from "@/components/ui/utils";
import { useNavigation } from "@/components/navigation/NavigationProvider";
import {usePathname, useRouter} from "next/navigation";
import {Typography} from "@/components/ui/Typography";
import {useTransform} from "framer-motion";
import {getPageName} from "@/components/navigation/const/PageName";
import {MotionStyle} from "motion";

export const MOBILE_OTHER_NAVIGATION_SAFEAREA_TOP = 60;

export function MobileOtherNavigation() {
    const pathname = usePathname();
    const router = useRouter();
    const { canGoBack } = useNavigation();
    const { scrollY } = useScroll();

    const pageName = getPageName(pathname);

    const textStyle: MotionStyle = {
        translateY: useTransform(
            scrollY,
            [20, 40],
            [5, 0]
        ),
        opacity: useTransform(
            scrollY,
            [20, 40],
            [0, 1]
        ),
    }

    return (
        <motion.nav
            style={{
                position: "fixed",
                top: 0,
                right: 0,
                left: 0,
                height: MOBILE_OTHER_NAVIGATION_SAFEAREA_TOP,
                backgroundColor: useTransform(
                    scrollY,
                    [0, 30],
                    [`rgb(from ${ColorToCSS("background")} r g b / 0%)`, `rgb(from ${ColorToCSS("background")} r g b / 100%)`]
                ),
                padding: `0 20px${canGoBack ? " 0 15px" : ""}`,
                display: "flex",
                alignItems: "center",
                gap: 5,
                borderBottomWidth: 2,
                borderBottomStyle: "solid",
                borderBottomColor: useTransform(
                    scrollY,
                    [0, 30],
                    ["rgb(from var(--color-white) r g b / 0%)", "rgb(from var(--color-white) r g b / 10%)"]
                ),
                zIndex: 100,
                overflow: "hidden",
            }}
        >
            <MobileNavigationIconButton icon={IconNames.ChevronLeft} onPress={router.back}/>
            {pageName && (
                <motion.div
                    style={textStyle}
                >
                    <Typography variant={"pageName"} style={{ marginBottom: 0, flex: 1, marginRight: 52 }} align={"center"}>
                        {pageName}
                    </Typography>
                </motion.div>
            )}
        </motion.nav>
    )
}