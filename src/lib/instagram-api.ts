/**
 * Read-only Instagram insights through the Meta Graph API. Needs a token with
 * instagram_basic, instagram_manage_insights, pages_show_list and
 * pages_read_engagement. The token travels in the Authorization header only, so
 * it never ends up in a URL. No framework imports: the unit tests load this file.
 */
const API = "https://graph.facebook.com/v21.0";
const DAY = 86_400_000;

export type IgPost = {
  id: string;
  caption: string;
  kind: string;
  permalink: string | null;
  timestamp: string;
  likes: number | null;
  comments: number | null;
  reach: number | null;
  saved: number | null;
  shares: number | null;
};

export type IgReport = {
  username: string;
  name: string;
  followers: number | null;
  mediaCount: number | null;
  days: number;
  reachByDay: { day: string; value: number }[];
  /** Totals for the period; null when Meta did not return that metric. */
  totals: { engaged: number | null; interactions: number | null };
  posts: IgPost[];
  /** Human-readable reasons for any part that could not be loaded. */
  warnings: string[];
};

type Get = (path: string, params: Record<string, string>) => Promise<Record<string, unknown>>;

export function graphGet(token: string, fetcher: typeof fetch = fetch): Get {
  return async (path, params) => {
    const url = new URL(`${API}/${path}`);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const res = await fetcher(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const body = (await res.json()) as Record<string, unknown> & { error?: { message?: string } };
    if (!res.ok || body.error) throw new Error(body.error?.message ?? `Meta HTTP ${res.status}`);
    return body;
  };
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? (v as Record<string, unknown>[]) : []);

/** Only links back to Instagram are rendered. */
function instagramLink(v: unknown): string | null {
  const s = str(v);
  return /^https:\/\/(www\.)?instagram\.com\//.test(s) ? s : null;
}

/** The Instagram professional account linked to the first Facebook Page the token can see. */
export async function findAccountId(get: Get): Promise<string> {
  const pages = await get("me/accounts", { fields: "instagram_business_account", limit: "50" });
  for (const page of list(pages.data)) {
    const id = str((page.instagram_business_account as Record<string, unknown> | undefined)?.id);
    if (id) return id;
  }
  throw new Error("Tidak ada akun Instagram profesional yang tertaut ke Facebook Page yang bisa dibaca token ini.");
}

export async function fetchInstagramReport(
  { token, accountId, days, now = Date.now() }: { token: string; accountId?: string; days: number; now?: number },
  fetcher: typeof fetch = fetch,
): Promise<IgReport> {
  const get = graphGet(token, fetcher);
  const id = accountId || (await findAccountId(get));
  if (!/^\d+$/.test(id)) throw new Error("ID akun Instagram harus berupa angka.");
  const warnings: string[] = [];
  // A missing permission or metric should blank one section, not the whole page.
  const optional = async <T>(label: string, work: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await work();
    } catch (e) {
      warnings.push(`${label}: ${(e as Error).message}`);
      return fallback;
    }
  };

  const profile = await get(id, { fields: "username,name,followers_count,media_count" });
  const range = { since: String(Math.floor((now - days * DAY) / 1000)), until: String(Math.floor(now / 1000)) };

  const [reachByDay, totals, posts] = await Promise.all([
    optional(
      "Jangkauan harian",
      async () => {
        const body = await get(`${id}/insights`, { metric: "reach", period: "day", ...range });
        return list(list(body.data)[0]?.values).map((v) => ({ day: str(v.end_time).slice(0, 10), value: num(v.value) ?? 0 }));
      },
      [] as IgReport["reachByDay"],
    ),
    optional(
      "Total interaksi",
      async () => {
        const body = await get(`${id}/insights`, { metric: "accounts_engaged,total_interactions", metric_type: "total_value", period: "day", ...range });
        const total = (name: string) => num((list(body.data).find((m) => m.name === name)?.total_value as Record<string, unknown> | undefined)?.value);
        return { engaged: total("accounts_engaged"), interactions: total("total_interactions") };
      },
      { engaged: null, interactions: null } as IgReport["totals"],
    ),
    optional(
      "Daftar konten",
      async () => {
        const body = await get(`${id}/media`, { fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count", limit: "12" });
        return list(body.data);
      },
      [] as Record<string, unknown>[],
    ),
  ]);

  let postError = "";
  const detailed = await Promise.all(
    posts.map(async (m): Promise<IgPost> => {
      const values: Record<string, number | null> = {};
      try {
        const body = await get(`${str(m.id)}/insights`, { metric: "reach,saved,shares" });
        for (const metric of list(body.data)) values[str(metric.name)] = num(list(metric.values)[0]?.value);
      } catch (e) {
        postError = (e as Error).message;
      }
      return {
        id: str(m.id),
        caption: str(m.caption).slice(0, 140),
        kind: str(m.media_product_type) === "REELS" ? "Reels" : str(m.media_type) === "CAROUSEL_ALBUM" ? "Carousel" : str(m.media_type) === "VIDEO" ? "Video" : "Foto",
        permalink: instagramLink(m.permalink),
        timestamp: str(m.timestamp),
        likes: num(m.like_count),
        comments: num(m.comments_count),
        reach: values.reach ?? null,
        saved: values.saved ?? null,
        shares: values.shares ?? null,
      };
    }),
  );
  if (postError) warnings.push(`Sebagian insight konten: ${postError}`);

  return {
    username: str(profile.username),
    name: str(profile.name),
    followers: num(profile.followers_count),
    mediaCount: num(profile.media_count),
    days,
    reachByDay,
    totals,
    posts: detailed,
    warnings,
  };
}

export type IgCalendarPost = { id: string; caption: string; permalink: string | null; day: string };

/** Recent posts with the Jakarta date they went out, for the content calendar. */
export async function fetchRecentPosts({ token, accountId }: { token: string; accountId?: string }, fetcher: typeof fetch = fetch): Promise<IgCalendarPost[]> {
  const get = graphGet(token, fetcher);
  const id = accountId || (await findAccountId(get));
  if (!/^[0-9]+$/.test(id)) throw new Error("ID akun Instagram harus berupa angka.");
  const body = await get(`${id}/media`, { fields: "id,caption,permalink,timestamp", limit: "50" });
  return list(body.data).flatMap((m) => {
    const at = Date.parse(str(m.timestamp));
    if (Number.isNaN(at)) return [];
    return [{ id: str(m.id), caption: str(m.caption).slice(0, 80), permalink: instagramLink(m.permalink), day: new Date(at + 7 * 3_600_000).toISOString().slice(0, 10) }];
  });
}
