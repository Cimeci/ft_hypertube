import {prisma} from "@/lib/prisma";
import {UserModel} from "@/graphql/models/User";

export class PrismaDataSource {
    public getUserProfile(username: string, sessionUsername: string): Promise<UserModel | null> {
        return prisma.user.findUnique({
            select: {
                id: true,
                email: username === sessionUsername,
                emailVerified: username === sessionUsername,
                username: true,
                name: true,
                biography: true,
                avatarUrl: true,
                externalLink: true,
                postCount: true,
                followersCount: true,
                followingCount: true,
                createdAt: true,
                updatedAt: true
            },
            where: { username },
        });
    }
}