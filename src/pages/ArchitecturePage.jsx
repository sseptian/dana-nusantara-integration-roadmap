import { useMemo, useState } from 'react';
import architectureData from '../data/architecture.json';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

export default function ArchitecturePage() {
  const { mode, setMode } = useApp();
  const [hoveredNode, setHoveredNode] = useState(null);

  const appsById = useMemo(() => {
    const map = {};
    architectureData.apps.forEach((app) => {
      map[app.id] = app;
    });
    return map;
  }, []);

  const p2pCount = useMemo(
    () => architectureData.asIsConnections.filter((c) => c.type === 'p2p').length,
    []
  );
  const manualCount = useMemo(
    () => architectureData.asIsConnections.filter((c) => c.type === 'manual').length,
    []
  );

  // Koneksi To-Be yang terstruktur ke Kong, Kafka, BigQuery, DataHub, Vault/Keycloak, Prometheus+Grafana
  const toBeLinks = useMemo(() => {
    const platformMap = {};
    architectureData.toBePlatformNodes.forEach((p) => {
      platformMap[p.id] = p;
    });

    const getPos = (id) => {
      if (platformMap[id]) return { x: platformMap[id].x, y: platformMap[id].y };
      const app = appsById[id];
      return app ? app.toBePos : { x: 0, y: 0 };
    };

    const pairs = [
      // Kanal & aplikasi pemanggil masuk ke Kong API Gateway
      { id: 'tb-1', from: 'mobile-web', to: 'kong', kind: 'api' },
      { id: 'tb-2', from: 'crm', to: 'kong', kind: 'api' },
      { id: 'tb-3', from: 'ekyc', to: 'kong', kind: 'api' },
      { id: 'tb-4', from: 'kong', to: 'core-lending', kind: 'api' },
      { id: 'tb-5', from: 'kong', to: 'scoring', kind: 'api' },
      { id: 'tb-6', from: 'kong', to: 'payment', kind: 'api' },
      // Keamanan & Observabilitas terpusat
      { id: 'tb-7', from: 'vault-keycloak', to: 'kong', kind: 'gov' },
      { id: 'tb-8', from: 'prometheus-grafana', to: 'kong', kind: 'gov' },
      { id: 'tb-9', from: 'prometheus-grafana', to: 'kafka', kind: 'gov' },
      // Event backbone Kafka
      { id: 'tb-10', from: 'kong', to: 'kafka', kind: 'event' },
      { id: 'tb-11', from: 'ekyc', to: 'kafka', kind: 'event' },
      { id: 'tb-12', from: 'core-lending', to: 'kafka', kind: 'event' },
      { id: 'tb-13', from: 'scoring', to: 'kafka', kind: 'event' },
      { id: 'tb-14', from: 'payment', to: 'kafka', kind: 'event' },
      { id: 'tb-15', from: 'kafka', to: 'notification', kind: 'event' },
      { id: 'tb-16', from: 'kafka', to: 'erp', kind: 'event' },
      { id: 'tb-17', from: 'kafka', to: 'dwh', kind: 'event' },
      // Streaming ke BigQuery, DataHub, dan Pelaporan OJK/SLIK
      { id: 'tb-18', from: 'kafka', to: 'bigquery', kind: 'data' },
      { id: 'tb-19', from: 'bigquery', to: 'datahub', kind: 'data' },
      { id: 'tb-20', from: 'bigquery', to: 'ojk', kind: 'data' },
      { id: 'tb-21', from: 'datahub', to: 'ojk', kind: 'data' },
    ];

    return pairs.map((pair) => ({
      ...pair,
      p1: getPos(pair.from),
      p2: getPos(pair.to),
    }));
  }, [appsById]);

  const activeInfo = hoveredNode || architectureData.toBePlatformNodes[0];

  return (
    <div className="space-y-6">
      {/* Header & Ringkasan */}
      <section className="bg-white border border-[#D9E2E6] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#102229]">
            Peta Integrasi Aplikasi ({architectureData.apps.length} Aplikasi)
          </h1>
          <p className="text-sm text-[#4A5D66]">
            {mode === 'as-is'
              ? `As-Is: ${architectureData.apps.length} aplikasi terhubung oleh ${p2pCount} garis point-to-point dan ${manualCount} alur file manual.`
              : 'To-Be: Aplikasi terhubung terstruktur melalui Kong API Gateway, Kafka Event Backbone, BigQuery, dan DataHub.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('as-is')}
            className={`px-3.5 py-2 rounded text-xs font-semibold border cursor-pointer ${
              mode === 'as-is'
                ? 'bg-[#9A3412] border-[#9A3412] text-white'
                : 'bg-[#EEF3F5] border-[#D9E2E6] text-[#102229]'
            }`}
          >
            Lihat As-Is ({p2pCount} P2P + {manualCount} Manual)
          </button>
          <button
            type="button"
            onClick={() => setMode('to-be')}
            className={`px-3.5 py-2 rounded text-xs font-semibold border cursor-pointer ${
              mode === 'to-be'
                ? 'bg-[#0E6F78] border-[#0E6F78] text-white'
                : 'bg-[#EEF3F5] border-[#D9E2E6] text-[#102229]'
            }`}
          >
            Lihat To-Be (Gateway + Event)
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kanvas Diagram SVG Interaktif */}
        <div className="lg:col-span-8 bg-white border border-[#D9E2E6] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              {mode === 'as-is' ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#102229]">
                    <span className="w-5 h-0.5 bg-[#9A3412] inline-block" />
                    Koneksi point-to-point ({p2pCount})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#102229]">
                    <span className="w-5 h-0.5 border-b-2 border-dashed border-[#991B1B] inline-block" />
                    Alur file manual ({manualCount})
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#102229]">
                    <span className="w-5 h-0.5 bg-[#0E6F78] inline-block" />
                    API Sinkron (Kong Gateway)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#102229]">
                    <span className="w-5 h-0.5 bg-[#1D4ED8] inline-block" />
                    Event Asinkron (Kafka)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#102229]">
                    <span className="w-5 h-0.5 border-b-2 border-dashed border-[#4A5D66] inline-block" />
                    Keamanan & Observabilitas
                  </span>
                </>
              )}
            </div>
            <span className="text-[#4A5D66]">Arahkan kursor / klik node untuk detail</span>
          </div>

          <div className="w-full overflow-x-auto bg-[#F5F7F8] rounded border border-[#D9E2E6]">
            <svg
              viewBox="0 0 1120 600"
              className="w-full min-w-[760px] h-auto block"
              role="img"
              aria-label={
                mode === 'as-is'
                  ? 'Diagram arsitektur As-Is dengan 10 aplikasi, 23 koneksi point-to-point, dan 4 alur manual'
                  : 'Diagram arsitektur To-Be dengan Kong API Gateway, Kafka, BigQuery, DataHub, Vault/Keycloak, dan Prometheus+Grafana'
              }
            >
              {/* Lapisan Koneksi As-Is */}
              <g
                className="arch-layer"
                style={{
                  opacity: mode === 'as-is' ? 1 : 0,
                  transform: mode === 'as-is' ? 'scale(1)' : 'scale(0.98)',
                  transformOrigin: 'center',
                  pointerEvents: mode === 'as-is' ? 'auto' : 'none',
                }}
              >
                {architectureData.asIsConnections.map((conn, idx) => {
                  const a = appsById[conn.from]?.asIsPos;
                  const b = appsById[conn.to]?.asIsPos;
                  if (!a || !b) return null;
                  const offset = ((idx % 5) - 2) * 14;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2 + offset;
                  const isManual = conn.type === 'manual';
                  return (
                    <path
                      key={conn.id}
                      d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                      fill="none"
                      stroke={isManual ? '#991B1B' : '#B45309'}
                      strokeWidth={isManual ? 2.2 : 1.5}
                      strokeDasharray={isManual ? '6 5' : undefined}
                      opacity={0.78}
                    />
                  );
                })}
              </g>

              {/* Lapisan Koneksi & Platform To-Be */}
              <g
                className="arch-layer"
                style={{
                  opacity: mode === 'to-be' ? 1 : 0,
                  transform: mode === 'to-be' ? 'scale(1)' : 'scale(0.98)',
                  transformOrigin: 'center',
                  pointerEvents: mode === 'to-be' ? 'auto' : 'none',
                }}
              >
                {toBeLinks.map((link) => {
                  const strokeColor =
                    link.kind === 'api'
                      ? '#0E6F78'
                      : link.kind === 'event'
                      ? '#1D4ED8'
                      : link.kind === 'data'
                      ? '#166534'
                      : '#64748B';
                  const isDashed = link.kind === 'gov';
                  return (
                    <line
                      key={link.id}
                      x1={link.p1.x}
                      y1={link.p1.y}
                      x2={link.p2.x}
                      y2={link.p2.y}
                      stroke={strokeColor}
                      strokeWidth={isDashed ? 1.6 : 2.1}
                      strokeDasharray={isDashed ? '5 4' : undefined}
                      opacity={0.85}
                    />
                  );
                })}

                {architectureData.toBePlatformNodes.map((node) => {
                  const isSelected = hoveredNode?.id === node.id;
                  const fillColor =
                    node.id === 'kong' || node.id === 'kafka'
                      ? '#0E6F78'
                      : node.id === 'bigquery' || node.id === 'datahub'
                      ? '#166534'
                      : '#102229';
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x - 85}, ${node.y - 26})`}
                      onMouseEnter={() => setHoveredNode({ kind: 'platform', ...node })}
                      onClick={() => setHoveredNode({ kind: 'platform', ...node })}
                      className="cursor-pointer"
                    >
                      <rect
                        width="170"
                        height="52"
                        rx="6"
                        fill={fillColor}
                        stroke={isSelected ? '#F59E0B' : '#FFFFFF'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <text
                        x="85"
                        y="22"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="12"
                        fontWeight="700"
                      >
                        {node.name}
                      </text>
                      <text
                        x="85"
                        y="39"
                        textAnchor="middle"
                        fill="#E3F1F2"
                        fontSize="10"
                      >
                        {node.role}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* 10 Aplikasi Korporasi (bergerak halus antar posisi As-Is & To-Be) */}
              {architectureData.apps.map((app) => {
                const pos = mode === 'as-is' ? app.asIsPos : app.toBePos;
                const isSelected = hoveredNode?.id === app.id;
                return (
                  <g
                    key={app.id}
                    style={{
                      transform: `translate(${pos.x - 78}px, ${pos.y - 23}px)`,
                      transition: 'transform 320ms ease',
                    }}
                    onMouseEnter={() => setHoveredNode({ kind: 'app', ...app })}
                    onClick={() => setHoveredNode({ kind: 'app', ...app })}
                    className="cursor-pointer"
                  >
                    <rect
                      width="156"
                      height="46"
                      rx="6"
                      fill="#FFFFFF"
                      stroke={
                        isSelected
                          ? '#0E6F78'
                          : mode === 'as-is'
                          ? '#9A3412'
                          : '#4A5D66'
                      }
                      strokeWidth={isSelected ? 2.5 : 1.4}
                    />
                    <text
                      x="78"
                      y="20"
                      textAnchor="middle"
                      fill="#102229"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {app.short}
                    </text>
                    <text
                      x="78"
                      y="35"
                      textAnchor="middle"
                      fill="#4A5D66"
                      fontSize="9.5"
                    >
                      {app.category}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Panel Keterangan Node */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#102229]">
                Keterangan Komponen
              </h2>
              <StatusBadge tone="accent">
                {activeInfo.kind === 'app' ? 'Aplikasi' : 'Platform To-Be'}
              </StatusBadge>
            </div>

            <div className="p-3.5 rounded bg-[#EEF3F5] space-y-1">
              <p className="text-sm font-bold text-[#102229]">{activeInfo.name}</p>
              <p className="text-xs text-[#4A5D66] leading-relaxed">
                {activeInfo.description}
              </p>
            </div>

            {activeInfo.asIsNote ? (
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded border border-[#F6D58E] bg-[#FEF3C7]">
                  <p className="font-semibold text-[#9A3412]">Peran di Mode As-Is</p>
                  <p className="text-[#102229] mt-1 leading-relaxed">
                    {activeInfo.asIsNote}
                  </p>
                </div>
                <div className="p-3 rounded border border-[#B8DADD] bg-[#E3F1F2]">
                  <p className="font-semibold text-[#0E6F78]">Peran di Mode To-Be</p>
                  <p className="text-[#102229] mt-1 leading-relaxed">
                    {activeInfo.toBeNote}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded border border-[#B8DADD] bg-[#E3F1F2] text-xs">
                <p className="font-semibold text-[#0E6F78]">Fungsi Target To-Be</p>
                <p className="text-[#102229] mt-1 leading-relaxed">
                  {activeInfo.role} — komponen baru pada roadmap untuk menghapus kopling point-to-point dan alur file manual.
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#D9E2E6] rounded-lg p-5 space-y-2.5 text-xs">
            <h3 className="text-sm font-bold text-[#102229]">
              Ringkasan Perubahan Topologi
            </h3>
            <div className="flex items-center justify-between py-1.5 border-b border-[#D9E2E6]">
              <span className="text-[#4A5D66]">Jumlah aplikasi utama</span>
              <span className="font-bold text-[#102229] tabular-nums">
                {architectureData.apps.length} aplikasi
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#D9E2E6]">
              <span className="text-[#4A5D66]">Koneksi point-to-point (As-Is)</span>
              <span className="font-bold text-[#9A3412] tabular-nums">
                {p2pCount} garis
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#D9E2E6]">
              <span className="text-[#4A5D66]">Alur file manual (As-Is)</span>
              <span className="font-bold text-[#991B1B] tabular-nums">
                {manualCount} alur
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-[#4A5D66]">Backbone To-Be</span>
              <span className="font-bold text-[#0E6F78]">
                Kong + Kafka + BigQuery + DataHub
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
