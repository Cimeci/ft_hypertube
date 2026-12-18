import {Mallo} from "@/components/Mallo";
import Stack from "@/components/ui/Stack";
import {Typography} from "@/components/ui/Typography";

export function Error() {
    return (
        <Stack
            flex={1}
            hAlign={"center"}
            vAlign={"center"}
            padding={30}
            gap={25}
        >
            <Mallo mallo={"dead"} size={120} />
            <Stack vAlign={"center"} gap={5}>
                <Typography
                    variant={"title2"}
                    align={"center"}
                >
                    Oops ! Something went wrong.
                </Typography>
                <Typography color={"textLightSecondary"} align={"center"}>
                    This wasn&#39;t supposed to happen… but here we are.
                </Typography>
            </Stack>
        </Stack>
    )
}