import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, FileCheck, Send } from 'lucide-react';
import dashboardData from '../data/dashboard.json';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { mode, ojkReportSent, submitOjkReport } = useApp();
  const [reconFilter, setReconFilter] = useState('semua');
  const [sendingReport, setSendingReport] = useState(false);

  const kpis = mode === 'to-be' ? dashboardData.kpiCards.toBe : dashboardData.kpiCards.asIs;
  const ojk = mode === 'to-be' ? dashboardData.ojkReporting.toBe : dashboardData.ojkReporting.asIs;

  const filteredReconRows = dashboardData.reconciliationRows.filter((row) => {
    const status = mode === 'to-be' ? row.statusToBe : row.statusAsIs;
    if (reconFilter === 'cocok') return status === 'Cocok';
    if (reconFilter === 'selisih') return status !== 'Cocok';
    return true;
  });

  const handleSendReport = () => {
    setSendingReport(true);
    setTimeout(() => {
      submitOjkReport();
      setSendingReport(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header & Kartu KPI */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102229]">
              Dashboard Operasional & Kualitas Data
            </h1>
            <p className="text-sm text-[#4A5D66] mt-0.5">
              {mode === 'to-be'
                ? 'Menampilkan metrik target arsitektur To-Be (Gateway, Kafka Event, BigQuery, DataHub).'
                : 'Menampilkan metrik kondisi As-Is (Point-to-Point, rekonsiliasi manual T+3).'}
            </p>
          </div>
          <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
            {mode === 'to-be' ? 'Mode To-Be Aktif' : 'Mode As-Is Aktif'}
          </StatusBadge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((card) => (
            <div
              key={card.id}
              className="bg-white border border-[#D9E2E6] rounded-lg p-4 space-y-2"
            >
              <p className="text-xs font-medium text-[#4A5D66]">{card.label}</p>
              <p className="text-2xl font-bold text-[#102229] tabular-nums">
                {card.value}
              </p>
              <p
                className={`text-xs font-medium ${
                  card.status === 'ok'
                    ? 'text-[#166534]'
                    : card.status === 'warn'
                    ? 'text-[#9A3412]'
                    : 'text-[#991B1B]'
                }`}
              >
                {card.delta}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tabel Rekonsiliasi + Panel OJK/SLIK */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tabel Rekonsiliasi Pembayaran */}
        <div className="lg:col-span-7 bg-white border border-[#D9E2E6] rounded-lg overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#D9E2E6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#102229]">
                Rekonsiliasi Pembayaran ({mode === 'to-be' ? 'T+0 Otomatis' : 'T+3 Manual'})
              </h2>
              <p className="text-xs text-[#4A5D66] mt-0.5">
                Pencocokan mutasi Payment Gateway terhadap jurnal Core Lending & ERP.
              </p>
            </div>
            <div className="inline-flex rounded border border-[#D9E2E6] bg-[#EEF3F5] p-0.5">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'cocok', label: 'Cocok' },
                { id: 'selisih', label: 'Selisih / Tunda' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReconFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                    reconFilter === tab.id
                      ? 'bg-white text-[#102229]'
                      : 'text-[#4A5D66]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EEF3F5] border-b border-[#D9E2E6] text-[#102229]">
                  <th className="py-2.5 px-4 font-semibold">Transaksi</th>
                  <th className="py-2.5 px-4 font-semibold">Kanal</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Nominal</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E2E6]">
                {filteredReconRows.map((row) => {
                  const statusLabel = mode === 'to-be' ? row.statusToBe : row.statusAsIs;
                  const slaLabel = mode === 'to-be' ? row.slaToBe : row.slaAsIs;
                  const isOk = statusLabel === 'Cocok';
                  return (
                    <tr key={row.id}>
                      <td className="py-2.5 px-4">
                        <p className="font-semibold text-[#102229] tabular-nums">{row.id}</p>
                        <p className="text-[#4A5D66]">{row.nasabah} · {row.waktu}</p>
                      </td>
                      <td className="py-2.5 px-4 text-[#102229]">{row.kanal}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#102229] tabular-nums">
                        {formatRupiah(row.nominal)}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusBadge tone={isOk ? 'ok' : 'warn'}>
                          {statusLabel}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#102229] tabular-nums">
                        {slaLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel Pelaporan OJK/SLIK */}
        <div className="lg:col-span-5 bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102229]">
                Pelaporan OJK / SLIK
              </h2>
            </div>
            <StatusBadge
              tone={
                ojkReportSent.sent && mode === 'to-be'
                  ? 'ok'
                  : mode === 'to-be'
                  ? 'accent'
                  : 'warn'
              }
            >
              {ojkReportSent.sent && mode === 'to-be' ? 'Terkirim' : ojk.statusAwal}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-[#EEF3F5] rounded p-3">
              <p className="text-[#4A5D66]">Skor Validasi Data</p>
              <p className="text-2xl font-bold text-[#102229] tabular-nums mt-0.5">
                {ojk.skorValidasi}%
              </p>
            </div>
            <div className="bg-[#EEF3F5] rounded p-3">
              <p className="text-[#4A5D66]">Anomali Terbuka</p>
              <p className="text-2xl font-bold text-[#102229] tabular-nums mt-0.5">
                {ojk.anomaliTerbuka}
              </p>
            </div>
          </div>

          <div className="text-xs space-y-1">
            <p className="text-[#4A5D66]">
              Periode: <span className="font-semibold text-[#102229]">{ojk.periode}</span>
            </p>
            <p className="text-[#4A5D66]">
              Saluran: <span className="font-medium text-[#102229]">{ojk.saluran}</span>
            </p>
          </div>

          <ul className="space-y-1.5 text-xs text-[#102229] bg-[#F5F7F8] border border-[#D9E2E6] rounded p-3">
            {ojk.pemeriksaan.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-[#0E6F78] font-bold">·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {ojkReportSent.sent && (
            <div
              role="status"
              aria-live="polite"
              className="p-3 rounded bg-[#E6F4EA] border border-[#B7DFC2] text-xs text-[#166534] flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Laporan dummy berhasil dikirim ke OJK/SLIK Gateway
                </p>
                <p className="tabular-nums mt-0.5">
                  Nomor tanda terima: {ojkReportSent.receipt} · {ojkReportSent.timestamp}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={sendingReport}
            onClick={handleSendReport}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {sendingReport ? 'Mengirim laporan…' : 'Kirim laporan'}
          </button>
        </div>
      </section>

      {/* Grafik Metrik dengan Garis Ambang Target */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grafik 1: Latency API p95 */}
        <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#102229]">
                Latency API p95 (ms)
              </h2>
              <p className="text-xs text-[#4A5D66]">
                Target SLA To-Be: &lt; 300 ms (garis putus-putus)
              </p>
            </div>
            <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
              {mode === 'to-be' ? 'p95: 182–248 ms' : 'p95: 620–1.180 ms'}
            </StatusBadge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardData.latencySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="jam" tick={{ fontSize: 12, fill: '#4A5D66' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5D66' }} unit=" ms" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  y={300}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Target < 300 ms', position: 'insideTopRight', fill: '#166534', fontSize: 11 }}
                />
                <Line
                  type="monotone"
                  dataKey="apiToBe"
                  name="To-Be (Kong Gateway)"
                  stroke="#0E6F78"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="apiAsIs"
                  name="As-Is (Point-to-Point)"
                  stroke="#9A3412"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik 2: Latency Scoring & Uptime */}
        <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#102229]">
                Latency Credit Scoring (detik)
              </h2>
              <p className="text-xs text-[#4A5D66]">
                Target SLA To-Be: &lt; 2 detik (garis ambang)
              </p>
            </div>
            <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
              {mode === 'to-be' ? 'Rata-rata 1,38 detik' : 'Rata-rata 12,4 detik'}
            </StatusBadge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardData.latencySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="jam" tick={{ fontSize: 12, fill: '#4A5D66' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5D66' }} unit=" dtk" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  y={2}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Target < 2 dtk', position: 'insideTopRight', fill: '#166534', fontSize: 11 }}
                />
                <Bar dataKey="scoringToBe" name="To-Be (Scoring Service)" fill="#0E6F78" radius={[3, 3, 0, 0]} />
                <Bar dataKey="scoringAsIs" name="As-Is (Legacy Batch)" fill="#D97706" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Grafik 3: Uptime & Data Freshness + DQ Score */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#102229]">
                Uptime Platform (%) & Data Freshness
              </h2>
              <p className="text-xs text-[#4A5D66]">
                Target ketersediaan: 99,95% · Freshness To-Be: &lt; 1 menit vs As-Is 150–360 menit
              </p>
            </div>
            <StatusBadge tone="accent">Target 99,95%</StatusBadge>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboardData.uptimeFreshnessSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="hari" tick={{ fontSize: 12, fill: '#4A5D66' }} />
                <YAxis domain={[98, 100.05]} tick={{ fontSize: 12, fill: '#4A5D66' }} unit="%" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  y={99.95}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Target 99,95%', position: 'insideBottomRight', fill: '#166534', fontSize: 11 }}
                />
                <Line
                  type="monotone"
                  dataKey="uptimeToBe"
                  name="Uptime To-Be (%)"
                  stroke="#0E6F78"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="uptimeAsIs"
                  name="Uptime As-Is (%)"
                  stroke="#9A3412"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-3 rounded bg-[#E3F1F2]">
              <p className="text-[#0E6F78] font-medium">Data Freshness (To-Be)</p>
              <p className="text-base font-bold text-[#102229] tabular-nums mt-0.5">
                24 detik (Kafka -&gt; BigQuery)
              </p>
            </div>
            <div className="p-3 rounded bg-[#EEF3F5]">
              <p className="text-[#4A5D66] font-medium">Data Freshness (As-Is)</p>
              <p className="text-base font-bold text-[#9A3412] tabular-nums mt-0.5">
                3–6 jam (Batch DWH)
              </p>
            </div>
          </div>
        </div>

        {/* Panel DQ Score per Domain */}
        <div className="lg:col-span-6 bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#102229]">
                DQ Score per Domain Data (DataHub)
              </h2>
              <p className="text-xs text-[#4A5D66]">
                Penilaian kelengkapan, keunikan, dan ketepatan waktu di 4 domain utama.
              </p>
            </div>
            <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
              {mode === 'to-be' ? 'Rata-rata 99,3%' : 'Rata-rata 86,8%'}
            </StatusBadge>
          </div>

          <div className="space-y-3.5">
            {dashboardData.dqScores.map((item) => {
              const score = mode === 'to-be' ? item.skorToBe : item.skorAsIs;
              const note = mode === 'to-be' ? item.catatanToBe : item.catatanAsIs;
              return (
                <div key={item.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#102229]">{item.domain}</span>
                    <span
                      className={`font-bold tabular-nums ${
                        score >= 95 ? 'text-[#166534]' : 'text-[#9A3412]'
                      }`}
                    >
                      {score}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded bg-[#EEF3F5] overflow-hidden">
                    <div
                      className={`h-full rounded ${
                        score >= 95 ? 'bg-[#0E6F78]' : 'bg-[#D97706]'
                      }`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#4A5D66]">{note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
