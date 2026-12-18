import {BaseProvider, Provider} from "@/auth/provider/provider";
import {OAuth2Tokens, OAuthMappedUser} from "better-auth";
import {GenericOAuthUserInfo} from "better-auth/plugins"

interface WikipediaProfile {
    sub: string;
    username: string;
    editcount: number;
    email_verified: boolean;
    confirmed_email: boolean;
    blocked: boolean;
    registered: string;
    groups: string[];
    rights: string[];
    grants: string[];
    email?: string;
    realname?: string;
}

export class WikipediaProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            providerId: "wikipedia",
            name: "Wikipedia",

            primaryColor: "#F9F9F0",
            useDarkText: true,

            clientId: process.env.WIKIPEDIA_CLIENT_ID as string,
            clientSecret: process.env.WIKIPEDIA_CLIENT_SECRET as string,

            authorizationUrl: "https://meta.wikimedia.org/w/rest.php/oauth2/authorize",
            tokenUrl: "https://meta.wikimedia.org/w/rest.php/oauth2/access_token",
            scopes: [],
            usePKCE: false,
        });
    }

    public getUserInfo = async (token: OAuth2Tokens): Promise<GenericOAuthUserInfo> => {
        const f = await fetch("https://fr.wikipedia.org/w/rest.php/oauth2/resource/profile", {
            headers: {
                Authorization: `Bearer ${token.accessToken}`,
            },
        });
        if (!f.ok) throw new Error("Failed to fetch user info");
        const json = await f.json();
        return { ...json, id: json.sub };
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const wikipediaProfile = profile as unknown as WikipediaProfile;
        if (!wikipediaProfile.email) throw new Error("Wikipedia profile does not contain an email address");

        return {
            username: await this.getAvailableUsername(wikipediaProfile.username.slice(0, 64)),
            name: (wikipediaProfile.realname ?? wikipediaProfile.username).slice(0, 64),
            email: wikipediaProfile.email,
            emailVerified: wikipediaProfile.email_verified,
        }
    }
}