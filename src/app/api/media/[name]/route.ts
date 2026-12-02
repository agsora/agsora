import { readPrivateFile } from "@/lib/private-files.server";
import { sbSelect } from "@/lib/supabase";

/**
 * Serves a calendar image so Instagram can download it. Only random file names that an
 * approved or published item still refers to are served; every other upload stays private.
 */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const missing = () => new Response("Not found", { status: 404 });
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.jpg$/.test(name)) return missing();
  const rows = await sbSelect<{ id: number }>("content_items", `select=id&media_path=eq.content/${name}&status=in.(approved,published)&limit=1`);
  if (!rows?.length) return missing();
  try {
    return new Response(new Uint8Array(await readPrivateFile(`content/${name}`)), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
    });
  } catch {
    return missing();
  }
}
