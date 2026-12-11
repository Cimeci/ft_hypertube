import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "src/database/prisma/",

  migrations: {
    path: "src/database/migrations/",
  },

  datasource: {
    url: `postgres://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.POSTGRES_HOST ?? "localhost"}:${process.env.DATABASE_PORT ?? "5432"}/${process.env.POSTGRES_DB}`,
  },
});