"use client";
import {useMutation, useQuery} from "@apollo/client/react";
import {GET_USER_PROFILE} from "@/graphql/query/generated/GetUserProfile";
import {Typography} from "@/components/ui/Typography";
import Stack from "@/components/ui/Stack";
import {useState} from "react";
import {UPDATE_USERNAME} from "@/graphql/query/generated/UpdateUsername";
import {UPDATE_NAME} from "@/graphql/query/generated/UpdateName";

export function Content({ username }: { username: string }) {
    const [newUsername, setNewUsername] = useState("");
    const [newName, setNewName] = useState("");

    const { loading, error, data } = useQuery(GET_USER_PROFILE, {
        variables: { username: username }
    });
    const [updateUsername, { loading: usernameMutationLoading, error: usernameMutationError, data: usernameMutationData }] = useMutation(UPDATE_USERNAME)
    const [updateName, { loading: nameMutationLoading, error: nameMutationError, data: nameMutationData }] = useMutation(UPDATE_NAME)

    return (
        <Stack padding={30}>
            {loading && <Typography>Loading...</Typography>}
            {error && <Typography>{error.message}</Typography>}
            {data && data.getUserProfile !== null && (
                <>
                    <img src={data.getUserProfile.avatarUrl ?? "/images/default-profile.png"} alt={data.getUserProfile.username} width={100} height={100} />
                    <Typography variant="title">{data.getUserProfile.name ?? 'NULL'}</Typography>
                    <Typography variant="body">{data.getUserProfile.biography ?? "No bio"}</Typography>
                    <Typography>{data.getUserProfile.email ?? 'HIDDEN'}</Typography>
                    {data.getUserProfile.email !== null && (
                        <>
                            <input placeholder={"username"} value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
                            {usernameMutationData && (
                                <>
                                    <Typography>{usernameMutationData.updateUsername.success ? "Ok" : "Fail"}</Typography>
                                    {usernameMutationData.updateUsername.error !== null && (
                                        <Typography color={"red"}>{"Error : " + usernameMutationData.updateUsername.error}</Typography>
                                    )}
                                    {usernameMutationData.updateUsername.user !== null && (
                                        <Typography>{"New username : " + usernameMutationData.updateUsername.user.username}</Typography>
                                    )}
                                </>
                            )}
                            {usernameMutationError && (
                                <Typography color={"red"}>{usernameMutationError.name}</Typography>
                            )}
                            <button
                                onClick={() => updateUsername({ variables: { username: newUsername } })}
                                disabled={usernameMutationLoading}
                            >
                                {usernameMutationLoading ? "Updating..." : "Update username"}
                            </button>
                        </>
                    )}
                    {data.getUserProfile.email !== null && (
                        <>
                            <input placeholder={"name"} value={newName} onChange={(e) => setNewName(e.target.value)} />
                            {nameMutationData && (
                                <>
                                    <Typography>{nameMutationData.updateName.success ? "Ok" : "Fail"}</Typography>
                                    {nameMutationData.updateName.error !== null && (
                                        <Typography color={"red"}>{"Error : " + nameMutationData.updateName.error}</Typography>
                                    )}
                                    {nameMutationData.updateName.user !== null && (
                                        <Typography>{"New name : " + nameMutationData.updateName.user.name}</Typography>
                                    )}
                                </>
                            )}
                            {nameMutationError && (
                                <Typography color={"red"}>{nameMutationError.name}</Typography>
                            )}
                            <button
                                onClick={() => updateName({ variables: { name: newName } })}
                                disabled={nameMutationLoading}
                            >
                                {nameMutationLoading ? "Updating..." : "Update name"}
                            </button>
                        </>
                    )}

                </>
            )}
        </Stack>
    )
}