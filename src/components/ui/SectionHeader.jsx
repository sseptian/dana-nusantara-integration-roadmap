export default function SectionHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="space-y-0.5 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-[#0F1D24] leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-[#334752] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
