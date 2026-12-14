import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuthMappedUser} from "better-auth";

interface RobloxProfile {
    id?: number;
    name?: string;
    displayName?: string;
    sub?: string;
    email?: string;
}

export class RobloxProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            providerId: "roblox",
            name: "Roblox",

            primaryColor: "#3058F8",

            clientId: process.env.ROBLOX_CLIENT_ID as string,
            clientSecret: process.env.ROBLOX_CLIENT_SECRET as string,

            authorizationUrl: "https://www.roblox.com/oauth/authorize",
            tokenUrl: "https://www.roblox.com/oauth/token",
            userInfoUrl: "https://users.roblox.com/v1/users/authenticated",
            scopes: ["openid"],
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const robloxProfile = profile as unknown as RobloxProfile;
        const username = this.mailToUsername(robloxProfile.name ?? robloxProfile.sub ?? "")
            ?? `${robloxProfile.id ?? robloxProfile.sub}`;

        return {
            username: await this.getAvailableUsername(username),
            name: (robloxProfile.displayName ?? robloxProfile.name ?? username).slice(0, 64),
            email: robloxProfile.email ?? `${robloxProfile.id ?? robloxProfile.sub}@roblox.placeholder.invalid`,
            emailVerified: robloxProfile.email !== undefined,
        };
    }
}
