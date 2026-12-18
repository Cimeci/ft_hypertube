import Stack from "@/components/ui/Stack";
import {Mallo} from "@/components/Mallo";
import {Typography} from "@/components/ui/Typography";

export function ProfileNotFound() {
    return (
        <Stack
            flex={1}
            hAlign={"center"}
            vAlign={"center"}
            padding={30}
            gap={25}
        >
            <Mallo mallo={"grimace"} size={120} />
            <Stack vAlign={"center"} gap={5}>
                <Typography
                    variant={"title2"}
                    align={"center"}
                >
                    This profile does not exist.
                </Typography>
                <Typography color={"textLightSecondary"} align={"center"}>
                    Either it&#39;s gone, or it&#39;s playing hide and seek really well.
                </Typography>
            </Stack>
        </Stack>
    )
}