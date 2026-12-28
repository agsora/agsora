import type { ProductArticle } from "./types";
import { article as a1 } from "./cara-membuat-invoice-tagihan-pelanggan";
import { article as a2 } from "./cara-membuat-label-barcode-harga-untuk-toko";
import { article as a3 } from "./cara-membuat-label-qr-dan-daftar-aset-kantor";
import { article as a4 } from "./cara-membuat-surat-keterangan-kerja";
import { article as a5 } from "./cara-membuat-surat-peringatan-karyawan-sp1-sp2-sp3";
import { article as a6 } from "./cara-mengelola-permintaan-alat-tulis-kantor";
import { article as a7 } from "./cara-mengisi-saldo-awal-pembukuan";
import { article as a8 } from "./cara-tutup-shift-kasir-dan-mencocokkan-uang-laci";

export const allArticles: ProductArticle[] = [ a1, a2, a3, a4, a5, a6, a7, a8 ];

// Fail the build on a duplicate address within one site.
if (new Set(allArticles.map((a) => `${a.site}/${a.slug}`)).size !== allArticles.length) {
  throw new Error("Duplicate product blog slug");
}

/** Articles of one product site, newest first. */
export function articlesFor(site: string): ProductArticle[] {
  return allArticles
    .filter((article) => article.site === site)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}
