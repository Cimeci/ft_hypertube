import {UserModel} from "@/graphql/models/User";
import {UpdatedBaseModel} from "@/graphql/models/UpdatedBase";

export type UpdatedUserModel = UpdatedBaseModel & {
    user: UserModel | null;
}