import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "hris",
  slug: "cara-membuat-surat-keterangan-kerja",
  title: "Cara Membuat Surat Keterangan Kerja yang Benar",
  description: "Isi surat keterangan kerja, contoh susunan kalimat, dan cara menyiapkannya cepat saat karyawan memintanya.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Surat keterangan kerja menyatakan bahwa seseorang bekerja, atau pernah bekerja, di perusahaan Anda pada jabatan dan periode tertentu. Isinya cukup identitas perusahaan, identitas karyawan, jabatan, tanggal mulai dan selesai, keperluan, serta tanda tangan pejabat yang berwenang." },
    { type: "h2", text: "Untuk apa surat ini dipakai?" },
    { type: "p", text: "Biasanya untuk pengajuan kredit atau sewa, pengurusan visa, pendaftaran sekolah anak, atau melamar pekerjaan berikutnya. Menuliskan keperluannya membuat surat tidak dipakai di luar maksudnya." },
    { type: "h2", text: "Apa susunan isinya?" },
    { type: "ol", items: ["Kop surat dan nomor surat", "Nama dan jabatan penanda tangan", "Nama, nomor induk, dan jabatan karyawan", "Tanggal mulai bekerja, dan tanggal berakhir bila sudah keluar", "Keperluan surat", "Tempat, tanggal, tanda tangan, dan stempel"] },
    { type: "h2", text: "Contoh kalimat pokoknya" },
    { type: "callout", title: "Contoh", text: "Dengan ini menerangkan bahwa [nama] bekerja di [perusahaan] sebagai [jabatan] sejak [tanggal] sampai surat ini dibuat. Surat ini diberikan untuk keperluan [keperluan]." },
    { type: "h2", text: "Apa yang sebaiknya tidak dicantumkan?" },
    { type: "ul", items: ["Besaran gaji, kecuali diminta karyawan untuk keperluannya", "Penilaian pribadi tentang karyawan", "Data pribadi yang tidak dibutuhkan penerima surat"] },
    { type: "h2", text: "Bagaimana menyiapkannya lebih cepat?" },
    { type: "p", text: "Pakai satu templat dan ambil data dari catatan karyawan, sehingga jabatan dan tanggal tidak diketik ulang. Agsora HRIS menyediakan menu surat keterangan kerja yang terhubung dengan data karyawan." },
    { type: "cta", title: "Surat dari data yang sama", text: "Coba Agsora HRIS gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Siapa yang berhak menandatangani?", a: "Pejabat yang diberi wewenang oleh perusahaan, umumnya pimpinan atau kepala HR." },
    { q: "Apakah karyawan yang sudah keluar boleh memintanya?", a: "Boleh. Cantumkan periode kerjanya dengan tanggal mulai dan tanggal berakhir." },
    { q: "Apakah gaji harus dicantumkan?", a: "Tidak harus. Cantumkan hanya bila karyawan memintanya, misalnya untuk pengajuan kredit." },
    { q: "Perlu nomor surat?", a: "Sebaiknya ya, supaya keaslian surat bisa dicek kembali di arsip perusahaan." },
  ],
};
