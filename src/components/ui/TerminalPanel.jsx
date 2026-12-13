import { AnimatePresence, motion } from 'framer-motion';
import { Terminal } from 'lucide-react';

export default function TerminalPanel({
  title = 'Log Aktivitas',
  endpointLabel = 'kafka://broker-dn:9092',
  entries = [],
  emptyText = '$ menunggu aktivitas simulasi…',
  emptyHint,
  sticky = false,
}) {
  return (
    <aside
      className={`bg-[#0D181E] border border-[#223540] rounded-lg overflow-hidden text-[#E2E8F0] flex flex-col ${
        sticky ? 'xl:sticky xl:top-24 xl:max-h-[calc(100vh-8rem)]' : 'max-h-[420px]'
      }`}
    >
      <div className="px-5 py-3.5 bg-[#13222B] border-b border-[#223540] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
          <h2 className="text-base font-bold text-white">{title}</h2>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#0F2E28] border border-[#1D5C4E] text-[#34D399]">
          {endpointLabel}
        </span>
      </div>

      <div className="p-4 font-mono text-sm space-y-3 overflow-y-auto flex-1 min-h-[200px]">
        {entries.length === 0 ? (
          <div className="space-y-2 text-[#94A3B8]">
            <p>{emptyText}</p>
            {emptyHint && <p className="text-xs text-[#94A3B8]">{emptyHint}</p>}
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {entries.map((item) => {
              const isWarn = item.tone === 'warn';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="p-3 rounded bg-[#13222B] border border-[#223540] space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-semibold ${
                        isWarn ? 'text-[#FB923C]' : 'text-[#34D399]'
                      }`}
                    >
                      {item.topic}
                    </span>
                    <span className="text-xs text-[#94A3B8] tabular-nums">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-[#E2E8F0] leading-relaxed">
                    {item.summary}
                  </p>
                  {item.payload && (
                    <pre className="text-xs text-[#CBD5E1] overflow-x-auto">
                      <code>{item.payload}</code>
                    </pre>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </aside>
  );
}
