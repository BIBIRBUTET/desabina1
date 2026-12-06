# Monitoring CCTV Desa Cipetir (Branch `rebuild-pam`)

Branch ini berisi versi alternatif dari dasar website di branch `main` untuk kebutuhan monitoring CCTV Desa Cipetir.

## Link Simulasi

- Portal simulasi: https://cctv.p4m.me
- Dashboard (`rebuild-pam`): https://cctv.p4m.me/rebuild-pam
- Login demo: `Admin` (atau `admin@cipetir.desa.id`) / `cipetir123`

## Fitur

- Live CCTV melalui proxy HLS (`/cctv-dvr/{slug}/live.m3u8`) agar stream tidak terkendala CORS.
- Layar Pantau penuh untuk menampilkan 2 kamera sekaligus atau fokus 1 kamera, dengan tombol jeda, ambil foto, dan catat kejadian.
- Rekaman DVR otomatis hingga 10 menit terakhir, dapat diputar ulang, lompat durasi, dan diunduh (`.ts`).
- Riwayat aktivitas dan catatan kejadian tersimpan di database.
- Menu Pengaturan Kamera, Status Sistem, Bantuan SOP, serta mode terang dan gelap.

## Stack

- Backend: Laravel 13, PHP 8.4, SQLite (dapat dipindahkan ke MySQL/PostgreSQL melalui `.env`)
- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS v4, `hls.js`

## Cara Menjalankan di Lokal

1. Setup `.env` dan dependency PHP:
   ```bash
   cp .env.example .env
   composer install
   php artisan key:generate
   ```

2. Buat database SQLite dan isi data awal:
   ```bash
   touch database/database.sqlite
   php artisan migrate --seed
   ```

3. Build frontend dan jalankan server:
   ```bash
   pnpm install
   pnpm build
   php artisan serve
   ```

4. Buka di `http://127.0.0.1:8000` (atau `/rebuild-pam`).

## Catatan

Simulasi saat ini masih menggunakan 2 sumber stream HLS publik. Untuk tahap pemasangan di Desa Cipetir, stream RTSP dari NVR CCTV dapat dihubungkan melalui MediaMTX, lalu alamat stream diganti dari menu Pengaturan.
