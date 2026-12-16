"use client";
import {IconNames, Papicons} from "@getpapillon/papicons";
import Stack from "@/components/ui/Stack";
import {AnimatePresence, motion} from "motion/react";
import {Typography} from "@/components/ui/Typography";
import {ColorToCSS} from "@/components/ui/utils";

export interface VideoActionButtonProps {
    icon: IconNames | null;
    active?: boolean;
    onClick?: () => void;
    counter?: number | null;
}

const MotionPapicons = motion.create(Papicons);

export function VideoActionButton({icon, counter, active, onClick}: VideoActionButtonProps) {
    const formatCounter = (counter: number): string => {
        if (counter > 1000000) return `${(Math.floor(counter / 100000) / 10).toFixed(1)}M`;
        if (counter > 1000) return `${(Math.floor(counter / 100) / 10).toFixed(1)}K`;
        return `${counter}`;
    }

    return (
        <Stack direction={"vertical"} vAlign={"center"} gap={6} width={50}>
            <motion.button
                style={{
                    width: 50,
                    height: 50,
                    border: "none",
                    borderRadius: "100%",
                    backgroundColor: active ? `rgb(from ${ColorToCSS("primary")} r g b / 20%)` : ColorToCSS("lightTertiary"),
                    color: active ? ColorToCSS("primary") : ColorToCSS("textLightSecondary"),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    outline: `0px solid ${ColorToCSS("primary")}00`,
                    outlineOffset: "0px",
                    transitionProperty: "background-color, color",
                    transitionDuration: ".1s",
                    transitionTimingFunction: "ease-in-out",
                    pointerEvents: icon === null ? "none" : "auto",
                }}
                whileTap={"tap"}
                whileFocus={{
                    outline: `2px solid ${ColorToCSS("primary")}`,
                    outlineOffset: "2px",
                    transition: { duration: 0.1 },
                }}
                variants={{
                    tap: { scale: 0.9 },
                }}
                transition={{ type: "spring", stiffness: 600, damping: 18 }}
                onClick={onClick}
            >
                <AnimatePresence initial={false}>
                    {icon !== null && (
                        <MotionPapicons
                            key={"icon"}
                            name={icon}
                            size={28}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            variants={{
                                tap: {
                                    scale: 0.9,
                                    transition: { type: "spring", stiffness: 600, damping: 18 }
                                },
                            }}
                            transition={{ type: "spring", stiffness: 600, damping: 30 }}
                        />
                    )}
                </AnimatePresence>
            </motion.button>
            {counter !== undefined &&
                <Typography variant={"counterSmall"} color={"textLightSecondary"} skeleton={counter === null} selectable={false}>
                    {formatCounter(counter ?? 1000)}
                </Typography>
            }

        </Stack>
    )
}