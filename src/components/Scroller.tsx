import {ReactNode, useEffect, useRef, useState} from "react";
import { motion, MotionStyle, useScroll, useTransform } from "framer-motion";

const ease = (t: number) => t * t * (3 - 2 * t); // EASE IN OUT

const fadeStops = (size: number, side: "left" | "right", steps = 12) => {
    const stops: string[] = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = (side === "left" ? ease(t) : 1 - ease(t)).toFixed(3);
        const pos = side === "left"
            ? `${(t * size).toFixed(2)}px`
            : `calc(100% - ${((1 - t) * size).toFixed(2)}px)`;
        stops.push(`rgba(0,0,0,${a}) ${pos}`);
    }
    return stops;
};

const generateMask = (start: number, end: number, steps = 12) =>
    `linear-gradient(to right, ${[
        ...fadeStops(start, "left", steps),
        ...fadeStops(end, "right", steps),
    ].join(", ")})`;

export function Scroller({ children }: { children: ReactNode }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerScrollWidth, setContainerScrollWidth] = useState(100);

    const { scrollX } = useScroll({ container: containerRef });

    const start = useTransform(scrollX, [0, 100], [20, 120]);
    const end = useTransform(scrollX, [containerScrollWidth - 100, containerScrollWidth], [120, 20]);
    const maskImage = useTransform([start, end], ([s, e]) => generateMask(s, e));

    useEffect(() => {
        if (containerRef.current === null) return;
        setContainerScrollWidth(containerRef.current.scrollWidth - containerRef.current.clientWidth);
    }, [containerRef]);

    const containerStyle: MotionStyle = {
        position: "relative",
        width: "100%",
        maskImage,
        WebkitMaskImage: maskImage,
        overflowX: "scroll",
        overflowY: "hidden",
        padding: 20,
        display: "flex",
        gap: 10,
        scrollbarWidth: "none",
    };

    return (
        <motion.div
            ref={containerRef}
            style={containerStyle}
            onWheel={(e) => e.preventDefault()}
        >
            {children}
        </motion.div>
    );
}