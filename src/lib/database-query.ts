/** Compile application filters to parameterized SQL; identifiers are never values. */
export type Statement = { text: string; values: unknown[] };
export const TABLES = new Set(["ad_insights", "agent_payouts", "agents", "blog_views", "blog_view_stats", "candidates", "content_items", "documents", "expenses", "invoices", "jobs", "leads", "quotes", "sales_users", "site_content", "subscriptions"]);
const JSON_COLUMNS = new Set(["leads.followups", "leads.attribution", "quotes.items", "quotes.project_log", "candidates.answers", "site_content.value"]);
const CONTROL = new Set(["select", "order", "limit", "offset", "on_conflict"]);
function identifier(value: string): string {
  if (!/^[a-z][a-z0-9_]*$/.test(value)) throw new Error("Invalid database identifier");
  return `"${value}"`;
}
function tableName(table: string): string {
  if (!TABLES.has(table)) throw new Error("Unsupported application table");
  return `public.${identifier(table)}`;
}
function bind(values: unknown[], value: unknown): string { values.push(value); return `$${values.length}`; }
function predicate(column: string, expression: string, values: unknown[]): string {
  const col = identifier(column);
  if (expression.startsWith("not.")) return `NOT (${predicate(column, expression.slice(4), values)})`;
  const dot = expression.indexOf(".");
  if (dot < 1) throw new Error("Invalid filter");
  const op = expression.slice(0, dot), value = expression.slice(dot + 1);
  if (op === "is") {
    if (!["null", "true", "false"].includes(value)) throw new Error("Invalid IS value");
    return `${col} IS ${value.toUpperCase()}`;
  }
  if (op === "in") {
    if (!value.startsWith("(") || !value.endsWith(")")) throw new Error("Invalid IN list");
    const items = value.slice(1, -1).split(",").filter(Boolean);
    if (items.some((x) => /[()\"\\]/.test(x)) || items.length > 1000) throw new Error("Invalid IN item");
    return items.length ? `${col} IN (${items.map((x) => bind(values, x)).join(", ")})` : "FALSE";
  }
  const operators: Record<string, string> = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "LIKE", ilike: "ILIKE" };
  if (!operators[op]) throw new Error("Unsupported filter operator");
  return `${col} ${operators[op]} ${bind(values, /^(i?like)$/.test(op) ? value.replace(/\*/g, "%") : value)}`;
}
function where(params: URLSearchParams, values: unknown[]): string {
  const parts: string[] = [];
  for (const [key, expression] of params) {
    if (CONTROL.has(key)) continue;
    if (key === "or") {
      if (!expression.startsWith("(") || !expression.endsWith(")")) throw new Error("Invalid OR filter");
      const terms = expression.slice(1, -1).split(",");
      if (!terms.length || terms.length > 20) throw new Error("Invalid OR terms");
      parts.push(`(${terms.map((term) => {
        const dot = term.indexOf(".");
        if (dot < 1) throw new Error("Invalid OR term");
        return predicate(term.slice(0, dot), term.slice(dot + 1), values);
      }).join(" OR ")})`);
    } else parts.push(predicate(key, expression, values));
  }
  return parts.length ? ` WHERE ${parts.join(" AND ")}` : "";
}
function columns(value: string): string { return value === "*" ? "*" : value.split(",").map(identifier).join(", "); }
function integer(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  if (!/^\d+$/.test(value)) throw new Error("Invalid pagination");
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n > 50000) throw new Error("Pagination exceeds application limit");
  return n;
}
export function selectStatement(table: string, query = ""): Statement {
  const params = new URLSearchParams(query), values: unknown[] = [];
  let text = `SELECT ${columns(params.get("select") ?? "*")} FROM ${tableName(table)}` + where(params, values);
  const order = params.get("order");
  if (order) text += " ORDER BY " + order.split(",").map((item) => {
    const [name, direction = "asc", nulls, extra] = item.split(".");
    if (extra || !["asc", "desc"].includes(direction) || (nulls && !["nullsfirst", "nullslast"].includes(nulls))) throw new Error("Invalid sort");
    return `${identifier(name)} ${direction.toUpperCase()}${nulls ? ` NULLS ${nulls === "nullsfirst" ? "FIRST" : "LAST"}` : ""}`;
  }).join(", ");
  text += ` LIMIT ${bind(values, integer(params.get("limit"), 10000))}`;
  const offset = integer(params.get("offset"), 0);
  if (offset) text += ` OFFSET ${bind(values, offset)}`;
  return { text, values };
}
function writeValue(table: string, column: string, value: unknown, values: unknown[]): string {
  if (value === undefined) return "DEFAULT";
  if (JSON_COLUMNS.has(`${table}.${column}`) && value !== null) return `${bind(values, JSON.stringify(value))}::jsonb`;
  return bind(values, value);
}
export function writeStatement(table: string, method: "POST" | "PATCH" | "DELETE", body: unknown, query = ""): Statement {
  const name = tableName(table);
  if (table === "blog_view_stats") throw new Error("Read-only view");
  const params = new URLSearchParams(query), values: unknown[] = [];
  if (method === "DELETE") {
    const filter = where(params, values);
    if (!filter) throw new Error("Unfiltered deletion refused");
    return { text: `DELETE FROM ${name}${filter} RETURNING *`, values };
  }
  const rows = Array.isArray(body) ? body : [body];
  if (!rows.length || rows.length > 1000 || rows.some((r) => !r || typeof r !== "object" || Array.isArray(r))) throw new Error("Invalid write body");
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  if (!keys.length || keys.length > 64) throw new Error("Invalid write columns");
  keys.forEach(identifier);
  let text: string;
  if (method === "PATCH") {
    if (rows.length !== 1) throw new Error("Patch requires one row");
    const assignments = keys.filter((k) => rows[0][k] !== undefined).map((k) => `${identifier(k)} = ${writeValue(table, k, rows[0][k], values)}`);
    const filter = where(params, values);
    if (!filter || !assignments.length) throw new Error("Unfiltered or empty update refused");
    text = `UPDATE ${name} SET ${assignments.join(", ")}${filter} RETURNING *`;
  } else {
    text = `INSERT INTO ${name} (${keys.map(identifier).join(", ")}) VALUES ` + rows.map((r) => `(${keys.map((k) => writeValue(table, k, r[k], values)).join(", ")})`).join(", ");
    const conflict = params.get("on_conflict");
    if (conflict) {
      const targets = conflict.split(","); targets.forEach(identifier);
      const updates = keys.filter((k) => !targets.includes(k) && k !== "id");
      text += ` ON CONFLICT (${targets.map(identifier).join(", ")}) DO ` + (updates.length ? `UPDATE SET ${updates.map((k) => `${identifier(k)} = EXCLUDED.${identifier(k)}`).join(", ")}` : "NOTHING");
    }
    text += " RETURNING *";
  }
  return { text, values };
}
