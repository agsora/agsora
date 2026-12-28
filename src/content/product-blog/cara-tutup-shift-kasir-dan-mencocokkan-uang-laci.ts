import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "kasir",
  slug: "cara-tutup-shift-kasir-dan-mencocokkan-uang-laci",
  title: "Cara Tutup Shift Kasir dan Mencocokkan Uang Laci",
  description: "Langkah tutup shift kasir: hitung uang laci, cocokkan dengan catatan, periksa pengeluaran, dan telusuri selisihnya.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Tutup shift berarti menghitung uang tunai di laci lalu membandingkannya dengan jumlah yang seharusnya ada: modal awal ditambah penjualan tunai, dikurangi uang yang keluar dari laci. Penjualan non-tunai dicocokkan terpisah dengan mutasi penyedia pembayarannya." },
    { type: "h2", text: "Apa yang disiapkan saat buka shift?" },
    { type: "p", text: "Hitung modal awal bersama dan catat saat itu juga. Tanpa angka awal yang jelas, selisih di akhir shift tidak bisa ditelusuri." },
    { type: "h2", text: "Bagaimana urutan tutup shift?" },
    { type: "ol", items: ["Selesaikan transaksi yang masih menggantung", "Pastikan pembatalan nota dan uang keluar sudah disetujui atau ditolak", "Hitung uang tunai per pecahan", "Masukkan hasil hitungan", "Bandingkan dengan angka seharusnya dan tulis alasan selisih", "Serahkan uang kepada penanggung jawab"] },
    { type: "h2", text: "Kenapa uang laci bisa selisih?" },
    { type: "ul", items: ["Salah memberi kembalian", "Metode bayar salah pilih, misalnya transfer dicatat tunai", "Uang dipakai belanja tanpa dicatat", "Nota dibatalkan setelah uang diterima"] },
    { type: "h2", text: "Bagaimana mencegahnya?" },
    { type: "p", text: "Satu laci satu penanggung jawab, setiap uang keluar dicatat dengan alasan, dan pembatalan nota butuh persetujuan atasan. Di Agsora Kasir, pengeluaran laci dan pembatalan nota lewat persetujuan, dan shift tidak bisa ditutup selama masih ada yang menunggu." },
    { type: "cta", title: "Tutup shift tanpa tebak-tebakan", text: "Coba Agsora Kasir gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apakah selisih kecil boleh diabaikan?", a: "Sebaiknya tetap dicatat. Selisih kecil yang berulang menunjukkan ada kebiasaan yang perlu diperbaiki." },
    { q: "Siapa yang menghitung uang?", a: "Kasir yang bertugas, idealnya disaksikan atasan atau kasir pengganti." },
    { q: "Bagaimana dengan pembayaran QRIS dan transfer?", a: "Tidak masuk hitungan laci. Cocokkan totalnya dengan laporan penyedia pembayaran atau mutasi rekening." },
  ],
};
