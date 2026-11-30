import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let _db: ReturnType<typeof make> | undefined;
function make() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return drizzle(postgres(url, { max: 5, prepare: false }), { schema });
}
/** Lazy so `next build` works without a database. */
export function db() {
  return (_db ??= make());
}
export * from "./schema";
