"use client";
import {Typography} from "@/components/ui/Typography";
import {CSSProperties, useLayoutEffect, useRef, useState} from "react";
import Stack from "@/components/ui/Stack";
import {AnimatePresence, motion} from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";
import {MENTION_REGEX} from "@/lib/username";
import {MotionLink} from "@/components/motion";

export interface ProfileDescriptionProps {
    biography: string | null;
    skeleton: boolean;
}

function SkeletonLine({width}: { width: `${number}%` }) {
    return (
        <div
            style={{
                height: "0.8rem",
                width: width,
                position: "relative",
                borderRadius: 20,
                margin: "0.1rem 0",
            }}
            className={"skeleton"}
        />
    )
}

function DetailButton({ text, click, style }: { text: string, click?: () => void, style?: CSSProperties }) {
    return (
        <motion.button
            style={{
                height: "1.1rem",
                fontSize: "1rem",
                fontWeight: 500,
                border: "none",
                backgroundColor: "transparent",
                color: ColorToCSS("primary"),
                ...style,
            }}
            onClick={click}
            whileTap={"tap"}
        >
            <motion.span
                style={{ display: "flex" }}
                variants={{
                    tap: {
                        scale: 0.95,
                    }
                }}
                transition={{ type: "spring", stiffness: 1200, damping: 20 }}
            >
                {text}
            </motion.span>
        </motion.button>
    )
}

const CSS_GRADIENT = "linear-gradient(90deg, rgb(0% 0% 0% / 0) 0%, rgb(0% 0% 0% / 0.2275238037109375) 6.25%, rgb(0% 0% 0% / 0.413818359375) 12.5%, rgb(0% 0% 0% / 0.5641937255859375) 18.75%, rgb(0% 0% 0% / 0.68359375) 25%, rgb(0% 0% 0% / 0.7765960693359375) 31.25%, rgb(0% 0% 0% / 0.847412109375) 37.5%, rgb(0% 0% 0% / 0.8998870849609375) 43.75%, rgb(0% 0% 0% / 0.9375) 50%, rgb(0% 0% 0% / 0.9633636474609375) 56.25%, rgb(0% 0% 0% / 0.980224609375) 62.5%, rgb(0% 0% 0% / 0.9904632568359375) 68.75%, rgb(0% 0% 0% / 0.99609375) 75%, rgb(0% 0% 0% / 0.9987640380859375) 81.25%, rgb(0% 0% 0% / 0.999755859375) 87.5%, rgb(0% 0% 0% / 0.9999847412109375) 93.75%, rgb(0% 0% 0%) 100% )"

export function ProfileDescription({biography, skeleton}: ProfileDescriptionProps) {
    const ref = useRef<HTMLParagraphElement>(null);

    const [isOverflowing, setIsOverflowing] = useState(false);
    const [seeMore, setSeeMore] = useState(false);

    function renderBiography(text: string) {
        const parts = text.split(MENTION_REGEX)

        return parts.map((part, i) =>
            i % 2 === 1 ? (
                <MotionLink
                    key={i}
                    href={`/u/@${part}`}
                    style={{
                        color: ColorToCSS("primary"),
                        fontWeight: 500,
                        textDecoration: "none",
                        display: "inline-flex",
                        padding: "2px 3px",
                        borderRadius: 8,
                        margin: "0px -3px",
                        background: `rgb(from ${ColorToCSS("primary")} r g b / 0%)`,
                        borderColor: `rgb(from ${ColorToCSS("primary")} r g b / 0%)`,
                        borderWidth: 1,
                        borderStyle: "solid",
                    }}
                    whileHover={{
                        background: `rgb(from ${ColorToCSS("primary")} r g b / 20%)`,
                        borderColor: `rgb(from ${ColorToCSS("primary")} r g b / 20%)`,
                    }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 1200, damping: 60 }}
                >
                    @{part}
                </MotionLink>
            ) : (
                part
            )
        )
    }

    useLayoutEffect(() => {
        const el = ref.current;
        console.log(el)
        if (!el) return;

        const check = () => setIsOverflowing(el.scrollHeight > el.clientHeight + 1);

        check();
        const ro = new ResizeObserver(check);
        ro.observe(el);
        return () => ro.disconnect();
    }, [biography, skeleton]);

    if (!skeleton && biography === null) return null;
    return (
        <Stack gap={2} style={{position: "relative"}}>
            <AnimatePresence initial={false} mode={"popLayout"}>
                {skeleton ? (
                    <motion.div
                        key={"skeleton"}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                        }}
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                    >
                        <SkeletonLine width={"100%"}/>
                        <SkeletonLine width={"70%"}/>
                        <SkeletonLine width={"30%"}/>
                    </motion.div>
                ) : (
                    <Typography
                        ref={ref}
                        key={"biography"}
                        skeleton={skeleton}
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        lineLimit={seeMore ? undefined : 3}
                        color={"lightSecondary"}
                        selectable={false}
                    >
                        <span>{renderBiography(biography ?? "")}</span>
                    </Typography>
                )}
            </AnimatePresence>
            {isOverflowing && (
                <DetailButton
                    text={"See more"}
                    click={() => setSeeMore(true)}
                    style={{
                        position: "absolute",
                        right: 0,
                        bottom: 0,
                        padding: "0 20px 0 40px",
                        background: CSS_GRADIENT,
                    }}
                />
            )}
            {seeMore && (
                <DetailButton
                    text={"See less"}
                    click={() => setSeeMore(false)}
                    style={{
                        padding: 0,
                        marginTop: 5,
                        width: "fit-content"
                    }}
                />
            )}
        </Stack>
    )
}