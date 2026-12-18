import {prisma} from "@/lib/prisma";
import {UserModel} from "@/graphql/models/User";
import {UpdatedUserModel} from "@/graphql/models/UpdatedUser";
import {
    BIOGRAPHY_TOO_LONG_ERROR, INVALID_KEY_ERROR, INVALID_PROTOCOL_ERROR, INVALID_URL_ERROR,
    NAME_TOO_LONG_ERROR,
    NOT_LOGGED_IN_ERROR,
    UNKNOWN_ERROR,
    UPDATE_ERROR,
    USERNAME_ALREADY_TAKEN_ERROR
} from "@/graphql/constant/errors";
import {checkUsernameValidity} from "@/lib/username";
import {Prisma} from "@/database/prisma/generated/client";
import {AVATAR_MAX_SIZE, AVATAR_SUPPORTED_CONTENT_TYPES, BUCKETS_NAME, headObject} from "@/lib/s3";

export class PrismaUserDataSource {
    public getUserProfile(username: string, sessionUsername: string, sessionId?: string): Promise<UserModel | null> {
        if (!sessionId) throw new Error("Not logged in");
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
            where: {username},
        });
    }

    public async updateUsername(username: string, sessionId?: string): Promise<UpdatedUserModel> {
        if (!sessionId) return {...NOT_LOGGED_IN_ERROR, user: null}
        try {
            checkUsernameValidity(username);
        } catch (err) {
            return {...UPDATE_ERROR((err as Error).message), user: null}
        }
        try {
            const user = await prisma.user.update({
                where: {id: sessionId},
                data: {username}
            });

            return {success: true, user}
        } catch (err) {
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002")
                return {...USERNAME_ALREADY_TAKEN_ERROR, user: null}
            return {...UNKNOWN_ERROR, user: null}
        }
    }

    public async updateName(name?: string | null, sessionId?: string): Promise<UpdatedUserModel> {
        if (!sessionId) return {...NOT_LOGGED_IN_ERROR, user: null}
        if ((name?.length ?? 0) > 64) return {...NAME_TOO_LONG_ERROR, user: null}

        try {
            const user = await prisma.user.update({
                where: {id: sessionId},
                data: {name}
            });

            return {success: true, user}
        } catch {
            return {...UNKNOWN_ERROR, user: null}
        }
    }

    public async updateBiography(biography?: string | null, sessionId?: string): Promise<UpdatedUserModel> {
        if (!sessionId) return {...NOT_LOGGED_IN_ERROR, user: null}
        if ((biography?.length ?? 0) > 512) return {...BIOGRAPHY_TOO_LONG_ERROR, user: null}

        try {
            const user = await prisma.user.update({
                where: {id: sessionId},
                data: {biography}
            });

            return {success: true, user}
        } catch {
            return {...UNKNOWN_ERROR, user: null}
        }
    }

    public async updateExternalLink(newUrl?: string | null, sessionId?: string): Promise<UpdatedUserModel> {
        if (!sessionId) return {...NOT_LOGGED_IN_ERROR, user: null}
        if (newUrl !== undefined && newUrl !== null) {
            try {
                const url = new URL(newUrl);
                if (url.protocol !== "https:") return {...INVALID_PROTOCOL_ERROR, user: null}
                if (url.hostname.lastIndexOf(".") === -1) return {...INVALID_URL_ERROR, user: null}
            } catch {
                return {...INVALID_URL_ERROR, user: null}
            }
        }

        try {
            const user = await prisma.user.update({
                where: {id: sessionId},
                data: {externalLink: newUrl}
            });

            return {success: true, user}
        } catch {
            return {...UNKNOWN_ERROR, user: null}
        }
    }

    public async updateAvatarKey(key?: string | null, sessionId?: string): Promise<UpdatedUserModel> {
        if (!sessionId) return {...NOT_LOGGED_IN_ERROR, user: null}

        try {
            if (key !== undefined && key !== null) {
                if (!new RegExp(`^avatar-${sessionId}-[0-9a-f-]{36}$`).test(key)) return {...INVALID_KEY_ERROR, user: null}
                const object = await headObject(BUCKETS_NAME.AVATAR, `uploads/${key}`);
                if (object === null) return {...INVALID_KEY_ERROR, user: null}
                if (!object.ContentLength || object.ContentLength > AVATAR_MAX_SIZE
                    || !AVATAR_SUPPORTED_CONTENT_TYPES.includes(object.ContentType ?? ""))
                    return {...INVALID_KEY_ERROR, user: null}
            }

            const user = await prisma.user.update({
                where: {id: sessionId},
                data: {avatarUrl: key === undefined || key === null ? null : `/avatar/${key}`}
            });

            return {success: true, user}
        } catch {
            return {...UNKNOWN_ERROR, user: null}
        }

    }
}







