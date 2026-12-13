import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Gauge,
  Inbox,
  MessageSquare,
  RotateCcw,
  ScanFace,
  Send,
  Terminal,
  Wallet,
} from 'lucide-react';
import loanSimulation from '../data/loanSimulation.json';
import { useApp } from '../context/AppContext';
import { formatNowTimeWib, formatRupiah, formatStopwatch } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

const STEP_ICONS = {
  submitted: Inbox,
  ekyc: ScanFace,
  scoring: Gauge,
  decision: FileCheck2,
  disbursement: Wallet,
};

const AS_IS_TOTAL_SECONDS = 2700; // 45 menit
const TO_BE_TOTAL_SECONDS = 234; // 3 menit 54 detik (target <= 5 menit)

export default function LoanApplicationPage() {
  const { mode, demoStep, setDemoStep, recordApprovedLoan } = useApp();

  const [nama, setNama] = useState('Budi Santoso');
  const [nik, setNik] = useState('3174051208920004');
  const [nominal, setNominal] = useState('15000000');
  const [tenor, setTenor] = useState('12');
  const [speedMultiplier, setSpeedMultiplier] = useState(1); // 1 => 60 detik simulasi per 1 detik layar
  const [formError, setFormError] = useState('');

  const [simState, setSimState] = useState('idle'); // idle | running | done
  const [elapsedSimSeconds, setElapsedSimSeconds] = useState(0);
  const [eventLog, setEventLog] = useState([]);
  const recordedRef = useRef(false);

  const isToBe = mode === 'to-be';

  const steps = useMemo(
    () => (isToBe ? loanSimulation.toBeSteps : loanSimulation.asIsSteps),
    [isToBe]
  );

  const stepCumulative = useMemo(() => {
    let acc = 0;
    return steps.map((step) => {
      const start = acc;
      acc += step.durationSeconds;
      return { ...step, startSeconds: start, endSeconds: acc };
    });
  }, [steps]);

  const totalSimSeconds = useMemo(
    () => stepCumulative[stepCumulative.length - 1]?.endSeconds || 0,
    [stepCumulative]
  );

  // Reset simulasi ketika mode global berubah agar konsisten
  useEffect(() => {
    setSimState('idle');
    setElapsedSimSeconds(0);
    setEventLog([]);
    recordedRef.current = false;
  }, [mode]);

  // Ticker simulasi stopwatch dan progres
  useEffect(() => {
    if (simState !== 'running') return undefined;

    // Pada mode To-Be (234 dtk): 1 menit simulasi (60 dtk) = 1 detik layar (atau 2x jika dipilih)
    // Pada mode As-Is (2700 dtk): dipercepat 5x lebih cepat (300 dtk/detik) agar demo perbandingan selesai dalam ~9 detik layar
    const baseRatePerSecond = isToBe ? 60 : 300;
    const incrementPerTick = (baseRatePerSecond * speedMultiplier) / 10;

    const timer = setInterval(() => {
      setElapsedSimSeconds((prev) => {
        const next = Math.min(totalSimSeconds, prev + incrementPerTick);
        if (next >= totalSimSeconds) {
          setSimState('done');
        }
        return next;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [simState, isToBe, speedMultiplier, totalSimSeconds]);

  // Tambahkan event ke panel "Event yang mengalir" setiap kali langkah selesai/dimasuki
  useEffect(() => {
    if (simState === 'idle') return;
    stepCumulative.forEach((step) => {
      const triggered =
        step.id === 'submitted'
          ? elapsedSimSeconds >= 1
          : elapsedSimSeconds >= step.startSeconds + Math.min(10, step.durationSeconds * 0.4);

      if (triggered) {
        setEventLog((prev) => {
          if (prev.some((e) => e.topic === step.eventTopic)) return prev;
          return [
            ...prev,
            {
              topic: step.eventTopic,
              stepTitle: step.title,
              summary: step.eventSummary,
              simTime: formatStopwatch(step.endSeconds),
              wallTime: formatNowTimeWib(),
              payload: `{"loanApplicant":"${nama}","nominal":${Number(nominal) || 0},"tenor":${Number(tenor)}}`,
            },
          ];
        });
      }
    });
  }, [elapsedSimSeconds, simState, stepCumulative, nama, nominal, tenor]);

  // Catat pinjaman ke Customer 360 dan naikkan panduan demo ke langkah 2 saat selesai
  useEffect(() => {
    if (simState === 'done' && !recordedRef.current) {
      recordedRef.current = true;
      recordApprovedLoan({
        nama: nama.trim(),
        nik: nik.trim(),
        nominal: Number(nominal),
        tenor: Number(tenor),
        durationSeconds: totalSimSeconds,
      });
      if (demoStep === 1) {
        setDemoStep(2);
      }
    }
  }, [simState, recordApprovedLoan, nama, nik, nominal, tenor, totalSimSeconds, demoStep, setDemoStep]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nama.trim() || nik.trim().length < 12 || Number(nominal) < 500000) {
      setFormError('Lengkapi nama, NIK dummy minimal 12 digit, dan nominal minimal Rp 500.000.');
      return;
    }
    setFormError('');
    recordedRef.current = false;
    setEventLog([]);
    setElapsedSimSeconds(0);
    setSimState('running');
  };

  const handleReset = () => {
    recordedRef.current = false;
    setSimState('idle');
    setElapsedSimSeconds(0);
    setEventLog([]);
  };

  const completedCount = stepCumulative.filter(
    (s) => elapsedSimSeconds >= s.endSeconds
  ).length;

  // Perhitungan progres berdampingan As-Is (45 menit) vs To-Be (3 menit 54 detik / target <= 5 menit)
  const asIsBarPercent = Math.min(100, Math.round((elapsedSimSeconds / AS_IS_TOTAL_SECONDS) * 100));
  const toBeBarPercent = Math.min(100, Math.round((elapsedSimSeconds / TO_BE_TOTAL_SECONDS) * 100));

  const theme = isToBe
    ? {
        bannerBg: 'bg-[#E6F4F1] border-[#A7D7CE]',
        heroBg: 'bg-[#ECFDF5] border-[#A7D7CE]',
        stopwatchText: 'text-[#0E6F78]',
        primaryBtn: 'bg-[#0E6F78] hover:bg-[#0A5860]',
        activeCard: 'bg-[#E6F4F1] border-[#0E6F78]',
        activeRing: 'bg-[#E6F4F1] border-[#0E6F78] text-[#0E6F78]',
        activePulse: 'border-[#0E6F78]',
        accentText: 'text-[#0E6F78]',
        badgeTone: 'ok',
      }
    : {
        bannerBg: 'bg-[#FFF7ED] border-[#FDBA74]',
        heroBg: 'bg-[#FEF2F2] border-[#FECACA]',
        stopwatchText: 'text-[#B91C1C]',
        primaryBtn: 'bg-[#C2410C] hover:bg-[#9A3412]',
        activeCard: 'bg-[#FFF7ED] border-[#C2410C]',
        activeRing: 'bg-[#FEF2F2] border-[#C2410C] text-[#B91C1C]',
        activePulse: 'border-[#C2410C]',
        accentText: 'text-[#B91C1C]',
        badgeTone: 'warn',
      };

  return (
    <div className="space-y-6">
      {/* Banner Mode & Kontrol Kecepatan */}
      <section
        className={`rounded-lg border p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 transition-colors ${theme.bannerBg}`}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#102229] leading-tight">
              Simulasi Pengajuan Pinjaman Real-Time
            </h1>
            <StatusBadge tone={theme.badgeTone}>
              {isToBe ? 'Mode To-Be (Teal / Hijau)' : 'Mode As-Is (Merah / Oranye)'}
            </StatusBadge>
          </div>
          <p className="text-sm sm:text-base text-[#102229] leading-relaxed">
            {isToBe
              ? 'Orkestrasi otomatis melalui Kong API Gateway, e-KYC, Scoring Service, dan Kafka Event.'
              : 'Integrasi point-to-point berurutan dengan antrean verifikasi manual dan file batch.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-[#102229]">Kecepatan simulasi:</span>
          <div className="inline-flex rounded border border-[#D9E2E6] bg-white p-1">
            <button
              type="button"
              onClick={() => setSpeedMultiplier(1)}
              className={`px-3 py-1.5 text-sm font-medium rounded-sm cursor-pointer ${
                speedMultiplier === 1 ? 'bg-[#102229] text-white' : 'text-[#4A5D66] hover:text-[#102229]'
              }`}
            >
              1 menit = 1 dtk
            </button>
            <button
              type="button"
              onClick={() => setSpeedMultiplier(2)}
              className={`px-3 py-1.5 text-sm font-medium rounded-sm cursor-pointer ${
                speedMultiplier === 2 ? 'bg-[#102229] text-white' : 'text-[#4A5D66] hover:text-[#102229]'
              }`}
            >
              2x lebih cepat
            </button>
          </div>
        </div>
      </section>

      {/* HERO UTAMA: Stopwatch Besar + Dua Progress Bar Berdampingan */}
      <section className={`rounded-lg border p-6 sm:p-8 space-y-6 transition-colors ${theme.heroBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#102229]">
              <Clock className={`w-5 h-5 ${theme.accentText}`} aria-hidden="true" />
              <span>
                Stopwatch Proses Pengajuan ({isToBe ? 'Target Arsitektur To-Be' : 'Kondisi As-Is'})
              </span>
            </div>
            <p
              className={`text-6xl sm:text-7xl lg:text-8xl font-bold tabular-nums tracking-tight leading-none ${theme.stopwatchText}`}
            >
              {formatStopwatch(elapsedSimSeconds)}
            </p>
            <p className="text-sm sm:text-base text-[#4A5D66] tabular-nums">
              Total durasi simulasi mode ini: <span className="font-semibold text-[#102229]">{formatStopwatch(totalSimSeconds)}</span> ({Math.round(totalSimSeconds / 60)} menit) · Tahap selesai: <span className="font-semibold text-[#102229]">{completedCount} / {steps.length}</span>
            </p>
          </div>

          {/* Keterangan SLA Utama */}
          <div className="lg:max-w-md w-full">
            {isToBe ? (
              <div
                className={`p-4 sm:p-5 rounded-lg border flex items-start gap-3 ${
                  simState === 'done'
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                    : 'bg-white border-[#A7D7CE] text-[#0E6F78]'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm leading-relaxed space-y-1">
                  <p className="font-bold text-base">
                    Target SLA &lt;= 5 menit: {simState === 'done' ? 'Tercapai (03:54)' : 'Siap Diproses Otomatis'}
                  </p>
                  <p className="text-[#102229]">
                    Keputusan dan pencairan berjalan real-time tanpa jeda batch maupun antrean operator manual.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 sm:p-5 rounded-lg border bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm leading-relaxed space-y-1">
                  <p className="font-bold text-base">
                    Kondisi As-Is: 45 menit — hingga 6 jam saat puncak
                  </p>
                  <p className="text-[#102229]">
                    Proses tertahan oleh transfer berkas CSV berkala, cek manual portal e-KYC, dan sinkronisasi point-to-point.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dua Progress Bar Berdampingan: As-Is (Merah) vs To-Be (Hijau) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Bar As-Is (Merah, Target 45 menit) */}
          <div className="bg-white border border-[#FECACA] rounded-lg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#991B1B]">
                As-Is (Kondisi Lama) — Target 45 menit
              </span>
              <span className="text-sm font-bold text-[#991B1B] tabular-nums">
                {asIsBarPercent}% · {formatStopwatch(Math.min(elapsedSimSeconds, AS_IS_TOTAL_SECONDS))} / 45:00
              </span>
            </div>
            <div
              className="w-full h-4 rounded-full bg-[#FEE2E2] overflow-hidden"
              role="progressbar"
              aria-label="Progres perbandingan mode As-Is target 45 menit"
              aria-valuenow={asIsBarPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#DC2626] transition-[width] duration-150 ease-out rounded-full"
                style={{ width: `${asIsBarPercent}%` }}
              />
            </div>
            <p className="text-sm text-[#4A5D66]">
              {isToBe && simState === 'done'
                ? 'Saat To-Be sudah selesai (03:54), alur As-Is baru mencapai 9% dan masih tertahan di antrean awal.'
                : 'Peringatan: dapat melambat hingga 6 jam saat jam puncak pengajuan.'}
            </p>
          </div>

          {/* Bar To-Be (Hijau, Target <= 5 menit) */}
          <div className="bg-white border border-[#86EFAC] rounded-lg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#166534]">
                To-Be (Arsitektur Target) — Target &lt;= 5 menit
              </span>
              <span className="text-sm font-bold text-[#166534] tabular-nums">
                {toBeBarPercent}% · {formatStopwatch(Math.min(elapsedSimSeconds, TO_BE_TOTAL_SECONDS))} / 03:54
              </span>
            </div>
            <div
              className="w-full h-4 rounded-full bg-[#DCFCE7] overflow-hidden"
              role="progressbar"
              aria-label="Progres perbandingan mode To-Be target kurang dari atau sama dengan 5 menit"
              aria-valuenow={toBeBarPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#16A34A] transition-[width] duration-150 ease-out rounded-full"
                style={{ width: `${toBeBarPercent}%` }}
              />
            </div>
            <p className="text-sm text-[#4A5D66]">
              {toBeBarPercent >= 100
                ? 'Selesai di bawah batas 5 menit berkat aliran event real-time.'
                : 'Orkestrasi paralel Kong API Gateway + Kafka Event Backbone.'}
            </p>
          </div>
        </div>
      </section>

      {/* Grid Utama Lebar: Form (Kiri) + Timeline & Terminal Event (Kanan) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Form Pengajuan + Notifikasi Dummy */}
        <div className="xl:col-span-4 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#D9E2E6] rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#102229]">
                Form Pengajuan (Dummy)
              </h2>
              <StatusBadge tone="neutral">Simulasi</StatusBadge>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded bg-[#FEE2E2] text-[#991B1B] text-sm font-medium"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="loan-nama" className="block text-sm font-semibold text-[#102229] mb-1.5">
                Nama Lengkap Nasabah
              </label>
              <input
                id="loan-nama"
                name="nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                disabled={simState === 'running'}
                placeholder="Contoh: Budi Santoso…"
                className="w-full px-3.5 py-2.5 text-base rounded border border-[#D9E2E6] bg-white text-[#102229] disabled:bg-[#EEF3F5]"
              />
            </div>

            <div>
              <label htmlFor="loan-nik" className="block text-sm font-semibold text-[#102229] mb-1.5">
                NIK (Dummy 16 Digit)
              </label>
              <input
                id="loan-nik"
                name="nik"
                type="text"
                inputMode="numeric"
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                disabled={simState === 'running'}
                placeholder="3174051208920004…"
                className="w-full px-3.5 py-2.5 text-base rounded border border-[#D9E2E6] bg-white text-[#102229] tabular-nums disabled:bg-[#EEF3F5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="loan-nominal" className="block text-sm font-semibold text-[#102229] mb-1.5">
                  Nominal Pinjaman (Rp)
                </label>
                <input
                  id="loan-nominal"
                  name="nominal"
                  type="number"
                  min={500000}
                  step={500000}
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  disabled={simState === 'running'}
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D9E2E6] bg-white text-[#102229] tabular-nums disabled:bg-[#EEF3F5]"
                />
                <p className="text-sm font-medium text-[#4A5D66] mt-1 tabular-nums">
                  {formatRupiah(nominal)}
                </p>
              </div>

              <div>
                <label htmlFor="loan-tenor" className="block text-sm font-semibold text-[#102229] mb-1.5">
                  Tenor
                </label>
                <select
                  id="loan-tenor"
                  name="tenor"
                  value={tenor}
                  onChange={(e) => setTenor(e.target.value)}
                  disabled={simState === 'running'}
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D9E2E6] bg-white text-[#102229] disabled:bg-[#EEF3F5]"
                >
                  <option value="3">3 bulan</option>
                  <option value="6">6 bulan</option>
                  <option value="12">12 bulan</option>
                  <option value="24">24 bulan</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={simState === 'running'}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded disabled:opacity-50 text-white text-base font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors ${theme.primaryBtn}`}
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {simState === 'running' ? 'Memproses…' : 'Ajukan'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded border border-[#D9E2E6] bg-[#EEF3F5] hover:bg-[#E3ECEF] text-[#102229] text-base font-medium cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </form>

          {/* Notifikasi Dummy SMS / WhatsApp */}
          <AnimatePresence>
            {simState === 'done' && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                role="status"
                aria-live="polite"
                className="bg-white border-2 border-[#16A34A] rounded-lg p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#166534]">
                    <MessageSquare className="w-5 h-5" aria-hidden="true" />
                    <h2 className="text-base font-bold">
                      Notifikasi Dummy Terkirim
                    </h2>
                  </div>
                  <StatusBadge tone="ok">SMS / WhatsApp</StatusBadge>
                </div>
                <div className="bg-[#DCFCE7] rounded p-4 text-sm text-[#102229] leading-relaxed space-y-1.5">
                  <p className="font-bold text-[#166534]">
                    WhatsApp Resmi — PT Dana Nusantara Digital
                  </p>
                  <p>
                    Yth. {nama}, pengajuan pinjaman sebesar{' '}
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(nominal)}
                    </span>{' '}
                    (tenor {tenor} bulan) telah DISETUJUI dan dicairkan ke rekening Anda.
                    Total waktu: <span className="font-semibold tabular-nums">{formatStopwatch(totalSimSeconds)}</span>.
                  </p>
                </div>
                <div className="space-y-2.5 pt-1">
                  <p className="text-sm text-[#4A5D66]">
                    Riwayat pinjaman baru sudah tersimpan ke profil nasabah pada Customer 360.
                  </p>
                  <Link
                    to="/customer-360"
                    onClick={() => {
                      if (demoStep === 2) setDemoStep(3);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white text-sm font-semibold transition-colors"
                  >
                    Buka Customer 360
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Kolom Tengah/Kanan: Timeline Vertikal + Terminal Event */}
        <div className="xl:col-span-8 space-y-6">
          {/* Timeline Vertikal dengan Ikon, Garis Penghubung, & Framer Motion */}
          <div className="bg-white border border-[#D9E2E6] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#102229]">
                  Timeline Alur Pemrosesan
                </h2>
                <p className="text-sm text-[#4A5D66]">
                  {isToBe
                    ? 'Eksekusi otomatis berurutan lewat API Gateway dan Kafka event.'
                    : 'Alur sekuensial lama dengan antrean operator dan file batch.'}
                </p>
              </div>
              <span className="text-sm font-semibold text-[#102229] tabular-nums bg-[#EEF3F5] px-3 py-1.5 rounded">
                {completedCount} / {steps.length} tahap selesai
              </span>
            </div>

            <ol className="space-y-4">
              {stepCumulative.map((step, index) => {
                const isDone = simState !== 'idle' && elapsedSimSeconds >= step.endSeconds;
                const isActive =
                  simState === 'running' &&
                  elapsedSimSeconds >= step.startSeconds &&
                  elapsedSimSeconds < step.endSeconds;

                const stepProgress = isDone
                  ? 100
                  : isActive
                  ? Math.min(
                      100,
                      Math.round(
                        ((elapsedSimSeconds - step.startSeconds) / step.durationSeconds) * 100
                      )
                    )
                  : 0;

                const StepIcon = STEP_ICONS[step.id] || FileCheck2;

                return (
                  <motion.li
                    key={`${mode}-${step.id}`}
                    initial={{ opacity: 0.7, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: index * 0.04 }}
                    className="relative pl-14"
                  >
                    {/* Garis Penghubung Vertikal */}
                    {index < stepCumulative.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[19px] top-10 bottom-[-16px] w-0.5 transition-colors duration-200 ${
                          isDone ? 'bg-[#16A34A]' : 'bg-[#D9E2E6]'
                        }`}
                      />
                    )}

                    {/* Node Ikon Tahap */}
                    <div className="absolute left-0 top-1 w-10 h-10 flex items-center justify-center">
                      {isActive && (
                        <motion.span
                          aria-hidden="true"
                          className={`absolute inset-0 rounded-full border-2 ${theme.activePulse}`}
                          animate={{ scale: [1, 1.25, 1], opacity: [0.85, 0.2, 0.85] }}
                          transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isDone
                            ? 'bg-[#16A34A] border-[#16A34A] text-white'
                            : isActive
                            ? theme.activeRing
                            : 'bg-white border-[#D9E2E6] text-[#4A5D66]'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-5 h-5" strokeWidth={2.5} />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </span>
                    </div>

                    {/* Kartu Konten Tahap */}
                    <motion.div
                      animate={{
                        scale: isActive ? 1.01 : 1,
                      }}
                      transition={{ duration: 0.2 }}
                      className={`rounded-lg border p-4 transition-colors ${
                        isDone
                          ? 'bg-[#ECFDF5] border-[#86EFAC]'
                          : isActive
                          ? theme.activeCard
                          : 'bg-white border-[#D9E2E6]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-base font-bold text-[#102229]">
                          {step.title}
                        </p>
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-medium text-[#4A5D66] tabular-nums">
                            {step.durationSeconds} detik
                          </span>
                          <StatusBadge
                            tone={isDone ? 'ok' : isActive ? theme.badgeTone : 'neutral'}
                          >
                            {isDone ? 'Selesai' : isActive ? `Berjalan ${stepProgress}%` : 'Menunggu'}
                          </StatusBadge>
                        </div>
                      </div>
                      <p className={`text-sm font-semibold mt-1 ${isDone ? 'text-[#166534]' : theme.accentText}`}>
                        Sistem: {step.system}
                      </p>
                      <p className="text-sm text-[#4A5D66] mt-1 leading-relaxed">
                        {step.description}
                      </p>
                    </motion.div>
                  </motion.li>
                );
              })}
            </ol>
          </div>

          {/* Panel "Event yang mengalir" bergaya Terminal Gelap */}
          <div className="bg-[#0D181E] border border-[#223540] rounded-lg overflow-hidden text-[#E2E8F0]">
            <div className="px-5 py-3.5 bg-[#13222B] border-b border-[#223540] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Terminal
                  className={`w-4 h-4 ${isToBe ? 'text-[#34D399]' : 'text-[#FB923C]'}`}
                  aria-hidden="true"
                />
                <h2 className="text-base font-bold text-white">
                  Event yang mengalir
                </h2>
              </div>
              <span
                className={`font-mono text-xs px-2.5 py-1 rounded border ${
                  isToBe
                    ? 'bg-[#0F2E28] border-[#1D5C4E] text-[#34D399]'
                    : 'bg-[#2E1A12] border-[#6E341C] text-[#FB923C]'
                }`}
              >
                {isToBe ? 'kafka://broker-dn:9092' : 'batch://legacy-csv-spool'}
              </span>
            </div>

            <div className="p-5 font-mono text-sm space-y-3 min-h-[160px]">
              {eventLog.length === 0 ? (
                <p className="text-[#94A3B8]">
                  $ menunggu submit pengajuan untuk memantau aliran topik event…
                </p>
              ) : (
                <AnimatePresence initial={false}>
                  {eventLog.map((evt) => (
                    <motion.div
                      key={evt.topic}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-3.5 rounded bg-[#13222B] border border-[#223540] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-semibold ${
                            isToBe ? 'text-[#34D399]' : 'text-[#FB923C]'
                          }`}
                        >
                          [{evt.topic}]
                        </span>
                        <span className="text-xs text-[#94A3B8] tabular-nums">
                          sim={evt.simTime} | {evt.wallTime}
                        </span>
                      </div>
                      <p className="text-[#E2E8F0]">{evt.summary}</p>
                      <pre className="text-xs text-[#CBD5E1] overflow-x-auto pt-0.5">
                        <code>{evt.payload}</code>
                      </pre>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
