import { articlesFor } from "@/content/product-blog";
import { PRODUCT_SITES } from "@/content/product-blog/types";

/** Article list of one product site, read by the product web (agsora-produk) for <site>.agsora.tech/blog. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCT_SITES.map((site) => ({ site }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  // Only the card fields: the text is served per article.
  const posts = articlesFor(site).map(({ slug, title, description, publishedAt, updatedAt }) => ({
    slug,
    title,
    description,
    publishedAt,
    updatedAt,
  }));
  return Response.json({ posts }, { headers: { "X-Robots-Tag": "noindex" } });
}
