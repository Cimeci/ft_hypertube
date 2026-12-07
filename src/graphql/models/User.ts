import {Prisma} from "@/database/prisma/generated/client";

export type UserModel = Prisma.UserGetPayload<object>