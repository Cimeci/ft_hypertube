import {isUsernameExist} from "@/database/user";
import {checkUsernameValidity, sanitizeUsername, USERNAME_MAX_LENGTH} from "@/lib/username";
import {GenericOAuthConfig, GenericOAuthUserInfo} from "better-auth/plugins";
import {OAuth2Tokens, OAuthMappedUser} from "better-auth";
import {ColorToCSS} from "@/components/ui/utils";
import {SocialProviderList} from "@better-auth/core/social-providers";

export interface Provider {
    mapToUser: (profile: GenericOAuthUserInfo) => Promise<OAuthMappedUser>;
    getUserInfo?: (token: OAuth2Tokens) => Promise<GenericOAuthUserInfo>;
}

interface ProviderConfig {
    providerId?: string;
    socialId?: SocialProviderList[number];
    name: string;

    primaryColor: string;
    useDarkText?: boolean;

    clientId: string;
    clientSecret: string;

    authorizationUrl?: string;
    tokenUrl?: string;
    userInfoUrl?: string;
    scopes?: string[];
    usePKCE?: boolean;
}

export abstract class BaseProvider implements Provider {
    protected readonly providerId?: string;
    protected readonly socialId?: SocialProviderList[number];
    protected readonly name: string;

    protected readonly primaryColor: string;
    protected readonly useDarkText: boolean;

    protected readonly clientId: string;
    protected readonly clientSecret: string;

    protected readonly authorizationUrl?: string;
    protected readonly tokenUrl?: string;
    protected readonly userInfoUrl?: string;
    protected readonly scopes?: string[];
    protected readonly usePKCE?: boolean;

    constructor(config: ProviderConfig) {
        if (config.providerId && config.socialId) throw new Error("providerId and socialId cannot be used together");
        this.providerId = config.providerId;
        this.socialId = config.socialId;
        this.name = config.name;
        this.primaryColor = config.primaryColor;
        this.useDarkText = config.useDarkText ?? false;
        this.clientId = config.clientId;
        this.clientSecret = config.clientSecret;
        this.authorizationUrl = config.authorizationUrl;
        this.tokenUrl = config.tokenUrl;
        this.userInfoUrl = config.userInfoUrl;
        this.scopes = config.scopes;
        this.usePKCE = config.usePKCE ?? true;
    }

    protected mailToUsername(email: string): string | undefined {
        const username = sanitizeUsername(email.split("@")[0].split("+")[0]).slice(0, USERNAME_MAX_LENGTH);
        return username.length === 0 ? undefined : username;
    }

    protected async getAvailableUsername(username: string) {
        const base = (sanitizeUsername(username) || "user").padEnd(3, "_");
        let i = 0;
        while (true) {
            const suffix = i === 0 ? "" : i.toString();
            const candidate = base.slice(0, USERNAME_MAX_LENGTH - suffix.length) + suffix;
            checkUsernameValidity(candidate);
            if (!await isUsernameExist(candidate)) return candidate;
            i++;
        }
    }

    public mapToUser(_profile: GenericOAuthUserInfo): Promise<OAuthMappedUser> {
        throw new Error("Not implemented");
    }

    public getUserInfo?: (token: OAuth2Tokens) => Promise<GenericOAuthUserInfo>;

    public isGeneric(): boolean {
        return this.providerId !== undefined;
    }

    public generateOAuthConfig(): GenericOAuthConfig<string> {
        if (!this.providerId) throw new Error("Provider ID is required");
        return {
            providerId: this.providerId,
            name: this.name,
            clientId: this.clientId,
            clientSecret: this.clientSecret,
            authorizationUrl: this.authorizationUrl,
            tokenUrl: this.tokenUrl,
            userInfoUrl: this.userInfoUrl,
            scopes: this.scopes,
            mapProfileToUser: this.mapToUser.bind(this),
            getUserInfo: this.getUserInfo?.bind(this),
            pkce: this.usePKCE,
        }
    }

    public generateSocialConfig() {
        if (!this.socialId) throw new Error("Social ID is required");
        return {
            [this.socialId]: {
                clientId: this.clientId,
                clientSecret: this.clientSecret,
                mapProfileToUser: this.mapToUser.bind(this),
                getUserInfo: this.getUserInfo?.bind(this),
            }
        }
    }

    public get id(): string {
        return this.providerId ?? this.socialId ?? "";
    }

    public get publicName(): string {
        return this.name;
    }

    public get backgroundColor(): string {
        return this.primaryColor;
    }

    public get textColor(): string {
        return this.useDarkText ? ColorToCSS("textDark") : ColorToCSS("textLight");
    }
}
