import { startServerAndCreateNextHandler } from "@as-integrations/next";
import type { NextRequest } from "next/server";
import {graphqlServer} from "@/lib/graphql";
import {PrismaDataSource} from "@/graphql/dataSources/prisma";
import {getSession} from "@/lib/session";
import {GQLContext} from "@/graphql/context";
import {ArchiveOrgDataSource} from "@/graphql/dataSources/archive_org";


const handler = startServerAndCreateNextHandler<NextRequest, GQLContext>(graphqlServer, {
    context: async () => ({
        dataSources: {
            prisma: new PrismaDataSource(),
            archiveOrg: new ArchiveOrgDataSource(),
        },
        session: await getSession(),
    }),
});

export async function GET(req: NextRequest) { return handler(req); }
export async function POST(req: NextRequest) { return handler(req); }