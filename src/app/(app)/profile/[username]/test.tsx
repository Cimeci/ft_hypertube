"use client";
import {useQuery} from "@apollo/client/react";
import {GET_USER_PROFILE} from "@/graphql/query/getUserProfile";
import {Typography} from "@/components/ui/Typography";
import Stack from "@/components/ui/Stack";

export function Content({ username }: { username: string }) {
    const { loading, error, data } = useQuery(GET_USER_PROFILE, {
        variables: { username }
    });

    return (
        <Stack padding={30}>
            {loading && <Typography>Loading...</Typography>}
            {error && <Typography>{error.message}</Typography>}
            {data && data.getUserProfile !== null && (
                <>
                    <img src={data.getUserProfile.avatarUrl ?? "/images/default-profile.png"} alt={data.getUserProfile.username} width={100} height={100} />
                    <Typography variant="title">{data.getUserProfile.name}</Typography>
                    <Typography variant="body">{data.getUserProfile.biography ?? "No bio"}</Typography>
                    <Typography>{data.getUserProfile.email ?? 'HIDDEN'}</Typography>
                </>
            )}
        </Stack>
    )
}