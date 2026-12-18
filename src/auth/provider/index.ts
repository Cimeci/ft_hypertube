import { GenericOAuthConfig } from "better-auth/plugins";
import {FortyTwoProvider} from "@/auth/provider/fortytwo";
import {BaseProvider} from "@/auth/provider/provider";
import {LinkedInProvider} from "@/auth/provider/linkedin";
import {TwitchProvider} from "@/auth/provider/twitch";
import {FigmaProvider} from "@/auth/provider/figma";
import {NotionProvider} from "@/auth/provider/notion";
import {WikipediaProvider} from "@/auth/provider/wikipedia";
import {OpenStreetMapProvider} from "@/auth/provider/openstreetmap";
import {HuggingFaceProvider} from "@/auth/provider/huggingface";
import {EpicProvider} from "@/auth/provider/epic";
import {RobloxProvider} from "@/auth/provider/roblox";

export const providers: BaseProvider[] = [
    new FortyTwoProvider(),
    new LinkedInProvider(),
    new TwitchProvider(),
    new FigmaProvider(),
    new NotionProvider(),
    new WikipediaProvider(),
    new HuggingFaceProvider(),
    new OpenStreetMapProvider(),
    new EpicProvider(),
    new RobloxProvider(),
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
