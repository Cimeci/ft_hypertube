import {PrismaUserDataSource} from "@/graphql/dataSources/prisma/user";

export class PrismaDataSource {
    user: PrismaUserDataSource;

    constructor() {
        this.user = new PrismaUserDataSource();
    }
}