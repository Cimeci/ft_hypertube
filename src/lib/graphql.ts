import schema from "@/schema.graphql"
import {gql} from "graphql-tag";
import {ApolloServer} from "@apollo/server";
import {addMocksToSchema} from "@graphql-tools/mock";
import {makeExecutableSchema} from "@graphql-tools/schema";
import {IS_PRODUCTION_BUILD} from "@/lib/environnement";
import {
    ApolloServerPluginLandingPageLocalDefault,
    ApolloServerPluginLandingPageProductionDefault
} from "@apollo/server/plugin/landingPage/default"

const typeDefs = gql(schema);

const mocks = {
    Track: () => ({
        id: () => "track_01",
        title: () => "Astro Kitty, Space Explorer",
        author: () => {
            return {
                name: "Grumpy Cat",
                photo:
                    "https://res.cloudinary.com/apollographql/image/upload/v1730818804/odyssey/lift-off-api/catstrophysicist_bqfh9n_j0amow.jpg",
            };
        },
        thumbnail: () =>
            "https://res.cloudinary.com/apollographql/image/upload/v1730818804/odyssey/lift-off-api/nebula_cat_djkt9r_nzifdj.jpg",
        length: () => 1210,
        modulesCount: () => 6,
    }),
    Query: () => ({
        tracksForHome: () => [...new Array(6)],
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