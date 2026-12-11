import { defineConfig } from "drizzle-kit";

// Lee .env si existe (Node 20.12+); en Vercel las variables ya vienen del entorno.
try { process.loadEnvFile(); } catch {}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
