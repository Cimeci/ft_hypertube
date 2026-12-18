import {betterAuth} from "better-auth";
import {prismaAdapter} from "better-auth/adapters/prisma";
import {prisma} from "@/lib/prisma";
import {genericOAuthConfig, socialProviders} from "@/auth/provider";
import {genericOAuth} from "better-auth/plugins";

export const Auth = betterAuth({
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),

    emailAndPassword: {
        enabled: true
    },
    socialProviders: socialProviders,
    plugins: [
        genericOAuth({
            config: genericOAuthConfig
        })
    ],

    user: {
        fields: {
            image: "avatarUrl",
        },
        additionalFields: {
            username: { type: "string", unique: true },
            biography: { type: "string", defaultValue: "" },
            externalLink: { type: "string", nullable: true },
        }
    },
    disabledPaths: [
        "/update-user" // GraphQL manage the update
    ],
    onAPIError: {
        errorURL: "/auth/error"
    }
})