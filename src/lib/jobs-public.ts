import "server-only";
import { JOBS_TAG, type JobPost } from "@/lib/recruitment";
import { unstable_cache } from "next/cache";
import { databaseConfigured } from "./database";
import { sbSelect } from "./supabase";

/**
 * Open, published jobs for the public careers page. Cached and tagged, so a change in the dashboard
 * (updateTag(JOBS_TAG)) shows on the site without a redeploy. Empty when the database or the columns are missing.
 */
const loadPublishedJobs = unstable_cache(async (): Promise<JobPost[]> => {
  const rows = await sbSelect<JobPost>("jobs", "select=id,title,department,status,kind,location,summary,description,published,created_at&published=eq.true&status=eq.open&order=created_at.desc");
  // Throw so a failed read is not cached as "no open positions".
  if (!rows) throw new Error("jobs unavailable");
  return rows;
}, ["published-jobs-postgresql"], { tags: [JOBS_TAG], revalidate: 600 });

export async function getPublishedJobs(): Promise<JobPost[]> {
  if (!databaseConfigured()) return [];
  try {
    return await loadPublishedJobs();
  } catch {
    return [];
  }
}
