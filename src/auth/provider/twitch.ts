import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuthMappedUser, TwitchProfile} from "better-auth";

export class TwitchProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            socialId: "twitch",
            name: "Twitch",
            primaryColor: "#8956fb",
            clientId: process.env.TWITCH_CLIENT_ID as string,
            clientSecret: process.env.TWITCH_CLIENT_SECRET as string,
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const twitchProfile = profile as unknown as TwitchProfile;

        return {
            username: await this.getAvailableUsername(twitchProfile.preferred_username.toLowerCase()),
            name: twitchProfile.preferred_username.slice(0, 64),
            avatarUrl: twitchProfile.picture,
            emailVerified: twitchProfile.email_verified,
        };
    }
}