import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  FileCheck2,
  Home,
  Menu,
  Network,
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
  { to: '/arsitektur', label: 'Peta Integrasi', icon: Network },
  { to: '/privasi', label: 'Consent & ROPA', icon: ShieldCheck },
];

const PAGE_TITLES = {
  '/': 'Ringkasan Roadmap Integrasi',
  '/pengajuan': 'Pengajuan Pinjaman Real-Time',
  '/customer-360': 'Customer 360 untuk Customer Service',
  '/dashboard': 'Dashboard Operasional & Kualitas Data',
  '/arsitektur': 'Peta Integrasi Aplikasi Korporasi',
  '/privasi': 'Consent & ROPA (Kepatuhan UU PDP)',
};

export default function Layout({ children }) {
  const { mode, setMode, demoStep, setDemoStep, endDemo } = useApp();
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
    <div className="min-h-screen flex bg-[#F5F7F8] text-[#102229]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#D9E2E6]">
        <div className="px-5 py-5 border-b border-[#D9E2E6]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#0E6F78] text-white flex items-center justify-center font-bold text-sm shrink-0">
              DN
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#102229] leading-tight truncate">
                PT Dana Nusantara Digital
              </p>
              <p className="text-xs text-[#4A5D66] mt-0.5">
                Prototype Berizin OJK
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E3F1F2] text-[#0E6F78]'
                      : 'text-[#4A5D66] hover:bg-[#EEF3F5] hover:text-[#102229]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-[#D9E2E6] bg-[#EEF3F5]">
          <p className="text-xs font-semibold text-[#102229]">
            Simulasi Arsitektur EAI
          </p>
          <p className="text-xs text-[#4A5D66] mt-1 leading-relaxed">
            Prototype frontend dengan data dummy untuk demo video mata kuliah Integrasi Aplikasi Korporasi.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#102229]/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white border-r border-[#D9E2E6] flex flex-col">
            <div className="px-5 py-4 border-b border-[#D9E2E6] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-[#0E6F78] text-white flex items-center justify-center font-bold text-sm">
                  DN
                </div>
                <div>
                  <p className="text-sm font-bold text-[#102229]">Dana Nusantara</p>
                  <p className="text-xs text-[#4A5D66]">Prototype Demo</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded text-[#4A5D66] hover:bg-[#EEF3F5]"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Navigasi seluler">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium ${
                        isActive
                          ? 'bg-[#E3F1F2] text-[#0E6F78]'
                          : 'text-[#4A5D66] hover:bg-[#EEF3F5] hover:text-[#102229]'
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
        <header className="sticky top-0 z-30 bg-white border-b border-[#D9E2E6]">
          <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded text-[#4A5D66] hover:bg-[#EEF3F5]"
                aria-label="Buka menu navigasi"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-base sm:text-lg font-semibold text-[#102229] truncate">
                  {currentTitle}
                </p>
                <p className="text-xs text-[#4A5D66]">
                  Prototype Arsitektur — PT Dana Nusantara Digital
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#4A5D66] hidden sm:inline">
                Mode:
              </span>
              <div
                role="group"
                aria-label="Pilih mode arsitektur As-Is atau To-Be"
                className="inline-flex rounded border border-[#D9E2E6] bg-[#EEF3F5] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode('as-is')}
                  aria-pressed={mode === 'as-is'}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    mode === 'as-is'
                      ? 'bg-[#9A3412] text-white'
                      : 'text-[#4A5D66] hover:text-[#102229]'
                  }`}
                >
                  As-Is
                </button>
                <button
                  type="button"
                  onClick={() => setMode('to-be')}
                  aria-pressed={mode === 'to-be'}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    mode === 'to-be'
                      ? 'bg-[#0E6F78] text-white'
                      : 'text-[#4A5D66] hover:text-[#102229]'
                  }`}
                >
                  To-Be
                </button>
              </div>
            </div>
          </div>

          {/* Demo Scenario Guide Bar */}
          {activeDemo && (
            <div className="bg-[#E3F1F2] border-t border-[#B8DADD]">
              <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0E6F78]">
                    Skenario Demo — Langkah {activeDemo.step} dari {DEMO_STEPS.length}: {activeDemo.title}
                  </p>
                  <p className="text-xs text-[#102229] mt-0.5">
                    {activeDemo.instruction}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={activeDemo.step <= 1}
                    onClick={() => handleMoveDemoStep(activeDemo.step - 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#B8DADD] bg-white text-[#102229] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    Sebelumnya
                  </button>
                  {activeDemo.step < DEMO_STEPS.length ? (
                    <button
                      type="button"
                      onClick={() => handleMoveDemoStep(activeDemo.step + 1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded bg-[#0E6F78] hover:bg-[#0A5860] text-white cursor-pointer"
                    >
                      Lanjut langkah {activeDemo.step + 1}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={endDemo}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded bg-[#166534] text-white cursor-pointer"
                    >
                      Selesai demo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={endDemo}
                    className="px-2 py-1.5 text-xs font-medium text-[#4A5D66] hover:text-[#102229] cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        <footer className="border-t border-[#D9E2E6] bg-white mt-auto">
          <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5D66]">
            <span>Prototype demo - data dummy</span>
            <span>PT Dana Nusantara Digital (Entitas Hipotetis Berizin OJK) — Visualisasi Arsitektur To-Be</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
