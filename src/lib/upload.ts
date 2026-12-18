import {getAvatarUploadUrl} from "@/actions/upload";

export async function uploadAvatar(file: File): Promise<string> {
    const { url, fields, key } = await getAvatarUploadUrl(file.type);
    const body = new FormData();
    for (const [name, value] of Object.entries(fields)) body.append(name, value);
    body.append("file", file);
    const res = await fetch(url, { method: "POST", body });
    if (!res.ok) throw new Error(res.statusText);
    return key;
}
