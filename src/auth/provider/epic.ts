import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuthMappedUser} from "better-auth";

interface EpicProfile {
    sub?: string;
    name?: string;
    preferred_username?: string;
    email?: string;
}

export class EpicProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            providerId: "epic",
            name: "Epic Games",

            primaryColor: "#2F2D2E",

            clientId: process.env.EPIC_CLIENT_ID as string,
            clientSecret: process.env.EPIC_CLIENT_SECRET as string,

            authorizationUrl: "https://www.epicgames.com/id/authorize",
            tokenUrl: "https://account-public-service-prod.ol.epicgames.com/account/api/oauth/token",
            scopes: ["basic_profile"],
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const epicProfile = profile as unknown as EpicProfile;
        const username = this.mailToUsername(
            epicProfile.preferred_username ?? epicProfile.name ?? epicProfile.sub ?? ""
        ) ?? `${epicProfile.sub}`;

        return {
            username: await this.getAvailableUsername(username),
            name: (epicProfile.name ?? epicProfile.preferred_username ?? username).slice(0, 64),
            email: epicProfile.email ?? `${epicProfile.sub}@epicgames.placeholder.invalid`,
            emailVerified: false,
        };
    }
}
