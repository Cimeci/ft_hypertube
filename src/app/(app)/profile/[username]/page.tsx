import {notFound} from "next/navigation";
import {Content} from "@/app/(app)/profile/[username]/content";

export default async function ProfilePage({params}: { params: Promise<{username: string}>}) {
    const { username: username_encoded } = await params;
    const username = decodeURIComponent(username_encoded);

    if (!username.match(/^@[A-Za-z0-9]+$/)) notFound();

    return (
        <Content username={username.slice(1)} />
    )
}