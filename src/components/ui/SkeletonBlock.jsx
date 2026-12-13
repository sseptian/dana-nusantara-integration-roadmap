export default function SkeletonBlock({ rows = 3 }) {
  return (
    <div
      className="bg-white border border-[#D5DFE5] rounded-lg p-5 space-y-3 animate-pulse"
      aria-busy="true"
      aria-label="Memuat data…"
    >
      <div className="h-5 w-44 rounded bg-[#EDF2F5]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-4 rounded bg-[#EDF2F5]"
          style={{ width: `${92 - i * 12}%` }}
        />
      ))}
    </div>
  );
}
