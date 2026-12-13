import StatusIcon from './StatusIcon';

const TONE_CLASSES = {
  ok: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
  warn: 'bg-[#FEF3C7] text-[#9A3412] border-[#FDBA74]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  accent: 'bg-[#E3F1F2] text-[#0B5C63] border-[#99D5C9]',
  compare: 'bg-[#E3F1F2] text-[#0B5C63] border-[#99D5C9]',
  neutral: 'bg-[#EDF2F5] text-[#334752] border-[#D5DFE5]',
};

export default function Badge({ tone = 'neutral', showIcon = true, children, className = '' }) {
  const classes = TONE_CLASSES[tone] || TONE_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold rounded border ${classes} ${className}`}
    >
      {showIcon && <StatusIcon tone={tone} className="w-4 h-4" />}
      <span>{children}</span>
    </span>
  );
}
