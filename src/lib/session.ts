import {Auth} from "@/auth/betterAuth";
import {headers} from "next/headers";

export type AuthSession = typeof Auth.$Infer.Session;

export async function getSession(): Promise<AuthSession | null> {
    return await Auth.api.getSession({
        headers: await headers()
    })
}