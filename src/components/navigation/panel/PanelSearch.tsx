import {Typography} from "@/components/ui/Typography";
import Stack from "@/components/ui/Stack";
import {PanelCloseButton} from "@/components/navigation/panel/PanelCloseButton";
import {SearchInput} from "@/components/search/SearchInput";
import {useState} from "react";
import {useQuery} from "@apollo/client/react";
import {GET_SEARCH_SUGGESTIONS} from "@/graphql/query/generated/GetSearchSuggestions";
import {SearchSuggestion} from "@/components/search/SearchSuggestion";

export function PanelSearch() {
    const [currentSearch, setCurrentSearch] = useState("");

    const { loading, data, error } = useQuery(GET_SEARCH_SUGGESTIONS, {
        variables: {
            search: currentSearch,
        }
    })

    return (
        <Stack padding={20} gap={20}>
            <Stack direction={"horizontal"} gap={"auto"} vAlign={"center"}>
                <Typography variant={"panelTitle"}>Search</Typography>
                <PanelCloseButton/>
            </Stack>
            <SearchInput
                value={currentSearch}
                onChange={(e) => setCurrentSearch(e.target.value)}
            />
            <Stack width={"100%"} gap={5}>
                {Array(8).fill(0).map((_, i) => {
                    if (!loading && (data?.getSearchSuggestion.length ?? -1) < i + 1) return null;
                    return <SearchSuggestion
                        type={"trending"}
                        text={loading ? null : (data && data?.getSearchSuggestion.length > i ? data.getSearchSuggestion[i] : null)}
                        key={i}
                    />
                })}
                {error && <Typography>{error.name}</Typography>}
            </Stack>
        </Stack>
    )
}