"use client";
import {useMemo, useState} from "react";
import {SearchInput} from "@/components/search/SearchInput";
import {useSearchParams} from "next/navigation";
import {SearchTypeButton} from "@/components/search/SearchTypeButton";

export interface SearchPageHeaderProps {
    query: string;
}

export enum SearchType {
    TOP = "top",
    VIDEOS = "videos",
    USERS = "users",
    PLAYLISTS = "playlists",
    HASHTAGS = "hashtags",
}

export function SearchPageHeader({ query }: SearchPageHeaderProps) {
    const params = useSearchParams();

    const activeType = useMemo((): SearchType => {
        const type = params.get("t");
        return Object.values(SearchType).includes(type as SearchType)
            ? (type as SearchType)
            : SearchType.TOP;
    }, [params]);

    const [searchQuery, setSearchQuery] = useState(query);

    return (
        <div style={{width: "100%"}}>
            <SearchInput
                onChange={(e) => setSearchQuery(e.target.value)}
                value={searchQuery}
            />
            <div
                style={{
                    width: "calc(100% + 40px)",
                    display: "flex",
                    gap: 10,
                    overflow: "scroll",
                    scrollbarWidth: "none",
                    margin: "0 -20px",
                    padding: "15px 20px",
                }}
            >
                {Object.values(SearchType).map((type) => (
                    <SearchTypeButton key={type} active={type === activeType}>
                        {type}
                    </SearchTypeButton>
                ))}
            </div>
        </div>
    )
}