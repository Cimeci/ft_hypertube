import {GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuth2Tokens, OAuthMappedUser} from "better-auth";
import {BaseProvider, Provider} from "@/auth/provider/provider";

export interface FortyTwoUser {
    id: number;
    email: string;
    login: string;
    first_name: string;
    last_name: string;
    usual_full_name: string;
    usual_first_name: string;
    url: string;
    phone: string | 'hidden';
    displayname: string;
    kind: 'student' | 'admin' | string;
    avatar: {
        link: string;
        versions: {
            large: string;
            medium: string;
            small: string;
            micro: string;
        };
    };
    'staff?': boolean;
    correction_point: number;
    pool_month: string;
    pool_year: string;
    location: string | null;
    wallet: number;
    anonymize_date: string;
    data_erasure_date: string;
    created_at: string;
    updated_at: string | null;
    alumnized_at: string | null;
    'alumni?': boolean;
    'active?': boolean;
}

export class FortyTwoProvider extends BaseProvider implements Provider {
    constructor() {
        super({
            providerId: "fortytwo",
            name: "42",
            primaryColor: "#000",
            useDarkText: false,
            clientId: process.env.INTRA_CLIENT_ID as string,
            clientSecret: process.env.INTRA_CLIENT_SECRET as string,
            authorizationUrl: "https://api.intra.42.fr/oauth/authorize",
            tokenUrl: "https://api.intra.42.fr/oauth/token",
            userInfoUrl: "https://api.intra.42.fr/v2/me",
            scopes: ["public"],
        });
    }

    public getUserInfo = async (token: OAuth2Tokens): Promise<GenericOAuthUserInfo> => {
        const f = await fetch(this.userInfoUrl!, {
            headers: {
                Authorization: `Bearer ${token.accessToken}`,
            },
        });
        const j = await f.json();
        return {
            ...j,
            avatar: j.image,
        }
    }

    public async mapToUser(profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        const fortyTwoUser = profile as unknown as FortyTwoUser;

        return {
            username: await this.getAvailableUsername(fortyTwoUser.login),
            email: fortyTwoUser.email,
            firstName: fortyTwoUser.first_name,
            lastName: fortyTwoUser.last_name,
            displayName: fortyTwoUser.displayname,
            image: fortyTwoUser.avatar.link,
        };
    }
}