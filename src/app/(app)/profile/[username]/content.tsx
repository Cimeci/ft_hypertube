"use client";
import {useQuery} from "@apollo/client/react";
import {GET_USER_PROFILE} from "@/graphql/query/generated/GetUserProfile";
import Stack from "@/components/ui/Stack";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { Error } from "@/components/Error";
import {ProfileNotFound} from "@/components/profile/ProfileNotFound";
import {ProfileCounter} from "@/components/profile/ProfileCounter";
import Tabs, {Tab} from "@/components/ui/Tabs";
import {ProfileActions} from "@/components/profile/ProfileActions";
import {IconNames} from "@getpapillon/papicons";
import {Maintenance} from "@/components/Maintenance";
import ProfileLink from "@/components/profile/ProfileLink";
import {ProfileDescription} from "@/components/profile/ProfileBiography";

export function Content({ username }: { username: string }) {
    const { loading, error, data } = useQuery(GET_USER_PROFILE, {
        variables: { username: username },
    });
    const { getUserProfile: profile } = data ?? { getUserProfile: null };

    if (error) return <Error />
    if (!loading && profile === null) return <ProfileNotFound />
    return (
        <Stack maxWidth={1200} gap={0}>
            <Stack gap={20} padding={20}>
                <ProfileHeader
                    data={loading ? null : profile}
                />
                <ProfileCounter
                    data={loading ? null : ({postCount: 1390, followersCount: 17923, followingCount: 32})}
                />
                <Stack gap={10}>
                    <ProfileDescription skeleton={loading} biography={profile?.biography ?? null}/>
                    <ProfileLink skeleton={loading} link={profile?.externalLink ?? null}/>
                </Stack>

                <ProfileActions
                    data={(loading || profile === null) ? null : {
                        isCurrentUser: profile.email !== null,
                        following: false,
                    }}
                />
            </Stack>
            <Tabs>
                <Tab icon={IconNames.VerticalGrid} id={"videos"}>
                    <Maintenance />
                </Tab>
                <Tab icon={IconNames.Playlist} id={"playlist"}>
                    <Maintenance />
                </Tab>
                <Tab icon={IconNames.Heart} id={"likes"}>
                    <Maintenance />
                </Tab>
            </Tabs>
        </Stack>
    )
}