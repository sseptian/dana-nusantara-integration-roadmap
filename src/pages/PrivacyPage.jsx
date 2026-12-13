import { ShieldAlert, ShieldCheck, UserCog } from 'lucide-react';
import privacyData from '../data/privacy.json';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

export default function PrivacyPage() {
  const { consents, toggleConsent } = useApp();
  const { dpoInfo, ropa } = privacyData;

  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#D9E2E6] rounded-lg p-5">
        <h1 className="text-xl sm:text-2xl font-bold text-[#102229]">
          Tata Kelola Consent & ROPA (UU Pelindungan Data Pribadi)
        </h1>
        <p className="text-sm text-[#4A5D66] mt-1">
          Layar tata kelola privasi yang terhubung ke DataHub dan layanan persetujuan terpusat pada arsitektur To-Be.
        </p>
      </section>

      {/* Indikator Pejabat PDP & SOP Breach */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCog className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102229]">
                Pejabat Pelindungan Data Pribadi (PDP)
              </h2>
            </div>
            <StatusBadge tone="ok">Terdaftar</StatusBadge>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#EEF3F5] rounded p-3.5">
            <div>
              <dt className="text-[#4A5D66]">Nama Pejabat PDP</dt>
              <dd className="font-semibold text-[#102229] mt-0.5">{dpoInfo.namaPejabat}</dd>
            </div>
            <div>
              <dt className="text-[#4A5D66]">Kontak Resmi PDP</dt>
              <dd className="font-semibold text-[#0E6F78] mt-0.5">{dpoInfo.emailKontak}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[#4A5D66]">Latihan Kesiapsiagaan Terakhir</dt>
              <dd className="font-medium text-[#102229] mt-0.5">{dpoInfo.latihanTerakhir}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#102229]">
                SOP Notifikasi Pelanggaran Data
              </h2>
            </div>
            <StatusBadge tone="accent">Batas {dpoInfo.sopBreach}</StatusBadge>
          </div>
          <div className="p-3.5 rounded bg-[#E3F1F2] text-xs text-[#102229] space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[#0E6F78]">
              Kewajiban Pelaporan: {dpoInfo.sopBreach}
            </p>
            <p>{dpoInfo.deskripsiSop}</p>
          </div>
        </div>
      </section>

      {/* Tabel Consent Nasabah */}
      <section className="bg-white border border-[#D9E2E6] rounded-lg overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#D9E2E6] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#102229]">
              Registri Persetujuan (Consent) Nasabah
            </h2>
            <p className="text-xs text-[#4A5D66] mt-0.5">
              Klik tombol pencabutan untuk mensimulasikan pembaruan status consent secara langsung (tersinkron ke Customer 360).
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#0E6F78] font-medium">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Terintegrasi dengan Customer 360</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF3F5] border-b border-[#D9E2E6] text-[#102229]">
                <th className="py-3 px-4 font-semibold">Nasabah</th>
                <th className="py-3 px-4 font-semibold">Tujuan Pemrosesan</th>
                <th className="py-3 px-4 font-semibold">Jenis Data</th>
                <th className="py-3 px-4 font-semibold">Versi Pemberitahuan</th>
                <th className="py-3 px-4 font-semibold">Waktu</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E2E6]">
              {consents.map((item) => {
                const isActive = item.status === 'Aktif';
                return (
                  <tr key={item.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#102229]">{item.nasabah}</p>
                      <p className="text-[#4A5D66]">{item.id}</p>
                    </td>
                    <td className="py-3 px-4 text-[#102229]">{item.tujuan}</td>
                    <td className="py-3 px-4 text-[#4A5D66]">{item.jenisData}</td>
                    <td className="py-3 px-4 text-[#102229]">{item.versiPemberitahuan}</td>
                    <td className="py-3 px-4 text-[#4A5D66] tabular-nums">{item.waktu}</td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={isActive ? 'ok' : 'danger'}>
                        {item.status}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleConsent(item.id)}
                        className={`px-3 py-1.5 rounded text-xs font-semibold border cursor-pointer ${
                          isActive
                            ? 'bg-[#FEE2E2] border-[#F5B7B7] text-[#991B1B] hover:bg-[#FECACA]'
                            : 'bg-[#EEF3F5] border-[#D9E2E6] text-[#102229] hover:bg-[#E2E8EC]'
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
      </section>

      {/* Tabel ROPA Ringkas */}
      <section className="bg-white border border-[#D9E2E6] rounded-lg overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#D9E2E6]">
          <h2 className="text-base font-bold text-[#102229]">
            Record of Processing Activities (ROPA) Ringkas
          </h2>
          <p className="text-xs text-[#4A5D66] mt-0.5">
            Daftar aktivitas pemrosesan data pribadi beserta dasar hukum, sistem terlibat, dan masa retensi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF3F5] border-b border-[#D9E2E6] text-[#102229]">
                <th className="py-3 px-4 font-semibold">Kode</th>
                <th className="py-3 px-4 font-semibold">Aktivitas Pemrosesan</th>
                <th className="py-3 px-4 font-semibold">Dasar Pemrosesan</th>
                <th className="py-3 px-4 font-semibold">Sistem Terlibat</th>
                <th className="py-3 px-4 font-semibold">Retensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E2E6]">
              {ropa.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 px-4 font-semibold text-[#0E6F78]">{row.id}</td>
                  <td className="py-3 px-4 font-medium text-[#102229]">{row.aktivitas}</td>
                  <td className="py-3 px-4 text-[#4A5D66]">{row.dasarPemrosesan}</td>
                  <td className="py-3 px-4 text-[#102229]">{row.sistem}</td>
                  <td className="py-3 px-4 text-[#4A5D66]">{row.retensi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
