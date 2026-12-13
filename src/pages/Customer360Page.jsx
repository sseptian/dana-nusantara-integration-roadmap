import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateId, formatPercent, formatRupiah } from '../utils/format';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SectionHeader,
  SkeletonBlock,
} from '../components/ui';

const RIGHT_TABS = [
  { id: 'semua', label: 'Semua' },
  { id: 'pinjaman', label: 'Riwayat Pinjaman' },
  { id: 'pembayaran', label: 'Pembayaran' },
  { id: 'tiket', label: 'Tiket Keluhan' },
  { id: 'interaksi', label: 'Log Interaksi' },
];

export default function Customer360Page() {
  const {
    customers,
    selectedCustomerId,
    setSelectedCustomerId,
    mergeCustomerDuplicate,
    lastSubmittedLoan,
  } = useApp();

  const [query, setQuery] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [rightTab, setRightTab] = useState('semua');
  const [loadingSwitch, setLoadingSwitch] = useState(false);
  const [mergePreviewOpen, setMergePreviewOpen] = useState(false);
  const [mergeToast, setMergeToast] = useState('');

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

  const handleSelectCustomer = (customerId) => {
    setShowAutocomplete(false);
    if (customerId === selectedCustomerId) return;
    setLoadingSwitch(true);
    setSelectedCustomerId(customerId);
    setMergeToast('');
  };

  useEffect(() => {
    if (!loadingSwitch) return undefined;
    const t = setTimeout(() => setLoadingSwitch(false), 220);
    return () => clearTimeout(t);
  }, [loadingSwitch]);

  const hasPendingDuplicate =
    activeCustomer?.duplicateCandidate && !activeCustomer.duplicateCandidate.merged;

  const handleConfirmMerge = () => {
    if (!activeCustomer) return;
    mergeCustomerDuplicate(activeCustomer.id);
    setMergePreviewOpen(false);
    setMergeToast(
      `Profil ganda ${activeCustomer.duplicateCandidate?.duplicateId} berhasil digabung ke ${activeCustomer.id}.`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer 360 untuk Customer Service"
        purpose="Tampilan terpadu profil nasabah, status e-KYC, persetujuan privasi, riwayat pinjaman, pembayaran, tiket keluhan, dan deteksi profil ganda."
      />

      {lastSubmittedLoan && (
        <div
          role="status"
          className="bg-[#DCFCE7] border border-[#86EFAC] rounded-lg px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#166534]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              Pengajuan terbaru atas nama {lastSubmittedLoan.nama} ({lastSubmittedLoan.loanCode} ·{' '}
              {formatRupiah(lastSubmittedLoan.nominal)}) otomatis tersinkron ke profil ini.
            </span>
          </div>
        </div>
      )}

      {/* Pencarian dengan Autocomplete + Daftar Nasabah */}
      <Card className="p-5 space-y-4">
        <SectionHeader
          title="Cari & Pilih Nasabah"
          subtitle="Ketik nama, NIK, atau kota untuk mencari langsung, atau pilih nasabah pada daftar di bawah."
        />

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#334752] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onFocus={() => setShowAutocomplete(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAutocomplete(true);
            }}
            placeholder="Cari nama nasabah, NIK 16 digit, atau kota…"
            aria-label="Cari nasabah dengan hasil autocomplete"
            className="w-full pl-10 pr-4 py-2.5 text-base rounded-lg border border-[#D5DFE5] bg-white text-[#0F1D24]"
          />

          {showAutocomplete && query.trim().length > 0 && (
            <div className="absolute z-20 left-0 right-0 mt-1.5 bg-white border border-[#D5DFE5] rounded-lg overflow-hidden">
              {filteredCustomers.length === 0 ? (
                <div className="p-4 text-sm text-[#334752]">
                  Tidak ditemukan nasabah dengan kata kunci &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-[#D5DFE5]">
                  {filteredCustomers.map((c) => (
                    <li key={`auto-${c.id}`}>
                      <button
                        type="button"
                        onClick={() => handleSelectCustomer(c.id)}
                        className="w-full text-left px-4 py-3 hover:bg-[#F0FAF8] flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0F1D24]">{c.nama}</p>
                          <p className="text-sm text-[#334752] tabular-nums">
                            NIK {c.nik} · {c.kota}
                          </p>
                        </div>
                        <Badge tone={c.duplicateCandidate && !c.duplicateCandidate.merged ? 'warn' : 'accent'}>
                          {c.duplicateCandidate && !c.duplicateCandidate.merged ? 'Profil ganda' : c.id}
                        </Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {filteredCustomers.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Nasabah tidak ditemukan"
            description="Ubah kata kunci pencarian atau reset pencarian untuk melihat nasabah dummy."
            action={
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-4 py-2 rounded bg-[#0E6F78] text-white text-sm font-semibold cursor-pointer"
              >
                Tampilkan semua
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {filteredCustomers.map((customer) => {
              const isSelected = customer.id === activeCustomer.id;
              const hasDup =
                customer.duplicateCandidate && !customer.duplicateCandidate.merged;
              return (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => handleSelectCustomer(customer.id)}
                  className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E3F1F2] border-[#0E6F78]'
                      : 'bg-white border-[#D5DFE5] hover:bg-[#EDF2F5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold text-[#0F1D24] truncate">
                      {customer.nama}
                    </p>
                    {hasDup && <Badge tone="warn">Profil ganda</Badge>}
                  </div>
                  <p className="text-sm text-[#334752] tabular-nums mt-1">
                    {customer.nik}
                  </p>
                  <p className="text-sm text-[#334752]">{customer.kota}</p>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Peringatan Profil Ganda */}
      {hasPendingDuplicate && (
        <div
          role="alert"
          className="bg-[#FEF3C7] border-2 border-[#D97706] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <AlertTriangle className="w-6 h-6 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-base font-bold text-[#9A3412]">
                Kemungkinan profil ganda terdeteksi ({activeCustomer.duplicateCandidate.duplicateId})
              </p>
              <p className="text-sm text-[#0F1D24]">
                {activeCustomer.duplicateCandidate.alasan}
              </p>
              <p className="text-sm text-[#334752]">
                {activeCustomer.duplicateCandidate.keterangan} Kemiripan identitas:{' '}
                <span className="font-bold text-[#0F1D24]">
                  {activeCustomer.duplicateCandidate.tingkatKemiripan}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMergePreviewOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-bold shrink-0 cursor-pointer"
          >
            <GitMerge className="w-4 h-4" aria-hidden="true" />
            Gabungkan profil
          </button>
        </div>
      )}

      {mergeToast && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#DCFCE7] border border-[#86EFAC] rounded-lg p-4 flex items-center justify-between gap-3 text-sm font-semibold text-[#166534]"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{mergeToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setMergeToast('')}
            aria-label="Tutup notifikasi"
            className="p-1 rounded hover:bg-white/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal Pratinjau Penggabungan Profil Ganda */}
      <AnimatePresence>
        {mergePreviewOpen && activeCustomer.duplicateCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0F1D24]/50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="merge-modal-title"
          >
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              className="bg-white border border-[#D5DFE5] rounded-lg max-w-3xl w-full p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#D5DFE5]">
                <h2 id="merge-modal-title" className="text-xl font-bold text-[#0F1D24]">
                  Pratinjau Penggabungan Profil Ganda
                </h2>
                <button
                  type="button"
                  onClick={() => setMergePreviewOpen(false)}
                  aria-label="Tutup pratinjau penggabungan"
                  className="p-1.5 rounded hover:bg-[#EDF2F5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#99D5C9] bg-[#F0FAF8] p-4 space-y-2 text-sm">
                  <Badge tone="ok">Profil Utama ({activeCustomer.id})</Badge>
                  <p className="font-bold text-[#0F1D24] text-base">{activeCustomer.nama}</p>
                  <p className="text-[#334752] tabular-nums">NIK: {activeCustomer.nik}</p>
                  <p className="text-[#334752]">Telepon aktif: {activeCustomer.telepon}</p>
                  <p className="text-[#334752]">Pinjaman tercatat: {activeCustomer.riwayatPinjaman.length} fasilitas</p>
                </div>

                <div className="rounded-lg border border-[#FDBA74] bg-[#FEF3C7] p-4 space-y-2 text-sm">
                  <Badge tone="warn">Profil Lama ({activeCustomer.duplicateCandidate.duplicateId})</Badge>
                  <p className="font-bold text-[#0F1D24] text-base">{activeCustomer.nama}</p>
                  <p className="text-[#334752] tabular-nums">NIK: {activeCustomer.nik} (identik)</p>
                  <p className="text-[#334752]">
                    Data pinjaman lama: {activeCustomer.duplicateCandidate.dataTambahan.pinjamanLama}
                  </p>
                  <p className="text-[#334752]">
                    Tiket terkait: {activeCustomer.duplicateCandidate.dataTambahan.tiketTerkait}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#334752] bg-[#EDF2F5] rounded p-3.5">
                Setelah digabungkan, riwayat pinjaman lama dan tiket keluhan akan disatukan ke profil utama{' '}
                <span className="font-bold text-[#0F1D24]">{activeCustomer.id}</span> tanpa menghapus jejak audit.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setMergePreviewOpen(false)}
                  className="px-4 py-2.5 rounded border border-[#D5DFE5] bg-[#EDF2F5] text-sm font-semibold text-[#0F1D24] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmMerge}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-bold cursor-pointer"
                >
                  <GitMerge className="w-4 h-4" aria-hidden="true" />
                  Konfirmasi Gabungkan Profil
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAYOUT DUA KOLOM */}
      {loadingSwitch ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5">
            <SkeletonBlock rows={4} />
          </div>
          <div className="xl:col-span-7">
            <SkeletonBlock rows={5} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri */}
          <div className="xl:col-span-5 space-y-5">
            <Card animate className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#0F1D24]">Profil Nasabah</h2>
                <Badge tone="accent" showIcon={false}>{activeCustomer.id}</Badge>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-[#334752]">Nama Lengkap</dt>
                  <dd className="font-bold text-[#0F1D24] text-base mt-0.5">
                    {activeCustomer.nama}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#334752]">NIK (Dummy)</dt>
                  <dd className="font-semibold text-[#0F1D24] tabular-nums mt-0.5">
                    {activeCustomer.nik}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#334752]">Kontak</dt>
                  <dd className="font-medium text-[#0F1D24] mt-0.5">
                    {activeCustomer.telepon} · {activeCustomer.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#334752]">Domisili &amp; Pekerjaan</dt>
                  <dd className="font-medium text-[#0F1D24] mt-0.5">
                    {activeCustomer.kota} · {activeCustomer.pekerjaan}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#334752]">Segmen Risiko</dt>
                  <dd className="font-bold text-[#0E6F78] mt-0.5">
                    {activeCustomer.segmenRisiko}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#334752]">Terdaftar Sejak</dt>
                  <dd className="font-medium text-[#0F1D24] mt-0.5">
                    {formatDateId(activeCustomer.tanggalGabung)}
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[#0F1D24]">Status e-KYC</h2>
                </div>
                <Badge tone={activeCustomer.ekyc.status === 'Terverifikasi' ? 'ok' : 'warn'}>
                  {activeCustomer.ekyc.status}
                </Badge>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-[#EDF2F5] rounded-lg p-3">
                  <dt className="text-[#334752]">Skor Biometrik</dt>
                  <dd className="text-xl font-bold text-[#0F1D24] tabular-nums mt-0.5">
                    {formatPercent(activeCustomer.ekyc.skorBiometrik, 1)}
                  </dd>
                </div>
                <div className="bg-[#EDF2F5] rounded-lg p-3">
                  <dt className="text-[#334752]">Waktu Verifikasi</dt>
                  <dd className="text-xl font-bold text-[#0F1D24] tabular-nums mt-0.5">
                    {activeCustomer.ekyc.waktuVerifikasi}
                  </dd>
                </div>
              </dl>
              <p className="text-sm text-[#334752]">
                Sumber: {activeCustomer.ekyc.sumber} · Diperbarui {activeCustomer.ekyc.terakhirDiperbarui}
              </p>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[#0F1D24]">Status Consent (UU PDP)</h2>
                </div>
                <span className="text-sm font-medium text-[#334752]">
                  {activeCustomer.consentStatus.versiPemberitahuan}
                </span>
              </div>
              <div className="space-y-2.5 text-sm">
                {[
                  { label: 'Pemrosesan Kredit', val: activeCustomer.consentStatus.pemrosesanKredit },
                  { label: 'Biometrik e-KYC', val: activeCustomer.consentStatus.biometrikEkyc },
                  { label: 'Penawaran Produk', val: activeCustomer.consentStatus.penawaranProduk },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="p-3 rounded-lg bg-[#EDF2F5] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-[#0F1D24]">{c.label}</span>
                    <Badge tone={c.val === 'Aktif' ? 'ok' : 'danger'}>{c.val}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Kolom Kanan: Tab dalam 1 Layar */}
          <div className="xl:col-span-7 space-y-5">
            <div className="bg-white border border-[#D5DFE5] rounded-lg p-2 flex flex-wrap gap-1.5">
              {RIGHT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRightTab(tab.id)}
                  className={`px-3.5 py-2 rounded text-sm font-semibold cursor-pointer transition-colors ${
                    rightTab === tab.id
                      ? 'bg-[#0E6F78] text-white'
                      : 'text-[#334752] hover:bg-[#EDF2F5] hover:text-[#0F1D24]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {(rightTab === 'semua' || rightTab === 'pinjaman') && (
              <Card animate className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-[#0F1D24]">Riwayat Pinjaman</h3>
                  </div>
                  <Badge tone="neutral" showIcon={false}>
                    {activeCustomer.riwayatPinjaman.length} fasilitas
                  </Badge>
                </div>
                <div className="divide-y divide-[#D5DFE5]">
                  {activeCustomer.riwayatPinjaman.map((loan) => (
                    <div key={loan.kode} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-bold text-[#0F1D24]">
                          {loan.kode} — {loan.produk}
                        </p>
                        <p className="text-[#334752] mt-0.5">
                          Tenor {loan.tenor} bulan · Pengajuan {formatDateId(loan.tanggalPengajuan)}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-bold text-[#0F1D24] tabular-nums text-base">
                          {formatRupiah(loan.nominal)}
                        </p>
                        <Badge
                          tone={
                            loan.status.includes('Aktif')
                              ? 'accent'
                              : loan.status === 'Lunas'
                              ? 'ok'
                              : 'neutral'
                          }
                        >
                          {loan.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {(rightTab === 'semua' || rightTab === 'pembayaran') && (
              <Card animate className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-[#0F1D24]">Status Pembayaran</h3>
                  </div>
                  <Badge tone="accent" showIcon={false}>
                    {activeCustomer.pembayaran.kanalFavorit}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-[#EDF2F5] rounded-lg p-3.5">
                    <p className="text-[#334752]">Tagihan Berikutnya</p>
                    <p className="text-xl font-bold text-[#0F1D24] tabular-nums mt-0.5">
                      {formatRupiah(activeCustomer.pembayaran.tagihanBerikutnya)}
                    </p>
                    <p className="text-[#334752] mt-0.5">
                      Jatuh tempo: {formatDateId(activeCustomer.pembayaran.jatuhTempo)}
                    </p>
                  </div>
                  <div className="bg-[#EDF2F5] rounded-lg p-3.5">
                    <p className="text-[#334752]">Ketepatan Bayar</p>
                    <p className="text-base font-bold text-[#0F1D24] mt-1">
                      {activeCustomer.pembayaran.statusTepatWaktu}
                    </p>
                  </div>
                </div>
                {activeCustomer.pembayaran.riwayat.length > 0 && (
                  <div className="divide-y divide-[#D5DFE5]">
                    {activeCustomer.pembayaran.riwayat.map((pay) => (
                      <div key={pay.id} className="py-2.5 flex items-center justify-between text-sm">
                        <div>
                          <span className="font-semibold text-[#0F1D24]">{pay.id}</span>
                          <span className="text-[#334752]">
                            {' '}· {formatDateId(pay.tanggal)} · {pay.kanal}
                          </span>
                        </div>
                        <span className="font-bold text-[#0F1D24] tabular-nums">
                          {formatRupiah(pay.nominal)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {(rightTab === 'semua' || rightTab === 'tiket') && (
              <Card animate className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-[#0F1D24]">Tiket Keluhan</h3>
                  </div>
                  <span className="text-sm font-medium text-[#334752] tabular-nums">
                    {activeCustomer.tiketKeluhan.length} tiket
                  </span>
                </div>
                {activeCustomer.tiketKeluhan.length === 0 ? (
                  <EmptyState
                    title="Tidak ada tiket keluhan terbuka"
                    description="Riwayat layanan nasabah ini bersih tanpa kendala tertunda."
                  />
                ) : (
                  <div className="space-y-2.5">
                    {activeCustomer.tiketKeluhan.map((t) => (
                      <div key={t.kode} className="p-3.5 rounded-lg bg-[#EDF2F5] text-sm space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0F1D24]">{t.kode}</span>
                          <Badge tone={t.status.includes('Selesai') ? 'ok' : 'warn'}>
                            {t.status}
                          </Badge>
                        </div>
                        <p className="text-[#0F1D24] font-medium">{t.subjek}</p>
                        <p className="text-[#334752]">
                          {formatDateId(t.tanggal)} · SLA: {t.sla}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {(rightTab === 'semua' || rightTab === 'interaksi') && (
              <Card animate className="p-5 space-y-3">
                <h3 className="text-lg font-bold text-[#0F1D24]">Log Interaksi Terakhir</h3>
                <div className="divide-y divide-[#D5DFE5]">
                  {activeCustomer.logInteraksi.map((log, i) => (
                    <div key={`${log.waktu}-${i}`} className="py-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0E6F78]">{log.kanal}</span>
                        <span className="text-[#334752] tabular-nums">{log.waktu}</span>
                      </div>
                      <p className="text-[#0F1D24] mt-1">{log.ringkasan}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
