import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "inventaris",
  slug: "cara-mengelola-permintaan-alat-tulis-kantor",
  title: "Cara Mengelola Permintaan ATK Karyawan",
  description: "Alur permintaan alat tulis kantor yang tercatat: stok, pengajuan, persetujuan, penyerahan, dan pembelian ulang.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Permintaan ATK rapi bila lewat satu jalur: karyawan mengajukan, penanggung jawab menyetujui, barang diserahkan, dan stok berkurang. Tanpa catatan itu, kekurangan baru ketahuan saat lemari sudah kosong." },
    { type: "h2", text: "Apa yang disiapkan lebih dulu?" },
    { type: "ul", items: ["Daftar barang beserta satuannya", "Jumlah stok nyata saat mulai", "Batas minimum untuk barang yang sering dipakai", "Satu orang penanggung jawab gudang"] },
    { type: "h2", text: "Bagaimana alur permintaannya?" },
    { type: "ol", items: ["Karyawan memilih barang dan jumlah", "Atasan atau petugas GA menyetujui", "Petugas menyerahkan barang dan mencatatnya", "Stok diperbarui", "Barang di bawah batas minimum diajukan untuk dibeli"] },
    { type: "h2", text: "Bagaimana menekan pemborosan?" },
    { type: "p", text: "Lihat pemakaian per bagian dari catatan permintaan. Tujuannya bukan membatasi kebutuhan kerja, melainkan menemukan pembelian ganda dan barang yang menumpuk." },
    { type: "h2", text: "Bagaimana dengan aplikasi?" },
    { type: "p", text: "Agsora Inventaris memuat permintaan alat tulis kantor dari stok dan pengadaan barang, sehingga pengajuan dan pembeliannya tidak tercecer di chat." },
    { type: "cta", title: "Permintaan ATK dalam satu tempat", text: "Coba Agsora Inventaris gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apakah semua permintaan perlu persetujuan?", a: "Tidak harus. Barang murah bisa cukup dicatat, sedangkan yang bernilai lebih besar disetujui dulu." },
    { q: "Berapa batas stok minimum?", a: "Perkirakan pemakaian selama waktu tunggu pembelian, lalu tambahkan sedikit cadangan." },
    { q: "Seberapa sering stok dihitung ulang?", a: "Sebulan sekali cukup sebagai awal, lebih sering untuk barang yang cepat habis." },
  ],
};
