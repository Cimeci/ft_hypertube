"use client";
import {AnimatePresence, motion} from "motion/react";
import {CSSProperties, useCallback, useEffect, useState} from "react";
import {Alert} from "@getpapillon/papicons";
import {ColorToCSS} from "@/components/ui/utils";

export interface AvatarProps {
    src: string | null;
    alt: string | null;
    size?: number;
    interactive?: boolean;
    style?: CSSProperties;
}

export function Avatar({ src, alt, interactive = true, style, ...props }: AvatarProps) {
    const size = props.size ?? 28;

    const [imageBlob, setImageBlob] = useState<string | null>(null);
    const [error, setError] = useState<boolean>(false);

    const fetchImage = useCallback(async () => {
        if (!src) return null;
        const response = await fetch(src);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }, [src]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setError(false);
        fetchImage()
            .then((blob) => {
                if (imageBlob) URL.revokeObjectURL(imageBlob);
                setImageBlob(blob);
            })
            .catch(() => setError(true));
    }, [fetchImage, src]);

    const Container = interactive ? motion.button : motion.div;

    return (
        <Container
            style={{
                width: size,
                height: size,
                overflow: "hidden",
                borderRadius: "50%",
                outline: "1px solid var(--border-light)",
                outlineOffset: "-1px",
                backgroundColor: "var(--surface-light-tertiary)",
                animation: imageBlob || error ? undefined : "pulse 2s infinite",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                padding: 0,
                ...style
            }}
            whileTap={interactive ? { scale: 0.95 } : undefined}
            transition={interactive ? { type: "spring", stiffness: 800, damping: 17 } : undefined}
            disabled={!error}
            onClick={interactive ? () => {
                setError(false);
                if (imageBlob) URL.revokeObjectURL(imageBlob);
                setImageBlob(null);
                fetchImage()
                    .then(setImageBlob)
                    .catch(() => setError(true));
            } : undefined}
        >
            <AnimatePresence mode={"wait"} initial={false}>
                {imageBlob && !error && (
                    <motion.img
                        key="image"
                        src={imageBlob}
                        onError={() => setError(true)}
                        alt={alt ?? "Avatar"}
                        style={{
                            width: size,
                            height: size,
                            objectFit: "cover",
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />
                )}
                {error && (
                    <motion.div
                        key="error"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                        transition={{ type: "spring", stiffness: 800, damping: 40 }}
                    >
                        <Alert
                            size={size * 0.75}
                            color={ColorToCSS("red")}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </Container>
    )
}