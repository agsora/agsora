import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "akuntansi",
  slug: "cara-membuat-invoice-tagihan-pelanggan",
  title: "Cara Membuat Invoice Tagihan Pelanggan yang Jelas",
  description: "Isi invoice yang wajib ada, cara mengirim dan menindaklanjutinya, serta menghindari tagihan yang dibayar terlambat.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Invoice yang jelas memuat identitas penjual dan pembeli, nomor unik, tanggal, rincian barang atau jasa, total, tanggal jatuh tempo, dan cara membayar. Semakin sedikit yang perlu ditanyakan pelanggan, semakin cepat tagihan diproses." },
    { type: "h2", text: "Apa saja isi invoice?" },
    { type: "ul", items: ["Nama, alamat, dan kontak usaha Anda", "Nama pelanggan", "Nomor invoice yang berurutan", "Tanggal terbit dan jatuh tempo", "Rincian, jumlah, harga, dan potongan", "Pajak bila usaha Anda wajib memungutnya", "Rekening pembayaran dan catatan"] },
    { type: "h2", text: "Bagaimana supaya cepat dibayar?" },
    { type: "ol", items: ["Sepakati tempo sebelum pekerjaan dimulai", "Kirim invoice pada hari barang diterima atau jasa selesai", "Pastikan sampai ke bagian yang membayar", "Ingatkan sebelum jatuh tempo", "Catat pembayaran pada tagihan yang tepat"] },
    { type: "h2", text: "Bagaimana dengan tagihan bulanan?" },
    { type: "p", text: "Sewa, langganan, atau retainer sebaiknya dijadwalkan berulang supaya tidak ada bulan yang terlewat." },
    { type: "h2", text: "Bagaimana mengelolanya di Agsora?" },
    { type: "p", text: "Agsora Akuntansi membuat tagihan dengan logo dan rekening Anda, mengirim email berlampiran PDF, menyiapkan pesan WhatsApp untuk Anda kirim, dan menjalankan tagihan berulang. Tagihan yang diterbitkan langsung tercatat sebagai piutang." },
    { type: "cta", title: "Tagihan dan pembukuan jadi satu", text: "Coba Agsora Akuntansi gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apa beda invoice dan kuitansi?", a: "Invoice meminta pembayaran. Kuitansi membuktikan pembayaran sudah diterima." },
    { q: "Bolehkah invoice yang salah dihapus?", a: "Sebaiknya dibatalkan, bukan dihapus, lalu dibuat yang baru supaya urutan nomornya bisa dipertanggungjawabkan." },
    { q: "Apakah semua invoice harus memuat PPN?", a: "Tidak. Kewajiban memungut pajak bergantung pada status usaha Anda. Cek aturan terbaru atau tanyakan konsultan pajak." },
  ],
};
