import { NextRequest, NextResponse } from "next/server";
import {getSession} from "@/lib/session";

export async function proxy(request: NextRequest) {
    const session = getSession();

    if(!session) return NextResponse.redirect(new URL("/auth/login", request.url));

    return NextResponse.next();
}

export const config = {
    matcher: ['/explore', '/profile'],
};