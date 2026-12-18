import Stack from "@/components/ui/Stack";
import {ProfileActionButton} from "@/components/profile/ProfileActionButton";
import useUser from "@/components/UserProvider";

export interface ProfileActionsProps {
    data: {
        isCurrentUser: boolean,
        following: boolean,
    } | null,
    onClickFollow?: () => void,
}

export function ProfileActions({ data, onClickFollow }: ProfileActionsProps) {
    const user = useUser();

    return (
        <Stack direction={"horizontal"} gap={10}>
            {(data?.isCurrentUser ?? true) ? (
                <ProfileActionButton skeleton={data === null}>Edit profile</ProfileActionButton>
            ) : (
                <ProfileActionButton skeleton={data === null} primary={!data?.following} onClick={onClickFollow}>
                    {(data?.following) ? "Following" : "Follow"}
                </ProfileActionButton>
            )}
            <ProfileActionButton
                skeleton={data === null}
                onClick={() => user.logout()}
            >
                Logout
            </ProfileActionButton>
        </Stack>
    )
}