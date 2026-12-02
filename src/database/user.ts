import {prisma} from "@/lib/prisma";

export async function isUsernameExist(username: string): Promise<boolean> {
    return (await prisma.user.count({
        where: { username }
    }) > 0);
}