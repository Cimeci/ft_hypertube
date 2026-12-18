import {HeadObjectCommand, S3Client, S3ServiceException} from "@aws-sdk/client-s3";

const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
if (!accessKeyId || !secretAccessKey) throw new Error("Missing S3 credentials (S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY)");

export const s3 = new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: "us-east-1",
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: { accessKeyId, secretAccessKey },
});

export const BUCKETS_NAME = {
    AVATAR: "avatar",
}

export const AVATAR_MAX_SIZE = 2_000_000;

export const AVATAR_SUPPORTED_CONTENT_TYPES = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
];

export async function headObject(bucket: string, key: string) {
    try {
        return await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    } catch (err) {
        if (
            err instanceof S3ServiceException &&
            (err.name === "NotFound" || err.$metadata?.httpStatusCode === 404)
        ) {
            return null;
        }
        throw err;
    }
}