import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "hris",
  slug: "cara-membuat-surat-peringatan-karyawan-sp1-sp2-sp3",
  title: "Cara Membuat Surat Peringatan Karyawan SP1, SP2, SP3",
  description: "Urutan, isi wajib, dan masa berlaku surat peringatan karyawan, plus cara menyimpannya supaya tidak tercecer saat dibutuhkan.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Surat peringatan dibuat tertulis, menyebut pelanggaran yang jelas beserta tanggalnya, menunjuk aturan yang dilanggar, dan menyatakan sampai kapan surat itu berlaku. Urutan umumnya SP1, SP2, lalu SP3, kecuali perjanjian kerja, peraturan perusahaan, atau PKB mengatur lain." },
    { type: "h2", text: "Kapan surat peringatan diberikan?" },
    { type: "p", text: "Saat karyawan melanggar ketentuan yang tertulis dan sudah diberitahukan kepadanya. Teguran lisan boleh mendahului, tetapi hanya surat tertulis yang bisa dibuktikan kemudian." },
    { type: "h2", text: "Apa saja yang harus ada di dalam surat?" },
    { type: "ul", items: ["Nomor dan tanggal surat", "Nama, jabatan, dan unit kerja karyawan", "Kejadian: apa, kapan, dan di mana", "Pasal peraturan perusahaan atau perjanjian kerja yang dilanggar", "Perbaikan yang diharapkan", "Masa berlaku dan akibat bila terulang", "Tanda tangan pihak perusahaan dan tanda terima karyawan"] },
    { type: "h2", text: "Berapa lama surat peringatan berlaku?" },
    { type: "p", text: "PP Nomor 35 Tahun 2021 pada umumnya memberi masa berlaku paling lama 6 bulan untuk tiap surat peringatan, dengan pengaturan lebih rinci di perjanjian kerja, peraturan perusahaan, atau PKB. Cek aturan terbaru sebelum dipakai, terutama bila surat akan menjadi dasar pemutusan hubungan kerja." },
    { type: "h2", text: "Langkah membuatnya" },
    { type: "ol", items: ["Kumpulkan bukti: catatan absensi, laporan atasan, atau dokumen lain", "Dengarkan penjelasan karyawan dan catat", "Tentukan tingkat peringatan sesuai aturan perusahaan", "Tulis surat dengan bahasa yang lugas, tanpa penilaian pribadi", "Serahkan langsung, minta tanda terima, lalu arsipkan"] },
    { type: "h2", text: "Bagaimana menyimpannya?" },
    { type: "p", text: "Simpan di berkas karyawan yang sama dengan data kontrak dan absensinya, bukan di laptop satu orang. Di Agsora HRIS, surat peringatan SP1 sampai SP3 tercatat per karyawan." },
    { type: "cta", title: "Rapikan data karyawan", text: "Coba Agsora HRIS gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apakah harus selalu mulai dari SP1?", a: "Tidak selalu. Perjanjian kerja, peraturan perusahaan, atau PKB dapat menetapkan pelanggaran tertentu yang langsung dikenai peringatan lebih tinggi." },
    { q: "Bagaimana bila karyawan menolak tanda tangan?", a: "Catat penolakan itu pada surat, hadirkan saksi saat menyerahkan, dan kirim salinannya lewat jalur yang ada buktinya." },
    { q: "Apakah SP menghapus gaji atau bonus?", a: "Surat peringatan sendiri bukan potongan gaji. Akibat lain hanya berlaku bila diatur tertulis dan sesuai peraturan yang berlaku." },
    { q: "Apa yang terjadi setelah masa berlaku habis?", a: "Peringatan itu tidak lagi dihitung sebagai tingkat sebelumnya, tetapi arsipnya tetap disimpan." },
  ],
};
