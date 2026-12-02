import Stack from "@/components/ui/Stack";
import {notFound} from "next/navigation";
import {Typography} from "@/components/ui/Typography";
import {getUserByUsername} from "@/database/user";
import {updateName} from "@/api/user";

export default async function ProfilePage({params}: { params: Promise<{username: string}>}) {
    const { username: username_encoded } = await params;
    const username = decodeURIComponent(username_encoded);

    if (!username.match(/^@[A-Za-z0-9]+$/)) notFound();

    const user = await getUserByUsername(username.slice(1));
    if (!user) notFound();

    const onFormUpdateName = async (formData: FormData) => {
        "use server";
        const name = formData.get("name");
        if (typeof name !== "string" || !name.trim()) return;
        await updateName(name.trim());
    };

    return (
        <Stack padding={30}>
            <img src={user.image ?? "/images/default-profile.png"} alt={user.username} width={100} height={100} />
            <Typography variant="title">{user.name ?? "No name"}</Typography>
            <Typography variant="body">{user.biography ?? "No bio"}</Typography>
            <Typography>{user.username}</Typography>

            <form action={onFormUpdateName}>
                <input name="name" type="text" defaultValue={user.name ?? ""} />
                <button type="submit">Save</button>
            </form>

        </Stack>
    )
}