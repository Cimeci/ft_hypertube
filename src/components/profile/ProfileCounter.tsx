import Stack from "@/components/ui/Stack";
import {Typography} from "@/components/ui/Typography";
import {ColorToCSS} from "@/components/ui/utils";
import {formatCounter} from "@/utils/number";

export interface ProfileCounterProps {
    data: {
        postCount: number;
        followersCount: number;
        followingCount: number;
    } | null;
}

function Counter({name, count, skeleton, last = false }: { name: string; count: number; skeleton: boolean, last?: boolean }) {
    return (
        <Stack
            flex
            padding={[10, 5]}
            gap={0}
            vAlign={"center"}
            style={{
                borderRight: last ? undefined : `2px solid ${ColorToCSS("borderLight")}`
            }}
        >
            <Typography
                variant={"accountCounterNumber"}
                color={"textLightSecondary"}
                skeleton={skeleton}
                selectable={false}
            >
                {formatCounter(count)}
            </Typography>
            <Typography
                variant={"accountCounterCaption"}
                color={"textLightTertiary"}
                skeleton={skeleton}
                selectable={false}
            >
                {name}
            </Typography>
        </Stack>
    )
}

export function ProfileCounter({ data }: ProfileCounterProps) {

    return (
        <Stack
            direction={"horizontal"}
            gap={0}
        >
            <Counter name={"posts"} count={data?.postCount ?? 100} skeleton={data === null}/>
            <Counter name={"followers"} count={data?.followersCount ?? 100000 } skeleton={data === null}/>
            <Counter name={"followings"} count={data?.followingCount ?? 100} skeleton={data === null} last/>
        </Stack>
    )
}