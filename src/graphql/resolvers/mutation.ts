import {MutationResolvers} from "@/graphql/types";
import {GQLContext} from "@/graphql/context";
import {UpdatedUserModel} from "@/graphql/models/UpdatedUser";

export const Mutation: MutationResolvers = {
    updateUsername: async (_,
                           { newUsername },
                           { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.user.updateUsername(newUsername, session?.user.id);
    },
    updateName: async (
        _,
        { newName },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.user.updateName(newName, session?.user.id);
    },
    updateBiography: async (
        _,
        { newBiography },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.user.updateBiography(newBiography, session?.user.id);
    },
    updateExternalLink: async (
        _,
        { newUrl },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.user.updateExternalLink(newUrl, session?.user.id);
    },
    updateAvatarKey: async (
        _,
        { key },
        { dataSources, session }: GQLContext
    ): Promise<UpdatedUserModel> => {
        return await dataSources.prisma.user.updateAvatarKey(key, session?.user.id);
    }
};