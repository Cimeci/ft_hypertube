import {Resolvers} from "@/graphql/types";
import {Query} from "@/graphql/resolvers/query";
import {Mutation} from "@/graphql/resolvers/mutation";

export const resolvers: Resolvers = {
    Query,
    Mutation,
}