import { FlaskConical } from 'lucide-react';

export default function PageHeader({ title, purpose, actions }) {
  return (
    <section className="bg-white border border-[#D5DFE5] rounded-lg p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="space-y-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#D5DFE5] bg-[#EDF2F5] text-[#0F1D24] text-sm font-semibold">
          <FlaskConical className="w-4 h-4 text-[#0E6F78] shrink-0" aria-hidden="true" />
          <span>Prototype - data dummy</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1D24] leading-tight">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#334752] leading-relaxed max-w-4xl">
          {purpose}
        </p>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
      )}
    </section>
  );
}
