import { motion } from "motion/react";
import {DesktopNavigationLink} from "@/components/navigation/desktop/DesktopNavigationLink";
import {IconNames} from "@getpapillon/papicons";
import {useNavigation} from "@/components/navigation/NavigationProvider";
import {Avatar} from "@/components/Avatar";
import useUser from "@/components/UserProvider";
import {KeyboardShortcut} from "@/components/KeyboardShortcut";
import {usePathname} from "next/navigation";
import {ColorToCSS} from "@/components/ui/utils";

export function DesktopNavigationLinks() {
    const { expanded, openPanel, panel, panelOpened } = useNavigation();
    const { user } = useUser();
    const pathname = usePathname();

    const activityOpened = panel === "activity" && panelOpened;
    const userActive = pathname === `/profile/@${user?.username ?? ""}` && !panelOpened;

    return (
        <motion.div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                padding: "0px 30px",
            }}
            initial={false}
            animate={expanded ? "expanded" : "collapse"}
            variants={{ collapse: { padding: "0px 25px" } }}
        >
            <DesktopNavigationLink
                icon={IconNames.Home2}
                name={"Popular"}
                href={"/popular"}
                active={pathname === "/popular" && !panelOpened}
            />
            <DesktopNavigationLink
                icon={IconNames.Compass}
                name={"Explore"}
                href={"/explore"}
                active={pathname.startsWith("/explore") && !panelOpened}
            />
            <DesktopNavigationLink
                icon={IconNames.User}
                name={"Following"}
                href={"/following"}
                active={pathname === "/following" && !panelOpened}
            />
            <KeyboardShortcut keyboardKey={"a"} ctrl onShortcut={() => openPanel("activity")}>
                <DesktopNavigationLink
                    icon={IconNames.TextBubble2}
                    name={"Activity"}
                    onClick={() => openPanel("activity")}
                    active={activityOpened}
                />
            </KeyboardShortcut>
            <DesktopNavigationLink
                avatar={(
                    <Avatar
                        src={user?.image ?? null}
                        alt={user?.name ?? null}
                        size={28}
                        interactive={false}
                        style={{
                            outlineWidth: 2,
                            outlineStyle: "solid",
                            outlineColor: (userActive && !expanded) ? ColorToCSS("primary") : "transparent",
                            outlineOffset: (userActive && !expanded) ? 2 : 0,
                            transitionProperty: "outline-offset outline-color",
                            transition: ".2s"
                        }}
                    />
                )}
                name={"You"}
                href={"/u/me"}
                active={pathname === `/profile/@${user?.username ?? ""}` && !activityOpened}
            />
        </motion.div>
    )
}