import "server-only";
import { defaultSiteData, type SiteData } from "@/config/site-data";
import { unstable_cache } from "next/cache";
import { databaseConfigured } from "./database";
import { sbSelect } from "./supabase";

export const SITE_CONTENT_TAG = "site-content";

type Row = { key: keyof SiteData | "service_prices"; value: unknown };

/**
 * Website content with the owner's overrides applied. Cached and tagged, so a dashboard save
 * (revalidateTag) updates the live site without a redeploy. Falls back to the codebase defaults
 * when the database is not configured or cannot be read.
 */
const loadSiteData = unstable_cache(async (): Promise<SiteData> => {
  const rows = await sbSelect<Row>("site_content", "select=key,value");
  // Throw so a failed read is not cached as if the defaults were the real data.
  if (!rows) throw new Error("site_content unavailable");
  const data: SiteData = { ...defaultSiteData };
  for (const { key: k, value } of rows) {
    if (k === "pricing" && Array.isArray(value)) data.pricing = value as SiteData["pricing"];
    else if (k === "service_prices" && value && typeof value === "object") data.servicePrices = { ...data.servicePrices, ...(value as Record<string, number>) };
    else if (k === "contact" && value && typeof value === "object") data.contact = { ...data.contact, ...(value as object) };
    else if (k === "tax" && value && typeof value === "object") data.tax = { ...data.tax, ...(value as object) };
    else if (k === "stats" && value && typeof value === "object") data.stats = { ...data.stats, ...(value as object) };
    else if (k === "portfolio" && Array.isArray(value)) data.portfolio = value as SiteData["portfolio"];
    else if (k === "promo" && value && typeof value === "object") data.promo = { ...data.promo, ...(value as object) };
    else if (k === "proposal" && value && typeof value === "object") data.proposal = { ...data.proposal, ...(value as object) };
  }
  return data;
}, ["site-content-postgresql"], { tags: [SITE_CONTENT_TAG], revalidate: 300 });

export async function getSiteData(): Promise<SiteData> {
  if (!databaseConfigured()) return defaultSiteData;
  try {
    return await loadSiteData();
  } catch {
    return defaultSiteData;
  }
}
