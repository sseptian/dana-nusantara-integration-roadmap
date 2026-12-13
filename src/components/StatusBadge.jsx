const TONE_MAP = {
  ok: 'bg-[#E6F4EA] text-[#166534] border-[#B7DFC2]',
  warn: 'bg-[#FEF3C7] text-[#9A3412] border-[#F6D58E]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#F5B7B7]',
  accent: 'bg-[#E3F1F2] text-[#0E6F78] border-[#B8DADD]',
  neutral: 'bg-[#EEF3F5] text-[#4A5D66] border-[#D9E2E6]',
};

export default function StatusBadge({ tone = 'neutral', children }) {
  const classes = TONE_MAP[tone] || TONE_MAP.neutral;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded border ${classes}`}
    >
      {children}
    </span>
  );
}
