"use server";

import { revalidatePath } from "next/cache";
import { isDeveloper } from "@/lib/admin-auth";
import { produk, ProdukError } from "@/lib/produk-api";

type Result = string | null;

/** Every action re-checks the developer cookie; the page gate alone is not enough for Server Functions. */
async function run(fn: () => Promise<unknown>, ok: string): Promise<Result> {
  if (!(await isDeveloper())) return "Sesi developer berakhir. Masuk lagi.";
  try {
    await fn();
  } catch (e) {
    if (e instanceof ProdukError) return e.message;
    throw e;
  }
  revalidatePath("/admin/produk");
  return ok;
}

const int = (f: FormData, name: string) => {
  const n = Number(f.get(name));
  return Number.isInteger(n) && n > 0 ? n : null;
};
/** Empty limit field = unlimited (null). */
const limit = (f: FormData, name: string) => (String(f.get(name) ?? "").trim() === "" ? null : int(f, name));

export async function setSubscription(_: Result, f: FormData): Promise<Result> {
  const id = int(f, "merchantId");
  const body = { planId: int(f, "planId"), days: int(f, "days") };
  return run(() => produk(`/merchants/${id}/subscription`, { method: "POST", body }), "Paket dan masa aktif disimpan.");
}

export async function setMerchantActive(_: Result, f: FormData): Promise<Result> {
  const isActive = f.get("isActive") === "true";
  return run(() => produk(`/merchants/${int(f, "merchantId")}`, { method: "PATCH", body: { isActive } }), isActive ? "Merchant diaktifkan." : "Merchant dibekukan.");
}

export async function savePlan(_: Result, f: FormData): Promise<Result> {
  const body = {
    PlanName: String(f.get("PlanName") ?? "").trim(),
    Price: Number(String(f.get("Price") ?? "0").replace(/\D/g, "")) || 0,
    DurationDays: int(f, "DurationDays"),
    MaxUsers: limit(f, "MaxUsers"),
    MaxBranches: limit(f, "MaxBranches"),
    MaxEmployees: limit(f, "MaxEmployees"),
    MaxWarehouses: limit(f, "MaxWarehouses"),
    Features: f.getAll("Features").map(String),
    IsActive: f.get("IsActive") === "on",
  };
  return run(() => produk(`/plans/${int(f, "id")}`, { method: "PATCH", body }), `Class ${body.PlanName} disimpan.`);
}

export async function announce(_: Result, f: FormData): Promise<Result> {
  const body = { title: String(f.get("title") ?? "").trim(), body: String(f.get("body") ?? "").trim() };
  return run(() => produk("/announcements", { method: "POST", body }), "Pengumuman dikirim ke semua merchant.");
}

export async function removeAnnouncement(_: Result, f: FormData): Promise<Result> {
  return run(() => produk(`/announcements/${int(f, "id")}`, { method: "DELETE" }), "Pengumuman dihapus.");
}
