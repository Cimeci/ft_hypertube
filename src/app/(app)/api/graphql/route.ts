import { startServerAndCreateNextHandler } from "@as-integrations/next";
import type { NextRequest } from "next/server";
import {graphqlServer} from "@/lib/graphql";


const handler = startServerAndCreateNextHandler<NextRequest>(graphqlServer);

export async function GET(req: NextRequest) {
    return handler(req);
}

export async function POST(req: NextRequest) {
    return handler(req);
}