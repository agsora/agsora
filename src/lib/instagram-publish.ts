/**
 * Publishes due content calendar items to Instagram. No framework imports, so
 * the unit tests load this file with a fake Graph API and a fake store.
 *
 * An item is published at most once: it is claimed before anything is sent to
 * Meta, and a failure is never retried without a person asking for it.
 */
const API = "https://graph.facebook.com/v21.0";
/** Items older than this are not published late; someone has to reschedule them. */
const LATE_LIMIT_MS = 24 * 3_600_000;

export type Publishable = {
  id: number;
  publish_date: string;
  publish_time: string;
  channel: string;
  status: string;
  auto_publish: boolean;
  publish_state: string | null;
  media_path: string | null;
  caption: string | null;
};

export function isDue(item: Publishable, now: number): boolean {
  if (!item.auto_publish || item.status !== "approved" || item.publish_state !== null) return false;
  if (!/instagram/i.test(item.channel) || !item.media_path) return false;
  const at = Date.parse(`${item.publish_date}T${item.publish_time.slice(0, 5)}:00+07:00`);
  return Number.isFinite(at) && at <= now && now - at < LATE_LIMIT_MS;
}

export type PublishStore = {
  /** True only for the one caller that moved the item into "publishing". */
  claim(id: number): Promise<boolean>;
  published(id: number, mediaId: string, permalink: string | null): Promise<void>;
  failed(id: number, message: string): Promise<void>;
};

export type PublishOptions = {
  token: string;
  accountId: string;
  /** Public origin Meta downloads the image from. */
  baseUrl: string;
  fetcher?: typeof fetch;
  pause?: (ms: number) => Promise<unknown>;
};

async function call(options: PublishOptions, path: string, params: Record<string, string>, method: "GET" | "POST") {
  const url = new URL(`${API}/${path}`);
  const encoded = new URLSearchParams(params);
  if (method === "GET") url.search = encoded.toString();
  const res = await (options.fetcher ?? fetch)(url, {
    method,
    headers: { Authorization: `Bearer ${options.token}` },
    body: method === "POST" ? encoded : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const body = (await res.json()) as { id?: string; status_code?: string; permalink?: string; error?: { message?: string } };
  if (!res.ok || body.error) throw new Error(body.error?.message ?? `Meta HTTP ${res.status}`);
  return body;
}

async function publishOne(item: Publishable, options: PublishOptions): Promise<{ mediaId: string; permalink: string | null }> {
  const pause = options.pause ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const file = item.media_path!.replace(/^content\//, "");
  const container = await call(options, `${options.accountId}/media`, { image_url: `${options.baseUrl}/api/media/${file}`, caption: (item.caption ?? "").slice(0, 2200) }, "POST");
  if (!container.id) throw new Error("Meta tidak mengembalikan ID media.");
  for (let attempt = 0; ; attempt++) {
    const state = (await call(options, container.id, { fields: "status_code" }, "GET")).status_code;
    if (state === "FINISHED") break;
    if (state === "ERROR" || state === "EXPIRED" || attempt >= 9) throw new Error(`Instagram belum bisa memproses gambar (${state ?? "tanpa status"}).`);
    await pause(3000);
  }
  let mediaId: string | undefined;
  try {
    mediaId = (await call(options, `${options.accountId}/media_publish`, { creation_id: container.id }, "POST")).id;
  } catch (e) {
    throw new Error(`Penerbitan gagal atau tidak pasti: ${(e as Error).message}. Periksa Instagram sebelum mengulang.`);
  }
  if (!mediaId) throw new Error("Hasil penerbitan tidak pasti. Periksa Instagram sebelum mengulang.");
  let permalink: string | null = null;
  try {
    permalink = (await call(options, mediaId, { fields: "permalink" }, "GET")).permalink ?? null;
  } catch {
    // The post is live; the link is only a convenience.
  }
  return { mediaId, permalink };
}

export async function publishDue(items: Publishable[], store: PublishStore, options: PublishOptions, now = Date.now()) {
  const result = { published: [] as number[], failed: [] as number[] };
  for (const item of items.filter((i) => isDue(i, now)).slice(0, 3)) {
    if (!(await store.claim(item.id))) continue;
    try {
      const { mediaId, permalink } = await publishOne(item, options);
      await store.published(item.id, mediaId, permalink);
      result.published.push(item.id);
    } catch (e) {
      await store.failed(item.id, (e as Error).message.slice(0, 500));
      result.failed.push(item.id);
    }
  }
  return result;
}
