import { Auth } from "@/auth/betterAuth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(Auth.handler);