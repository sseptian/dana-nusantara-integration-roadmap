import { Info } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Info,
  title,
  description,
  action,
  tone = 'neutral',
}) {
  const toneBox =
    tone === 'accent'
      ? 'bg-[#F0FAF8] border-[#99D5C9]'
      : tone === 'warn'
      ? 'bg-[#FFF7F4] border-[#FDBA74]'
      : 'bg-[#EDF2F5] border-[#D5DFE5]';

  const iconColor =
    tone === 'accent'
      ? 'text-[#0E6F78] bg-[#E3F1F2]'
      : tone === 'warn'
      ? 'text-[#9A3412] bg-[#FEE2E2]'
      : 'text-[#334752] bg-white';

  return (
    <div className={`rounded-lg border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${toneBox}`}>
      <div className="flex items-start gap-3.5">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconColor}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-bold text-[#0F1D24]">{title}</p>
          {description && (
            <p className="text-sm text-[#334752] leading-relaxed">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
