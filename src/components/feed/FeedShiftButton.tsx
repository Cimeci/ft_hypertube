import {IconNames, Papicons} from "@getpapillon/papicons";
import {KeyboardShortcut, KeyboardShortcutProps} from "@/components/KeyboardShortcut";
import { motion } from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";

export interface FeedShiftButtonProps {
    icon: IconNames,
    keyboardKey: KeyboardShortcutProps["keyboardKey"],
    onPress: () => void;
}

export function FeedShiftButton({ icon, keyboardKey, onPress }: FeedShiftButtonProps) {
    return (
        <KeyboardShortcut keyboardKey={keyboardKey} onShortcut={onPress}>
            <motion.button
                style={{
                    width: 45,
                    height: 45,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "none",
                    borderRadius: 200,
                    backgroundColor: ColorToCSS("lightTertiary"),
                    color: ColorToCSS("textLightSecondary"),
                }}
                whileHover={{ backgroundColor: ColorToCSS("lightTertiaryHighlighted") }}
                whileTap={{ scale: 0.9 }}
                onClick={onPress}
                transition={{
                    backgroundColor: { type: "decay", duration: 0.2 },
                    scale: { type: "spring", stiffness: 800, damping: 20 }
                }}
            >
                <Papicons name={icon} size={24} />
            </motion.button>
        </KeyboardShortcut>
    )
}