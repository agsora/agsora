import "server-only";

/**
 * Server-to-server client for the Agsora HRIS + POS API (repo "agsora produk", /developer endpoints).
 * The key never reaches the browser. Without PRODUK_API_URL / PRODUK_DEVELOPER_KEY the menu shows a setup notice.
 */
export const produkConfigured = () => Boolean(process.env.PRODUK_API_URL && process.env.PRODUK_DEVELOPER_KEY);

export class ProdukError extends Error {}

export async function produk<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!produkConfigured()) throw new ProdukError("PRODUK_API_URL dan PRODUK_DEVELOPER_KEY belum diisi.");
  let res: Response;
  try {
    res = await fetch(`${process.env.PRODUK_API_URL}/developer${path}`, {
      method: init.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        "x-developer-key": process.env.PRODUK_DEVELOPER_KEY!,
        "x-developer-actor": (process.env.DEVELOPER_USERNAME ?? "developer").slice(0, 100),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ProdukError("API produk tidak bisa dihubungi.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const m = (data as { message?: unknown } | null)?.message;
    throw new ProdukError(Array.isArray(m) ? String(m[0]) : typeof m === "string" ? m : `API produk HTTP ${res.status}`);
  }
  return data as T;
}

export interface ProdukPlan {
  ID: number;
  PlanCode: string;
  PlanName: string;
  Price: number;
  DurationDays: number;
  MaxUsers: number | null;
  MaxBranches: number | null;
  MaxEmployees: number | null;
  MaxWarehouses: number | null;
  Features: string[];
  IsActive: boolean;
}

export interface ProdukMerchant {
  id: number;
  code: string;
  name: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  planId: number | null;
  plan: string | null;
  source: "TRIAL" | "PURCHASE" | "MANUAL" | null;
  endsAt: string | null;
  state: "ACTIVE" | "GRACE" | "EXPIRED";
  users: number;
}
