import {PrismaDataSource} from "@/graphql/dataSources/prisma";
import {AuthSession} from "@/lib/session";
import {ArchiveOrgDataSource} from "@/graphql/dataSources/archive_org";

export type GQLContext = {
    dataSources: {
        prisma: PrismaDataSource
        archiveOrg: ArchiveOrgDataSource
    },
    session: AuthSession | null
}