import "server-only";

/** Legacy helper API, backed exclusively by the local agsora_web PostgreSQL database. */
import { databaseConfigured, databaseError, executeStatement } from "./database";
import { selectStatement, writeStatement } from "./database-query";

export const supabaseConfigured = databaseConfigured;

/** GET rows; null when Supabase is not configured or the request fails. */
export async function sbSelect<T>(table: string, query = ""): Promise<T[] | null> {
  if (!databaseConfigured()) return null;
  try { return await executeStatement<T>(selectStatement(table, query)); }
  catch (error) { databaseError("select", table, error); return null; }
}

/** INSERT / PATCH / DELETE; returns true on success. `prefer` e.g. "resolution=merge-duplicates". */
export async function sbWrite(
  table: string,
  method: "POST" | "PATCH" | "DELETE",
  body: unknown,
  query = "",
  _prefer = "return=minimal"
): Promise<boolean> {
  void _prefer;
  if (!databaseConfigured()) return false;
  try { await executeStatement(writeStatement(table, method, body, query)); return true; }
  catch (error) { databaseError(method, table, error); return false; }
}

/** INSERT and return the created rows (null on failure). */
export async function sbInsert<T>(table: string, body: unknown): Promise<T[] | null> {
  if (!databaseConfigured()) return null;
  try { return await executeStatement<T>(writeStatement(table, "POST", body)); }
  catch (error) { databaseError("insert", table, error); return null; }
}

/** PATCH and return the updated rows, so callers can tell whether a conditional filter matched anything. */
export async function sbUpdate<T>(table: string, body: unknown, query: string): Promise<T[] | null> {
  if (!databaseConfigured()) return null;
  try { return await executeStatement<T>(writeStatement(table, "PATCH", body, query)); }
  catch (error) { databaseError("update", table, error); return null; }
}
