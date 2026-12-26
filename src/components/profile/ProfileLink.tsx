import {ColorToCSS} from "@/components/ui/utils";
import { Link } from "@getpapillon/papicons"
import {Typography} from "@/components/ui/Typography";
import { motion } from "motion/react";

export interface ProfileLinkProps {
    skeleton: boolean;
    link: string | null;
}

export default function ProfileLink({ skeleton, link }: ProfileLinkProps) {
    if (!skeleton && link === null) return null;
    const url = link ? new URL(link) : null;

    return (
        <motion.button
            style={{
                background: "none",
                border: "none",
                display: "flex",
                alignItems: "center",
                backgroundColor: `rgb(from ${ColorToCSS("blue")} r g b / 0%)`,
                color: ColorToCSS("blue"),
                padding: "5px 10px 5px 5px",
                margin: "-5px 0px",
                width: "fit-content",
                borderRadius: "5px",
                gap: 5,
            }}
            whileTap={{
                backgroundColor: `rgb(from ${ColorToCSS("blue")} r g b / 30%)`,
                scale: 0.98
            }}
            transition={{ type: "spring", stiffness: 1200, damping: 50 }}
            onClick={() => {
                if (link === null) return;
                window.open(link, '_blank')?.focus();
            }}
        >
            {skeleton ? (
                <span
                    className="skeleton"
                    style={{
                        width: 18,
                        height: 18,
                        borderRadius: 100,
                    }}
                />
            ) : <Link size={18} />}
            <Typography skeleton={skeleton}>{`${url?.hostname ?? "example.org"}${url?.pathname ?? ""}`}</Typography>
        </motion.button>
    )
}