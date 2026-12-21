"use client";
import { motion } from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";

export interface SpinnerProps {
    size?: number
}

export function Spinner({ size }: SpinnerProps) {
    return (
        <svg width={size} height={size} viewBox={"0 0 24 24"} style={{ animation: "spin 1s infinite linear" }}>
            <circle
                cx={12}
                cy={12}
                r={10}
                strokeWidth={3}
                stroke={ColorToCSS("textLightTertiary")}
                strokeDasharray={`63 63`}
                fill={"none"}
            />
            <circle
                cx={12}
                cy={12}
                r={10}
                strokeWidth={3}
                stroke={ColorToCSS("primary")}
                strokeDasharray={`${63 * 0.33} 63`}
                fill={"none"}
            />
        </svg>
    )
}