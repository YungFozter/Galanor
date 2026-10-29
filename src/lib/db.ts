import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && process.env.NODE_ENV === "production") {
  console.warn("⚠️ DATABASE_URL no está definida en las variables de entorno.");
}

export const sql = databaseUrl
  ? neon(databaseUrl)
  : (async () => []) as unknown as ReturnType<typeof neon>;

export const isDbConfigured = Boolean(databaseUrl);

