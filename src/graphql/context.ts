import {PrismaDataSource} from "@/graphql/dataSources/prisma";
import {AuthSession} from "@/lib/session";

export type GQLContext = {
    dataSources: {
        prisma: PrismaDataSource
    },
    session: AuthSession | null
}