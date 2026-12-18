import {AnimatePresence, motion} from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";

export interface ProfileActionButtonProps {
    children: string;
    skeleton?: boolean;
    primary?: boolean;
    onClick?: () => void;
}

export function ProfileActionButton({ children, skeleton, primary, onClick }: ProfileActionButtonProps) {
    return (
        <motion.button
            style={{
                position: "relative",
                flex: 1,
                height: 45,
                border: "none",
                backgroundColor: ColorToCSS("lightTertiary"),
                color: primary ? ColorToCSS("textDark") : ColorToCSS("textLightSecondary"),
                fontFamily: "var(--font-body)",
                fontWeight: primary ? 500 : 400,
                fontSize: "1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
            }}
            onClick={onClick}
            whileTap={{
                scale: 0.96,
            }}
            transition={{ type: "spring", stiffness: 1200, damping: 20 }}
        >
            {!skeleton && (
                <>
                    <AnimatePresence>
                        {primary && (
                            <motion.span
                                style={{
                                    position: "absolute",
                                    left: -20,
                                    right: -20,
                                    aspectRatio: 1,
                                    backgroundColor: ColorToCSS("primary"),
                                    zIndex: -1,
                                    borderRadius: "100%",
                                    filter: "blur(10px)"
                                }}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ type: "spring", stiffness: 400, damping: 40 }}
                            />
                        )}
                    </AnimatePresence>
                    {children}
                </>

            )}
        </motion.button>
    )
}