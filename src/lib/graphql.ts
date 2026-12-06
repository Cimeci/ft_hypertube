import scalars_gql from "@/graphql/scalars.graphql"
import user_gql from "@/graphql/schema/user.graphql"
import query_gql from "@/graphql/schema/query.graphql"
import {gql} from "graphql-tag";
import {ApolloServer} from "@apollo/server";
import {addMocksToSchema} from "@graphql-tools/mock";
import {makeExecutableSchema} from "@graphql-tools/schema";
import {IS_PRODUCTION_BUILD} from "@/lib/environnement";
import {
    ApolloServerPluginLandingPageLocalDefault,
    ApolloServerPluginLandingPageProductionDefault
} from "@apollo/server/plugin/landingPage/default"

const typeDefs = gql(`
${scalars_gql}
${user_gql}
${query_gql}
`);

const mocks = {
    User: () => ({
        id: () => "mockuser_00",
        email: () => "mockuser@mock.com",
        emailVerified: () => true,
        username: () => "mockuser",
        name: () => "Mock User",
        biography: () => "Mock User Biography",
        avatarUrl: () => "/aled.png",
        externalLink: () => null,
        postCount: () => 0,
        followersCount: () => 0,
        followingCount: () => 0,
        createdAt: () => new Date(),
        updatedAt: () => new Date(),
    }),
    Query: () => ({
        getUserProfile: () => ({}),
    }),
};

const graphqlServer = new ApolloServer({
    schema: addMocksToSchema({
        schema: makeExecutableSchema({typeDefs}),
        mocks,
    }),
    introspection: !IS_PRODUCTION_BUILD,
    plugins: [
        ...(
            IS_PRODUCTION_BUILD ?
                [ApolloServerPluginLandingPageProductionDefault()] :
                [ApolloServerPluginLandingPageLocalDefault()]
        )
    ]
})

export {
    graphqlServer
}