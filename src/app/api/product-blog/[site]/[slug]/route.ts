import { allArticles, articlesFor } from "@/content/product-blog";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return allArticles.map(({ site, slug }) => ({ site, slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ site: string; slug: string }> }) {
  const { site, slug } = await params;
  const post = articlesFor(site).find((article) => article.slug === slug);
  if (!post) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ post }, { headers: { "X-Robots-Tag": "noindex" } });
}
