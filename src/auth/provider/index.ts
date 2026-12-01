import { GenericOAuthConfig } from "better-auth/plugins";
import {FortyTwoProvider} from "@/auth/provider/fortytwo";
import {BaseProvider} from "@/auth/provider/provider";

export const providers: BaseProvider[] = [
    new FortyTwoProvider()
]

export const genericOAuthConfig: GenericOAuthConfig<string>[] = providers
    .filter(provider => provider.isGeneric())
    .map(provider => provider.generateOAuthConfig())
