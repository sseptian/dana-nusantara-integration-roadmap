import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import StatusIcon from './StatusIcon';

export default function KpiCard({
  label,
  value,
  comparisonText,
  deltaText,
  tone = 'ok',
  trend = 'up', // 'up' | 'down' | 'flat'
}) {
  const toneBorder =
    tone === 'ok'
      ? 'border-[#99D5C9] bg-[#F0FAF8]'
      : tone === 'warn'
      ? 'border-[#FDBA74] bg-[#FFF7F4]'
      : tone === 'danger'
      ? 'border-[#FCA5A5] bg-[#FEF2F2]'
      : 'border-[#D5DFE5] bg-white';

  const toneText =
    tone === 'ok'
      ? 'text-[#166534]'
      : tone === 'warn'
      ? 'text-[#9A3412]'
      : tone === 'danger'
      ? 'text-[#B91C1C]'
      : 'text-[#0E6F78]';

  const TrendIcon =
    trend === 'down' ? ArrowDownRight : trend === 'up' ? ArrowUpRight : Minus;

  return (
    <div className={`rounded-lg border p-5 space-y-2.5 ${toneBorder}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-[#334752] leading-snug">{label}</p>
        <StatusIcon tone={tone} className={`w-5 h-5 ${toneText}`} />
      </div>

      <p className="text-2xl sm:text-3xl font-bold text-[#0F1D24] tabular-nums leading-tight">
        {value}
      </p>

      {comparisonText && (
        <p className="text-sm font-medium text-[#334752] tabular-nums">
          {comparisonText}
        </p>
      )}

      {deltaText && (
        <div className={`flex items-center gap-1.5 text-sm font-semibold ${toneText}`}>
          <TrendIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{deltaText}</span>
        </div>
      )}
    </div>
  );
}
