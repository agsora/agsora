# Operasi production AGSORA pada ECS

Target deployment adalah Ubuntu 24.04 LTS dengan 2 vCPU, sekitar 3.5 GiB RAM yang dapat dipakai, swap 4 GiB, PostgreSQL 16, Nginx, dan Node.js 24. Aplikasi berjalan sebagai `agsora`; PostgreSQL tetap di loopback. Aktivasi production menunggu persetujuan cutover, kesiapan database, kredensial server, HTTPS, dan pengujian rollback.

## Struktur aplikasi

```text
/var/www/agsora/
  apps/<nama>/repository
  apps/<nama>/releases/<commit-sha>
  apps/<nama>/shared/.env.production
  apps/<nama>/shared/logs/
  apps/<nama>/current -> releases/<commit-sha>
  apps/<nama>/previous -> releases/<commit-sha-sebelumnya>
  ops/bin/
  ops/templates/
  ops/logs/
  ops/snapshots/
  ops/backups/
```

Setiap aplikasi baru mendapatkan direktori, port loopback, nama proses PM2, database, dan role sendiri. Baseline satu proses Node per aplikasi; mulai dengan pool database maksimum 5 koneksi per proses. Ukur total memori sebelum menambah aplikasi atau worker. Jangan menyamakan pemisahan database dengan isolasi OS: proses di akun Unix yang sama masih memiliki akses yang sama terhadap file akun tersebut.

## Alur deployment setelah disetujui

Workflow `.github/workflows/ecs-production.yml` memverifikasi commit `master` melalui npm ci, lint, dan build pada GitHub-hosted runner. Server memeriksa hasil workflow melalui API publik GitHub dan mengambil commit yang sama setelah CI berhasil. Tidak diperlukan private key SSH di GitHub, runner production, atau pembukaan SSH untuk IP runner.

`poll-deploy.sh` berhenti tanpa perubahan jika file `shared/auto-deploy.enabled` belum ada. Jadwal polling belum diaktifkan pada tahap persiapan. Sebelum aktivasi, lindungi branch `master`, wajibkan review dan CI, serta batasi siapa yang dapat mengubah workflow. API publik memiliki rate limit; interval 5 menit menggunakan sekitar 12 permintaan per jam. Kegagalan API menghentikan deployment dan mempertahankan rilis yang sedang berjalan.

`deploy.sh FULL_COMMIT_SHA` melakukan fetch, memverifikasi ancestry terhadap master, mengunci deployment/build, membuat rilis baru, memasang symlink environment mode 600, membangun, mengganti symlink `current`, lalu menjalankan PM2 sebagai `agsora`. Health check mensyaratkan status HTTP 200 dengan Host production dan header HTTPS. Kegagalan mencoba mengaktifkan rilis sebelumnya. Tidak ada migrasi database otomatis atau penghapusan rilis. Fork mode dapat menimbulkan jeda singkat saat restart aplikasi.

Konfigurasi operasional yang dijalankan pipeline berada di `ops/bin` dan `ops/templates`. Perubahan file `deploy/` dalam Git harus ditinjau dan disalin ke lokasi operasional secara eksplisit; pipeline tidak mengganti skripnya sendiri.

Rilis diagnostik tanpa environment production tidak boleh dipromosikan. Siapkan commit rilis baru setelah environment siap; variabel `NEXT_PUBLIC_*` dibekukan saat build. Rahasia server tetap di `shared/.env.production` dan tidak disalin ke repository atau log.

## Recovery dan rollback

Untuk gangguan aplikasi, periksa `pm2 list`, log `shared/logs`, status Nginx, ruang disk, dan PostgreSQL. Catat commit aktif dan path snapshot sebelum mengubah konfigurasi. Untuk rollback manual, periksa `readlink -f previous`, lalu jalankan `deploy.sh` dengan SHA rilis tersebut. Perintah menjalankan kembali health check dan menyimpan daftar proses PM2. Jangan mengubah symlink ke direktori yang belum berhasil dibangun.

Rollback kode tidak membatalkan perubahan data. Gunakan migrasi yang kompatibel dengan versi sebelumnya; perubahan destruktif memerlukan backup, rehearsal, maintenance window, dan persetujuan tersendiri. Bila rollback aplikasi gagal, pertahankan log dan snapshot; jangan menghapus database atau release.

Untuk kehilangan server, provision ulang Ubuntu 24.04 dengan konfigurasi yang telah disetujui, SSH terbatas, PostgreSQL loopback, dan user deployment non-root. Provision role database, ambil dump offsite, verifikasi checksum, restore ke database kosong, lalu uji aplikasi. Aktifkan Nginx/HTTPS dan cutover DNS hanya setelah pemeriksaan berhasil. RPO awal yang diusulkan 24 jam untuk dump harian; RTO harus diukur lewat latihan restore.

## Nginx dan HTTPS

Gunakan reverse proxy ke `127.0.0.1:3000`, pertahankan Host dan X-Forwarded-Proto, batasi body 6 MiB untuk upload aplikasi, dan nonaktifkan buffering untuk streaming. Gunakan virtual host khusus `dashboard.agsora.tech` hanya setelah domain tersebut disetujui. Pemisahan host dashboard tidak menggantikan autentikasi aplikasi.

Jalankan Next.js 16.3.4 dengan `--hostname localhost` pada host ini. Binding eksplisit `127.0.0.1` menyebabkan init URL dan normalisasi NextURL berbeda, sehingga rewrite bahasa berubah menjadi request eksternal, redirect berulang, atau error TLS ketika menerima X-Forwarded-Proto HTTPS. Konfigurasi localhost telah diuji mendengarkan hanya di `127.0.0.1`; verifikasi kembali hasil resolusi dan `ss -lnt` setelah perubahan host. Perbaikan ini tidak memerlukan perubahan proxy aplikasi.

Sebelum mengaktifkan konfigurasi root: backup file lama, jalankan `nginx -t`, kemudian reload. Bila validasi gagal, pulihkan konfigurasi sebelumnya. Jangan mengaktifkan proxy dengan upstream yang belum lulus health check.

SSL dapat diterbitkan setelah kepemilikan domain tervalidasi. Untuk HTTP-01, A/AAAA dan jalur ACME harus mencapai server yang sesuai. DNS-01 merupakan alternatif sebelum cutover jika akses DNS tersedia. Instalasi Certbot memerlukan root dan persetujuan perubahan konfigurasi. Setelah sertifikat dipasang, verifikasi HTTPS dari luar, timer renewal, dan `certbot renew --dry-run`. Jangan memasang redirect HTTPS sebelum sertifikat dan listener TLS siap. [Dokumentasi Certbot](https://certbot.eff.org/instructions?ws=nginx&os=pip).

## PostgreSQL dan migrasi dari Supabase

Aplikasi saat ini menggunakan REST `/rest/v1` dan Supabase Storage. File migrasi juga merujuk role `anon`, `authenticated`, `service_role`, serta `storage.buckets`. PostgreSQL biasa tidak menyediakan API atau layanan tersebut. Mengubah URL menjadi koneksi PostgreSQL tidak cukup.

Rencana migrasi yang dipilih adalah mengganti helper REST dengan query PostgreSQL berparameter, memakai driver dan pool kecil, serta mengganti operasi Storage dengan penyimpanan privat yang memiliki pemeriksaan akses dan backup. Hindari menjalankan seluruh stack Supabase pada instance kecil ini sebelum ada pengukuran kapasitas.

1. Inventarisasi seluruh tabel, view, sequence, fungsi, policy, file dokumen, signed URL, dan endpoint yang mengakses Supabase. Inventarisasi juga job Vercel untuk IndexNow, iklan, dan pengingat invoice; jangan mengaktifkan job pengiriman ganda saat transisi.
2. Buat migrasi khusus PostgreSQL dengan ownership aplikasi, grants minimum, dan transaksi. Pisahkan owner NOLOGIN, role migrator, dan role runtime. Role runtime tidak boleh memiliki CREATEDB atau hak superuser. Pertahankan database lama.
3. Implementasikan adapter SQL berparameter untuk filter, pagination, agregasi, upsert, dan update bersyarat. Pertahankan kontrol akses owner/sales/client dan perilaku error; validasi SQL injection, transaksi keuangan, serta pembaruan quote secara serentak.
4. Tentukan sumber data sebenarnya. Akses database lokal/Supabase dan dump belum diberikan. Persiapkan dump konsisten dengan versi pg_dump yang mendukung versi sumber, inventarisasi extension, lalu ekspor dokumen terpisah beserta checksum.
5. Restore ke database rehearsal baru menggunakan `pg_restore --no-owner --no-privileges --exit-on-error --single-transaction` dan role yang tepat, setelah schema Supabase disesuaikan. Jangan menjalankan `--clean` terhadap database yang ada. Bandingkan row count, sequence, constraint, nilai finansial, dan checksum dokumen.
6. Uji login owner/sales, portal client, leads, invoice, quote, subscription, dokumen, blog analytics, dan integrasi eksternal pada lingkungan terisolasi. Pastikan pengujian tidak mengirim email atau perubahan iklan sungguhan.
7. Setelah persetujuan: tentukan maintenance window, hentikan penulisan sumber, ambil backup final, restore/sinkronkan delta, validasi ulang, lalu aktifkan koneksi baru. Pertahankan sumber lama untuk rollback dengan rencana rekonsiliasi data yang tertulis.

Dump dan restore harus dilakukan dengan izin yang memadai; keberhasilan membaca daftar arsip tidak membuktikan recovery berhasil. [Dokumentasi backup PostgreSQL 16](https://www.postgresql.org/docs/16/backup-dump.html).

## Resource dan database tuning

Baseline usulan untuk server gabungan aplikasi/database: shared_buffers 512 MiB, effective_cache_size 1536 MiB, work_mem 4 MiB, maintenance_work_mem 128 MiB, max_connections 60, dan parallel query 1 worker. Ini adalah titik awal, bukan hasil benchmark workload production. work_mem berlaku per operasi query dan dapat dikalikan oleh koneksi serta parallel worker. Kurangi jumlah koneksi hanya setelah memeriksa total pool aplikasi. Beberapa parameter memerlukan restart PostgreSQL yang terjadwal. Pertahankan fsync, full_page_writes, dan synchronous_commit. [Dokumentasi resource PostgreSQL 16](https://www.postgresql.org/docs/16/runtime-config-resource.html).

Swappiness 10 dan swap 4 GiB sudah tersedia; jangan menaikkan cache atau menghapus cache kernel tanpa bukti kebutuhan. Resource check lokal berjalan tiap 5 menit, menandai RAM >=85% atau disk >=80%, dan menyimpan peringatan ke syslog. Ini belum merupakan alert eksternal atau uptime monitoring. Pantau CPU, memory available, swap-in/out, disk/inode, pertumbuhan WAL, waktu query, koneksi, umur backup, serta error HTTP.

## Backup harian ke penyimpanan terpisah

Tujuan offsite yang sudah dimiliki perusahaan harus ditentukan sebelum mengaktifkan jadwal. Jangan membeli layanan baru tanpa persetujuan. Siapkan role backup dengan hak baca yang cukup, `.pg_service.conf`, `.pgpass` mode 600, dan rclone remote terenkripsi. Role runtime tidak otomatis memiliki seluruh hak backup, terutama bila ada RLS.

Draf skrip backup membuat dump custom, memeriksa daftar arsip, membuat SHA-256, mengunggah ke remote terpisah, dan membandingkan byte hasil unggahan. Jadwalkan satu kali sehari pada 02.30 WIB setelah credential dan tujuan diverifikasi. Kegagalan harus memicu alert; file SUCCESS hanya berarti transfer lolos pemeriksaan, bukan latihan recovery. Dump tidak mencakup seluruh role cluster atau file upload; keduanya memerlukan backup terpisah yang terlindungi. Hindari menyalin hash password role ke log.

Lakukan restore berkala ke database terisolasi, jalankan pemeriksaan data serta fungsi aplikasi, dan catat durasi. Retensi dan pruning memerlukan persetujuan sebelum menghapus backup. Tanpa pruning, pertumbuhan storage harus dipantau. Jangan menyebut backup lokal pada disk ECS sebagai offsite backup.

## Referensi PM2

Daftarkan startup systemd khusus user `agsora`, lalu verifikasi User, MainPID, status enabled/active, dan hasil `pm2 resurrect` pada maintenance window. Jangan menjalankan aplikasi dari daemon PM2 root. [Dokumentasi startup PM2](https://pm2.keymetrics.io/docs/usage/startup/).
