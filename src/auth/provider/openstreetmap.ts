import {BaseProvider, Provider} from "@/auth/provider/provider";
import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuth2Tokens, OAuthMappedUser} from "better-auth";


interface OpenStreetMapProfile {
    id: number;
    display_name: string;
    account_created: string;
    // Next content is useless, so I'm too lazy to include it
}

export class OpenStreetMapProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            providerId: "openstreetmap",
            name: "OpenStreetMap",

            primaryColor: "#7EBC6F",

            clientId: process.env.OSM_CLIENT_ID as string,
            clientSecret: process.env.OSM_CLIENT_SECRET as string,

            authorizationUrl: "https://www.openstreetmap.org/oauth2/authorize",
            tokenUrl: "https://www.openstreetmap.org/oauth2/token",
            scopes: ["openid", "read_prefs"],
        });
    }

    public getUserInfo = async (token: OAuth2Tokens): Promise<GenericOAuthUserInfo> => {
        const f = await fetch("https://www.openstreetmap.org/api/0.6/user/details", {
            headers: {
                Authorization: `Bearer ${token.accessToken}`,
                Accept: "application/json"
            }
        });
        if (!f.ok) throw new Error(`Failed to fetch user info: ${f.status} ${f.statusText}`);
        return (await f.json()).user;
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const osmProfile = profile as unknown as OpenStreetMapProfile;

        return {
            username: await this.getAvailableUsername(osmProfile.id.toString()),
            name: (osmProfile.display_name).slice(0, 64),
            email: `${osmProfile.id}@openstreetmap.org`,
            emailVerified: true,
        };
    }
}
