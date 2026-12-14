import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {NotionProfile, OAuthMappedUser} from "better-auth";

export class NotionProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            socialId: "notion",
            name: "Notion",

            primaryColor: "#FFF",
            useDarkText: true,

            clientId: process.env.NOTION_CLIENT_ID as string,
            clientSecret: process.env.NOTION_CLIENT_SECRET as string,
        });
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const notionProfile = profile as unknown as NotionProfile;
        if (
            notionProfile.type !== "person" ||
            notionProfile.person === undefined ||
            notionProfile.person.email === undefined
        )
            throw new Error("Notion profile is not a person");

        const username = this.mailToUsername(notionProfile.person.email) ?? `${notionProfile.id}`;

        return {
            username: await this.getAvailableUsername(username),
            name: (notionProfile.name ?? username).slice(0, 64),
            avatarUrl: notionProfile.avatar_url,
            emailVerified: true,
        }
    }
}