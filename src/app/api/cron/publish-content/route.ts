import { runContentPublishing } from "@/lib/content-publishing";
import { pushOwner } from "@/lib/notify";

export const maxDuration = 120;

/** Publishes due calendar items to Instagram. Closed without CRON_SECRET, like the other cron routes. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await runContentPublishing();
  if ("failed" in result && result.failed.length) await pushOwner(`Posting Instagram otomatis gagal untuk konten #${result.failed.join(", #")}. Cek Kalender Konten.`);
  return Response.json(result, { status: "error" in result ? 502 : 200, headers: { "Cache-Control": "no-store" } });
}
