import {redirect} from "next/navigation";
import {getSession} from "@/lib/session";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ user_tag: string }> }
) {
    const { user_tag } = await params;

    if (user_tag === "me") {
        const session = await getSession();
        if (!session) redirect("/auth/login");
        redirect(`/profile/@${session.user.username}`)
    }

    redirect(`/profile/${user_tag}`);
}