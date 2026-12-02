import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { Auth } from "@/auth/betterAuth";

export async function proxy(request: NextRequest) {
    const session = await Auth.api.getSession({
        headers: await headers()
    })

    if(!session) return NextResponse.redirect(new URL("/auth/login", request.url));

    return NextResponse.next();
}

export const config = {
    matcher: ['/explore', '/profile'],
};