import type { ProductArticle } from "./types";

export const article: ProductArticle = {
  site: "inventaris",
  slug: "cara-membuat-label-qr-dan-daftar-aset-kantor",
  title: "Cara Membuat Daftar Aset Kantor dengan Label QR",
  description: "Data yang perlu dicatat, penomoran aset, penempelan label QR, dan cara memeriksa aset secara berkala.",
  publishedAt: "2026-12-29",
  body: [
    { type: "p", text: "Daftar aset yang bisa dipercaya memberi tiap barang satu nomor, mencatat siapa pemegangnya dan di mana letaknya, lalu menempelkan nomor itu pada barangnya. Label QR membuat datanya bisa dibuka dari kamera HP." },
    { type: "h2", text: "Barang mana yang dicatat sebagai aset?" },
    { type: "p", text: "Barang yang dipakai lama dan perlu dipertanggungjawabkan, misalnya laptop, printer, meja, AC, dan alat kerja. Barang habis pakai seperti kertas dikelola sebagai stok." },
    { type: "h2", text: "Data apa yang perlu dicatat?" },
    { type: "ul", items: ["Nomor aset", "Nama, merek, dan nomor seri", "Tanggal serta harga perolehan", "Lokasi dan pemegang", "Kondisi", "Jadwal perawatan atau masa garansi"] },
    { type: "h2", text: "Langkah memulainya" },
    { type: "ol", items: ["Data per ruangan supaya tidak ada yang terlewat", "Beri nomor yang tidak pernah dipakai ulang", "Cetak dan tempel label di tempat yang mudah dipindai", "Catat serah terima saat barang berpindah tangan", "Periksa fisik secara berkala dan cocokkan dengan daftar"] },
    { type: "h2", text: "Bagaimana memakainya sehari-hari?" },
    { type: "p", text: "Saat memeriksa, pindai label dan perbarui kondisi atau lokasinya. Agsora Inventaris menyediakan pencatatan aset kantor dengan label QR yang membuka halaman aset tersebut." },
    { type: "cta", title: "Tahu di mana tiap aset", text: "Coba Agsora Inventaris gratis 14 hari.", href: "/daftar", label: "Mulai gratis" },
  ],
  faq: [
    { q: "Apa beda label QR dan barcode garis?", a: "QR bisa memuat alamat halaman aset dan mudah dibaca kamera HP." },
    { q: "Bagaimana kalau label rusak?", a: "Cetak ulang dengan nomor yang sama. Nomor aset tidak boleh berubah." },
    { q: "Seberapa sering aset diperiksa?", a: "Sesuaikan dengan nilai dan risikonya. Banyak usaha memulai dengan setahun sekali." },
  ],
};
