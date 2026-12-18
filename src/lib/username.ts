export const USERNAME_MAX_LENGTH = 64;
export const USERNAME_VALIDITY_REGEX = /^[a-z0-9][a-z0-9._]{2,63}$/
export const MENTION_REGEX = /(?<![a-z0-9._])@([a-z0-9][a-z0-9._]{2,63})/g
export const AT_USERNAME_VALIDITY_REGEX = /^@[a-z0-9][a-z0-9._]{3,64}$/

export function sanitizeUsername(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replaceAll("-", "_")
        .replace(/[^a-z0-9._]/g, "")
        .replace(/^[._]+/, "");
}

export function checkUsernameValidity(username: string): void {
    if (username.length < 3 || username.length > USERNAME_MAX_LENGTH)
        throw new Error(`Username too ${username.length < 3 ? "short" : "long"}.`);
    if (username[0] === "." || username[0] === "_")
        throw new Error("Username must not start with '.' or '_'.");
    username.split("").forEach((char) => {
        if (!/^[a-z0-9._]$/.test(char))
            throw new Error("Invalid character used.");
    })
    if (!USERNAME_VALIDITY_REGEX.test(username))
        throw new Error("Invalid username.");
}
