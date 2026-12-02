import {Auth} from "@/auth/betterAuth";
import {headers} from "next/headers";

export async function getSession() {
    return await Auth.api.getSession({
        headers: await headers()
    })
}