import scalars_gql from "@/graphql/scalars.graphql"
import user_gql from "@/graphql/schema/user.graphql"
import query_gql from "@/graphql/schema/query.graphql"
import {gql} from "graphql-tag";
import {ApolloServer} from "@apollo/server";
import {IS_PRODUCTION_BUILD} from "@/lib/environnement";
import {
    ApolloServerPluginLandingPageLocalDefault,
    ApolloServerPluginLandingPageProductionDefault
} from "@apollo/server/plugin/landingPage/default"
import {resolvers} from "@/graphql/resolvers";

const typeDefs = gql(`
${scalars_gql}
${user_gql}
${query_gql}
`);

const graphqlServer = new ApolloServer({
    typeDefs,
    resolvers,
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