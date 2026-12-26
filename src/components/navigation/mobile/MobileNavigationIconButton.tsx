import {IconNames, Papicons} from "@getpapillon/papicons";
import { motion } from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";

export interface MobileNavigationIconButtonProps {
    icon: IconNames;
    onPress?: () => void;
}

export function MobileNavigationIconButton({ icon, onPress}: MobileNavigationIconButtonProps) {
    return (
        <motion.button
            style={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: "none",
                backgroundColor: "transparent",
                color: ColorToCSS("textLightSecondary"),
            }}
            onClick={onPress}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 700, damping: 20 }}
        >
            <Papicons name={icon} size={24} />
        </motion.button>
    )
}