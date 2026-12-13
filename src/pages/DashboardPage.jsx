import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, CheckCircle2, FileCheck, Send, Wrench, X } from 'lucide-react';
import dashboardData from '../data/dashboard.json';
import { useApp } from '../context/AppContext';
import { formatPercent, formatRupiah } from '../utils/format';
import {
  Badge,
  Card,
  EmptyState,
  KpiCard,
  PageHeader,
  SectionHeader,
  TerminalPanel,
} from '../components/ui';

export default function DashboardPage() {
  const {
    reconciliationRows,
    resolveReconciliationDiff,
    ojkExtraLoans,
    eventStream,
    ojkReportSent,
    submitOjkReport,
    lastSubmittedLoan,
  } = useApp();

  const [reconFilter, setReconFilter] = useState('semua');
  const [ojkConfirmOpen, setOjkConfirmOpen] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);

  const { kpiCards, ojkReporting, latencySeries, uptimeFreshnessSeries, dqScores } =
    dashboardData;

  const filteredReconRows = useMemo(() => {
    return reconciliationRows.filter((row) => {
      if (reconFilter === 'cocok') return row.status === 'Cocok';
      if (reconFilter === 'selisih') return row.status !== 'Cocok';
      return true;
    });
  }, [reconciliationRows, reconFilter]);

  const handleConfirmSendReport = () => {
    setOjkConfirmOpen(false);
    setSendingReport(true);
    setTimeout(() => {
      submitOjkReport();
      setSendingReport(false);
    }, 650);
  };

  const ojkSteps = [
    { id: 'prepared', label: 'Disiapkan', done: true },
    { id: 'validated', label: 'Divalidasi', done: true },
    { id: 'sent', label: 'Terkirim', done: ojkReportSent.sent },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Operasional & Kualitas Data"
        purpose="Pemantauan KPI layanan kredit real-time, rekonsiliasi pembayaran T+0, metrik SLA platform, skor kualitas data DataHub, dan pelaporan OJK/SLIK."
      />

      {lastSubmittedLoan && (
        <div
          role="status"
          className="bg-[#DCFCE7] border border-[#86EFAC] rounded-lg px-5 py-3.5 flex items-center gap-2.5 text-sm font-semibold text-[#166534]"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            Transaksi pencairan {lastSubmittedLoan.trxCode} ({lastSubmittedLoan.nama} ·{' '}
            {formatRupiah(lastSubmittedLoan.nominal)}) telah masuk ke rekonsiliasi T+0, paket OJK/SLIK, dan log event.
          </span>
        </div>
      )}

      {/* Baris Atas KpiCard */}
      <section className="space-y-3">
        <SectionHeader
          title="Ringkasan KPI Layanan"
          subtitle="Indikator kinerja operasional platform pinjaman digital secara real-time."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <KpiCard
              key={card.id}
              label={card.label}
              value={card.value}
              deltaText={card.subtext}
              tone={card.status}
              trend="up"
            />
          ))}
        </div>
      </section>

      {/* Tabel Rekonsiliasi T+0 + Panel OJK/SLIK */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <Card className="xl:col-span-7 overflow-hidden">
          <div className="p-5 border-b border-[#D5DFE5] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Rekonsiliasi Pembayaran Otomatis (T+0)
              </h2>
              <p className="text-sm text-[#334752] mt-0.5">
                Pencocokan mutasi Payment Gateway terhadap jurnal Core Lending &amp; ERP.
              </p>
            </div>
            <div className="inline-flex rounded border border-[#D5DFE5] bg-[#EDF2F5] p-1">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'cocok', label: 'Cocok' },
                { id: 'selisih', label: 'Selisih' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReconFilter(tab.id)}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-sm cursor-pointer ${
                    reconFilter === tab.id
                      ? 'bg-white text-[#0F1D24]'
                      : 'text-[#334752] hover:text-[#0F1D24]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredReconRows.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="Tidak ada transaksi pada filter ini"
                description="Semua selisih sudah diselesaikan atau ganti filter ke Semua."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#EDF2F5] border-b border-[#D5DFE5] text-[#0F1D24]">
                    <th className="py-3 px-4 font-bold">Transaksi</th>
                    <th className="py-3 px-4 font-bold">Kanal</th>
                    <th className="py-3 px-4 font-bold text-right">Nominal</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold">SLA</th>
                    <th className="py-3 px-4 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5DFE5]">
                  {filteredReconRows.map((row) => {
                    const isOk = row.status === 'Cocok';
                    return (
                      <tr
                        key={row.id}
                        className={!isOk ? 'bg-[#FEF2F2]' : row.isFromDemo ? 'bg-[#F0FAF8]' : ''}
                      >
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0F1D24] tabular-nums">{row.id}</p>
                          <p className="text-[#334752]">
                            {row.nasabah} · {row.waktu}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-[#0F1D24]">{row.kanal}</td>
                        <td className="py-3 px-4 text-right font-bold text-[#0F1D24] tabular-nums">
                          {formatRupiah(row.nominal)}
                        </td>
                        <td className="py-3 px-4">
                          <Badge tone={isOk ? 'ok' : 'danger'}>{row.status}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge tone="accent" showIcon={false}>
                            {row.sla}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!isOk ? (
                            <button
                              type="button"
                              onClick={() => resolveReconciliationDiff(row.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-semibold cursor-pointer"
                            >
                              <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                              Selesaikan selisih
                            </button>
                          ) : (
                            <span className="text-sm font-medium text-[#334752]">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Panel OJK/SLIK */}
        <Card className="xl:col-span-5 p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Pelaporan OJK / SLIK
              </h2>
            </div>
            <Badge tone={ojkReportSent.sent ? 'ok' : 'accent'}>
              {ojkReportSent.sent ? 'Terkirim' : ojkReporting.statusAwal}
            </Badge>
          </div>

          {/* Stepper 3 Tahap */}
          <div className="grid grid-cols-3 gap-2">
            {ojkSteps.map((step, index) => (
              <div
                key={step.id}
                className={`p-3 rounded-lg border text-center space-y-1 ${
                  step.done
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                    : 'bg-[#EDF2F5] border-[#D5DFE5] text-[#334752]'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-sm font-bold">
                  {step.done ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{index + 1}.</span>
                  )}
                  <span>{step.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-[#EDF2F5] rounded-lg p-3.5">
              <p className="text-[#334752]">Skor Validasi Data</p>
              <p className="text-2xl font-bold text-[#0F1D24] tabular-nums mt-0.5">
                {formatPercent(ojkReporting.skorValidasi, 1)}
              </p>
            </div>
            <div className="bg-[#EDF2F5] rounded-lg p-3.5">
              <p className="text-[#334752]">Anomali Terbuka</p>
              <p className="text-2xl font-bold text-[#0F1D24] tabular-nums mt-0.5">
                {ojkReporting.anomaliTerbuka}
              </p>
            </div>
          </div>

          <div className="text-sm space-y-1">
            <p className="text-[#334752]">
              Periode: <span className="font-bold text-[#0F1D24]">{ojkReporting.periode}</span>
            </p>
            <p className="text-[#334752]">
              Saluran: <span className="font-semibold text-[#0F1D24]">{ojkReporting.saluran}</span>
            </p>
          </div>

          {ojkExtraLoans.length > 0 && (
            <div className="p-3 rounded-lg bg-[#F0FAF8] border border-[#99D5C9] text-sm space-y-1">
              <p className="font-bold text-[#0B5C63]">
                Kontrak Baru Masuk Paket Pelaporan ({ojkExtraLoans.length}):
              </p>
              {ojkExtraLoans.map((item) => (
                <p key={item.loanCode} className="text-[#0F1D24] tabular-nums">
                  {item.loanCode} — {item.nama} ({formatRupiah(item.nominal)} · {item.tenor} bln)
                </p>
              ))}
            </div>
          )}

          <ul className="space-y-1.5 text-sm text-[#0F1D24] bg-[#F4F7F9] border border-[#D5DFE5] rounded-lg p-3.5">
            {ojkReporting.pemeriksaan.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0E6F78] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {ojkReportSent.sent && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-sm text-[#166534] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  Laporan berhasil dikirim ke OJK/SLIK Gateway
                </p>
                <p className="tabular-nums mt-0.5">
                  Tanda terima: {ojkReportSent.receipt} · {ojkReportSent.timestamp}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={sendingReport}
            onClick={() => setOjkConfirmOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#0E6F78] hover:bg-[#0A5860] disabled:opacity-50 text-white text-base font-bold cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {sendingReport ? 'Mengirim laporan…' : 'Kirim laporan'}
          </button>
        </Card>
      </section>

      {/* Dialog Konfirmasi Kirim Laporan OJK/SLIK */}
      {ojkConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0F1D24]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ojk-confirm-title"
        >
          <div className="bg-white border border-[#D5DFE5] rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="ojk-confirm-title" className="text-lg font-bold text-[#0F1D24]">
                Konfirmasi Pengiriman Laporan OJK/SLIK
              </h3>
              <button
                type="button"
                onClick={() => setOjkConfirmOpen(false)}
                aria-label="Tutup konfirmasi"
                className="p-1 rounded hover:bg-[#EDF2F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#334752] leading-relaxed">
              Anda akan mengirim paket pelaporan periode{' '}
              <span className="font-bold text-[#0F1D24]">{ojkReporting.periode}</span> dengan skor validasi{' '}
              <span className="font-bold text-[#0F1D24]">{formatPercent(ojkReporting.skorValidasi, 1)}</span>.
              Lanjutkan simulasi pengiriman?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setOjkConfirmOpen(false)}
                className="px-4 py-2 rounded border border-[#D5DFE5] bg-[#EDF2F5] text-sm font-semibold text-[#0F1D24] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmSendReport}
                className="px-4 py-2 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-bold cursor-pointer"
              >
                Ya, Kirim Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grafik Metrik dengan Garis Ambang Berlabel */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Latency API p95 (ms)
              </h2>
              <p className="text-sm text-[#334752]">
                Target SLA Kong API Gateway: &lt; 300 ms
              </p>
            </div>
            <Badge tone="ok">p95: 182–248 ms</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={latencySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="jam" tick={{ fontSize: 13, fill: '#334752' }} />
                <YAxis domain={[0, 340]} tick={{ fontSize: 13, fill: '#334752' }} unit=" ms" />
                <Tooltip />
                <ReferenceLine
                  y={300}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Ambang < 300 ms', position: 'insideTopRight', fill: '#166534', fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="apiMs"
                  name="Latency API p95 (ms)"
                  stroke="#0E6F78"
                  strokeWidth={2.5}
                  dot={(props) => (
                    <circle
                      key={`dot-api-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={4.5}
                      fill={props.value >= 300 ? '#DC2626' : '#0E6F78'}
                    />
                  )}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Latency Credit Scoring (detik)
              </h2>
              <p className="text-sm text-[#334752]">
                Target SLA Scoring Service: &lt; 2 detik
              </p>
            </div>
            <Badge tone="ok">Rata-rata 1,38 detik</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="jam" tick={{ fontSize: 13, fill: '#334752' }} />
                <YAxis domain={[0, 2.4]} tick={{ fontSize: 13, fill: '#334752' }} unit=" dtk" />
                <Tooltip />
                <ReferenceLine
                  y={2}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Ambang < 2 dtk', position: 'insideTopRight', fill: '#166534', fontSize: 12 }}
                />
                <Bar dataKey="scoringSec" name="Latency Scoring (detik)" radius={[4, 4, 0, 0]}>
                  {latencySeries.map((entry, idx) => (
                    <Cell key={`sc-${idx}`} fill={entry.scoringSec >= 2 ? '#DC2626' : '#0E6F78'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* Uptime + DQ Score + Log Event Real-Time */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <Card className="xl:col-span-4 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Uptime &amp; Data Freshness
              </h2>
              <p className="text-sm text-[#334752]">Target ketersediaan: 99,95%</p>
            </div>
            <Badge tone="ok">99,98%</Badge>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={uptimeFreshnessSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8EC" />
                <XAxis dataKey="hari" tick={{ fontSize: 13, fill: '#334752' }} />
                <YAxis domain={[99.85, 100.02]} tick={{ fontSize: 12, fill: '#334752' }} unit="%" />
                <Tooltip />
                <ReferenceLine
                  y={99.95}
                  stroke="#166534"
                  strokeDasharray="4 4"
                  label={{ value: 'Target 99,95%', position: 'insideBottomRight', fill: '#166534', fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="uptime"
                  name="Uptime (%)"
                  stroke="#0E6F78"
                  strokeWidth={2.5}
                  dot={(props) => (
                    <circle
                      key={`up-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={4.5}
                      fill={props.value < 99.95 ? '#DC2626' : '#0E6F78'}
                    />
                  )}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#86EFAC]">
            <p className="text-sm text-[#166534] font-semibold">Data Freshness Real-Time</p>
            <p className="text-lg font-bold text-[#0F1D24] tabular-nums mt-0.5">
              00:24 (Kafka -&gt; BigQuery)
            </p>
          </div>
        </Card>

        {/* Panel DQ Score per Domain dengan Target 95% dan 98% */}
        <Card className="xl:col-span-4 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                DQ Score DataHub
              </h2>
              <p className="text-sm text-[#334752]">Garis target 95% dan 98%</p>
            </div>
            <Badge tone="ok">Rata-rata 99,3%</Badge>
          </div>

          <div className="space-y-4">
            {dqScores.map((item) => {
              const meetsIdeal = item.skor >= 98;
              return (
                <div key={item.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#0F1D24]">{item.domain}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold tabular-nums text-[#166534]">
                        {formatPercent(item.skor, 1)}
                      </span>
                      <Badge tone={meetsIdeal ? 'ok' : 'accent'} showIcon={false}>
                        {meetsIdeal ? '>= 98%' : '>= 95%'}
                      </Badge>
                    </div>
                  </div>
                  <div className="relative w-full h-3.5 rounded-full bg-[#EDF2F5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A34A]"
                      style={{ width: `${item.skor}%` }}
                    />
                    <span
                      aria-hidden="true"
                      title="Target minimum 95%"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#0F1D24]/60"
                      style={{ left: '95%' }}
                    />
                    <span
                      aria-hidden="true"
                      title="Target ideal 98%"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#166534]"
                      style={{ left: '98%' }}
                    />
                  </div>
                  <p className="text-sm text-[#334752]">{item.catatan}</p>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Log Event Operasional */}
        <div className="xl:col-span-4">
          <TerminalPanel
            title="Log Event Operasional"
            endpointLabel="kafka://broker-dn:9092"
            entries={eventStream}
          />
        </div>
      </section>
    </div>
  );
}
