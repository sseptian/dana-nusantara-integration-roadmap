# Prototype Demo — PT Dana Nusantara Digital

Aplikasi web **prototype demo (frontend-only)** untuk memvisualisasikan arsitektur target (*to-be*) hasil roadmap integrasi pada platform pinjaman online hipotetis berizin OJK, **PT Dana Nusantara Digital**, guna keperluan video demo mata kuliah **Integrasi Aplikasi Korporasi**.

> **Catatan:** Aplikasi ini adalah **Prototype** dengan seluruh data dummy lokal (`/src/data/*.json`) dan simulasi *real-time* menggunakan `setTimeout`/`setInterval`. Tidak ada backend, basis data, ataupun autentikasi produksi.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Setelah dijalankan, buka URL lokal yang ditampilkan oleh Vite (umumnya `http://localhost:5173`).

## Daftar Layar

1. **Beranda (`/`)**: Ringkasan masalah kondisi *As-Is* (45 menit persetujuan, 360 jam/bulan kerja manual, 23 koneksi point-to-point, 4 alur manual) vs target *To-Be* (<= 5 menit, T+0, otomatis, 360 derajat), serta tombol **"Mulai Demo"** untuk menjalankan panduan skenario 5 langkah.
2. **Layar 1 — Pengajuan Pinjaman Real-Time (`/pengajuan`)**: Form pengajuan dummy, stopwatch simulasi, timeline 5 tahap otomatis (*Pengajuan diterima -> Verifikasi e-KYC -> Credit scoring -> Keputusan -> Pencairan*), log topik Kafka pada panel *Event yang mengalir*, dan notifikasi dummy SMS/WhatsApp terkirim.
3. **Layar 2 — Customer 360 (`/customer-360`)**: Pencarian + 4 nasabah dummy, banner perbandingan 4 aplikasi terpisah (*As-Is*) vs 1 layar terpadu (*To-Be*), serta deteksi profil ganda (~8% pada kondisi *As-Is*) dengan tombol **"Gabungkan profil"**.
4. **Layar 3 — Dashboard Operasional (`/dashboard`)**: Kartu KPI *As-Is* vs *To-Be*, tabel rekonsiliasi pembayaran (`T+0` vs `T+3`), panel pelaporan OJK/SLIK dengan tombol **"Kirim laporan"**, grafik Recharts (Latency API p95 `< 300 ms`, Scoring `< 2 detik`, Uptime `99,95%`, Data Freshness), serta **DQ Score** untuk 4 domain data.
5. **Layar 4 — Peta Integrasi (`/arsitektur`)**: Visualisasi interaktif dengan animasi transisi antara kondisi *As-Is* (10 aplikasi, 23 garis *point-to-point*, 4 alur file manual) dan *To-Be* (Kong API Gateway, Kafka Event Backbone, BigQuery, DataHub, Vault/Keycloak, Prometheus + Grafana).
6. **Layar 5 — Consent & ROPA (`/privasi`)**: Tabel *consent* nasabah dengan tombol cabut *consent*, tabel ROPA ringkas, indikator Pejabat PDP, dan SOP penanganan pelanggaran data `3 × 24 jam`.

## Skenario Demo Video

Klik tombol **"Mulai Demo"** di Beranda untuk mengikuti alur terpandu:
1. Nasabah mengajukan pinjaman di `/pengajuan` dan melihat keputusan cepat <= 5 menit.
2. Event Kafka mengalir dan notifikasi dummy terkirim.
3. CS membuka `/customer-360` untuk melihat profil terpadu nasabah yang sama.
4. `/dashboard` menampilkan rekonsiliasi `T+0` dan pengiriman laporan OJK/SLIK otomatis.
5. `/arsitektur` dibuka untuk membandingkan topologi *As-Is* dan *To-Be*.
