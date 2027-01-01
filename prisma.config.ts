import { existsSync } from "node:fs";
import { config as loadDotenv } from "dotenv";
import { defineConfig, env } from "prisma/config";

if (existsSync(".env.local")) {
  loadDotenv({ path: ".env.local" });
} else if (existsSync(".env")) {
  loadDotenv({ path: ".env" });
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
