import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  FileText,
  GitMerge,
  MessageCircle,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRupiah } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

const AS_IS_TABS = [
  { id: 'crm', label: 'Aplikasi 1: CRM' },
  { id: 'lending', label: 'Aplikasi 2: Core Lending' },
  { id: 'ekyc', label: 'Aplikasi 3: Portal e-KYC' },
  { id: 'payment', label: 'Aplikasi 4: Payment' },
];

export default function Customer360Page() {
  const {
    mode,
    customers,
    selectedCustomerId,
    setSelectedCustomerId,
    mergeCustomerDuplicate,
    lastSubmittedLoan,
  } = useApp();

  const [query, setQuery] = useState('');
  const [asIsTab, setAsIsTab] = useState('crm');

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.nama.toLowerCase().includes(q) ||
        c.nik.includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.kota.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const activeCustomer = useMemo(
    () =>
      customers.find((c) => c.id === selectedCustomerId) ||
      filteredCustomers[0] ||
      customers[0],
    [customers, selectedCustomerId, filteredCustomers]
  );

  const hasPendingDuplicate =
    activeCustomer?.duplicateCandidate && !activeCustomer.duplicateCandidate.merged;

  const renderProfileCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#102229]">Profil Nasabah</h3>
        <StatusBadge tone="accent">{activeCustomer.id}</StatusBadge>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
        <div>
          <dt className="text-[#4A5D66]">Nama Lengkap</dt>
          <dd className="font-semibold text-[#102229] text-sm mt-0.5">
            {activeCustomer.nama}
          </dd>
        </div>
        <div>
          <dt className="text-[#4A5D66]">NIK (Dummy)</dt>
          <dd className="font-medium text-[#102229] tabular-nums mt-0.5">
            {activeCustomer.nik}
          </dd>
        </div>
        <div>
          <dt className="text-[#4A5D66]">Kontak</dt>
          <dd className="font-medium text-[#102229] mt-0.5">
            {activeCustomer.telepon} · {activeCustomer.email}
          </dd>
        </div>
        <div>
          <dt className="text-[#4A5D66]">Domisili & Pekerjaan</dt>
          <dd className="font-medium text-[#102229] mt-0.5">
            {activeCustomer.kota} · {activeCustomer.pekerjaan}
          </dd>
        </div>
        <div>
          <dt className="text-[#4A5D66]">Segmen Risiko</dt>
          <dd className="font-semibold text-[#0E6F78] mt-0.5">
            {activeCustomer.segmenRisiko}
          </dd>
        </div>
        <div>
          <dt className="text-[#4A5D66]">Terdaftar Sejak</dt>
          <dd className="font-medium text-[#102229] tabular-nums mt-0.5">
            {activeCustomer.tanggalGabung}
          </dd>
        </div>
      </dl>
    </div>
  );

  const renderEkycCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#102229]">Status e-KYC</h3>
        </div>
        <StatusBadge
          tone={activeCustomer.ekyc.status === 'Terverifikasi' ? 'ok' : 'warn'}
        >
          {activeCustomer.ekyc.status}
        </StatusBadge>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div className="bg-[#EEF3F5] rounded p-2.5">
          <dt className="text-[#4A5D66]">Skor Biometrik</dt>
          <dd className="text-base font-bold text-[#102229] tabular-nums mt-0.5">
            {activeCustomer.ekyc.skorBiometrik}%
          </dd>
        </div>
        <div className="bg-[#EEF3F5] rounded p-2.5">
          <dt className="text-[#4A5D66]">Waktu Verifikasi</dt>
          <dd className="text-base font-bold text-[#102229] tabular-nums mt-0.5">
            {activeCustomer.ekyc.waktuVerifikasi}
          </dd>
        </div>
      </dl>
      <p className="text-xs text-[#4A5D66]">
        Sumber: {activeCustomer.ekyc.sumber} · Diperbarui {activeCustomer.ekyc.terakhirDiperbarui}
      </p>
    </div>
  );

  const renderLoansCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#102229]">Riwayat Pinjaman</h3>
        </div>
        <span className="text-xs text-[#4A5D66] tabular-nums">
          {activeCustomer.riwayatPinjaman.length} fasilitas
        </span>
      </div>
      <div className="divide-y divide-[#D9E2E6]">
        {activeCustomer.riwayatPinjaman.map((loan) => (
          <div key={loan.kode} className="py-2.5 flex items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-[#102229]">
                {loan.kode} — {loan.produk}
              </p>
              <p className="text-[#4A5D66] mt-0.5 tabular-nums">
                Tenor {loan.tenor} bulan · Pengajuan {loan.tanggalPengajuan}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold text-[#102229] tabular-nums">
                {formatRupiah(loan.nominal)}
              </p>
              <div className="mt-1">
                <StatusBadge
                  tone={
                    loan.status.includes('Aktif')
                      ? 'accent'
                      : loan.status === 'Lunas'
                      ? 'ok'
                      : 'neutral'
                  }
                >
                  {loan.status}
                </StatusBadge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPaymentsCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#102229]">Status Pembayaran</h3>
        </div>
        <StatusBadge tone="accent">{activeCustomer.pembayaran.kanalFavorit}</StatusBadge>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="bg-[#EEF3F5] rounded p-3">
          <p className="text-[#4A5D66]">Tagihan Berikutnya</p>
          <p className="text-base font-bold text-[#102229] tabular-nums mt-0.5">
            {formatRupiah(activeCustomer.pembayaran.tagihanBerikutnya)}
          </p>
          <p className="text-[#4A5D66] mt-0.5 tabular-nums">
            Jatuh tempo: {activeCustomer.pembayaran.jatuhTempo}
          </p>
        </div>
        <div className="bg-[#EEF3F5] rounded p-3">
          <p className="text-[#4A5D66]">Ketepatan Bayar</p>
          <p className="text-sm font-semibold text-[#102229] mt-1">
            {activeCustomer.pembayaran.statusTepatWaktu}
          </p>
        </div>
      </div>
      {activeCustomer.pembayaran.riwayat.length > 0 && (
        <div className="divide-y divide-[#D9E2E6] pt-1">
          {activeCustomer.pembayaran.riwayat.map((pay) => (
            <div key={pay.id} className="py-2 flex items-center justify-between text-xs">
              <div>
                <span className="font-medium text-[#102229]">{pay.id}</span>
                <span className="text-[#4A5D66]"> · {pay.tanggal} · {pay.kanal}</span>
              </div>
              <span className="font-semibold text-[#102229] tabular-nums">
                {formatRupiah(pay.nominal)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderTicketsCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#102229]">Tiket Keluhan</h3>
        </div>
        <span className="text-xs text-[#4A5D66] tabular-nums">
          {activeCustomer.tiketKeluhan.length} tiket
        </span>
      </div>
      {activeCustomer.tiketKeluhan.length === 0 ? (
        <p className="text-xs text-[#4A5D66] bg-[#EEF3F5] rounded p-3">
          Tidak ada tiket keluhan terbuka untuk nasabah ini.
        </p>
      ) : (
        <div className="space-y-2">
          {activeCustomer.tiketKeluhan.map((t) => (
            <div key={t.kode} className="p-3 rounded bg-[#EEF3F5] text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#102229]">{t.kode}</span>
                <StatusBadge
                  tone={t.status.includes('Selesai') ? 'ok' : 'warn'}
                >
                  {t.status}
                </StatusBadge>
              </div>
              <p className="text-[#102229]">{t.subjek}</p>
              <p className="text-[#4A5D66]">
                Tanggal {t.tanggal} · SLA: {t.sla}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderInteractionsCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <h3 className="text-sm font-bold text-[#102229]">Log Interaksi Terakhir</h3>
      <div className="divide-y divide-[#D9E2E6]">
        {activeCustomer.logInteraksi.map((log, i) => (
          <div key={`${log.waktu}-${i}`} className="py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#0E6F78]">{log.kanal}</span>
              <span className="text-[#4A5D66] tabular-nums">{log.waktu}</span>
            </div>
            <p className="text-[#102229] mt-1">{log.ringkasan}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConsentCard = () => (
    <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0E6F78]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#102229]">Status Consent (UU PDP)</h3>
        </div>
        <span className="text-xs text-[#4A5D66]">
          {activeCustomer.consentStatus.versiPemberitahuan}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-2.5 rounded bg-[#EEF3F5] flex items-center justify-between">
          <span className="text-[#102229]">Pemrosesan Kredit</span>
          <StatusBadge
            tone={activeCustomer.consentStatus.pemrosesanKredit === 'Aktif' ? 'ok' : 'danger'}
          >
            {activeCustomer.consentStatus.pemrosesanKredit}
          </StatusBadge>
        </div>
        <div className="p-2.5 rounded bg-[#EEF3F5] flex items-center justify-between">
          <span className="text-[#102229]">Biometrik e-KYC</span>
          <StatusBadge
            tone={activeCustomer.consentStatus.biometrikEkyc === 'Aktif' ? 'ok' : 'danger'}
          >
            {activeCustomer.consentStatus.biometrikEkyc}
          </StatusBadge>
        </div>
        <div className="p-2.5 rounded bg-[#EEF3F5] flex items-center justify-between">
          <span className="text-[#102229]">Penawaran Produk</span>
          <StatusBadge
            tone={activeCustomer.consentStatus.penawaranProduk === 'Aktif' ? 'ok' : 'danger'}
          >
            {activeCustomer.consentStatus.penawaranProduk}
          </StatusBadge>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Banner Perbandingan As-Is vs To-Be */}
      <section
        className={`rounded-lg border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
          mode === 'to-be'
            ? 'bg-[#E3F1F2] border-[#B8DADD]'
            : 'bg-[#FEF3C7] border-[#F6D58E]'
        }`}
      >
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-bold text-[#102229]">
            Customer 360 untuk Customer Service
          </h1>
          <p className="text-sm text-[#102229]">
            <span className="font-semibold">As-Is:</span> CS membuka 4 aplikasi (CRM, Core Lending, e-KYC, Payment)
            {' '}vs{' '}
            <span className="font-semibold text-[#0E6F78]">To-Be: 1 layar terpadu</span>.
          </p>
        </div>
        <StatusBadge tone={mode === 'to-be' ? 'ok' : 'warn'}>
          {mode === 'to-be' ? 'Tampilan To-Be: 1 Layar Terpadu' : 'Tampilan As-Is: 4 Aplikasi Terpisah'}
        </StatusBadge>
      </section>

      {lastSubmittedLoan && (
        <div className="bg-[#E6F4EA] border border-[#B7DFC2] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#166534]">
          <span>
            Sinkronisasi real-time: Pengajuan terbaru atas nama{' '}
            <span className="font-semibold">{lastSubmittedLoan.nama}</span> ({lastSubmittedLoan.loanCode} ·{' '}
            {formatRupiah(lastSubmittedLoan.nominal)}) telah masuk ke profil Customer 360.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daftar & Pencarian Nasabah */}
        <aside className="lg:col-span-4 bg-white border border-[#D9E2E6] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#102229]">Daftar Nasabah</h2>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#4A5D66] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, NIK, atau kota…"
              aria-label="Cari nasabah"
              className="w-full pl-9 pr-3 py-2 text-sm rounded border border-[#D9E2E6] bg-white text-[#102229]"
            />
          </div>

          <div className="space-y-2">
            {filteredCustomers.length === 0 ? (
              <p className="text-xs text-[#4A5D66] p-3 bg-[#EEF3F5] rounded">
                Tidak ada nasabah yang cocok dengan kata kunci tersebut.
              </p>
            ) : (
              filteredCustomers.map((customer) => {
                const isSelected = customer.id === activeCustomer.id;
                const hasDup =
                  customer.duplicateCandidate && !customer.duplicateCandidate.merged;
                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className={`w-full text-left p-3 rounded border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E3F1F2] border-[#0E6F78]'
                        : 'bg-white border-[#D9E2E6] hover:bg-[#F5F7F8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#102229]">
                        {customer.nama}
                      </p>
                      {hasDup && (
                        <StatusBadge tone="warn">Profil ganda</StatusBadge>
                      )}
                    </div>
                    <p className="text-xs text-[#4A5D66] tabular-nums mt-0.5">
                      NIK {customer.nik} · {customer.kota}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Konten Nasabah */}
        <div className="lg:col-span-8 space-y-5">
          {/* Peringatan Profil Ganda */}
          {hasPendingDuplicate && (
            <div
              role="alert"
              className="bg-[#FEF3C7] border border-[#F6D58E] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs text-[#102229] space-y-1">
                  <p className="text-sm font-bold text-[#9A3412]">
                    Kemungkinan profil ganda terdeteksi ({activeCustomer.duplicateCandidate.duplicateId})
                  </p>
                  <p>{activeCustomer.duplicateCandidate.alasan}</p>
                  <p className="text-[#4A5D66]">
                    {activeCustomer.duplicateCandidate.estimasiAsIs} Kemiripan identitas:{' '}
                    <span className="font-semibold text-[#102229]">
                      {activeCustomer.duplicateCandidate.tingkatKemiripan}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => mergeCustomerDuplicate(activeCustomer.id)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                <GitMerge className="w-4 h-4" aria-hidden="true" />
                Gabungkan profil
              </button>
            </div>
          )}

          {activeCustomer.duplicateCandidate?.merged && (
            <div className="bg-[#E6F4EA] border border-[#B7DFC2] rounded-lg p-4 flex items-center gap-2.5 text-xs text-[#166534]">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Profil ganda {activeCustomer.duplicateCandidate.duplicateId} telah digabung ke{' '}
                <span className="font-semibold">{activeCustomer.id}</span>. Riwayat pinjaman dan tiket keluhan kini menyatu.
              </span>
            </div>
          )}

          {mode === 'to-be' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {renderProfileCard()}
                {renderEkycCard()}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {renderLoansCard()}
                {renderPaymentsCard()}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {renderTicketsCard()}
                {renderInteractionsCard()}
              </div>
              {renderConsentCard()}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white border border-[#D9E2E6] rounded-lg p-3">
                <p className="text-xs text-[#9A3412] font-medium mb-2.5">
                  Simulasi As-Is: Data nasabah tersebar di 4 sistem terpisah. CS harus berpindah aplikasi satu per satu.
                </p>
                <div className="flex flex-wrap gap-2">
                  {AS_IS_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAsIsTab(tab.id)}
                      className={`px-3 py-2 rounded text-xs font-semibold border cursor-pointer ${
                        asIsTab === tab.id
                          ? 'bg-[#9A3412] border-[#9A3412] text-white'
                          : 'bg-[#EEF3F5] border-[#D9E2E6] text-[#102229]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {asIsTab === 'crm' && (
                <div className="space-y-4">
                  {renderProfileCard()}
                  {renderTicketsCard()}
                  {renderInteractionsCard()}
                </div>
              )}
              {asIsTab === 'lending' && (
                <div className="space-y-4">
                  {renderLoansCard()}
                  {renderConsentCard()}
                </div>
              )}
              {asIsTab === 'ekyc' && renderEkycCard()}
              {asIsTab === 'payment' && renderPaymentsCard()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
