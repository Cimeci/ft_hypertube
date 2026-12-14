import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {HuggingFaceProfile, OAuthMappedUser} from "better-auth";

export class HuggingFaceProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            socialId: "huggingface",
            name: "Hugging Face",

            primaryColor: "#FFD21E",
            useDarkText: true,

            clientId: process.env.HUGGINGFACE_CLIENT_ID as string,
            clientSecret: process.env.HUGGINGFACE_CLIENT_SECRET as string,
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const huggingfaceProfile = profile as unknown as HuggingFaceProfile;

        return {
            username: await this.getAvailableUsername(huggingfaceProfile.preferred_username.toLowerCase().slice(0, 64)),
            email: huggingfaceProfile.email,
            name: huggingfaceProfile.name.slice(0, 64),
            avatarUrl: huggingfaceProfile.picture,
            emailVerified: huggingfaceProfile.email_verified,
        }
    }
}