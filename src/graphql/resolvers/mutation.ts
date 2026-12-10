import {MutationResolvers} from "@/graphql/types";
import {GQLContext} from "@/graphql/context";
import {UpdatedUserModel} from "@/graphql/models/UpdatedUser";

export const Mutation: MutationResolvers = {
    updateUsername: async (_,
                           { newUsername },
                           { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.updateUsername(newUsername, session?.user.id);
    },
    updateName: async (
        _,
        { newName },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.updateName(newName, session?.user.id);
    },
    updateBiography: async (
        _,
        { newBiography },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.updateBiography(newBiography, session?.user.id);
    }
};