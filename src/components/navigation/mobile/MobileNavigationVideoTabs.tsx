import Stack from "@/components/ui/Stack";
import {VIDEO_TABS} from "@/components/navigation/const/VideoTabs";
import {usePathname} from "next/navigation";
import { motion } from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";
import { MotionLink } from "@/components/Motion";

export function MobileNavigationVideoTabs() {
    const pathname = usePathname();

    return (
        <Stack direction={"horizontal"} gap={10} animatedLayout>
            {VIDEO_TABS.map((tab, index) => (
                <MotionLink
                    key={index}
                    href={tab.href}
                    style={{
                        height: 50,
                        position: "relative",
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "0 3px",
                        fontSize: "1rem",
                        fontWeight: 500,
                    }}
                    whileTap={"tap"}
                    animate={tab.href === pathname ? "selected" : undefined}
                >
                    <motion.span
                        style={{ opacity: 0.5 }}
                        variants={{
                            tap: {
                                scale: 0.95,
                            },
                            selected: {
                                opacity: 1,
                            }
                        }}
                        transition={{ type: "spring", stiffness: 700, damping: 50 }}
                    >
                        {tab.name}
                    </motion.span>
                    {tab.href === pathname && (
                        <motion.span
                            layout
                            layoutId={"tab_selector"}
                            style={{
                                position: "absolute",
                                width: 10,
                                height: 2,
                                backgroundColor: ColorToCSS("primary"),
                                bottom: 10,
                                borderRadius: 10
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        />
                    )}
                </MotionLink>
            ))}
        </Stack>
    )
}