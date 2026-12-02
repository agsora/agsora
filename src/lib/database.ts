import "server-only";
import pg from "pg";
import type { Statement } from "./database-query";
const { Pool, types } = pg;
types.setTypeParser(20, (value) => {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw new Error("Database integer exceeds JavaScript safe range");
  return n;
});
types.setTypeParser(1700, (value) => Number(value));
types.setTypeParser(1082, (value) => value);
types.setTypeParser(1184, (value) => new Date(value).toISOString());
export const databaseConfigured = () => Boolean(process.env.PGHOST && process.env.PGDATABASE && process.env.PGUSER);
const globalDb = globalThis as typeof globalThis & { agsoraPool?: pg.Pool };
function pool(): pg.Pool {
  if (!databaseConfigured()) throw new Error("PostgreSQL connection is not configured");
  if (process.env.PGDATABASE && process.env.PGDATABASE !== "agsora_web") throw new Error("Expected agsora_web database");
  if (process.env.NODE_ENV === "production" && (!["127.0.0.1", "localhost", "/var/run/postgresql"].includes(process.env.PGHOST ?? "") || process.env.PGUSER !== "agsora_web_app")) throw new Error("Production requires the local application database role");
  if (!globalDb.agsoraPool) {
    globalDb.agsoraPool = new Pool({
    max: 5, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000,
    statement_timeout: 15000, application_name: "agsora-web",
    // Supabase sessions ran in UTC; keep date filters and naive timestamps meaning the same thing.
    options: "-c TimeZone=UTC",
  });
    globalDb.agsoraPool.on("error", (error) => databaseError("idle", "pool", error));
  }
  return globalDb.agsoraPool;
}
export async function executeStatement<T>(statement: Statement): Promise<T[]> {
  const result = await pool().query(statement.text, statement.values);
  return result.rows as T[];
}
export function databaseError(operation: string, table: string, error: unknown) {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "UNKNOWN";
  console.error("PostgreSQL operation failed", { operation, table, code });
}
