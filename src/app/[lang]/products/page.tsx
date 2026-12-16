import type { Metadata } from "next";
import { ProductsBody } from "@/components/sections/products-body";
import { pageMeta } from "@/i18n/page-meta";
import { localeFromParams, type LangParams } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { PRODUCTS_LAUNCHED } from "@/config/products";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return {
    ...pageMetadata({ ...pageMeta.products[locale], path: "/products", locale }),
    // Until the products launch (prices and the public app aren't ready), keep
    // product pages out of search results and the sitemap; links stay followable.
    ...(PRODUCTS_LAUNCHED ? {} : { robots: { index: false, follow: true } }),
  };
}

export default function ProductsPage() {
  return <ProductsBody />;
}
