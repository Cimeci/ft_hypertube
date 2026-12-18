import {UpdatedBaseModel} from "@/graphql/models/UpdatedBase";

export const UPDATE_ERROR = (error: string): UpdatedBaseModel => ({
    success: false,
    error
});

export const NOT_LOGGED_IN_ERROR: UpdatedBaseModel = UPDATE_ERROR("Not logged in.");

export const USERNAME_ALREADY_TAKEN_ERROR = UPDATE_ERROR("This username already taken.");

export const NAME_TOO_LONG_ERROR = UPDATE_ERROR("Name too long.");

export const BIOGRAPHY_TOO_LONG_ERROR = UPDATE_ERROR("Biography too long.");

export const INVALID_URL_ERROR = UPDATE_ERROR("Invalid URL.");
export const INVALID_PROTOCOL_ERROR = UPDATE_ERROR("Invalid protocol. Must be https.");

export const INVALID_KEY_ERROR = UPDATE_ERROR("Invalid key.");

export const UNKNOWN_ERROR: UpdatedBaseModel = UPDATE_ERROR("Unknown error.");
