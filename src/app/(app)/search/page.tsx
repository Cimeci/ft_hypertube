"use client";
import {useSearchParams} from "next/navigation";
import Stack from "@/components/ui/Stack";
import {SearchPageHeader} from "@/components/search/SearchPageHeader";
import {Scroller} from "@/components/Scroller";
import {PlaylistSearchItem} from "@/components/playlist/PlaylistSearchItem";
import {HashtagSearchItem} from "@/components/hashtag/HashtagSearchItem";

export default function SearchPage() {
    const params = useSearchParams();
    const query = params.get("q");

    if (!query) { return null; }
    return (
        <Stack padding={20}>
            <SearchPageHeader query={query} />
            <Scroller>
                {Array(5).fill(0).map((_, i) => (
                    <PlaylistSearchItem
                        key={i}
                        covers={[
                            "/logo.png",
                            "/logo.png",
                            "/logo.png"
                        ]}
                        id={"demo"}
                        title={"My Playlist"}
                        author={"Lost Media - Testing"}
                    />
                ))}
            </Scroller>
            <Scroller>
                {Array(50).fill(0).map((_, i) => (
                    <HashtagSearchItem
                        key={i}
                        id={"tiktok"}
                        color={"pink"}
                        postCount={200}
                    />
                ))}
            </Scroller>
        </Stack>
    )
}