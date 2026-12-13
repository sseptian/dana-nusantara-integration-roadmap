import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Play,
  RotateCcw,
  ShieldAlert,
  UserCog,
  X,
} from 'lucide-react';
import privacyData from '../data/privacy.json';
import { useApp } from '../context/AppContext';
import { formatStopwatch } from '../utils/format';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  TerminalPanel,
} from '../components/ui';

const TABS = [
  { id: 'consent', label: 'Consent' },
  { id: 'ropa', label: 'ROPA' },
  { id: 'insiden', label: 'Insiden (Breach)' },
];

const INCIDENT_STEPS = [
  {
    id: 'deteksi',
    title: 'Deteksi Anomali Akses',
    detail: 'Prometheus + SIEM mendeteksi lonjakan ekspor data tidak wajar dan mengunci token Keycloak.',
    duration: '00:15',
  },
  {
    id: 'eskalasi',
    title: 'Eskalasi ke Pejabat PDP (DPO)',
    detail: 'Tim keamanan memverifikasi ruang lingkup subjek data terdampak dan mengaktifkan SOP 3 x 24 jam.',
    duration: '02:30',
  },
  {
    id: 'notifikasi',
    title: 'Notifikasi Regulator & Subjek Data',
    detail: 'Pemberitahuan tertulis resmi disampaikan sebelum batas waktu 72:00:00 (3 x 24 jam).',
    duration: '14:00',
  },
];

export default function PrivacyPage() {
  const { consents, consentAuditLog, toggleConsent } = useApp();
  const { dpoInfo, ropa } = privacyData;

  const [activeTab, setActiveTab] = useState('consent');
  const [consentFilter, setConsentFilter] = useState('semua');
  const [confirmConsentItem, setConfirmConsentItem] = useState(null);
  const [openRopaTooltip, setOpenRopaTooltip] = useState(null);

  const [incidentStage, setIncidentStage] = useState(-1);
  const [incidentRunning, setIncidentRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(72 * 3600);

  const filteredConsents = consents.filter((item) => {
    if (consentFilter === 'aktif') return item.status === 'Aktif';
    if (consentFilter === 'dicabut') return item.status === 'Dicabut';
    return true;
  });

  useEffect(() => {
    if (!incidentRunning) return undefined;
    const countdownTimer = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 37));
    }, 100);
    return () => clearInterval(countdownTimer);
  }, [incidentRunning]);

  const handleSimulateIncident = () => {
    setIncidentRunning(true);
    setIncidentStage(0);
    setRemainingSeconds(72 * 3600);

    setTimeout(() => setIncidentStage(1), 1100);
    setTimeout(() => {
      setIncidentStage(2);
      setIncidentRunning(false);
    }, 2300);
  };

  const handleResetIncident = () => {
    setIncidentRunning(false);
    setIncidentStage(-1);
    setRemainingSeconds(72 * 3600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consent, ROPA & Penanganan Insiden (UU PDP)"
        purpose="Pengelolaan persetujuan nasabah dengan log audit, registri ROPA ringkas, Pejabat PDP, dan simulasi SOP notifikasi pelanggaran data 3 x 24 jam."
      />

      <div
        role="tablist"
        aria-label="Bagian kepatuhan privasi UU PDP"
        className="bg-white border border-[#D5DFE5] rounded-lg p-2 inline-flex flex-wrap gap-1.5"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded text-sm font-bold cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-[#0E6F78] text-white'
                : 'text-[#334752] hover:bg-[#EDF2F5] hover:text-[#0F1D24]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONSENT + LOG AUDIT MINI */}
      {activeTab === 'consent' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <Card className="xl:col-span-8 overflow-hidden">
            <div className="p-5 border-b border-[#D5DFE5] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F1D24]">
                  Registri Consent Nasabah
                </h2>
                <p className="text-sm text-[#334752] mt-0.5">
                  Perubahan status langsung tersinkron ke Customer 360 dan tercatat ke log audit.
                </p>
              </div>
              <div className="inline-flex rounded border border-[#D5DFE5] bg-[#EDF2F5] p-1">
                {[
                  { id: 'semua', label: 'Semua' },
                  { id: 'aktif', label: 'Aktif' },
                  { id: 'dicabut', label: 'Dicabut' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setConsentFilter(f.id)}
                    className={`px-3 py-1.5 text-sm font-semibold rounded-sm cursor-pointer ${
                      consentFilter === f.id
                        ? 'bg-white text-[#0F1D24]'
                        : 'text-[#334752] hover:text-[#0F1D24]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredConsents.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="Tidak ada data consent pada filter ini"
                  description="Ganti filter ke Semua untuk melihat seluruh persetujuan nasabah."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#EDF2F5] border-b border-[#D5DFE5] text-[#0F1D24]">
                      <th className="py-3 px-4 font-bold">Nasabah</th>
                      <th className="py-3 px-4 font-bold">Tujuan &amp; Jenis Data</th>
                      <th className="py-3 px-4 font-bold">Versi &amp; Waktu</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D5DFE5]">
                    {filteredConsents.map((item) => {
                      const isActive = item.status === 'Aktif';
                      return (
                        <tr key={item.id}>
                          <td className="py-3 px-4">
                            <p className="font-bold text-[#0F1D24]">{item.nasabah}</p>
                            <p className="text-[#334752]">{item.id}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#0F1D24]">{item.tujuan}</p>
                            <p className="text-[#334752]">{item.jenisData}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#0F1D24]">{item.versiPemberitahuan}</p>
                            <p className="text-[#334752] tabular-nums">{item.waktu}</p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge tone={isActive ? 'ok' : 'danger'}>
                              {item.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => setConfirmConsentItem(item)}
                              className={`px-3.5 py-1.5 rounded text-sm font-semibold border cursor-pointer ${
                                isActive
                                  ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B] hover:bg-[#FECACA]'
                                  : 'bg-[#EDF2F5] border-[#D5DFE5] text-[#0F1D24] hover:bg-[#E2E8EC]'
                              }`}
                            >
                              {isActive ? 'Cabut consent' : 'Aktifkan kembali'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="xl:col-span-4">
            <TerminalPanel
              title="Log Audit Consent"
              endpointLabel="audit://uu-pdp-consent"
              entries={consentAuditLog}
              sticky
              emptyText="$ menunggu perubahan consent nasabah…"
            />
          </div>
        </div>
      )}

      {confirmConsentItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0F1D24]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-confirm-title"
        >
          <div className="bg-white border border-[#D5DFE5] rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="consent-confirm-title" className="text-lg font-bold text-[#0F1D24]">
                {confirmConsentItem.status === 'Aktif'
                  ? 'Konfirmasi Pencabutan Consent'
                  : 'Konfirmasi Pemulihan Consent'}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmConsentItem(null)}
                aria-label="Tutup dialog"
                className="p-1 rounded hover:bg-[#EDF2F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#334752] leading-relaxed">
              Nasabah <span className="font-bold text-[#0F1D24]">{confirmConsentItem.nasabah}</span> akan mengubah
              persetujuan untuk &ldquo;{confirmConsentItem.tujuan}&rdquo;. Perubahan dicatat di log audit dan
              disinkronkan ke Customer 360.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmConsentItem(null)}
                className="px-4 py-2 rounded border border-[#D5DFE5] bg-[#EDF2F5] text-sm font-semibold text-[#0F1D24] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleConsent(confirmConsentItem.id);
                  setConfirmConsentItem(null);
                }}
                className={`px-4 py-2 rounded text-white text-sm font-bold cursor-pointer ${
                  confirmConsentItem.status === 'Aktif'
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                    : 'bg-[#0E6F78] hover:bg-[#0A5860]'
                }`}
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROPA */}
      {activeTab === 'ropa' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-[#D5DFE5] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Record of Processing Activities (ROPA) Ringkas
              </h2>
              <p className="text-sm text-[#334752] mt-0.5">
                Klik ikon info pada tiap baris untuk membaca penjelasan dasar pemrosesan dan retensi sesuai UU PDP.
              </p>
            </div>
            <Badge tone="accent">Terkatalog di DataHub</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#EDF2F5] border-b border-[#D5DFE5] text-[#0F1D24]">
                  <th className="py-3 px-4 font-bold">Kode</th>
                  <th className="py-3 px-4 font-bold">Aktivitas Pemrosesan</th>
                  <th className="py-3 px-4 font-bold">Dasar Pemrosesan</th>
                  <th className="py-3 px-4 font-bold">Sistem Terlibat</th>
                  <th className="py-3 px-4 font-bold">Retensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DFE5]">
                {ropa.map((row) => {
                  const isOpen = openRopaTooltip === row.id;
                  return (
                    <tr key={row.id}>
                      <td className="py-3.5 px-4 font-bold text-[#0E6F78]">{row.id}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#0F1D24]">
                        {row.aktivitas}
                      </td>
                      <td className="py-3.5 px-4 text-[#334752]">
                        <div className="flex items-center gap-2">
                          <span>{row.dasarPemrosesan}</span>
                          <button
                            type="button"
                            onClick={() => setOpenRopaTooltip(isOpen ? null : row.id)}
                            title={`Penjelasan ${row.id}: ${row.dasarPemrosesan} · Retensi: ${row.retensi}`}
                            aria-label={`Lihat rincian dasar pemrosesan dan retensi ${row.id}`}
                            className="p-1 rounded hover:bg-[#EDF2F5] text-[#0E6F78] cursor-pointer"
                          >
                            <Info className="w-4 h-4" />
                          </button>
                        </div>
                        {isOpen && (
                          <div className="mt-2 p-2.5 rounded bg-[#E3F1F2] border border-[#99D5C9] text-[#0F1D24]">
                            Dasar hukum mengacu pada Pasal 20 UU PDP ({row.dasarPemrosesan}); arsip disimpan selama {row.retensi} sebelum anonimisasi.
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#0F1D24]">{row.sistem}</td>
                      <td className="py-3.5 px-4 font-medium text-[#334752]">{row.retensi}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: INSIDEN (BREACH) 3 x 24 JAM */}
      {activeTab === 'insiden' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-5 p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCog className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0F1D24]">
                  Pejabat PDP &amp; SOP Breach
                </h2>
              </div>
              <Badge tone="ok">Siaga 3 × 24 Jam</Badge>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-sm bg-[#EDF2F5] rounded-lg p-4">
              <div>
                <dt className="text-[#334752]">Pejabat Pelindungan Data Pribadi (DPO)</dt>
                <dd className="font-bold text-[#0F1D24] text-base mt-0.5">{dpoInfo.namaPejabat}</dd>
              </div>
              <div>
                <dt className="text-[#334752]">Kontak Resmi</dt>
                <dd className="font-semibold text-[#0E6F78] mt-0.5">{dpoInfo.emailKontak}</dd>
              </div>
              <div>
                <dt className="text-[#334752]">Latihan Kesiapsiagaan Terakhir</dt>
                <dd className="font-medium text-[#0F1D24] mt-0.5">{dpoInfo.latihanTerakhir}</dd>
              </div>
            </dl>

            <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-5 space-y-2 text-center">
              <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#991B1B]">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Hitung Mundur Batas SOP {dpoInfo.sopBreach}</span>
              </div>
              <p className="text-4xl font-bold text-[#B91C1C] tabular-nums">
                {formatStopwatch(remainingSeconds)}
              </p>
              <p className="text-sm text-[#334752]">{dpoInfo.deskripsiSop}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={incidentRunning}
                onClick={handleSimulateIncident}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#0E6F78] hover:bg-[#0A5860] disabled:opacity-50 text-white text-base font-bold cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                {incidentRunning ? 'Mensimulasikan…' : 'Simulasikan insiden'}
              </button>
              <button
                type="button"
                onClick={handleResetIncident}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-[#D5DFE5] bg-[#EDF2F5] text-sm font-semibold text-[#0F1D24] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </Card>

          <Card className="lg:col-span-7 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0F1D24]">
                  Timeline Simulasi Penanganan Insiden
                </h2>
              </div>
              <Badge tone={incidentStage === 2 ? 'ok' : incidentStage >= 0 ? 'warn' : 'neutral'}>
                {incidentStage === 2
                  ? 'Notifikasi Selesai < 72 Jam'
                  : incidentStage >= 0
                  ? 'Eskalasi Berjalan'
                  : 'Siaga'}
              </Badge>
            </div>

            {incidentStage === -1 && (
              <EmptyState
                tone="warn"
                icon={AlertTriangle}
                title="Belum ada simulasi insiden berjalan"
                description="Klik tombol Simulasikan insiden untuk menjalankan tahapan Deteksi -> Eskalasi -> Notifikasi beserta hitung mundur 3 x 24 jam."
              />
            )}

            <ol className="space-y-4 pt-1">
              {INCIDENT_STEPS.map((step, index) => {
                const isDone = incidentStage > index || (incidentStage === 2 && index === 2);
                const isActive = incidentRunning && incidentStage === index;
                return (
                  <li
                    key={step.id}
                    className={`rounded-lg border p-4 flex items-start justify-between gap-4 ${
                      isDone
                        ? 'bg-[#ECFDF5] border-[#86EFAC]'
                        : isActive
                        ? 'bg-[#FEF3C7] border-[#FDBA74]'
                        : 'bg-white border-[#D5DFE5]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${
                          isDone
                            ? 'bg-[#16A34A] text-white'
                            : isActive
                            ? 'bg-[#C2410C] text-white'
                            : 'bg-[#EDF2F5] text-[#334752]'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : index + 1}
                      </span>
                      <div>
                        <p className="text-base font-bold text-[#0F1D24]">{step.title}</p>
                        <p className="text-sm text-[#334752] mt-0.5">{step.detail}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <span className="text-sm font-bold text-[#0F1D24] tabular-nums block">
                        +{step.duration}
                      </span>
                      <Badge tone={isDone ? 'ok' : isActive ? 'warn' : 'neutral'} showIcon={false}>
                        {isDone ? 'Selesai' : isActive ? 'Berjalan' : 'Menunggu'}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ol>

            {incidentStage === 2 && (
              <div
                role="status"
                className="p-4 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-sm font-semibold text-[#166534] flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  Simulasi SOP 3 × 24 jam berhasil diselesaikan jauh sebelum tenggat waktu 72:00:00.
                </span>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
