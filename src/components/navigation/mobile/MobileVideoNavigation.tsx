import {IconNames} from "@getpapillon/papicons";
import {Avatar} from "@/components/Avatar";
import useUser from "@/components/UserProvider";
import {MobileNavigationIconButton} from "@/components/navigation/mobile/MobileNavigationIconButton";
import Stack from "@/components/ui/Stack";
import {MobileNavigationVideoTabs} from "@/components/navigation/mobile/MobileNavigationVideoTabs";
import {ColorToCSS} from "@/components/ui/utils";
import {MotionLink} from "@/components/motion";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export const MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP = 70;

export function MobileVideoNavigation() {
    const { openPanel } = useNavigation();
    const { user } = useUser();

    return (
        <nav
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                height: MOBILE_VIDEO_NAVIGATION_SAFEAREA_TOP,
                background: ColorToCSS("gradientBackgroundBottom"),
                padding: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                zIndex: 1000,
            }}
        >
            <MobileNavigationVideoTabs/>
            <Stack direction={"horizontal"} gap={10}>
                <Stack direction={"horizontal"} gap={0}>
                    <MobileNavigationIconButton icon={IconNames.Search} onPress={() => openPanel("search")} />
                    <MobileNavigationIconButton icon={IconNames.TextBubble2} onPress={() => openPanel("activity")} />
                </Stack>
                <MotionLink
                    href={"/u/me"}
                    style={{
                        width: 40,
                        height: 40,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 25,
                    }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 700, damping: 20 }}
                >
                    <Avatar
                        src={user?.image ?? null}
                        alt={user?.name ?? null}
                        size={30}
                        interactive={false}
                    />
                </MotionLink>
            </Stack>
        </nav>
    )
}