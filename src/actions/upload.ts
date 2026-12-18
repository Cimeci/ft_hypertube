"use server";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import {AVATAR_MAX_SIZE, AVATAR_SUPPORTED_CONTENT_TYPES, BUCKETS_NAME, s3} from "@/lib/s3";
import { getSession } from "@/lib/session"

export async function getAvatarUploadUrl(contentType: string) {
    const session = await getSession();
    if (!session) throw new Error("Not logged in.");

    if (!AVATAR_SUPPORTED_CONTENT_TYPES.includes(contentType)) throw new Error("Content type not supported.");

    const key = `avatar-${session.user.id}-${crypto.randomUUID()}`;
    const { url, fields } = await createPresignedPost(s3, {
        Bucket: BUCKETS_NAME.AVATAR,
        Key: `uploads/${key}`,
        Fields: { "Content-Type": contentType },
        Conditions: [["content-length-range", 1, AVATAR_MAX_SIZE]],
        Expires: 300
    });

    return { url, fields, key };
}
