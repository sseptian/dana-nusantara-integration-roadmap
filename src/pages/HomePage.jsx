import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  FileCheck2,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DEMO_STEPS, useApp } from '../context/AppContext';
import { Badge, PageHeader, SectionHeader } from '../components/ui';

const SCREEN_CARDS = [
  {
    to: '/pengajuan',
    title: 'Pengajuan Pinjaman Real-Time',
    desc: 'Simulasi pengajuan kredit otomatis melalui Kong API Gateway, e-KYC, Scoring Service, dan Kafka event.',
    icon: FileCheck2,
  },
  {
    to: '/customer-360',
    title: 'Customer 360',
    desc: 'Layar layanan nasabah terpadu berisi profil, e-KYC, pinjaman, pembayaran, keluhan, dan penggabungan profil ganda.',
    icon: Users,
  },
  {
    to: '/dashboard',
    title: 'Dashboard Operasional',
    desc: 'Pemantauan KPI real-time, rekonsiliasi T+0, grafik latency & uptime, DQ score DataHub, dan pelaporan OJK/SLIK.',
    icon: Activity,
  },
  {
    to: '/privasi',
    title: 'Consent & ROPA',
    desc: 'Pengelolaan persetujuan nasabah dengan log audit, registri ROPA UU PDP, serta simulasi SOP insiden 3 x 24 jam.',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const { startDemo } = useApp();
  const navigate = useNavigate();

  const handleStartDemo = () => {
    startDemo();
    navigate('/pengajuan');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Demo Platform Pinjaman PT Dana Nusantara Digital"
        purpose="Simulasi interaktif layanan pinjaman digital berizin OJK yang menampilkan alur pengajuan real-time, Customer 360, rekonsiliasi T+0, dan tata kelola privasi."
        actions={
          <button
            type="button"
            onClick={handleStartDemo}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#0E6F78] hover:bg-[#0A5860] text-white text-base font-bold cursor-pointer transition-colors"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            Mulai Demo
          </button>
        }
      />

      <section className="space-y-4">
        <SectionHeader
          title="Halaman Demo Sistem Berjalan"
          subtitle="Klik Mulai Demo untuk mengikuti alur terpandu 4 langkah atau buka langsung salah satu layar di bawah ini."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SCREEN_CARDS.map((screen, index) => {
            const Icon = screen.icon;
            const stepNumber = DEMO_STEPS[index]?.step;
            return (
              <Link
                key={screen.to}
                to={screen.to}
                className="group bg-white border border-[#D5DFE5] hover:border-[#0E6F78] rounded-lg p-6 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-lg bg-[#E3F1F2] text-[#0E6F78] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    {stepNumber && (
                      <Badge tone="neutral" showIcon={false}>
                        Langkah {stepNumber}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#0F1D24] group-hover:text-[#0E6F78] transition-colors">
                    {screen.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#334752] leading-relaxed">
                    {screen.desc}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-sm font-bold text-[#0E6F78]">
                  <span>Buka halaman</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
