"use client";
import {useCallback, useEffect, useState, UIEvent} from "react";
import {List, useListRef} from "react-window";
import {FeedItem} from "@/components/feed/FeedItem";
import Stack from "@/components/ui/Stack";
import {useNavigation} from "@/components/navigation/NavigationProvider";
import {FeedShiftButton} from "@/components/feed/FeedShiftButton";
import {IconNames} from "@getpapillon/papicons";

const repeat = (arr: Array<string>, n: number) => Array.from({ length: arr.length * n }, (_, i) => arr[i % arr.length]);
const COLORS = repeat(["red","green","blue","yellow","purple","pink"], 2500);
const ROW_PROPS = { colors: COLORS };

export function Feed() {
    const { isMobile } = useNavigation();
    const listRef = useListRef(null);

    const [windowHeight, setWindowHeight] = useState<number | null>(null);
    const [activeIndex, setActiveIndex] = useState<number>(0);

    const handleResize = useCallback(() => {
        setWindowHeight(window.innerHeight);
    }, []);

    const handleScroll = (e: UIEvent<HTMLDivElement>) => {
        const scrollTop = e.currentTarget.scrollTop;
        const height = windowHeight ?? 0;
        const margin = isMobile ? 0 : 80;

        setActiveIndex(Math.round(scrollTop / (height - margin)));
    };

    const shiftItem = useCallback((index: number) => {
        if (!listRef.current) return;
        listRef.current.scrollToRow({
            behavior: "smooth",
            index: activeIndex + index
        });
    }, [activeIndex, listRef]);

    useEffect(() => {
        (() => handleResize())();
        document.addEventListener("resize", handleResize);
        return () => document.removeEventListener("resize", handleResize);
    })

    if (!windowHeight) return null;
    return (
        <Stack direction={"horizontal"} style={{ marginTop: isMobile ? 0 : -10 }}>
            <List
                listRef={listRef}
                style={{
                    height: "100dvh",
                    maxHeight: "100dvh",
                    scrollSnapType: "y mandatory",
                    paddingTop: isMobile ? 0 : 40,
                    scrollbarWidth: "none",
                }}
                rowCount={COLORS.length}
                rowHeight={windowHeight - (isMobile ? 0 : 80)}
                rowProps={{...ROW_PROPS, activeIndex }}
                rowComponent={FeedItem}
                onScroll={handleScroll}
            />
            {!isMobile && (
                <Stack padding={[20, 20, 20, 0]} hAlign={"center"} gap={30}>
                    <FeedShiftButton
                        icon={IconNames.ChevronUp}
                        keyboardKey={"ArrowUp"}
                        onPress={() => shiftItem(-1)}
                    />
                    <FeedShiftButton
                        icon={IconNames.ChevronDown}
                        keyboardKey={"ArrowDown"}
                        onPress={() => shiftItem(1)}
                    />
                </Stack>
            )}
        </Stack>
    );
}