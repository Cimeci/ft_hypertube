import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuthMappedUser} from "better-auth";

export class LinkedInProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            socialId: "linkedin",
            name: "LinkedIn",
            primaryColor: "#0077B5",
            clientId: process.env.LINKEDIN_CLIENT_ID as string,
            clientSecret: process.env.LINKEDIN_CLIENT_SECRET as string,
        });
    }

    public async mapProfileToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        if (!profile.sub) throw new Error("Sub not found");
        if (!profile.email) throw new Error("Email not found");
        const username = this.mailToUsername(profile.email) ?? `${profile.sub}`;

        return {
            username: await this.getAvailableUsername(username),
            name: username,
            emailVerified: true,
        };
    }
}