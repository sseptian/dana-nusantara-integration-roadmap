import { createContext, useContext, useState } from 'react';
import initialCustomers from '../data/customers.json';
import initialDashboard from '../data/dashboard.json';
import privacyData from '../data/privacy.json';
import { formatNowTimeWib, formatStopwatch } from '../utils/format';

const AppContext = createContext(null);

export const DEMO_STEPS = [
  {
    step: 1,
    shortLabel: 'Pengajuan',
    route: '/pengajuan',
    title: 'Pengajuan Pinjaman Real-Time',
    instruction:
      'Isi atau gunakan contoh data, klik Ajukan, dan lihat pemrosesan otomatis selesai <= 05:00.',
  },
  {
    step: 2,
    shortLabel: 'Customer 360',
    route: '/customer-360',
    title: 'Customer 360 Terpadu',
    instruction:
      'Tinjau profil nasabah yang sama beserta pinjaman baru dan uji penggabungan profil ganda.',
  },
  {
    step: 3,
    shortLabel: 'Dashboard',
    route: '/dashboard',
    title: 'Dashboard Operasional & Pelaporan OJK',
    instruction:
      'Lihat transaksi pencairan baru di tabel rekonsiliasi T+0, log event Kafka, dan kirim laporan OJK/SLIK.',
  },
  {
    step: 4,
    shortLabel: 'Privasi',
    route: '/privasi',
    title: 'Consent, ROPA & SOP Insiden',
    instruction:
      'Uji pencabutan consent dengan log audit, tinjau ROPA, dan simulasikan SOP breach 3 x 24 jam.',
  },
];

export function AppProvider({ children }) {
  const [demoStep, setDemoStep] = useState(null);
  const [customers, setCustomers] = useState(initialCustomers);
  const [selectedCustomerId, setSelectedCustomerId] = useState(initialCustomers[0].id);
  const [reconciliationRows, setReconciliationRows] = useState(
    initialDashboard.reconciliationRows
  );
  const [ojkExtraLoans, setOjkExtraLoans] = useState([]);
  const [eventStream, setEventStream] = useState([
    {
      id: 'EVT-INIT-1',
      topic: 'payment.settled',
      timestamp: '14:05:12 WIB',
      summary: 'TRX-20261213-001 (Budi Santoso) cocok otomatis di rekonsiliasi T+0.',
      payload: '{"trxId":"TRX-20261213-001","kanal":"VA BCA","nominal":1185000}',
    },
    {
      id: 'EVT-INIT-2',
      topic: 'reconciliation.mismatch',
      timestamp: '11:52:41 WIB',
      summary: 'TRX-20261213-004 (Dewi Lestari) terdeteksi selisih nominal untuk ditindaklanjuti.',
      payload: '{"trxId":"TRX-20261213-004","kanal":"VA Mandiri","nominal":1620000}',
    },
  ]);
  const [consents, setConsents] = useState(privacyData.consents);
  const [consentAuditLog, setConsentAuditLog] = useState([
    {
      id: 'AUD-INIT-01',
      topic: 'consent.revoked',
      timestamp: '12 Desember 2026 09:30 WIB',
      summary: 'Siti Rahmawati mencabut consent "Penawaran produk & promosi personal" (v2.4 UU PDP).',
      payload: '{"consentId":"CNS-2026-03","status":"Dicabut"}',
    },
  ]);
  const [lastSubmittedLoan, setLastSubmittedLoan] = useState(null);
  const [ojkReportSent, setOjkReportSent] = useState({
    sent: false,
    receipt: null,
    timestamp: null,
  });

  const startDemo = () => {
    setDemoStep(1);
  };

  const endDemo = () => {
    setDemoStep(null);
  };

  const recordApprovedLoan = ({ nama, nik, nominal, tenor, durationSeconds, events = [] }) => {
    const loanCode = `LN-2026-${String(Math.floor(1700 + Math.random() * 200))}`;
    const trxCode = `TRX-20261213-${String(Math.floor(100 + Math.random() * 899))}`;
    const today = '2026-12-13';
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const fullTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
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
            waktuVerifikasi: '00:16',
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
              ringkasan: `Pengajuan ${loanCode} senilai Rp ${Number(nominal).toLocaleString('id-ID')} disetujui dan dicairkan dalam ${formatStopwatch(durationSeconds)}.`,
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
              ringkasan: `Pinjaman ${loanCode} (${tenor} bulan) cair otomatis (${formatStopwatch(durationSeconds)}) dan notifikasi terkirim.`,
            },
            ...customer.logInteraksi,
          ],
        };
      });
    });

    // Tambahkan transaksi pencairan baru ke tabel rekonsiliasi Dashboard
    setReconciliationRows((prev) => {
      const duplicateCheck = prev.some(
        (r) =>
          r.nasabah.toLowerCase() === nama.trim().toLowerCase() &&
          r.nominal === Number(nominal) &&
          r.isFromDemo
      );
      if (duplicateCheck) return prev;
      return [
        {
          id: trxCode,
          nasabah: nama.trim(),
          kanal: 'BI-FAST Pencairan',
          nominal: Number(nominal),
          status: 'Cocok',
          sla: 'T+0',
          waktu: fullTime,
          isFromDemo: true,
        },
        ...prev,
      ];
    });

    // Catat ke paket pelaporan OJK/SLIK
    setOjkExtraLoans((prev) => [
      {
        loanCode,
        nama: nama.trim(),
        nominal: Number(nominal),
        tenor: Number(tenor),
        waktu: fullTime,
      },
      ...prev,
    ]);

    // Catat event ke stream global Dashboard
    if (events.length > 0) {
      setEventStream((prev) => [
        ...events.slice().reverse().map((evt, i) => ({
          id: `EVT-DEMO-${Date.now()}-${i}`,
          topic: evt.topic,
          timestamp: evt.timestamp,
          summary: `${nama.trim()} (${loanCode}): ${evt.summary}`,
          payload: evt.payload,
        })),
        ...prev,
      ]);
    }

    if (matchedId) {
      setSelectedCustomerId(matchedId);
    }
    setLastSubmittedLoan({
      loanCode,
      trxCode,
      nama: nama.trim(),
      nik,
      nominal: Number(nominal),
      tenor: Number(tenor),
      durationSeconds,
    });
  };

  const resolveReconciliationDiff = (trxId) => {
    setReconciliationRows((prev) =>
      prev.map((row) => {
        if (row.id !== trxId) return row;
        return {
          ...row,
          status: 'Cocok',
          sla: 'T+0 (Terselesaikan)',
        };
      })
    );
    setEventStream((prev) => [
      {
        id: `EVT-RECON-${Date.now()}`,
        topic: 'reconciliation.resolved',
        timestamp: formatNowTimeWib(),
        summary: `Selisih transaksi ${trxId} diselesaikan dan jurnal disinkronkan.`,
        payload: `{"trxId":"${trxId}","status":"Cocok"}`,
      },
      ...prev,
    ]);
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
    let nasabahName = '';

    setConsents((prev) =>
      prev.map((item) => {
        if (item.id !== consentId) return item;
        nextStatus = item.status === 'Aktif' ? 'Dicabut' : 'Aktif';
        targetCustomerId = item.customerId;
        tujuanText = item.tujuan;
        nasabahName = item.nasabah;
        return {
          ...item,
          status: nextStatus,
          waktu: `13 Desember 2026 ${formatNowTimeWib()}`,
        };
      })
    );

    if (nasabahName && nextStatus) {
      setConsentAuditLog((prev) => [
        {
          id: `AUD-${Date.now()}`,
          topic: nextStatus === 'Dicabut' ? 'consent.revoked' : 'consent.granted',
          tone: nextStatus === 'Dicabut' ? 'warn' : 'ok',
          timestamp: formatNowTimeWib(),
          summary: `${nasabahName} mengubah status consent "${tujuanText}" menjadi ${nextStatus}.`,
          payload: `{"consentId":"${consentId}","status":"${nextStatus}"}`,
        },
        ...prev,
      ]);
    }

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
    const receipt = `SLIK-OJK-${Math.floor(100000 + Math.random() * 899999)}`;
    const timestamp = formatNowTimeWib();
    setOjkReportSent({
      sent: true,
      receipt,
      timestamp,
    });
    setEventStream((prev) => [
      {
        id: `EVT-OJK-${Date.now()}`,
        topic: 'regulator.ojk.submitted',
        timestamp,
        summary: `Laporan SLIK/OJK terkirim otomatis dengan tanda terima ${receipt}.`,
        payload: `{"receipt":"${receipt}","extraLoans":${ojkExtraLoans.length}}`,
      },
      ...prev,
    ]);
  };

  return (
    <AppContext.Provider
      value={{
        demoStep,
        setDemoStep,
        startDemo,
        endDemo,
        customers,
        selectedCustomerId,
        setSelectedCustomerId,
        reconciliationRows,
        resolveReconciliationDiff,
        ojkExtraLoans,
        eventStream,
        consents,
        consentAuditLog,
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
