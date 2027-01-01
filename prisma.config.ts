import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: [".env.local", ".env"] });

export default defineConfig({
  schema: "prisma/schema.prisma",
  // process.env (not env()) so `prisma generate` works without a database, e.g. in CI.
  // migrate/db commands still need DATABASE_URL_UNPOOLED set.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED },
});