import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Gauge,
  Inbox,
  MessageSquare,
  RotateCcw,
  ScanFace,
  Send,
  Sparkles,
  Wallet,
} from 'lucide-react';
import loanSimulation from '../data/loanSimulation.json';
import { useApp } from '../context/AppContext';
import { formatNowTimeWib, formatRupiah, formatStopwatch } from '../utils/format';
import { Badge, PageHeader, TerminalPanel } from '../components/ui';

const STEP_ICONS = {
  submitted: Inbox,
  ekyc: ScanFace,
  scoring: Gauge,
  decision: FileCheck2,
  disbursement: Wallet,
};

const TARGET_SLA_SECONDS = 300; // 05:00

export default function LoanApplicationPage() {
  const { demoStep, setDemoStep, recordApprovedLoan } = useApp();

  const [nama, setNama] = useState('Budi Santoso');
  const [nik, setNik] = useState('3174051208920004');
  const [nominal, setNominal] = useState(15000000);
  const [tenor, setTenor] = useState('12');
  const [speedPreset, setSpeedPreset] = useState('fast'); // 'fast' | 'normal'
  const [formError, setFormError] = useState('');
  const [formCollapsed, setFormCollapsed] = useState(false);

  const [simState, setSimState] = useState('idle'); // 'idle' | 'running' | 'done'
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [eventLog, setEventLog] = useState([]);
  const recordedRef = useRef(false);

  const steps = useMemo(() => {
    let acc = 0;
    return loanSimulation.steps.map((step) => {
      const start = acc;
      acc += step.durationSeconds;
      return { ...step, startSeconds: start, endSeconds: acc };
    });
  }, []);

  const totalSimSeconds = useMemo(
    () => steps[steps.length - 1]?.endSeconds || 234,
    [steps]
  );

  // Ticker simulasi stopwatch dan progres
  useEffect(() => {
    if (simState !== 'running') return undefined;

    // Demo cepat: selesai ~3 detik nyata (78 dtk/dtk)
    // Normal: 1 menit simulasi = 1 detik nyata (60 dtk/dtk)
    const perTick = (speedPreset === 'fast' ? 78 : 60) / 10;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = Math.min(totalSimSeconds, prev + perTick);
        if (next >= totalSimSeconds) {
          setSimState('done');
        }
        return next;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [simState, speedPreset, totalSimSeconds]);

  // Catat event mengalir ke TerminalPanel
  useEffect(() => {
    if (simState === 'idle') return;
    steps.forEach((step) => {
      const triggered =
        step.id === 'submitted'
          ? elapsedSeconds >= 1
          : elapsedSeconds >= step.startSeconds + Math.min(6, step.durationSeconds * 0.35);

      if (triggered) {
        setEventLog((prev) => {
          if (prev.some((e) => e.id === step.eventTopic)) return prev;
          return [
            ...prev,
            {
              id: step.eventTopic,
              topic: step.eventTopic,
              summary: step.eventSummary,
              timestamp: `${formatStopwatch(step.endSeconds)} · ${formatNowTimeWib()}`,
              payload: `{"pemohon":"${nama}","nominal":${nominal},"tenor":${Number(tenor)}}`,
            },
          ];
        });
      }
    });
  }, [simState, elapsedSeconds, steps, nama, nominal, tenor]);

  // Simpan pinjaman ke Customer 360 dan Dashboard saat selesai
  useEffect(() => {
    if (simState !== 'done' || recordedRef.current) return;
    recordedRef.current = true;
    recordApprovedLoan({
      nama: nama.trim(),
      nik: nik.trim(),
      nominal,
      tenor: Number(tenor),
      durationSeconds: totalSimSeconds,
      events: eventLog,
    });
  }, [simState, recordApprovedLoan, nama, nik, nominal, tenor, totalSimSeconds, eventLog]);

  const handleNikChange = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    setNik(digits);
  };

  const handleNominalChange = (value) => {
    const digits = value.replace(/\D/g, '');
    setNominal(digits ? Number(digits) : 0);
  };

  const handleFillExample = () => {
    if (simState === 'running') return;
    setNama('Budi Santoso');
    setNik('3174051208920004');
    setNominal(15000000);
    setTenor('12');
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nama.trim()) {
      setFormError('Nama lengkap nasabah wajib diisi.');
      return;
    }
    if (!/^\d{16}$/.test(nik.trim())) {
      setFormError('NIK dummy harus terdiri dari tepat 16 digit angka.');
      return;
    }
    if (nominal < 500000) {
      setFormError('Nominal pinjaman minimal Rp 500.000.');
      return;
    }

    setFormError('');
    recordedRef.current = false;
    setEventLog([]);
    setElapsedSeconds(0);
    setFormCollapsed(true);
    setSimState('running');
  };

  const handleReset = () => {
    recordedRef.current = false;
    setSimState('idle');
    setElapsedSeconds(0);
    setEventLog([]);
    setFormCollapsed(false);
    setFormError('');
  };

  const completedCount = steps.filter((s) => elapsedSeconds >= s.endSeconds).length;
  const slaProgressPercent = Math.min(100, Math.round((elapsedSeconds / TARGET_SLA_SECONDS) * 100));
  const simProgressPercent = Math.min(100, Math.round((elapsedSeconds / totalSimSeconds) * 100));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengajuan Pinjaman Real-Time"
        purpose="Simulasi alur pengajuan pinjaman otomatis dari validasi gateway, e-KYC, credit scoring, keputusan kredit, hingga pencairan dana dan notifikasi."
        actions={
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#0F1D24]">Kecepatan:</span>
            <div
              role="group"
              aria-label="Pilih kecepatan simulasi"
              className="inline-flex rounded border border-[#D5DFE5] bg-[#EDF2F5] p-1"
            >
              <button
                type="button"
                disabled={simState === 'running'}
                onClick={() => setSpeedPreset('fast')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60 ${
                  speedPreset === 'fast'
                    ? 'bg-[#0F1D24] text-white'
                    : 'text-[#334752] hover:text-[#0F1D24]'
                }`}
              >
                Demo cepat
              </button>
              <button
                type="button"
                disabled={simState === 'running'}
                onClick={() => setSpeedPreset('normal')}
                className={`px-3 py-1.5 text-sm font-semibold rounded-sm cursor-pointer disabled:opacity-60 ${
                  speedPreset === 'normal'
                    ? 'bg-[#0F1D24] text-white'
                    : 'text-[#334752] hover:text-[#0F1D24]'
                }`}
              >
                Normal
              </button>
            </div>
          </div>
        }
      />

      {/* FORM RINGKAS DI ATAS (Collapse Setelah Submit) */}
      <section className="bg-white border border-[#D5DFE5] rounded-lg p-5">
        {formCollapsed ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-base">
              <span className="font-bold text-[#0F1D24]">{nama}</span>
              <span className="text-[#334752] tabular-nums">NIK: {nik}</span>
              <span className="font-semibold text-[#0E6F78] tabular-nums">
                {formatRupiah(nominal)}
              </span>
              <span className="text-[#334752]">Tenor: {tenor} bulan</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={simState === 'running'}
                onClick={() => setFormCollapsed(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#D5DFE5] bg-[#EDF2F5] hover:bg-[#E2E8EC] text-sm font-semibold text-[#0F1D24] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                Ubah form
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#D5DFE5] bg-white hover:bg-[#FEE2E2] hover:border-[#FCA5A5] hover:text-[#991B1B] text-sm font-semibold text-[#0F1D24] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Data Pengajuan Pinjaman (Dummy)
              </h2>
              <button
                type="button"
                disabled={simState === 'running'}
                onClick={handleFillExample}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-[#99D5C9] bg-[#E3F1F2] hover:bg-[#D2E9EB] text-[#0B5C63] text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Isi contoh data
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-sm font-semibold"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-end">
              <div className="xl:col-span-3">
                <label htmlFor="loan-nama" className="block text-sm font-semibold text-[#0F1D24] mb-1">
                  Nama Lengkap
                </label>
                <input
                  id="loan-nama"
                  name="nama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  disabled={simState === 'running'}
                  placeholder="Contoh: Budi Santoso…"
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D5DFE5] bg-white text-[#0F1D24] disabled:bg-[#EDF2F5]"
                />
              </div>

              <div className="xl:col-span-3">
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="loan-nik" className="text-sm font-semibold text-[#0F1D24]">
                    NIK (16 Digit)
                  </label>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      nik.length === 16 ? 'text-[#166534]' : 'text-[#9A3412]'
                    }`}
                  >
                    {nik.length}/16
                  </span>
                </div>
                <input
                  id="loan-nik"
                  name="nik"
                  type="text"
                  inputMode="numeric"
                  value={nik}
                  onChange={(e) => handleNikChange(e.target.value)}
                  disabled={simState === 'running'}
                  placeholder="16 digit angka…"
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D5DFE5] bg-white text-[#0F1D24] tabular-nums disabled:bg-[#EDF2F5]"
                />
              </div>

              <div className="xl:col-span-2">
                <label htmlFor="loan-nominal" className="block text-sm font-semibold text-[#0F1D24] mb-1">
                  Nominal Pinjaman
                </label>
                <input
                  id="loan-nominal"
                  name="nominal"
                  type="text"
                  inputMode="numeric"
                  value={nominal > 0 ? formatRupiah(nominal) : ''}
                  onChange={(e) => handleNominalChange(e.target.value)}
                  disabled={simState === 'running'}
                  placeholder="Rp 15.000.000…"
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D5DFE5] bg-white text-[#0F1D24] font-semibold tabular-nums disabled:bg-[#EDF2F5]"
                />
              </div>

              <div className="xl:col-span-2">
                <label htmlFor="loan-tenor" className="block text-sm font-semibold text-[#0F1D24] mb-1">
                  Tenor
                </label>
                <select
                  id="loan-tenor"
                  name="tenor"
                  value={tenor}
                  onChange={(e) => setTenor(e.target.value)}
                  disabled={simState === 'running'}
                  className="w-full px-3.5 py-2.5 text-base rounded border border-[#D5DFE5] bg-white text-[#0F1D24] disabled:bg-[#EDF2F5]"
                >
                  <option value="3">3 bulan</option>
                  <option value="6">6 bulan</option>
                  <option value="12">12 bulan</option>
                  <option value="24">24 bulan</option>
                </select>
              </div>

              <div className="xl:col-span-2 flex items-center gap-2.5">
                <button
                  type="submit"
                  disabled={simState === 'running'}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-[#0E6F78] hover:bg-[#0A5860] disabled:opacity-50 text-white text-base font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Ajukan
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset simulasi"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded border border-[#D5DFE5] bg-[#EDF2F5] hover:bg-[#E2E8EC] text-[#0F1D24] text-base font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* STOPWATCH BESAR & PROGRESS BAR TARGET <= 05:00 */}
      <section className="bg-[#F0FAF8] border border-[#99D5C9] rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#0E6F78]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0F1D24]">
              Stopwatch Waktu Pemrosesan (mm:ss)
            </h2>
          </div>

          {simState === 'idle' ? (
            <Badge tone="accent">Klik Ajukan untuk menjalankan simulasi</Badge>
          ) : (
            <Badge tone={simState === 'done' ? 'ok' : 'accent'}>
              {simState === 'done'
                ? 'Selesai dalam 03:54 (Target <= 05:00 tercapai)'
                : `Memproses tahap ${Math.min(completedCount + 1, steps.length)} dari ${steps.length}…`}
            </Badge>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-1">
            <p className="text-6xl sm:text-7xl xl:text-8xl font-bold text-[#0E6F78] tabular-nums tracking-tight leading-none">
              {formatStopwatch(elapsedSeconds)}
            </p>
            <p className="text-sm sm:text-base text-[#334752] tabular-nums">
              Estimasi durasi: <span className="font-bold text-[#0F1D24]">{formatStopwatch(totalSimSeconds)}</span> ·
              Tahap selesai: <span className="font-bold text-[#0F1D24]">{completedCount} / {steps.length}</span>
            </p>
          </div>

          <div className="lg:w-[460px] bg-white border border-[#86EFAC] rounded-lg p-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm font-bold text-[#166534]">
              <span>Progres SLA Pemrosesan</span>
              <span className="tabular-nums">
                {simProgressPercent}% · Target &lt;= 05:00
              </span>
            </div>
            <div
              className="relative w-full h-4 rounded-full bg-[#DCFCE7] border border-[#86EFAC] overflow-hidden"
              role="progressbar"
              aria-label="Progres pemrosesan pinjaman terhadap target 5 menit"
              aria-valuenow={slaProgressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#16A34A] transition-[width] duration-100 ease-linear rounded-full"
                style={{ width: `${slaProgressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-sm text-[#334752] tabular-nums">
              <span>00:00</span>
              <span className="font-semibold text-[#166534]">Selesai 03:54</span>
              <span>Batas SLA 05:00</span>
            </div>
          </div>
        </div>
      </section>

      {/* KARTU HASIL SETELAH SELESAI */}
      <AnimatePresence>
        {simState === 'done' && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-live="polite"
            className="bg-[#ECFDF5] border-2 border-[#16A34A] rounded-lg p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                  <Check className="w-6 h-6" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#0F1D24]">
                    Hasil Pengajuan: Disetujui &amp; Dicairkan
                  </h2>
                  <p className="text-sm text-[#334752]">
                    {nama} · {formatRupiah(nominal)} · Tenor {tenor} bulan
                  </p>
                </div>
              </div>

              <Link
                to="/customer-360"
                onClick={() => {
                  if (demoStep === 1) setDemoStep(2);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0E6F78] hover:bg-[#0A5860] text-white text-base font-bold transition-colors"
              >
                Lihat di Customer 360
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-[#86EFAC] rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#334752]">Total Waktu Pemrosesan</p>
                  <p className="text-2xl font-bold text-[#166534] tabular-nums mt-0.5">
                    {formatStopwatch(totalSimSeconds)}
                  </p>
                </div>
                <Badge tone="ok">Target &lt;= 05:00 Tercapai</Badge>
              </div>

              <div className="bg-white border border-[#86EFAC] rounded-lg p-4 space-y-1">
                <div className="flex items-center gap-2 text-[#166534] font-bold text-sm">
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Notifikasi SMS / WhatsApp Terkirim</span>
                </div>
                <p className="text-sm text-[#0F1D24] leading-relaxed">
                  &ldquo;Yth. {nama}, pinjaman {formatRupiah(nominal)} ({tenor} bln) DISETUJUI &amp; dicairkan dalam {formatStopwatch(totalSimSeconds)}.&rdquo;
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* GRID UTAMA: Timeline 5 Tahap + Terminal Sticky */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-[#D5DFE5] rounded-lg overflow-hidden">
          <div className="px-6 py-4 bg-[#EDF2F5] border-b border-[#D5DFE5] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F1D24]">
                Timeline Orkestrasi Pengajuan (5 Tahap)
              </h2>
              <p className="text-sm text-[#334752]">
                Alur otomatis mulai dari Kong API Gateway hingga pencairan melalui Payment Gateway.
              </p>
            </div>
            <Badge tone={simState === 'done' ? 'ok' : 'accent'}>
              <CheckCircle2 className="w-4 h-4 hidden" />
              {completedCount} / {steps.length} tahap
            </Badge>
          </div>

          <ol className="p-6 space-y-4">
            {steps.map((step, index) => {
              const isDone = simState !== 'idle' && elapsedSeconds >= step.endSeconds;
              const isActive =
                simState === 'running' &&
                elapsedSeconds >= step.startSeconds &&
                elapsedSeconds < step.endSeconds;

              const stepProgress = isDone
                ? 100
                : isActive
                ? Math.min(
                    100,
                    Math.round(((elapsedSeconds - step.startSeconds) / step.durationSeconds) * 100)
                  )
                : 0;

              const StepIcon = STEP_ICONS[step.id] || FileCheck2;

              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0.75, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                  className="relative pl-14"
                >
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[19px] top-10 bottom-[-16px] w-0.5 transition-colors duration-200 ${
                        isDone ? 'bg-[#16A34A]' : 'bg-[#CBD5E1]'
                      }`}
                    />
                  )}

                  <div className="absolute left-0 top-1 w-10 h-10 flex items-center justify-center">
                    {isActive && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border-2 border-[#0E6F78]"
                        animate={{ scale: [1, 1.24, 1], opacity: [0.9, 0.2, 0.9] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isDone
                          ? 'bg-[#16A34A] border-[#16A34A] text-white'
                          : isActive
                          ? 'bg-[#E3F1F2] border-[#0E6F78] text-[#0E6F78]'
                          : 'bg-white border-[#CBD5E1] text-[#334752]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-5 h-5" strokeWidth={2.5} />
                      ) : (
                        <StepIcon className="w-5 h-5" />
                      )}
                    </span>
                  </div>

                  <div
                    className={`rounded-lg border p-4 transition-colors ${
                      isDone
                        ? 'bg-[#ECFDF5] border-[#86EFAC]'
                        : isActive
                        ? 'bg-[#F0FAF8] border-[#0E6F78]'
                        : 'bg-white border-[#D5DFE5]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-base font-bold text-[#0F1D24]">{step.title}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F1D24] tabular-nums bg-white px-2.5 py-0.5 rounded border border-[#D5DFE5]">
                          {formatStopwatch(step.durationSeconds)}
                        </span>
                        <Badge tone={isDone ? 'ok' : isActive ? 'accent' : 'neutral'}>
                          {isDone
                            ? 'Selesai'
                            : isActive
                            ? `Berjalan ${stepProgress}%`
                            : 'Menunggu'}
                        </Badge>
                      </div>
                    </div>
                    <p
                      className={`text-sm font-semibold mt-1.5 ${
                        isDone ? 'text-[#166534]' : 'text-[#0E6F78]'
                      }`}
                    >
                      Sistem: {step.system}
                    </p>
                    <p className="text-sm text-[#334752] mt-1 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <div className="xl:col-span-4">
          <TerminalPanel
            title="Event yang mengalir"
            endpointLabel="kafka://broker-dn:9092"
            entries={eventLog}
            sticky
            emptyText="$ menunggu submit pengajuan untuk memantau topik Kafka…"
            emptyHint="Klik Ajukan untuk melihat loan.submitted, kyc.verified, scoring.completed, loan.approved, dan disbursement.sent mengalir real-time."
          />
        </div>
      </div>
    </div>
  );
}
