# Demo Platform Pinjaman — PT Dana Nusantara Digital

Aplikasi web **prototype demo (frontend-only)** untuk memvisualisasikan sistem platform pinjaman online hipotetis berizin OJK, **PT Dana Nusantara Digital**.

> **Catatan:** Aplikasi ini adalah **Prototype - data dummy** dengan seluruh data tersimpan di `/src/data/*.json` dan alur *real-time* disimulasikan di sisi klien.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Setelah dijalankan, buka URL lokal yang ditampilkan oleh Vite (umumnya `http://localhost:5173`).

## Alur Demo Terpandu (4 Langkah)

Klik tombol **"Mulai Demo"** di Beranda untuk memunculkan bilah navigasi tetap di bagian atas:
`1. Pengajuan -> 2. Customer 360 -> 3. Dashboard -> 4. Privasi`

Data pengajuan pinjaman yang disetujui di `/pengajuan` otomatis terbawa lewat state global ke `/customer-360` (membuka nasabah yang sama) serta ke `/dashboard` (menambah transaksi rekonsiliasi `T+0`, kontrak di laporan OJK/SLIK, dan log event Kafka).

## Daftar Halaman

1. **Beranda (`/`)**: Judul demo, pengantar singkat, tombol besar **"Mulai Demo"**, dan kartu pintas ke 4 halaman demo.
2. **Pengajuan Pinjaman (`/pengajuan`)**: Form ringkas (validasi NIK 16 digit, format Rupiah langsung, tombol *Isi contoh data* & *Reset*), stopwatch besar `mm:ss`, progress bar target `<= 05:00`, timeline 5 tahap dengan ikon & durasi `mm:ss`, terminal gelap `"Event yang mengalir"`, serta kartu hasil dengan notifikasi SMS/WhatsApp.
3. **Customer 360 (`/customer-360`)**: Pencarian *autocomplete* + 4 nasabah dummy, tampilan 2 kolom (profil, e-KYC, consent, riwayat pinjaman, pembayaran, keluhan, log interaksi), serta penggabungan profil ganda dengan pratinjau perbandingan dua profil.
4. **Dashboard Operasional (`/dashboard`)**: KPI operasional, rekonsiliasi `T+0` dengan tombol **"Selesaikan selisih"**, pelaporan OJK/SLIK dengan stepper 3 tahap & dialog konfirmasi, grafik latency (`< 300 ms`, `< 2 detik`), uptime (`99,95%`), DQ Score DataHub (`95%` & `98%`), serta log event real-time.
5. **Consent & ROPA (`/privasi`)**: 3 tab (**Consent** dengan dialog pencabutan & log audit mini, **ROPA** dengan tooltip dasar pemrosesan & retensi, dan **Insiden** dengan Pejabat PDP + simulasi hitung mundur SOP *breach* `3 × 24 jam`).
