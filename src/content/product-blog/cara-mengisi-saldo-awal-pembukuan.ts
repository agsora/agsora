import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "akuntansi",
  slug: "cara-mengisi-saldo-awal-pembukuan",
  title: "Cara Mengisi Saldo Awal Saat Pindah Pembukuan",
  description: "Menentukan tanggal mulai, mengumpulkan saldo kas, piutang, dan hutang, lalu memastikan neraca awal seimbang.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Saldo awal adalah posisi keuangan pada hari terakhir pembukuan lama: kas, bank, piutang, persediaan, aset, hutang, dan modal. Pilih satu tanggal, biasanya akhir bulan, isi posisinya, lalu catat semua transaksi sesudahnya di sistem baru." },
    { type: "h2", text: "Tanggal mana yang dipilih?" },
    { type: "p", text: "Akhir bulan paling mudah karena bisa dicocokkan dengan rekening koran. Awal tahun buku lebih rapi lagi karena pendapatan dan beban mulai dari nol." },
    { type: "h2", text: "Apa yang harus dikumpulkan?" },
    { type: "ul", items: ["Hitungan kas fisik", "Saldo tiap rekening menurut rekening koran", "Daftar piutang per tagihan yang belum lunas", "Daftar hutang per tagihan yang belum dibayar", "Nilai persediaan hasil hitung fisik", "Daftar aset tetap"] },
    { type: "h2", text: "Kenapa piutang diisi per tagihan?" },
    { type: "p", text: "Kalau hanya satu angka total, Anda tidak bisa melihat umur piutang atau melunasi tagihan satu per satu." },
    { type: "h2", text: "Bagaimana kalau tidak seimbang?" },
    { type: "p", text: "Selisih biasanya berarti ada akun yang terlewat atau salah nilai. Agsora Akuntansi menampung selisihnya di akun Ekuitas Saldo Awal supaya jurnal tetap seimbang. Tetap periksa angkanya, dan saldo awal bisa diperbaiki selama bulannya belum ditutup." },
    { type: "cta", title: "Mulai pembukuan dengan rapi", text: "Coba Agsora Akuntansi gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apakah transaksi lama harus diketik ulang?", a: "Tidak. Cukup posisi pada tanggal saldo awal. Catatan lama disimpan sebagai arsip." },
    { q: "Bagaimana untuk usaha yang baru berdiri?", a: "Tidak ada saldo lama. Mulai saja dengan mencatat setoran modal." },
    { q: "Apakah saldo awal bisa dikoreksi?", a: "Bisa, selama periode tersebut belum ditutup." },
  ],
};
