"use server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {BUCKETS_NAME, s3} from "@/lib/s3";
import { getSession } from "@/lib/session"

const AVATAR_SUPPORTED_CONTENT_TYPES: string[] = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
]

export async function getAvatarUploadUrl(contentType: string) {
    const session = await getSession();
    if (!session) throw new Error("Not logged in.");

    if (!AVATAR_SUPPORTED_CONTENT_TYPES.includes(contentType)) throw new Error("Content type not supported.");

    const key = `avatar-${session.user.id}-${crypto.randomUUID()}`;
    const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
            Bucket: BUCKETS_NAME.AVATAR,
            Key: `uploads/${key}`,
            ContentType: contentType
        }),
        { expiresIn: 300 }
    );

    return { url, key };
}