import {Auth} from "@/auth/betterAuth";
import {headers} from "next/headers";
import {AuthSession} from "@/auth/types";

export async function getSession(): Promise<AuthSession | null> {
    return await Auth.api.getSession({
        headers: await headers()
    })
}