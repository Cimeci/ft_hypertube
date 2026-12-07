import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {FigmaProfile, OAuthMappedUser} from "better-auth";

export class FigmaProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            socialId: "figma",
            name: "Figma",

            primaryColor: "#FFF",
            useDarkText: true,

            clientId: process.env.FIGMA_CLIENT_ID as string,
            clientSecret: process.env.FIGMA_CLIENT_SECRET as string,
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const figmaProfile = profile as unknown as FigmaProfile;

        const username = this.mailToUsername(figmaProfile.email) ?? `${figmaProfile.id}`;

        return {
            username: await this.getAvailableUsername(username),
            name: figmaProfile.handle.slice(0, 64),
            avatarUrl: figmaProfile.img_url,
            emailVerified: true,
        };
    }
}