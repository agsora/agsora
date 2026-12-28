import type { Block } from "@/config/blog";

/** Product sites that show their own blog at <site>.agsora.tech/blog. */
export const PRODUCT_SITES = ["hris", "kasir", "akuntansi", "inventaris"] as const;
export type ProductSite = (typeof PRODUCT_SITES)[number];

export type ProductArticle = {
  site: ProductSite;
  slug: string;
  /** At most 60 characters: used as <title> and <h1>. */
  title: string;
  /** At most 155 characters: meta description and card text. */
  description: string;
  publishedAt: string; // ISO date
  updatedAt?: string; // ISO date
  body: Block[];
  faq: { q: string; a: string }[];
};
