"use server";

import {getSession} from "@/lib/session";
import {updateUserByUsername} from "@/database/user";

export async function updateName(name: string) {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized");

    await updateUserByUsername(session.user.username, {name});
}