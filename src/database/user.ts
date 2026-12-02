import {prisma} from "@/lib/prisma";
import { Prisma } from "@/database/prisma/generated/client";

export async function isUsernameExist(username: string): Promise<boolean> {
    return (await prisma.user.count({
        where: { username }
    }) > 0);
}

export async function getUserByUsername(username: string): Promise<Prisma.UserGetPayload<Prisma.UserDefaultArgs> | null> {
    return await prisma.user.findUnique({
        where: {
            username: username
        }
    });
}

export async function updateUserByUsername(username: string, data: Partial<Prisma.UserUpdateInput>): Promise<Prisma.UserGetPayload<Prisma.UserDefaultArgs> | null> {
    return await prisma.user.update({
        where: {
            username: username
        },
        data
    });
}