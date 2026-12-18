import Stack from "@/components/ui/Stack";
import {Avatar} from "@/components/Avatar";
import {Typography} from "@/components/ui/Typography";

export interface ProfileHeaderProps {
    data: {
        avatarUrl: string | null;
        name: string | null;
        username: string;
    } | null
}

export function ProfileHeader({ data }: ProfileHeaderProps) {
    return (
        <Stack direction={"horizontal"} gap={20} vAlign={"center"}>
            <Avatar
                src={data?.avatarUrl ?? null}
                alt={data?.name ?? data?.username ?? null}
                size={80}
            />
            <Stack gap={0}>
                <Typography
                    variant={"accountHeaderName"}
                    skeleton={data === null}
                >
                    {data?.name ?? data?.username ?? "Jonh Doe"}
                </Typography>
                <Typography
                    variant={"accountHeaderUsername"}
                    color={"textLightSecondary"}
                    skeleton={data === null}
                >
                    {`@${data?.username ?? "jonh.doe"}`}
                </Typography>
            </Stack>
        </Stack>
    )
}