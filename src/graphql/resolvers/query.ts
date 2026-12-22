import {QueryResolvers} from "@/graphql/types";
import {GQLContext} from "@/graphql/context";
import {UserModel} from "@/graphql/models/User";

export const Query: QueryResolvers = {
    getUserProfile: async (_,
                           { username },
                           { dataSources, session }: GQLContext
    ): Promise<UserModel | null> => {
        return await dataSources.prisma.user.getUserProfile(username, session?.user.username ?? "", session?.session.id);
    },

    getSearchSuggestion: async (_,
        { search },
        { dataSources }: GQLContext
    ): Promise<string[]> => {
        return await dataSources.archiveOrg.getSearchSuggestions(search);
    }
};