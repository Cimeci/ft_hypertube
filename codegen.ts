import type {CodegenConfig} from "@graphql-codegen/cli";

const scalars: Record<string, string> = {
    Date: "Date",
    DateTime: "Date",
    Duration: "string",
    EmailAddress: "string",
    HexColorCode: "string",
    IP: "string",
    URL: "string",
}

const config: CodegenConfig = {
    schema: [
        "./src/graphql/scalars.graphql",
        "./src/graphql/schema/*.graphql",
    ],
    generates: {
        "./src/graphql/types.ts": {
            plugins: ["typescript", "typescript-resolvers"],
            config: {
                contextType: "@/graphql/context#GQLContext",
                mappers: {
                    User: "@/graphql/models/User#UserModel",
                    UpdatedUser: "@/graphql/models/UpdatedUser#UpdatedUserModel",
                },
                scalars
            }
        },
        "./src/graphql/generated/": {
            preset: "client",
            documents: ["./src/graphql/query/generated/*.ts"],
            config: {scalars},
            presetConfig: {
                gqlTagName: "gql",
            },
        },
    },
};

export default config;
