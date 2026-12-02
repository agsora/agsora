import type { BlogStat } from "@/lib/blog-analytics";
import { databaseConfigured } from "@/lib/database";
import { sbSelect } from "@/lib/supabase";

/**
 * Public per-article view counts for the blog archive: how many times each
 * post has been opened (all languages together) and when it was last opened.
 * Reads the `blog_view_stats` view with the secret key; exposes only those
 * two numbers per slug, never the underlying rows.
 *
 * Never cached: a reader who opens a post and comes straight back expects
 * to see their view counted. The query is one small aggregate, so running it
 * per archive visit is cheap.
 */

export async function GET() {
  if (!databaseConfigured()) return Response.json({});
  const rows = await sbSelect<{ slug: string; total_opens: number; last_opened_at: string }>("blog_view_stats", "select=slug,total_opens,last_opened_at");
  if (!rows) {
    console.error("blog-stats read failed");
    return Response.json({}, { status: 502 });
  }

  const stats: Record<string, BlogStat> = Object.fromEntries(
    rows.map((r) => [r.slug, { views: Number(r.total_opens), lastViewedAt: r.last_opened_at }])
  );

  return Response.json(stats, { headers: { "Cache-Control": "no-store" } });
}
