import type { CodegenConfig } from "@graphql-codegen/cli";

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
                    User: "@/graphql/models/User#UserModel"
                },
                scalars: {
                    Date: "Date",
                    DateTime: "Date",
                    Duration: "string",
                    EmailAddress: "string",
                    HexColorCode: "string",
                    IP: "string",
                    URL: "URL"
                },
            }
        },
    },
};

export default config;
