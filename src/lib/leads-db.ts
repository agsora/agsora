import "server-only";
import type { Lead } from "@/lib/lead-status";

import { sbSelect, sbWrite } from "./supabase";

export async function queryLeads(query: string): Promise<Lead[] | null> {
  const rows = await sbSelect<Partial<Lead>>("leads", query);
  if (!rows) return null;
  // Rows from before the CRM migration have no followups column.
  return rows.map((r) => ({ ...r, followups: r.followups ?? [] }) as Lead);
}

export async function patchLead(id: number, patch: Record<string, unknown>): Promise<boolean> {
  return sbWrite("leads", "PATCH", patch, `id=eq.${id}`);
}
