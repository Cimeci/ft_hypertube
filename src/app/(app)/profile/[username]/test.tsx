"use client";
import {useMutation, useQuery} from "@apollo/client/react";
import {GET_USER_PROFILE} from "@/graphql/query/generated/GetUserProfile";
import {Typography} from "@/components/ui/Typography";
import Stack from "@/components/ui/Stack";
import {useState} from "react";
import {UPDATE_USERNAME} from "@/graphql/query/generated/UpdateUsername";

export function Content({ username }: { username: string }) {
    const [newUsername, setNewUsername] = useState("");

    const { loading, error, data } = useQuery(GET_USER_PROFILE, {
        variables: { username: username }
    });
    const [updateUsername, { loading: mutationLoading, error: mutationError, data: mutationData }] = useMutation(UPDATE_USERNAME)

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
                    {data.getUserProfile.email !== null && (
                        <>
                            <input value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
                            {mutationData && (
                                <>
                                    <Typography>{mutationData.updateUsername.success ? "Ok" : "Fail"}</Typography>
                                    {mutationData.updateUsername.error !== null && (
                                        <Typography color={"red"}>{"Error : " + mutationData.updateUsername.error}</Typography>
                                    )}
                                    {mutationData.updateUsername.user !== null && (
                                        <Typography>{"New username : " + mutationData.updateUsername.user.username}</Typography>
                                    )}
                                </>
                            )}
                            {mutationError && (
                                <Typography color={"red"}>{mutationError.name}</Typography>
                            )}
                            <button
                                onClick={() => updateUsername({ variables: { username: newUsername } })}
                                disabled={mutationLoading}
                            >
                                {mutationLoading ? "Updating..." : "Update username"}
                            </button>
                        </>
                    )}
                </>
            )}
        </Stack>
    )
}