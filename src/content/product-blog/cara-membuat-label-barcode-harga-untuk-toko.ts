import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "kasir",
  slug: "cara-membuat-label-barcode-harga-untuk-toko",
  title: "Cara Membuat Label Barcode Harga untuk Toko",
  description: "Memilih kode barang, ukuran label, dan printer untuk membuat label barcode harga sendiri di toko.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Label barcode dibuat dari tiga hal: kode yang unik untuk tiap barang, ukuran label yang muat di kemasan, dan printer label. Barang yang sudah punya barcode pabrik tidak perlu dibuatkan lagi." },
    { type: "h2", text: "Kode apa yang dipakai?" },
    { type: "p", text: "Pakai kode barang internal yang tidak pernah dipakai ulang. Varian berbeda, misalnya ukuran atau warna, harus punya kode sendiri supaya stoknya tidak tercampur." },
    { type: "h2", text: "Ukuran label mana yang cocok?" },
    { type: "ul", items: ["33x15 mm untuk barang kecil", "40x30 mm untuk kebanyakan barang rak", "50x30 atau 60x40 mm bila nama barang panjang"] },
    { type: "h2", text: "Langkah membuatnya" },
    { type: "ol", items: ["Rapikan daftar barang dan kodenya", "Pilih ukuran label dan jumlah label per baris", "Cetak satu contoh", "Pindai contoh itu dengan alat yang dipakai di kasir", "Cetak sisanya, lalu tempel sebelum barang masuk rak"] },
    { type: "h2", text: "Kenapa barcode tidak terbaca?" },
    { type: "p", text: "Biasanya karena cetakan terlalu kecil, pudar, terlipat, atau tertutup plastik mengilap. Perbesar label dan cek kualitas kertas termalnya." },
    { type: "p", text: "Agsora Kasir bisa mengirim label langsung ke printer label berbahasa TSPL lewat Bluetooth, COM, atau USB. Coba cetak satu contoh dengan printer Anda sebelum membeli label dalam jumlah banyak." },
    { type: "cta", title: "Label dan kasir dari data yang sama", text: "Coba Agsora Kasir gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apakah harus beli printer barcode khusus?", a: "Untuk cetak rutin, printer label lebih praktis dan rapi daripada printer kertas biasa." },
    { q: "Bolehkah memakai barcode dari pabrik?", a: "Boleh, dan itu paling hemat. Cukup daftarkan barcode tersebut pada data barang." },
    { q: "Apakah harga perlu dicetak di label?", a: "Boleh, tetapi bila harga sering berubah, label harus dicetak ulang. Harga di rak sering lebih mudah diganti." },
  ],
};
