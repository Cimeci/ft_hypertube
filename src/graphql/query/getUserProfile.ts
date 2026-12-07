import { gql } from "@/graphql/generated";

export const GET_USER_PROFILE = gql(`
    query GetUserProfile($username: String!) {
        getUserProfile(username: $username) {
            id
            avatarUrl
            username
            name
            biography
            email
        }
    }
`)