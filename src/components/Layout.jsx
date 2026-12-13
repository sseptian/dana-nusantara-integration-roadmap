import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  FileCheck2,
  Home,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { DEMO_STEPS, useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/pengajuan', label: 'Pengajuan Pinjaman', icon: FileCheck2 },
  { to: '/customer-360', label: 'Customer 360', icon: Users },
  { to: '/dashboard', label: 'Dashboard Operasional', icon: Activity },
  { to: '/privasi', label: 'Consent & ROPA', icon: ShieldCheck },
];

const PAGE_TITLES = {
  '/': 'Demo Platform Pinjaman PT Dana Nusantara Digital',
  '/pengajuan': 'Pengajuan Pinjaman Real-Time',
  '/customer-360': 'Customer 360',
  '/dashboard': 'Dashboard Operasional',
  '/privasi': 'Consent & ROPA',
};

export default function Layout({ children }) {
  const { demoStep, setDemoStep, endDemo } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = PAGE_TITLES[location.pathname] || 'PT Dana Nusantara Digital';
  const activeDemo = demoStep ? DEMO_STEPS.find((item) => item.step === demoStep) : null;

  const handleMoveDemoStep = (nextStepNumber) => {
    const target = DEMO_STEPS.find((item) => item.step === nextStepNumber);
    if (!target) return;
    setDemoStep(nextStepNumber);
    if (location.pathname !== target.route) {
      navigate(target.route);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7F9] text-[#0F1D24]">
      {/* Sidebar Desktop Tetap */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#D5DFE5]">
        <div className="px-5 py-5 border-b border-[#D5DFE5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0E6F78] text-white flex items-center justify-center font-bold text-sm shrink-0">
              DN
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0F1D24] leading-tight truncate">
                PT Dana Nusantara Digital
              </p>
              <p className="text-sm text-[#334752] mt-0.5">
                Platform Pinjaman OJK
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#E3F1F2] text-[#0B5C63]'
                      : 'text-[#334752] hover:bg-[#EDF2F5] hover:text-[#0F1D24]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-[#D5DFE5] bg-[#EDF2F5]">
          <p className="text-sm font-bold text-[#0F1D24]">
            Prototype - data dummy
          </p>
          <p className="text-sm text-[#334752] mt-1 leading-relaxed">
            Demo interaktif alur pengajuan, Customer 360, rekonsiliasi T+0, dan privasi UU PDP.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F1D24]/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white border-r border-[#D5DFE5] flex flex-col">
            <div className="px-5 py-4 border-b border-[#D5DFE5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-[#0E6F78] text-white flex items-center justify-center font-bold text-sm">
                  DN
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F1D24]">Dana Nusantara</p>
                  <p className="text-sm text-[#334752]">Prototype Demo</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded text-[#334752] hover:bg-[#EDF2F5]"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1.5" aria-label="Navigasi seluler">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold ${
                        isActive
                          ? 'bg-[#E3F1F2] text-[#0B5C63]'
                          : 'text-[#334752] hover:bg-[#EDF2F5] hover:text-[#0F1D24]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-[#D5DFE5]">
          <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded text-[#334752] hover:bg-[#EDF2F5]"
                aria-label="Buka menu navigasi"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-base sm:text-lg font-bold text-[#0F1D24] truncate">
                  {currentTitle}
                </p>
                <p className="text-sm text-[#334752]">
                  PT Dana Nusantara Digital — Prototype Sistem Berjalan
                </p>
              </div>
            </div>
          </div>

          {/* Bar Panduan Demo Terpandu (4 Langkah) */}
          {activeDemo && (
            <div className="bg-[#E3F4F0] border-t border-[#99D5C9]">
              <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B5C63]">
                      Alur Demo — Langkah {activeDemo.step} dari {DEMO_STEPS.length}: {activeDemo.title}
                    </p>
                    <p className="text-sm text-[#0F1D24] mt-0.5">
                      {activeDemo.instruction}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={activeDemo.step <= 1}
                      onClick={() => handleMoveDemoStep(activeDemo.step - 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded border border-[#99D5C9] bg-white text-[#0F1D24] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      Kembali
                    </button>
                    {activeDemo.step < DEMO_STEPS.length ? (
                      <button
                        type="button"
                        onClick={() => handleMoveDemoStep(activeDemo.step + 1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white cursor-pointer"
                      >
                        Berikutnya
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={endDemo}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold rounded bg-[#166534] text-white cursor-pointer"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Selesai demo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={endDemo}
                      className="px-3 py-1.5 text-sm font-semibold rounded border border-[#99D5C9] bg-white/70 text-[#334752] hover:text-[#0F1D24] cursor-pointer"
                    >
                      Keluar demo
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {DEMO_STEPS.map((item) => {
                    const isCurrent = item.step === activeDemo.step;
                    const isPast = item.step < activeDemo.step;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => handleMoveDemoStep(item.step)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-sm font-semibold border cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-[#0E6F78] border-[#0E6F78] text-white'
                            : isPast
                            ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                            : 'bg-white border-[#99D5C9] text-[#334752] hover:text-[#0F1D24]'
                        }`}
                      >
                        <span className="tabular-nums">{item.step}.</span>
                        <span>{item.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>

        <footer className="border-t border-[#D5DFE5] bg-white mt-auto">
          <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#334752]">
            <span>Prototype - data dummy</span>
            <span>PT Dana Nusantara Digital — Demo Platform Pinjaman Digital</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
