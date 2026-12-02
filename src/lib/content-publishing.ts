import "server-only";
import { findAccountId, graphGet } from "./instagram-api";
import { publishDue, type Publishable } from "./instagram-publish";
import { sbSelect, sbUpdate } from "./supabase";

const token = () => process.env.META_IG_TOKEN || process.env.META_ADS_TOKEN || "";

export async function runContentPublishing(): Promise<{ error: string } | { published: number[]; failed: number[] }> {
  if (!token()) return { error: "Token Meta belum diisi." };
  const items = await sbSelect<Publishable>("content_items", "select=*&auto_publish=eq.true&status=eq.approved&publish_state=is.null&order=publish_date.asc,publish_time.asc&limit=50");
  if (!items) return { error: "Kalender konten belum bisa dibaca. Pastikan migrasi sudah dijalankan." };
  if (!items.length) return { published: [], failed: [] };
  let accountId: string;
  try {
    accountId = process.env.META_IG_USER_ID || (await findAccountId(graphGet(token())));
  } catch (e) {
    return { error: (e as Error).message };
  }
  return publishDue(
    items,
    {
      claim: async (id) => Boolean((await sbUpdate("content_items", { publish_state: "publishing", publish_error: null }, `id=eq.${id}&publish_state=is.null&status=eq.approved`))?.length),
      published: async (id, mediaId, permalink) => {
        await sbUpdate("content_items", { publish_state: "published", status: "published", ig_media_id: mediaId, ig_permalink: permalink, published_at: new Date().toISOString() }, `id=eq.${id}`);
      },
      failed: async (id, message) => {
        await sbUpdate("content_items", { publish_state: "failed", publish_error: message }, `id=eq.${id}`);
      },
    },
    { token: token(), accountId, baseUrl: process.env.PUBLIC_SITE_URL || "https://agsora.tech" },
  );
}
