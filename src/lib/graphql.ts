import {ApolloServer} from "@apollo/server";
import {IS_PRODUCTION_BUILD} from "@/lib/environnement";
import {
    ApolloServerPluginLandingPageLocalDefault,
    ApolloServerPluginLandingPageProductionDefault
} from "@apollo/server/plugin/landingPage/default"
import {resolvers} from "@/graphql/resolvers";
import typeDefs from "@/graphql/schema";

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