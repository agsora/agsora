import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailBody } from "@/components/sections/product-detail-body";
import { getProduct, products, PRODUCTS_LAUNCHED } from "@/config/products";
import { isLocale, type Locale } from "@/i18n/routing";
import { jsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.id }));
}

function resolve(lang: string, slug: string) {
  const product = getProduct(slug);
  if (!product || !isLocale(lang)) return null;
  return { locale: lang as Locale, product };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const r = resolve(lang, slug);
  if (!r) return {};
  return {
    ...pageMetadata({
      absoluteTitle: r.product.metaTitle[r.locale],
      description: r.product.metaDescription[r.locale],
      path: `/products/${slug}`,
      locale: r.locale,
    }),
    // sampai rilis: tidak diindeks (harga & aplikasi publik belum siap), tautannya tetap diikuti
    ...(PRODUCTS_LAUNCHED ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ProductPage({ params }: Props) {
  const { lang, slug } = await params;
  const r = resolve(lang, slug);
  if (!r) notFound();
  const { product, locale } = r;
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: product.metaDescription[locale],
    publisher: { "@type": "Organization", name: "AG·SORA" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <ProductDetailBody product={product} />
    </>
  );
}
