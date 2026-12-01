import { GenericOAuthConfig } from "better-auth/plugins";
import {FortyTwoProvider} from "@/auth/provider/fortytwo";
import {BaseProvider} from "@/auth/provider/provider";
import {LinkedInProvider} from "@/auth/provider/linkedin";

export const providers: BaseProvider[] = [
    new FortyTwoProvider(),
    new LinkedInProvider(),
]

export const genericOAuthConfig: GenericOAuthConfig<string>[] = providers
    .filter(provider => provider.isGeneric())
    .map(provider => provider.generateOAuthConfig())

export const socialProviders = Object.assign(
    {},
    ...providers
        .filter(provider => !provider.isGeneric())
        .map(provider => provider.generateSocialConfig())
);
