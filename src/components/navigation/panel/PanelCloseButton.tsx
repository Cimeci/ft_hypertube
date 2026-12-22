import { motion } from "motion/react";
import {Cross} from "@getpapillon/papicons";
import {ColorToCSS} from "@/components/ui/utils";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export function PanelCloseButton() {
    const { closePanel } = useNavigation();

    return (
        <motion.button
            onClick={closePanel}
            style={{
                width: 40,
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                backgroundColor: ColorToCSS("lightTertiary"),
                color: ColorToCSS("textLightSecondary"),
                borderRadius: 100,
            }}
            whileHover={{
                backgroundColor: ColorToCSS("lightTertiaryHighlighted"),
            }}
            whileTap={{
                scale: 0.9,
            }}
            transition={{ type: "spring", stiffness: 1200, damping: 40 }}
        >
            <Cross size={22} />
        </motion.button>
    )
}