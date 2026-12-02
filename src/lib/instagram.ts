import "server-only";
import { unstable_cache } from "next/cache";
import { fetchInstagramReport, type IgReport } from "./instagram-api";

/** Env: META_IG_TOKEN (falls back to META_ADS_TOKEN) and optionally META_IG_USER_ID. */
const token = () => process.env.META_IG_TOKEN || process.env.META_ADS_TOKEN || "";

export const instagramConfigured = () => token() !== "";

// Cached for 15 minutes to stay well inside Meta's rate limits. Failures throw, so they are not cached.
const load = unstable_cache(
  (days: number, accountId: string) => fetchInstagramReport({ token: token(), accountId, days }),
  ["instagram-report"],
  { revalidate: 900 },
);

export async function instagramReport(days: number): Promise<{ report: IgReport } | { error: string }> {
  try {
    return { report: await load(days, process.env.META_IG_USER_ID ?? "") };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
