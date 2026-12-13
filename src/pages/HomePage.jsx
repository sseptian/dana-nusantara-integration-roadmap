import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Network,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DEMO_STEPS, useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

const COMPARISON_ITEMS = [
  {
    aspek: 'Waktu persetujuan pinjaman',
    asIs: '45 menit (hingga 6 jam saat puncak)',
    toBe: '<= 5 menit (simulasi ~4 menit)',
  },
  {
    aspek: 'Beban kerja manual bulanan',
    asIs: '360 jam/bulan entri ulang & cek berkas',
    toBe: '38 jam/bulan pengecualian saja',
  },
  {
    aspek: 'Arsitektur koneksi aplikasi',
    asIs: '23 koneksi point-to-point + 4 alur manual',
    toBe: 'Kong API Gateway + Kafka Event Backbone',
  },
  {
    aspek: 'Rekonsiliasi & tampilan nasabah',
    asIs: 'Rekonsiliasi T+3 & 4 aplikasi CS terpisah',
    toBe: 'Rekonsiliasi otomatis T+0 & Customer 360 derajat',
  },
];

const SCREEN_LINKS = [
  {
    to: '/pengajuan',
    title: 'Layar 1: Pengajuan Pinjaman Real-Time',
    desc: 'Simulasi pengajuan, stopwatch, timeline 5 tahap, log Kafka, dan notifikasi SMS/WhatsApp.',
    icon: FileCheck2,
  },
  {
    to: '/customer-360',
    title: 'Layar 2: Customer 360',
    desc: 'Satu layar terpadu profil, e-KYC, pinjaman, pembayaran, keluhan, dan penggabungan profil ganda.',
    icon: Users,
  },
  {
    to: '/dashboard',
    title: 'Layar 3: Dashboard Operasional',
    desc: 'KPI As-Is vs To-Be, rekonsiliasi T+0, pelaporan OJK/SLIK, grafik SLA, dan DQ Score.',
    icon: Activity,
  },
  {
    to: '/arsitektur',
    title: 'Layar 4: Peta Integrasi',
    desc: 'Visualisasi interaktif 10 aplikasi, 23 garis point-to-point, vs arsitektur Kong, Kafka, BigQuery, dan DataHub.',
    icon: Network,
  },
  {
    to: '/privasi',
    title: 'Layar 5: Consent & ROPA',
    desc: 'Tabel consent dengan pencabutan real-time, tabel ROPA, Pejabat PDP, dan SOP breach 3 x 24 jam.',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const { mode, startDemo } = useApp();
  const navigate = useNavigate();

  const handleStartDemo = () => {
    startDemo();
    navigate('/pengajuan');
  };

  return (
    <div className="space-y-8">
      {/* Hero / Ringkasan Utama */}
      <section className="bg-white border border-[#D9E2E6] rounded-lg p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="accent">Prototype Demo</StatusBadge>
              <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
                {mode === 'to-be' ? 'Mode Aktif: Target To-Be' : 'Mode Aktif: Kondisi As-Is'}
              </StatusBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#102229] leading-tight">
              Roadmap Integrasi PT Dana Nusantara Digital
            </h1>
            <p className="text-sm sm:text-base text-[#4A5D66] leading-relaxed">
              Prototype visualisasi arsitektur to-be untuk platform pinjaman online hipotetis berizin OJK.
              Seluruh data dan alur bersifat simulasi lokal untuk mendemonstrasikan transisi dari integrasi
              point-to-point menuju layanan terpadu berbasis Kong API Gateway, Kafka, BigQuery, dan DataHub.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={handleStartDemo}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Mulai Demo
            </button>
            <Link
              to="/arsitektur"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-[#D9E2E6] bg-[#EEF3F5] hover:bg-[#E3ECEF] text-[#102229] text-sm font-medium transition-colors"
            >
              Buka Peta Integrasi
            </Link>
          </div>
        </div>
      </section>

      {/* Ringkasan Masalah As-Is vs Target To-Be */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-[#102229]">
            Perbandingan Kondisi As-Is dan Target To-Be
          </h2>
          <p className="text-xs text-[#4A5D66]">
            Gunakan toggle Mode di header kapan saja untuk melihat dampak perubahan di tiap layar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Blok Masalah As-Is */}
          <div className="bg-white border border-[#D9E2E6] rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D9E2E6]">
              <h3 className="text-base font-semibold text-[#9A3412]">
                Masalah Kondisi As-Is
              </h3>
              <StatusBadge tone="warn">Fragmentasi Tinggi</StatusBadge>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="bg-[#EEF3F5] rounded p-3.5">
                <p className="text-xs text-[#4A5D66]">Persetujuan rata-rata</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">45 menit</p>
                <p className="text-xs text-[#9A3412] mt-1">Hingga 6 jam saat puncak</p>
              </div>
              <div className="bg-[#EEF3F5] rounded p-3.5">
                <p className="text-xs text-[#4A5D66]">Kerja manual operasional</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">360 jam/bln</p>
                <p className="text-xs text-[#4A5D66] mt-1">Rekonsiliasi T+3 & entri ulang</p>
              </div>
              <div className="bg-[#EEF3F5] rounded p-3.5">
                <p className="text-xs text-[#4A5D66]">Koneksi antar aplikasi</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">23 koneksi</p>
                <p className="text-xs text-[#4A5D66] mt-1">Point-to-point rapat</p>
              </div>
              <div className="bg-[#EEF3F5] rounded p-3.5">
                <p className="text-xs text-[#4A5D66]">Pertukaran file manual</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">4 alur manual</p>
                <p className="text-xs text-[#4A5D66] mt-1">Sekitar 8% profil ganda</p>
              </div>
            </div>
          </div>

          {/* Blok Target To-Be */}
          <div className="bg-white border border-[#D9E2E6] rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D9E2E6]">
              <h3 className="text-base font-semibold text-[#0E6F78]">
                Target Arsitektur To-Be
              </h3>
              <StatusBadge tone="ok">Terpadu & Real-Time</StatusBadge>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="bg-[#E3F1F2] rounded p-3.5">
                <p className="text-xs text-[#0E6F78]">Persetujuan real-time</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">&lt;= 5 menit</p>
                <p className="text-xs text-[#166534] mt-1">Orkestrasi event otomatis</p>
              </div>
              <div className="bg-[#E3F1F2] rounded p-3.5">
                <p className="text-xs text-[#0E6F78]">Rekonsiliasi pembayaran</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">T+0</p>
                <p className="text-xs text-[#166534] mt-1">Pencocokan otomatis via Kafka</p>
              </div>
              <div className="bg-[#E3F1F2] rounded p-3.5">
                <p className="text-xs text-[#0E6F78]">Pelaporan OJK/SLIK</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">Otomatis</p>
                <p className="text-xs text-[#166534] mt-1">Tervalidasi di BigQuery + DataHub</p>
              </div>
              <div className="bg-[#E3F1F2] rounded p-3.5">
                <p className="text-xs text-[#0E6F78]">Layanan nasabah CS</p>
                <p className="text-2xl font-bold text-[#102229] tabular-nums mt-1">360 derajat</p>
                <p className="text-xs text-[#166534] mt-1">1 layar terpadu tanpa 4 tab</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Ringkasan Transformasi */}
        <div className="bg-white border border-[#D9E2E6] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#EEF3F5] border-b border-[#D9E2E6] text-[#102229]">
                  <th className="py-3 px-4 font-semibold">Dimensi Evaluasi</th>
                  <th className="py-3 px-4 font-semibold">Kondisi As-Is</th>
                  <th className="py-3 px-4 font-semibold">Target To-Be</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E2E6]">
                {COMPARISON_ITEMS.map((row) => (
                  <tr key={row.aspek}>
                    <td className="py-3 px-4 font-medium text-[#102229]">{row.aspek}</td>
                    <td className="py-3 px-4 text-[#9A3412]">{row.asIs}</td>
                    <td className="py-3 px-4 text-[#166534] font-medium">{row.toBe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Skenario Demo & Akses Cepat Layar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102229]">
              Alur Skenario Demo Video
            </h2>
            <Clock className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          </div>
          <ol className="space-y-3">
            {DEMO_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex items-start gap-3 p-3 rounded bg-[#EEF3F5]"
              >
                <span className="w-6 h-6 rounded bg-[#0E6F78] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {item.step}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#102229]">{item.title}</p>
                  <p className="text-xs text-[#4A5D66] mt-0.5 leading-relaxed">
                    {item.instruction}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={handleStartDemo}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            Jalankan Skenario Demo dari Langkah 1
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102229]">
              Daftar Layar Prototype
            </h2>
            <CheckCircle2 className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          </div>
          <div className="divide-y divide-[#D9E2E6]">
            {SCREEN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5F7F8] -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded bg-[#E3F1F2] text-[#0E6F78] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102229]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#4A5D66] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#4A5D66] shrink-0" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
