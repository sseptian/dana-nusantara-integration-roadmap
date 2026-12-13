import { createContext, useContext, useState } from 'react';
import initialCustomers from '../data/customers.json';
import privacyData from '../data/privacy.json';

const AppContext = createContext(null);

export const DEMO_STEPS = [
  {
    step: 1,
    route: '/pengajuan',
    title: 'Pengajuan Pinjaman Real-Time',
    instruction:
      'Ajukan pinjaman dummy dan amati keputusan kredit selesai di bawah 5 menit pada mode To-Be.',
  },
  {
    step: 2,
    route: '/pengajuan',
    title: 'Aliran Event Kafka & Notifikasi',
    instruction:
      'Periksa log topik Kafka (loan.submitted hingga disbursement.sent) serta notifikasi SMS/WhatsApp terkirim.',
  },
  {
    step: 3,
    route: '/customer-360',
    title: 'Customer 360 Terpadu',
    instruction:
      'Buka profil nasabah yang sama dalam satu layar terpadu dan uji penggabungan profil ganda.',
  },
  {
    step: 4,
    route: '/dashboard',
    title: 'Rekonsiliasi T+0 & Laporan OJK/SLIK',
    instruction:
      'Lihat rekonsiliasi otomatis T+0, skor kualitas data, grafik SLA, dan kirim laporan OJK/SLIK.',
  },
  {
    step: 5,
    route: '/arsitektur',
    title: 'Peta Integrasi As-Is vs To-Be',
    instruction:
      'Gunakan toggle As-Is | To-Be untuk membandingkan 23 koneksi point-to-point dengan arsitektur Kong + Kafka.',
  },
];

export function AppProvider({ children }) {
  const [mode, setMode] = useState('to-be');
  const [demoStep, setDemoStep] = useState(null);
  const [customers, setCustomers] = useState(initialCustomers);
  const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomers[0].id);
  const [consents, setConsents] = useState(privacyData.consents);
  const [lastSubmittedLoan, setLastSubmittedLoan] = useState(null);
  const [ojkReportSent, setOjkReportSent] = useState({
    sent: false,
    receipt: null,
    timestamp: null,
  });

  const startDemo = () => {
    setMode('to-be');
    setDemoStep(1);
  };

  const endDemo = () => {
    setDemoStep(null);
  };

  const recordApprovedLoan = ({ nama, nik, nominal, tenor, durationSeconds }) => {
    const loanCode = `LN-2026-${String(Math.floor(1700 + Math.random() * 200))}`;
    const today = '2026-12-13';
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    let matchedId = null;

    setCustomers((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.nik === nik ||
          c.nama.trim().toLowerCase() === nama.trim().toLowerCase()
      );

      if (idx === -1) {
        const newId = `CUST-${1000 + prev.length + 1}`;
        matchedId = newId;
        const newCustomer = {
          id: newId,
          nama,
          nik,
          telepon: '0812-0000-8899',
          email: `${nama.toLowerCase().replace(/\s+/g, '.')}@contoh.id`,
          kota: 'Jakarta Pusat',
          segmenRisiko: 'Rendah (Tier A)',
          tanggalGabung: today,
          pekerjaan: 'Nasabah Simulasi Demo',
          ekyc: {
            status: 'Terverifikasi',
            skorBiometrik: 97.6,
            waktuVerifikasi: '16 detik',
            sumber: 'Dukcapil + Liveness Detection',
            terakhirDiperbarui: `${today} ${nowTime}`,
          },
          riwayatPinjaman: [
            {
              kode: loanCode,
              produk: 'Dana Tunai Digital',
              nominal: Number(nominal),
              tenor: Number(tenor),
              status: 'Aktif (Baru Cair)',
              tanggalPengajuan: today,
            },
          ],
          pembayaran: {
            tagihanBerikutnya: Math.round((Number(nominal) * 1.08) / Number(tenor)),
            jatuhTempo: '2027-01-13',
            statusTepatWaktu: 'Pinjaman baru cair',
            kanalFavorit: 'Virtual Account BCA',
            riwayat: [],
          },
          tiketKeluhan: [],
          logInteraksi: [
            {
              waktu: `${today} ${nowTime}`,
              kanal: 'Kafka Event (disbursement.sent)',
              ringkasan: `Pengajuan ${loanCode} senilai Rp ${Number(nominal).toLocaleString('id-ID')} disetujui dan dicairkan dalam ${durationSeconds} detik.`,
            },
          ],
          consentStatus: {
            pemrosesanKredit: 'Aktif',
            biometrikEkyc: 'Aktif',
            penawaranProduk: 'Aktif',
            versiPemberitahuan: 'v2.4 (UU PDP)',
          },
          duplicateCandidate: null,
        };
        return [newCustomer, ...prev];
      }

      matchedId = prev[idx].id;
      return prev.map((customer, index) => {
        if (index !== idx) return customer;
        const alreadyRecorded = customer.riwayatPinjaman.some(
          (item) =>
            item.tanggalPengajuan === today &&
            item.nominal === Number(nominal) &&
            item.tenor === Number(tenor) &&
            item.status === 'Aktif (Baru Cair)'
        );
        if (alreadyRecorded) return customer;

        return {
          ...customer,
          riwayatPinjaman: [
            {
              kode: loanCode,
              produk: 'Dana Tunai Digital',
              nominal: Number(nominal),
              tenor: Number(tenor),
              status: 'Aktif (Baru Cair)',
              tanggalPengajuan: today,
            },
            ...customer.riwayatPinjaman,
          ],
          logInteraksi: [
            {
              waktu: `${today} ${nowTime}`,
              kanal: 'Kafka Event (disbursement.sent)',
              ringkasan: `Pinjaman ${loanCode} (${tenor} bulan) cair otomatis dan notifikasi terkirim.`,
            },
            ...customer.logInteraksi,
          ],
        };
      });
    });

    if (matchedId) {
      setSelectedCustomerId(matchedId);
    }
    setLastSubmittedLoan({
      loanCode,
      nama,
      nik,
      nominal: Number(nominal),
      tenor: Number(tenor),
      durationSeconds,
    });
  };

  const mergeCustomerDuplicate = (customerId) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId || !c.duplicateCandidate || c.duplicateCandidate.merged) {
          return c;
        }
        return {
          ...c,
          riwayatPinjaman: [
            ...c.riwayatPinjaman,
            {
              kode: 'LN-2024-0211',
              produk: 'Pinjaman Mikro (Hasil Gabung)',
              nominal: 5000000,
              tenor: 6,
              status: 'Lunas',
              tanggalPengajuan: '2024-06-12',
            },
          ],
          tiketKeluhan: c.tiketKeluhan.map((t) =>
            t.kode === 'TKT-3419'
              ? { ...t, status: 'Selesai (Profil Digabung)', sla: 'Terselesaikan 1 layar' }
              : t
          ),
          logInteraksi: [
            {
              waktu: '2026-12-13 14:25',
              kanal: 'Customer 360 Master Data',
              ringkasan: `Profil ganda ${c.duplicateCandidate.duplicateId} berhasil digabung ke ${c.id}.`,
            },
            ...c.logInteraksi,
          ],
          duplicateCandidate: {
            ...c.duplicateCandidate,
            merged: true,
          },
        };
      })
    );
  };

  const toggleConsent = (consentId) => {
    let targetCustomerId = null;
    let nextStatus = null;
    let tujuanText = '';

    setConsents((prev) =>
      prev.map((item) => {
        if (item.id !== consentId) return item;
        nextStatus = item.status === 'Aktif' ? 'Dicabut' : 'Aktif';
        targetCustomerId = item.customerId;
        tujuanText = item.tujuan;
        return {
          ...item,
          status: nextStatus,
          waktu: '2026-12-13 14:26 WIB',
        };
      })
    );

    if (targetCustomerId && nextStatus) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== targetCustomerId) return c;
          const lower = tujuanText.toLowerCase();
          const updatedConsentStatus = { ...c.consentStatus };
          if (lower.includes('biometrik')) {
            updatedConsentStatus.biometrikEkyc = nextStatus;
          } else if (lower.includes('penawaran') || lower.includes('promosi')) {
            updatedConsentStatus.penawaranProduk = nextStatus;
          } else {
            updatedConsentStatus.pemrosesanKredit = nextStatus;
          }
          return { ...c, consentStatus: updatedConsentStatus };
        })
      );
    }
  };

  const submitOjkReport = () => {
    setOjkReportSent({
      sent: true,
      receipt: `SLIK-OJK-${Math.floor(100000 + Math.random() * 899999)}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        demoStep,
        setDemoStep,
        startDemo,
        endDemo,
        customers,
        selectedCustomerId,
        setSelectedCustomerId,
        consents,
        toggleConsent,
        recordApprovedLoan,
        mergeCustomerDuplicate,
        lastSubmittedLoan,
        ojkReportSent,
        submitOjkReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
