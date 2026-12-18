import {redirect} from "next/navigation";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ user_tag: string }> }
) {
    const { user_tag } = await params;

    redirect(`/profile/${user_tag}`);
}