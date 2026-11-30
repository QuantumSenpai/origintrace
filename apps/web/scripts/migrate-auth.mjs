import { getMigrations } from "better-auth/db/migration";
import { buildAuthOptions } from "../src/lib/auth/options.ts";

const options = buildAuthOptions();
if (!options) throw new Error("Set AUTH_DATABASE_URL, BETTER_AUTH_URL and BETTER_AUTH_SECRET first.");

try {
  const migrations = await getMigrations(options);
  await migrations.runMigrations();
  console.log("OriginTrace account schema is ready.");
} finally {
  await options.database.end();
}
