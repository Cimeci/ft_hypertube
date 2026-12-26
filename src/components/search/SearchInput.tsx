import { motion } from "motion/react";
import {ColorToCSS} from "@/components/ui/utils";
import {Search} from "@getpapillon/papicons";
import {useRef, KeyboardEvent, DetailedHTMLProps, InputHTMLAttributes, useEffect} from "react";
import {useRouter} from "next/navigation";
import {useNavigation} from "@/components/navigation/NavigationProvider";

export function SearchInput(props: DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>) {
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const { closePanel } = useNavigation();

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Escape") inputRef?.current?.blur();
        if (e.key === "Enter") {
            router.push(`/search?q=${inputRef?.current?.value ?? ""}`);
            closePanel();
        }
    }

    useEffect(() => {
        inputRef.current?.focus({ preventScroll: true })
    }, [])

    return (
        <motion.div
            style={{
                width: "100%",
                height: 45,
                backgroundColor: ColorToCSS("lightTertiary"),
                borderRadius: 40,
                display: "flex",
                gap: 0,
                border: `1px solid ${ColorToCSS("borderLight")}`,
            }}
        >
            <Search size={25} style={{ margin: 10 }} color={ColorToCSS("textLightSecondary")} />
            <input
                ref={inputRef}
                type={"text"}
                autoFocus={true}
                placeholder={"Search a video..."}
                style={{
                    background: "transparent",
                    border: "none",
                    flex: 1,
                    outline: "none",
                    color: ColorToCSS("textLight"),
                    fontFamily: "var(--font-body)",
                    padding: 0,
                    fontSize: "1rem",
                }}
                onKeyDown={onKeyDown}
                {...props}
            />
        </motion.div>

    )
}