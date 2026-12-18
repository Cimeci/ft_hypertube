import {notFound} from "next/navigation";
import {Content} from "@/app/(app)/profile/[username]/content";
import {AT_USERNAME_VALIDITY_REGEX} from "@/lib/username";

export default async function ProfilePage({params}: { params: Promise<{username: string}>}) {
    const { username: username_encoded } = await params;
    const username = decodeURIComponent(username_encoded);

    if (!username.match(AT_USERNAME_VALIDITY_REGEX)) notFound();

    return (
        <Content username={username.slice(1)} />
    )
}