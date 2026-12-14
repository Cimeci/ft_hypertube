import {getAvatarUploadUrl} from "@/actions/upload";

export async function uploadAvatar(file: File): Promise<string> {
    const { url, key } = await getAvatarUploadUrl(file.type);
    const res = await fetch(url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
    if (!res.ok) throw new Error(res.statusText);
    return key;
}