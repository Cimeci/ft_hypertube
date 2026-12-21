import {IconNames, Papicons} from "@getpapillon/papicons";
import {ReactNode} from "react";
import {MotionTransitionLink} from "@/components/motion";
import {motion} from "motion/react";
import {useNavigation} from "@/components/navigation/NavigationProvider";
import {DESKTOP_NAVIGATION_EXPAND_TRANSITION} from "@/components/navigation/desktop/DesktopNavigation";
import Stack from "@/components/ui/Stack";
import {Typography} from "@/components/ui/Typography";

export interface DesktopNavigationLinkProps {
    icon?: IconNames;
    avatar?: ReactNode;
    name: string;
    href?: string;
    onClick?: () => void;
    active?: boolean;
}

export function DesktopNavigationLink({ icon, avatar, name, href, onClick, active }: DesktopNavigationLinkProps) {
    const { expanded } = useNavigation();
    const Component = href ? MotionTransitionLink : motion.button;

    return (
        <Component
            style={{
                border: "none",
                padding: 0,
                height: 50,
                borderRadius: 10,
                backgroundColor: "#FFF0",
                overflow: "hidden",
                textDecoration: "none",
            }}
            initial={false}
            animate={expanded ? "expanded" : "collapse"}
            variants={{
                expanded: {
                    width: 340,
                },
                collapse: {
                    width: 50,
                }
            }}
            whileHover={{ background: "#FFFFFF18" }}
            whileTap={{ scale: expanded ? 0.97 : 0.9 }}
            transition={DESKTOP_NAVIGATION_EXPAND_TRANSITION}
            onClick={onClick}
            href={href}
        >
            <motion.div
                style={{
                    minWidth: 340,
                    width: 340,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "#F6F7F980",
                }}
                initial={false}
                animate={active ? "active" : "inactive"}
                variants={{
                    active: { color: "#e8ff01" }
                }}
                transition={{ duration: 0.1 }}
            >
                <Stack width={50} height={50} hAlign={"center"} vAlign={"center"}>
                    {icon && <Papicons name={icon} size={28} />}
                    {avatar && avatar}
                </Stack>
                <motion.div
                    style={{
                        transformOrigin: "center left",
                    }}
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
                    <Typography variant={"pageName"}>{name}</Typography>
                </motion.div>

            </motion.div>
        </Component>
    )

}