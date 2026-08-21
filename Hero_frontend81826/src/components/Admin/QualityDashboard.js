
// // import React, { useEffect, useMemo, useState } from "react";
// // import { useQuery } from "@tanstack/react-query";
// // import {
// //   Bar,
// //   BarChart,
// //   CartesianGrid,
// //   Cell,
// //   Legend,
// //   Line,
// //   Pie,
// //   PieChart,
// //   ResponsiveContainer,
// //   Tooltip,
// //   XAxis,
// //   YAxis,
// //    ComposedChart,
// // } from "recharts";
// // import {
// //   Activity,
// //   AlertTriangle,
// //   BarChart3,
// //   CheckCircle2,
// //   ClipboardCheck,
// //   Factory,
// //   Gauge,
// //   Moon,
// //   RadioTower,
// //   Search,
// //   ShieldAlert,
// //   ShieldCheck,
// //   Sun,
// //   TimerReset,
// //   Wrench,
// //   Zap,
// // } from "lucide-react";

// // const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
// // const THEME_STORAGE_KEY = "operatex-quality-dashboard-theme";

// // const API_BASE_URL = "http://localhost:5003";
// // const TRACEABILITY_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/traceability-data`;
// // const HOURLY_PRODUCTION_SHIFT_API =
// //   `${API_BASE_URL}/api/stage-flow/hourly-production-shift`;


// //   const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

// // async function fetchShiftsList() {
// //   const response = await fetch(SHIFTS_API);

// //   if (!response.ok) {
// //     throw new Error(`Shifts API failed with ${response.status}`);
// //   }

// //   const payload = await response.json();

// //   if (payload?.success === false) {
// //     throw new Error(payload?.message || "Shifts API returned success=false");
// //   }

// //   return payload;
// // }

// // function mapShiftsList(payload) {
// //   const rows = payload?.data || payload?.shifts || [];
// //   if (!Array.isArray(rows)) return [];

// //   return rows
// //     .map((row) => ({
// //       shiftNo: toNumber(firstValue(row.shift_no, row.shiftNo)),
// //       label: row.shift_name || row.shiftName || `Shift ${row.shift_no}`,
// //       startTime: row.shift_start_time || null,
// //       endTime: row.shift_end_time || null,
// //     }))
// //     .filter((row) => Number.isFinite(row.shiftNo))
// //     .sort((a, b) => a.shiftNo - b.shiftNo);
// // }

// // const LINE_API_CONFIG = {
// //   engine: {
// //     label: "Engine Line",
// //     lineId: "f28ab265-e150-4e52-84fd-1e3ecf37ddbd",
// //   },
// //   frame: {
// //     label: "Frame Line",
// //     lineId: "0e099dea-1f39-4fc5-b451-ecec3336f0b0",
// //   },
// // };

// // const EMPTY_SUMMARY = {
// //   todayProduction: 0,
// //   ok: 0,
// //   nok: 0,
// //   inlineRework: 0,
// //   offlineRework: 0,
// //   bypassStages: 0,
// //   interlockedStages: 0,
// //   fpy: 0,
// //   ctqCompliance: 0,
// //   rejectionRate: 0,
// //   rejectionCount: 0,
// //   reworkCount: 0,
// // };

// // const toNumber = (value, defaultValue = 0) => {
// //   const n = Number(value);
// //   return Number.isFinite(n) ? n : defaultValue;
// // };

// // const firstValue = (...values) => values.find((value) => value !== undefined && value !== null);

// // function getShiftNoFromLabel(selectedShift) {
// //   if (!selectedShift || selectedShift === "All") return undefined;

// //   const match = String(selectedShift).match(/\d+/);
// //   return match ? Number(match[0]) : undefined;
// // }

// // function createEmptyQualityData(activeLine, updatedAt = "No API data") {
// //   return {
// //     label: LINE_API_CONFIG[activeLine]?.label || "Quality Line",
// //     updatedAt,
// //     summary: { ...EMPTY_SUMMARY },
// //     hourlyQuality: [],
// //     engines: [],
// //     topIssues: [],
// //     topStages: [],
// //     pareto: [],
// //   };
// // }

// // const buildStageLabel = (stage) => {
// //   if (!stage) return "-";
// //   const code = stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "");
// //   return [code, stage.stage_name].filter(Boolean).join(" ") || "-";
// // };

// // const getDisplayTime = (value) => {
// //   if (!value) return "";
// //   const d = new Date(value);
// //   if (Number.isNaN(d.getTime())) return "";
// //   return d.toLocaleTimeString("en-IN", {
// //     hour: "2-digit",
// //     minute: "2-digit",
// //     hour12: false,
// //   });
// // };

// // async function fetchTraceabilityDashboard(lineId) {
// //   if (!lineId) {
// //     throw new Error("line_id is missing for selected line");
// //   }

// //   const params = new URLSearchParams({ line_id: lineId });
// //   const response = await fetch(`${TRACEABILITY_DASHBOARD_API}?${params.toString()}`);

// //   if (!response.ok) {
// //     throw new Error(`Traceability API failed with ${response.status}`);
// //   }

// //   const payload = await response.json();

// //   if (payload?.success === false) {
// //     throw new Error(payload?.message || "Traceability API returned success=false");
// //   }

// //   return payload;
// // }

// // async function fetchHourlyProductionShift({ lineId }) {
// //   if (!lineId) {
// //     throw new Error("line_id is missing for hourly production API");
// //   }

// //   const params = new URLSearchParams({
// //     line_id: lineId,
// //   });

// //   const response = await fetch(
// //     `${HOURLY_PRODUCTION_SHIFT_API}?${params.toString()}`
// //   );

// //   if (!response.ok) {
// //     throw new Error(`Hourly production API failed with ${response.status}`);
// //   }

// //   const payload = await response.json();

// //   if (payload?.success === false) {
// //     throw new Error(payload?.message || "Hourly production API returned success=false");
// //   }

// //   return payload;
// // }

// // function mapHourlyQuality(hourlyPayload) {
// //   const rows = hourlyPayload?.data || [];
// //   if (!Array.isArray(rows) || !rows.length) return [];

// //   return rows.map((row) => ({
// //     hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
// //     production: toNumber(firstValue(row.actual, row.production)),
// //     ok: toNumber(row.ok),
// //     nok: toNumber(row.nok),
// //     rework: toNumber(row.rework),
// //     rejection: 0,
// //   }));
// // }

// // function mapEnginesFromStages(stages) {
// //   if (!Array.isArray(stages) || !stages.length) return [];

// //   const byEngine = new Map();

// //   stages.forEach((stage) => {
// //     const engineNo = stage.live_engine || stage.engine_no || stage.vin_no;
// //     if (!engineNo) return;

// //     if (!byEngine.has(engineNo)) byEngine.set(engineNo, []);
// //     byEngine.get(engineNo).push(stage);
// //   });

// //   return Array.from(byEngine.entries()).map(([engineNo, rows]) => {
// //     const sortedRows = [...rows].sort((a, b) => toNumber(a.stage_no) - toNumber(b.stage_no));
// //     const latest = sortedRows[sortedRows.length - 1];

// //     const nokStages = sortedRows
// //       .filter((stage) => toNumber(stage.nok) > 0 || String(stage.live_engine_status || "").toUpperCase() === "NOK")
// //       .map(buildStageLabel);

// //     const reworkStages = sortedRows
// //       .filter((stage) => toNumber(stage.rework) > 0)
// //       .map(buildStageLabel);

// //     const rejected = sortedRows.some(
// //       (stage) =>
// //         toNumber(stage.rejection) > 0 ||
// //         String(stage.live_engine_status || "").toUpperCase() === "REJECTED"
// //     );

// //     const hasNok = nokStages.length > 0;
// //     const hasRework = reworkStages.length > 0;
// //     const apiStatus = String(latest.live_engine_status || "")
// //       .replace(/_/g, " ")
// //       .trim();

// //     const status = rejected
// //       ? "REJECTED"
// //       : hasRework
// //       ? "REWORK"
// //       : hasNok
// //       ? "NOK"
// //       : apiStatus || "IN PROCESS";

// //     return {
// //       engineNo,
// //       model: [latest.model_code, latest.model_name].filter(Boolean).join(" - ") || "-",
// //       currentStage: buildStageLabel(latest),
// //       nokStages,
// //       reworkStages,
// //       rejected,
// //       status,
// //     };
// //   });
// // }

// // function mapTopStages(stages) {
// //   if (!Array.isArray(stages) || !stages.length) return [];

// //   return stages
// //     .map((stage) => {
// //       const nok = toNumber(stage.nok);
// //       const rework = toNumber(stage.rework);
// //       const rejection = toNumber(stage.rejection);

// //       const bypass = toNumber(stage.bypass);
// //       const interlock = toNumber(stage.interlock);
// //       const ok = toNumber(stage.ok);
// //       const sampleCount = toNumber(stage.sample_count);

// //       const qualityIssueTotal = nok + rework + rejection;

// //       return {
// //         name: buildStageLabel(stage),
// //         value: qualityIssueTotal,

// //         nok,
// //         rework,
// //         rejection,
// //         bypass,
// //         interlock,
// //         ok,
// //         sampleCount,

// //         stageCode: stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "-"),
// //         stageName: stage.stage_name || "-",
// //         stageType: stage.stage_type || "-",
// //         operationName: stage.operation_name || "-",
// //         liveEngine: stage.live_engine || stage.engine_no || stage.vin_no || "-",
// //         model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
// //         stageStatus: stage.stage_status || "-",
// //         engineStatus: stage.live_engine_status || "-",
// //         lastResultTime: stage.last_result_time || null,
// //       };
// //     })
// //     .filter((row) => row.value > 0)
// //     .sort((a, b) => b.value - a.value)
// //     .slice(0, 5);
// // }

// // function mapRankList(rows) {
// //   if (!Array.isArray(rows) || !rows.length) return [];

// //   return rows
// //     .map((row) => ({
// //       name:
// //         row.name ||
// //         row.defect_name ||
// //         row.loss_name ||
// //         row.stage_name ||
// //         row.stage_code ||
// //         row.reason ||
// //         row.category ||
// //         "Unknown",
// //       value: toNumber(firstValue(row.value, row.count, row.total, row.defect, row.loss, row.nok)),
// //     }))
// //     .filter((row) => row.value > 0)
// //     .sort((a, b) => b.value - a.value)
// //     .slice(0, 5);
// // }

// // function mapPareto(losses, defects) {
// //   const lossRows = mapRankList(losses);
// //   const defectRows = mapRankList(defects);

// //   if (!lossRows.length && !defectRows.length) return [];

// //   const names = new Set([...lossRows.map((row) => row.name), ...defectRows.map((row) => row.name)]);

// //   return Array.from(names)
// //     .map((name) => ({
// //       name,
// //       loss: lossRows.find((row) => row.name === name)?.value || 0,
// //       defect: defectRows.find((row) => row.name === name)?.value || 0,
// //     }))
// //     .sort((a, b) => b.loss + b.defect - (a.loss + a.defect))
// //     .slice(0, 5);
// // }

// // function buildQualityDataFromApi(apiData, activeLine, queryState = {}) {
// //   if (queryState.isLoading && !apiData) {
// //     return createEmptyQualityData(activeLine, "Loading API data...");
// //   }

// //   if (queryState.isError && !apiData) {
// //     return createEmptyQualityData(activeLine, "API error");
// //   }

// //   if (!apiData?.success) {
// //     return createEmptyQualityData(activeLine, "No API data");
// //   }

// //   const production = apiData.production || {};
// //   const productionQuality = apiData.productionQuality || {};
// //   const fpy = apiData.fpy || {};
// //   const reworkSummary = apiData.reworkSummary || {};
// //   const shift = apiData.shift || {};
// //   const generatedAt = getDisplayTime(apiData.meta?.generated_at);
// //   const shiftText = shift.shift_no ? `Shift ${shift.shift_no}` : "";
// //   const liveText = shift.is_live === false ? "Shift Data" : "Live";

// //   return {
// //     label: apiData.line?.line_name || LINE_API_CONFIG[activeLine]?.label || "Quality Line",
// //     updatedAt: `${liveText}${shiftText ? ` · ${shiftText}` : ""}${generatedAt ? ` · ${generatedAt}` : ""}`,
// //     summary: {
// //       todayProduction: toNumber(firstValue(production.actualToday, production.today)),
// //       ok: toNumber(productionQuality.ok),
// //       nok: toNumber(productionQuality.nok),
// //       inlineRework: toNumber(firstValue(fpy.inlineRework, reworkSummary.inline)),
// //       offlineRework: toNumber(firstValue(fpy.offlineRework, reworkSummary.offline)),
// //       bypassStages: toNumber(firstValue(fpy.bypass, productionQuality.bypass)),
// //       interlockedStages: toNumber(firstValue(fpy.interlock, productionQuality.interlock)),
// //       fpy: toNumber(fpy.value),
// //       ctqCompliance: toNumber(fpy.ctqCompliance),
// //       rejectionRate: toNumber(fpy.rejectionRate),
// //       rejectionCount: toNumber(fpy.rejectionCount),
// //       reworkCount: toNumber(firstValue(reworkSummary.total, productionQuality.rework)),
// //     },
// //     hourlyQuality: [],
// //     engines: mapEnginesFromStages(apiData.stages),
// //     topIssues: mapRankList(apiData.defects),
// //     topStages: mapTopStages(apiData.stages),
// //     pareto: mapPareto(apiData.losses, apiData.defects),
// //   };
// // }



// // function fmtNum(v) {
// //   return Number(v || 0).toLocaleString("en-IN");
// // }

// // function fmtPct(v) {
// //   const n = Number(v || 0);
// //   return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
// // }

// // function AnimatedCount({ value, suffix = "", decimals = 0, duration = 1800 }) {
// //   const target = Number(String(value).replace(/[^\d.-]/g, "") || 0);
// //   const [display, setDisplay] = useState(0);

// //   useEffect(() => {
// //     let raf;
// //     const start = performance.now();

// //     const tick = (now) => {
// //       const p = Math.min((now - start) / duration, 1);
// //       const eased = 1 - Math.pow(1 - p, 3);
// //       setDisplay(target * eased);
// //       if (p < 1) raf = requestAnimationFrame(tick);
// //     };

// //     raf = requestAnimationFrame(tick);
// //     return () => cancelAnimationFrame(raf);
// //   }, [target, duration]);

// //   return (
// //     <span>
// //       {Number(display).toLocaleString("en-IN", {
// //         minimumFractionDigits: decimals,
// //         maximumFractionDigits: decimals,
// //       })}
// //       {suffix}
// //     </span>
// //   );
// // }

// // function Toggle({ activeLine, setActiveLine }) {
// //   return (
// //     <div className="segmented-control">
// //       {["engine", "frame"].map((line) => (
// //         <button
// //           key={line}
// //           type="button"
// //           onClick={() => setActiveLine(line)}
// //           className="segmented-control-button"
// //           style={{
// //             background: activeLine === line ? LINE_THEME[line] : "transparent",
// //             color: activeLine === line ? "#ffffff" : "var(--text-muted)",
// //           }}
// //         >
// //           {line === "engine" ? "ENGINE" : "FRAME"}
// //         </button>
// //       ))}
// //     </div>
// //   );
// // }

// // function ThemeToggle({ theme, onToggle }) {
// //   const isDark = theme === "dark";
// //   const Icon = isDark ? Moon : Sun;

// //   return (
// //     <button type="button" className="theme-toggle-button" onClick={onToggle}>
// //       <Icon size={16} strokeWidth={2.2} />
// //       <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
// //       <span className="theme-toggle-track">
// //         <span className="theme-toggle-thumb" />
// //       </span>
// //     </button>
// //   );
// // }

// // function SectionHead({ title, right }) {
// //   return (
// //     <div className="section-head">
// //       <h2>{title}</h2>
// //       {right}
// //     </div>
// //   );
// // }

// // function ChartTooltip({ active, payload, label }) {
// //   if (!active || !payload?.length) return null;

// //   return (
// //     <div className="chart-tooltip">
// //       <div className="tooltip-label">Hour: {label}</div>
// //       {payload.map((item) => (
// //         <div key={item.dataKey} className="tooltip-row">
// //           <span style={{ background: item.color }} />
// //           {item.name}: <strong>{item.value}</strong>
// //         </div>
// //       ))}
// //     </div>
// //   );
// // }

// // function MetricTile({ label, value, icon: Icon, tone, suffix = "" }) {
// //   return (
// //     <div className="metric-tile" style={{ borderLeft: `4px solid ${tone}` }}>
// //       <div className="metric-title">
// //         <Icon size={20} color={tone} />
// //         <span>{label}</span>
// //       </div>
// //       <div className="metric-value">
// //         <AnimatedCount value={value} suffix={suffix} decimals={String(value).includes(".") ? 1 : 0} />
// //       </div>
// //     </div>
// //   );
// // }

// // function FpyPanel({ data, activeLine }) {
// //   const s = data.summary;
// //   const accent = LINE_THEME[activeLine];

// //   const rows = [
// //     { label: "CTQ Compliance", value: fmtPct(s.ctqCompliance), color: "#16a34a" },
// //     { label: "Rejection Rate", value: fmtPct(s.rejectionRate), color: "#ef4444" },
// //     { label: "Rejection Count", value: fmtNum(s.rejectionCount), color: "#dc2626" },
// //     { label: "Rework Count", value: fmtNum(s.reworkCount), color: "#f59e0b" },
// //   ];

// //   return (
// //     <div className="fpy-panel" style={{ borderTop: `4px solid ${accent}` }}>
// //       <div className="fpy-banner" style={{ background: accent }}>
// //         <div>
// //           <div className="fpy-line">{data.label.toUpperCase()}</div>
// //           <div className="fpy-title">First Pass Yield</div>
// //         </div>
// //         <div className="fpy-value">
// //           <AnimatedCount value={s.fpy} suffix="%" decimals={1} />
// //         </div>
// //       </div>

// //       <div className="fpy-grid">
// //         {rows.map((r) => (
// //           <div key={r.label} className="fpy-row" style={{ borderLeft: `3px solid ${r.color}` }}>
// //             <span>{r.label}</span>
// //             <strong>{r.value}</strong>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// // function HeaderRow({ data, activeLine, setActiveLine, theme, onToggleTheme }) {
// //   const s = data.summary;
// //   const accent = LINE_THEME[activeLine];

// //   const metrics = [
// //     { label: "Today Production", value: s.todayProduction, icon: Factory, tone: "#ef4444" },
// //     { label: "OK", value: s.ok, icon: CheckCircle2, tone: "#16a34a" },
// //     { label: "NOK", value: s.nok, icon: AlertTriangle, tone: "#dc2626" },
// //     { label: "Inline Rework", value: s.inlineRework, icon: Wrench, tone: "#2563eb" },
// //     { label: "Offline Rework", value: s.offlineRework, icon: TimerReset, tone: "#eab308" },
// //     { label: "Bypass Stages", value: s.bypassStages, icon: RadioTower, tone: "#f59e0b" },
// //     { label: "Interlocked Stages", value: s.interlockedStages, icon: ShieldAlert, tone: "#64748b" },
// //   ];

// //   return (
// //     <section className="top-card" style={{ borderTop: `5px solid ${accent}` }}>
// //       <div className="dashboard-header">
// //         <div className="title-wrap">
// //           <Factory size={28} color={accent} />
// //           <h1>
// //             Quality Dashboard
// //             <span style={{ color: accent }}> | </span>
// //             <span style={{ color: accent }}>{data.label.toUpperCase()}</span>
// //           </h1>
// //         </div>

// //         <div className="header-actions">
// //           <span className="live-badge">● {data.updatedAt}</span>
// //           <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />
// //           <ThemeToggle theme={theme} onToggle={onToggleTheme} />
// //         </div>
// //       </div>

// //       <div className="top-layout">
// //         <div className="metric-grid">
// //           {metrics.map((m) => (
// //             <MetricTile key={m.label} {...m} />
// //           ))}
// //         </div>
// //         <FpyPanel data={data} activeLine={activeLine} />
// //       </div>
// //     </section>
// //   );
// // }

// // function ProductionQualityChart({
// //   data,
// //   mode,
// //   setMode,
// //   shiftsList,
// //   selectedShiftNo,
// //   setSelectedShiftNo,
// //   currentShiftNo,
// // }) {
// //   const chartData = data.hourlyQuality; // already scoped server-side

// //   const secondKey = mode === "rejection" ? "rejection" : "rework";
// //   const secondLabel = mode === "rejection" ? "Rejection" : "Rework";
// //   const secondColor = mode === "rejection" ? "#ef4444" : "#eab308";

// //   return (
// //     <section className="theme-card chart-card">
// //       <SectionHead
// //         title={mode === "rejection" ? "Hourly Production & Rejection" : "Hourly Production & Rework"}
// //         right={
// //           <div className="chart-actions">
// //             <div className="segmented-control">
// //               {[
// //                 ["rejection", "Rejection", "#ef4444"],
// //                 ["rework", "Rework", "#eab308"],
// //               ].map(([key, label, color]) => (
// //                 <button
// //                   key={key}
// //                   type="button"
// //                   className="segmented-control-button"
// //                   onClick={() => setMode(key)}
// //                   style={{
// //                     background: mode === key ? color : "transparent",
// //                     color: mode === key ? "#fff" : "var(--text-muted)",
// //                   }}
// //                 >
// //                   {label}
// //                 </button>
// //               ))}
// //             </div>

// //             <select
// //               value={selectedShiftNo ?? ""}
// //               onChange={(e) => setSelectedShiftNo(Number(e.target.value))}
// //               className="shift-select"
// //             >
// //               {shiftsList.map((s) => (
// //                 <option key={s.shiftNo} value={s.shiftNo}>
// //                   {s.label}
// //                   {s.shiftNo === currentShiftNo ? " (Current)" : ""}
// //                 </option>
// //               ))}
// //             </select>
// //           </div>
// //         }
// //       />

// //       <div style={{ flex: 1, minHeight: 0 }}>
// //         <ResponsiveContainer width="100%" height="100%">
// //           <BarChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
// //             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
// //             <XAxis dataKey="hour" tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} />
// //             <YAxis tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} allowDecimals={false} />
// //             <Tooltip content={<ChartTooltip />} />
// //             <Legend wrapperStyle={{ fontSize: 13, fontWeight: 700 }} />
// //             <Bar name="Production" dataKey="production" fill="#1ec7f1" radius={[4, 4, 0, 0]} maxBarSize={34} />
// //             <Bar name={secondLabel} dataKey={secondKey} fill={secondColor} radius={[4, 4, 0, 0]} maxBarSize={34} />
// //           </BarChart>
// //         </ResponsiveContainer>
// //       </div>
// //     </section>
// //   );
// // }

// // // CHANGE: EngineSearchBox — search input stays fixed at top, results scroll inside
// // function EngineSearchBox({ data }) {
// //   const [query, setQuery] = useState("");
// //   const result = useMemo(() => {
// //     const q = query.trim().toLowerCase();
// //     if (!q) return null;
// //     return data.engines.find((e) => String(e.engineNo).toLowerCase().includes(q));
// //   }, [query, data]);

// //   return (
// //     <section className="theme-card search-card">
// //       <SectionHead title="Engine Quality Trace" right={<Search size={18} color="var(--text-muted)" />} />

// //       {/* Search input — outside scroll area, always visible */}
// //       <div className="search-box">
// //         <Search size={18} />
// //         <input
// //           value={query}
// //           onChange={(e) => setQuery(e.target.value)}
// //           placeholder="Search engine / VIN..."
// //         />
// //       </div>

// //       {/* CHANGE: all result states wrapped in scrollable div */}
// //       <div className="search-results-scroll">
// //         {!query && (
// //           <div className="empty-state">
// //             Search engine number to view current stage, NOK stages, rework stages, model and rejection status.
// //           </div>
// //         )}

// //         {query && !result && (
// //           <div className="empty-state danger">No matching engine found.</div>
// //         )}

// //         {result && (
// //           <div className="engine-result">
// //             <div className="engine-main">
// //               <span>Engine / VIN</span>
// //               <strong>{result.engineNo}</strong>
// //             </div>

// //             <div className="engine-grid">
// //               <Info label="Model" value={result.model} />
// //               <Info label="Current Stage" value={result.currentStage} />
// //               <Info label="Rejected" value={result.rejected ? "YES" : "NO"} danger={result.rejected} />
// //               <Info label="Status" value={result.status} danger={result.status === "REJECTED"} />
// //             </div>

// //             <ListBlock title="NOK Stages" items={result.nokStages} danger />
// //             <ListBlock title="Rework Stages" items={result.reworkStages} />
// //           </div>
// //         )}
// //       </div>
// //     </section>
// //   );
// // }

// // function Info({ label, value, danger }) {
// //   return (
// //     <div className="info-box" style={{ borderLeftColor: danger ? "var(--status-nok)" : "var(--status-ok)" }}>
// //       <span>{label}</span>
// //       <strong style={{ color: danger ? "var(--status-nok)" : "var(--text-primary)" }}>{value}</strong>
// //     </div>
// //   );
// // }

// // function ListBlock({ title, items, danger }) {
// //   return (
// //     <div className="list-block">
// //       <div className="list-title">{title}</div>
// //       {items.length ? (
// //         items.map((item) => (
// //           <div key={item} className="list-item" style={{ color: danger ? "var(--status-nok)" : "var(--text-secondary)" }}>
// //             {item}
// //           </div>
// //         ))
// //       ) : (
// //         <div className="list-item muted">None</div>
// //       )}
// //     </div>
// //   );
// // }

// // function TopListCard({ title, data, icon: Icon, color, onItemClick }) {
// //   const rows = Array.isArray(data) ? data : [];
// //   const max = Math.max(...rows.map((x) => x.value), 1);

// //   return (
// //     <section className="theme-card list-card">
// //       <SectionHead title={title} right={<Icon size={18} color={color} />} />

// //       <div className={rows.length ? "rank-list" : "rank-list rank-list-blank"}>
// //         {rows.map((item, index) => {
// //           const content = (
// //             <>
// //               <div className="rank-head">
// //                 <span>
// //                   {index + 1}. {item.name}
// //                 </span>
// //                 <strong>{item.value}</strong>
// //               </div>

// //               <div className="rank-track">
// //                 <div
// //                   style={{
// //                     width: `${(item.value / max) * 100}%`,
// //                     background: color,
// //                   }}
// //                 />
// //               </div>
// //             </>
// //           );

// //           if (onItemClick) {
// //             return (
// //               <button
// //                 key={item.name}
// //                 type="button"
// //                 className="rank-row rank-row-button"
// //                 onClick={() => onItemClick(item)}
// //               >
// //                 {content}
// //               </button>
// //             );
// //           }

// //           return (
// //             <div key={item.name} className="rank-row">
// //               {content}
// //             </div>
// //           );
// //         })}
// //       </div>
// //     </section>
// //   );
// // }

// // function ParetoAnimatedBarShape(props) {
// //   const { x, y, width, height, payload, fill } = props;
// //   const renderProgress = Math.max(Number(payload.renderProgress || 0), 0.035);
// //   const barProgress = Math.max(0, Math.min(1, Number(payload.barProgress || 0)));

// //   const actualHeight = height / renderProgress;
// //   const bottomY = y + height;
// //   const trackY = bottomY - actualHeight;
// //   const fillHeight = actualHeight * barProgress;
// //   const fillY = bottomY - fillHeight;

// //   return (
// //     <g>
// //       <rect x={x} y={trackY} width={width} height={actualHeight} rx={4} ry={4} fill={payload.trackFill} />
// //       {fillHeight > 0.4 && (
// //         <rect x={x} y={fillY} width={width} height={fillHeight} rx={4} ry={4} fill={fill} />
// //       )}
// //     </g>
// //   );
// // }

// // function ParetoCard({ data }) {
// //   const [mode, setMode] = useState("losses");
// //   const [animationProgress, setAnimationProgress] = useState(0);
// //   const pauseRef = React.useRef(false);

// //   const source = useMemo(() => {
// //     const pareto = Array.isArray(data?.pareto) ? data.pareto : [];

// //     return mode === "losses"
// //       ? pareto.map((item) => ({
// //           name: item.name,
// //           value: Number(item.loss || 0),
// //         }))
// //       : pareto.map((item) => ({
// //           name: item.name,
// //           value: Number(item.defect || 0),
// //         }));
// //   }, [data?.pareto, mode]);

// //   const chartTheme =
// //     mode === "losses"
// //       ? {
// //           bar: "#1ec7f1",
// //           track: "rgba(30,199,241,0.12)",
// //           line: "#ef4444",
// //           hover: "rgba(30,199,241,0.08)",
// //         }
// //       : {
// //           bar: "#f59e0b",
// //           track: "rgba(245,158,11,0.12)",
// //           line: "#ef4444",
// //           hover: "rgba(245,158,11,0.08)",
// //         };

// //   const total =
// //     source.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1;

// //   const maxValue = Math.max(
// //     ...source.map((item) => Number(item.value || 0)),
// //     1
// //   );

// //   const leftAxisMax = Math.ceil(maxValue * 1.2);

// //   const smoothStep = (value) => {
// //     const t = Math.max(0, Math.min(1, value));
// //     return t * t * (3 - 2 * t);
// //   };

// //   const paretoData = useMemo(() => {
// //     let running = 0;

// //     return source.map((item, index) => {
// //       const actualValue = Number(item.value || 0);
// //       running += actualValue;

// //       const actualCumulative = Number(((running / total) * 100).toFixed(1));

// //       const startDelay = index * 0.13;
// //       const barProgress = smoothStep((animationProgress - startDelay) / 0.3);
// //       const lineProgress = smoothStep(
// //         (animationProgress - startDelay - 0.08) / 0.3
// //       );

// //       const renderProgress = Math.max(barProgress, 0.035);

// //       return {
// //         ...item,

// //         // animated bar value
// //         value: Number((actualValue * renderProgress).toFixed(2)),

// //         // original count value for tooltip
// //         actualValue,

// //         // animated cumulative value for line
// //         cumulative: Number((actualCumulative * lineProgress).toFixed(1)),

// //         // original cumulative value for tooltip
// //         actualCumulative,

// //         barProgress,
// //         renderProgress,
// //         trackFill: chartTheme.track,
// //       };
// //     });
// //   }, [source, total, animationProgress, chartTheme.track]);

// //   useEffect(() => {
// //     setAnimationProgress(0);

// //     let frameId;
// //     let startFrame;
// //     let lastTime = performance.now();
// //     let elapsed = 0;

// //     const ANIMATION_DURATION = 3600;
// //     const HOLD_DURATION = 3000;

// //     const animate = (currentTime) => {
// //       const delta = currentTime - lastTime;
// //       lastTime = currentTime;

// //       if (!pauseRef.current) {
// //         elapsed += delta;

// //         if (elapsed <= ANIMATION_DURATION) {
// //           setAnimationProgress(elapsed / ANIMATION_DURATION);
// //         } else if (elapsed <= ANIMATION_DURATION + HOLD_DURATION) {
// //           setAnimationProgress(1);
// //         } else {
// //           elapsed = 0;
// //           setAnimationProgress(0);
// //         }
// //       }

// //       frameId = requestAnimationFrame(animate);
// //     };

// //     startFrame = requestAnimationFrame(() => {
// //       frameId = requestAnimationFrame(animate);
// //     });

// //     return () => {
// //       cancelAnimationFrame(startFrame);
// //       cancelAnimationFrame(frameId);
// //     };
// //   }, [mode, data]);

// //   return (
// //     <section
// //       className="theme-card pareto-card"
// //       onMouseEnter={() => {
// //         pauseRef.current = true;
// //       }}
// //       onMouseLeave={() => {
// //         pauseRef.current = false;
// //       }}
// //     >
// //       <SectionHead
// //         title={mode === "losses" ? "Top Losses (Pareto)" : "Top Defects (Pareto)"}
// //         right={
// //           <div className="segmented-control">
// //             {[
// //               ["losses", "#1ec7f1"],
// //               ["defects", "#f59e0b"],
// //             ].map(([m, col]) => (
// //               <button
// //                 key={m}
// //                 type="button"
// //                 onClick={() => {
// //                   pauseRef.current = false;
// //                   setMode(m);
// //                 }}
// //                 className="segmented-control-button"
// //                 style={{
// //                   background: mode === m ? col : "transparent",
// //                   color: mode === m ? "#fff" : "var(--text-muted)",
// //                 }}
// //               >
// //                 {m}
// //               </button>
// //             ))}
// //           </div>
// //         }
// //       />

// //       <ResponsiveContainer width="100%" height={245}>
// //         <ComposedChart
// //           data={paretoData}
// //           margin={{ top: 12, right: 22, left: -18, bottom: -10 }}
// //         >
// //           <CartesianGrid
// //             strokeDasharray="3 3"
// //             vertical={false}
// //             stroke="var(--chart-grid)"
// //           />

// //           <XAxis
// //             dataKey="name"
// //             tick={{
// //               fontSize: 12,
// //               fill: "var(--chart-text)",
// //               fontWeight: 700,
// //             }}
// //             axisLine={false}
// //             tickLine={false}
// //             interval={0}
// //             height={48}
// //           />

// //           <YAxis
// //             yAxisId="left"
// //             domain={[0, leftAxisMax]}
// //             tick={{ fontSize: 12, fill: "var(--text-muted)" }}
// //             axisLine={false}
// //             tickLine={false}
// //           />

// //           <YAxis
// //             yAxisId="right"
// //             orientation="right"
// //             domain={[0, 100]}
// //             tickFormatter={(v) => `${v}%`}
// //             tick={{ fontSize: 12, fill: "var(--text-muted)" }}
// //             axisLine={false}
// //             tickLine={false}
// //           />

// //           <Tooltip
// //             cursor={{ fill: chartTheme.hover }}
// //             formatter={(value, name, props) => {
// //               const row = props?.payload;

// //               if (name === "Count") {
// //                 return [row?.actualValue ?? value, "Count"];
// //               }

// //               if (name === "Cumulative") {
// //                 return [`${row?.actualCumulative ?? value}%`, "Cumulative"];
// //               }

// //               return [value, name];
// //             }}
// //             contentStyle={{
// //               borderRadius: 6,
// //               border: "1px solid var(--tooltip-border)",
// //               background: "var(--tooltip-bg)",
// //               color: "var(--tooltip-text)",
// //               fontSize: 12,
// //               boxShadow: "var(--shadow-card)",
// //             }}
// //           />

// //           <Bar
// //             yAxisId="left"
// //             dataKey="value"
// //             name="Count"
// //             fill={chartTheme.bar}
// //             radius={[4, 4, 0, 0]}
// //             isAnimationActive={false}
// //             shape={<ParetoAnimatedBarShape />}
// //           />

// //           <Line
// //             yAxisId="right"
// //             type="monotone"
// //             dataKey="cumulative"
// //             name="Cumulative"
// //             stroke={chartTheme.line}
// //             strokeWidth={3}
// //             dot={{
// //               r: 3,
// //               strokeWidth: 2,
// //               fill: "var(--card-bg)",
// //               stroke: chartTheme.line,
// //             }}
// //             activeDot={{
// //               r: 5,
// //               strokeWidth: 2,
// //               fill: "var(--card-bg)",
// //               stroke: chartTheme.line,
// //             }}
// //             isAnimationActive={false}
// //           />

// //           <Legend
// //             verticalAlign="bottom"
// //             height={18}
// //             iconType="circle"
// //             wrapperStyle={{
// //               fontSize: 12,
// //               fontWeight: 700,
// //               color: "var(--text-secondary)",
// //             }}
// //           />
// //         </ComposedChart>
// //       </ResponsiveContainer>
// //     </section>
// //   );
// // }


// // function StageBreakdownPopup({ stage, onClose }) {
// //   if (!stage) return null;

// //   const countRows = [
// //     { label: "NOK", value: stage.nok, tone: "var(--status-nok)" },
// //     { label: "Rejection", value: stage.rejection, tone: "var(--status-nok)" },
// //     { label: "Rework", value: stage.rework, tone: "var(--status-warning)" },
// //     { label: "Bypass", value: stage.bypass, tone: "var(--status-bypass)" },
// //     { label: "Interlock", value: stage.interlock, tone: "var(--text-muted)" },
// //     { label: "OK", value: stage.ok, tone: "var(--status-ok)" },
// //     { label: "Sample Count", value: stage.sampleCount, tone: "#1ec7f1" },
// //   ];

// //   const infoRows = [
// //     { label: "Stage Code", value: stage.stageCode },
// //     { label: "Stage Name", value: stage.stageName },
// //     { label: "Stage Type", value: stage.stageType },
// //     { label: "Operation", value: stage.operationName },
// //     { label: "Live Engine / VIN", value: stage.liveEngine },
// //     { label: "Model", value: stage.model },
// //     { label: "Stage Status", value: stage.stageStatus },
// //     { label: "Engine Status", value: stage.engineStatus },
// //   ];

// //   return (
// //     <div className="stage-popup-backdrop" onClick={onClose}>
// //       <div className="stage-popup" onClick={(e) => e.stopPropagation()}>
// //         <div className="stage-popup-header">
// //           <div>
// //             <span>Top 5 Quality Stage Breakdown</span>
// //             <h3>{stage.name}</h3>
// //           </div>

// //           <button type="button" onClick={onClose}>
// //             ×
// //           </button>
// //         </div>

// //         <div className="stage-popup-total">
// //           <span>Why this stage is in Top 5</span>
// //           <strong>{stage.value}</strong>
// //           <p>Quality issue count = NOK + Rejection + Rework</p>
// //         </div>

// //         <div className="stage-popup-count-grid">
// //           {countRows.map((row) => (
// //             <div
// //               key={row.label}
// //               className="stage-popup-count-box"
// //               style={{ borderLeftColor: row.tone }}
// //             >
// //               <span>{row.label}</span>
// //               <strong style={{ color: row.tone }}>{fmtNum(row.value)}</strong>
// //             </div>
// //           ))}
// //         </div>

// //         <div className="stage-popup-info-grid">
// //           {infoRows.map((row) => (
// //             <div key={row.label} className="stage-popup-info-box">
// //               <span>{row.label}</span>
// //               <strong>{row.value || "-"}</strong>
// //             </div>
// //           ))}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }


// // export default function QualityDashboard() {
// //   const [activeLine, setActiveLine] = useState("engine");
// //   const [qualityMode, setQualityMode] = useState("rework");

// //   const [selectedTopStage, setSelectedTopStage] = useState(null);


// //   // null = "not resolved yet" — backend will pick the current live shift
// // const [selectedShiftNo, setSelectedShiftNo] = useState(null);
// // const [liveShiftNo, setLiveShiftNo] = useState(null);
// // const [hasAutoSelectedShift, setHasAutoSelectedShift] = useState(false);

// // const { data: shiftsApiData } = useQuery({
// //   queryKey: ["shifts-list"],
// //   queryFn: fetchShiftsList,
// //   staleTime: Infinity,
// //   refetchOnWindowFocus: false,
// // });

// // const shiftsList = useMemo(() => mapShiftsList(shiftsApiData), [shiftsApiData]);

// // const activeLineId = LINE_API_CONFIG[activeLine]?.lineId;

// // const {
// //   data: hourlyProductionApiData,
// //   isLoading: isHourlyProductionLoading,
// //   isError: isHourlyProductionError,
// // } = useQuery({
// //   queryKey: ["hourly-production-shift", activeLineId, selectedShiftNo],
// //   queryFn: () => fetchHourlyProductionShift({ lineId: activeLineId, shiftNo: selectedShiftNo }),
// //   enabled: Boolean(activeLineId),
// //   refetchInterval: 10000,
// //   refetchOnWindowFocus: false,
// // });

// // // Lock the dropdown onto whatever shift the backend resolves as "current"
// // // the first time we see it — and keep tracking which one is live.
// // useEffect(() => {
// //   const shift = hourlyProductionApiData?.shift;
// //   if (!shift?.shift_no) return;

// //   if (shift.is_live) {
// //     setLiveShiftNo(shift.shift_no);
// //   }

// //   if (!hasAutoSelectedShift) {
// //     setSelectedShiftNo(shift.shift_no);
// //     setHasAutoSelectedShift(true);
// //   }
// // }, [hourlyProductionApiData, hasAutoSelectedShift]);

// //   const [theme, setTheme] = useState(() => {
// //     if (typeof window === "undefined") return "dark";
// //     const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
// //     return saved === "light" || saved === "dark" ? saved : "dark";
// //   });


// //   const {
// //     data: traceabilityApiData,
// //     isLoading: isTraceabilityLoading,
// //     isError: isTraceabilityError,
// //   } = useQuery({
// //     queryKey: ["quality-dashboard", activeLineId],
// //     queryFn: () => fetchTraceabilityDashboard(activeLineId),
// //     enabled: Boolean(activeLineId),
// //     refetchInterval: 10000,
// //     refetchOnWindowFocus: false,
// //   });


// // const data = useMemo(() => {
// //   const baseData = buildQualityDataFromApi(traceabilityApiData, activeLine, {
// //     isLoading: isTraceabilityLoading,
// //     isError: isTraceabilityError,
// //   });

// //   const hourlyQuality = mapHourlyQuality(hourlyProductionApiData);

// //   return {
// //     ...baseData,
// //     hourlyQuality,
// //   };
// // }, [
// //   traceabilityApiData,
// //   activeLine,
// //   isTraceabilityLoading,
// //   isTraceabilityError,
// //   hourlyProductionApiData,
// // ]);

// //   useEffect(() => {
// //     if (typeof window === "undefined") return;
// //     window.localStorage.setItem(THEME_STORAGE_KEY, theme);
// //     document.documentElement.setAttribute("data-operatex-quality-theme", theme);
// //   }, [theme]);

// //   return (
// //     <main
// //       className="quality-dashboard"
// //       data-theme={theme}
// //       style={{
// //         minHeight: "100vh",
// //         background: "var(--main-bg)",
// //         padding: "10px 14px 40px",
// //         fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
// //       }}
// //     >
// //       <style>{`
// //         * { box-sizing: border-box; }

// //         .quality-dashboard {
// //           --main-bg: #0b1220;
// //           --card-bg: #172033;
// //           --elevated-card: #1e293b;
// //           --border: rgba(255,255,255,0.08);
// //           --text-primary: #f8fafc;
// //           --text-secondary: #cbd5e1;
// //           --text-muted: #94a3b8;
// //           --status-ok: #10b981;
// //           --status-nok: #ef4444;
// //           --status-warning: #f59e0b;
// //           --status-bypass: #8b5cf6;
// //           --status-ok-soft: rgba(16,185,129,0.12);
// //           --status-nok-soft: rgba(239,68,68,0.12);
// //           --status-ok-border: rgba(16,185,129,0.34);
// //           --status-nok-border: rgba(239,68,68,0.34);
// //           --chart-grid: rgba(148,163,184,0.16);
// //           --chart-text: #cbd5e1;
// //           --tooltip-bg: #111827;
// //           --tooltip-text: #ffffff;
// //           --tooltip-muted: #94a3b8;
// //           --tooltip-border: rgba(255,255,255,0.12);
// //           --input-bg: #111827;
// //           --input-border: rgba(255,255,255,0.14);
// //           --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
// //         }

// //         .quality-dashboard[data-theme="light"] {
// //           --main-bg: #eef1f6;
// //           --card-bg: #ffffff;
// //           --elevated-card: #f8fafc;
// //           --border: #dde3ec;
// //           --text-primary: #0f172a;
// //           --text-secondary: #475569;
// //           --text-muted: #64748b;
// //           --status-ok: #16a34a;
// //           --status-nok: #dc2626;
// //           --status-warning: #f59e0b;
// //           --status-bypass: #7c3aed;
// //           --status-ok-soft: #ecfdf5;
// //           --status-nok-soft: #fef2f2;
// //           --status-ok-border: #a7f3d0;
// //           --status-nok-border: #fecaca;
// //           --chart-grid: #e8edf4;
// //           --chart-text: #475569;
// //           --tooltip-bg: #1e293b;
// //           --tooltip-text: #ffffff;
// //           --tooltip-muted: #94a3b8;
// //           --tooltip-border: #334155;
// //           --input-bg: #f8fafc;
// //           --input-border: #cbd5e1;
// //           --shadow-card: none;
// //         }

// //         .top-card, .theme-card {
// //           background: var(--card-bg);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           box-shadow: var(--shadow-card);
// //         }

// //         .top-card {
// //           padding: 14px 16px;
// //           margin-bottom: 10px;
// //         }

// //         .dashboard-header {
// //           display: flex;
// //           align-items: center;
// //           justify-content: space-between;
// //           border-bottom: 1px solid var(--border);
// //           padding-bottom: 12px;
// //           margin-bottom: 14px;
// //           flex-wrap: wrap;
// //           gap: 10px;
// //         }

// //         .title-wrap, .header-actions, .chart-actions {
// //           display: flex;
// //           align-items: center;
// //           gap: 10px;
// //           flex-wrap: wrap;
// //         }

// //         h1 {
// //           margin: 0;
// //           font-size: 22px;
// //           font-weight: 900;
// //           color: var(--text-primary);
// //           letter-spacing: 0.06em;
// //           text-transform: uppercase;
// //         }

// //         .section-head {
// //           display: flex;
// //           align-items: center;
// //           justify-content: space-between;
// //           margin-bottom: 12px;
// //           gap: 10px;
// //           flex-shrink: 0;
// //         }

// //         .section-head h2 {
// //           margin: 0;
// //           font-size: 18px;
// //           font-weight: 700;
// //           color: var(--text-primary);
// //           letter-spacing: 0.03em;
// //           text-transform: uppercase;
// //         }

// //         .live-badge {
// //           font-size: 13px;
// //           font-weight: 700;
// //           color: var(--status-ok);
// //           background: var(--status-ok-soft);
// //           border: 1px solid var(--status-ok-border);
// //           border-radius: 4px;
// //           padding: 5px 12px;
// //         }

// //         .segmented-control {
// //           display: inline-flex;
// //           background: var(--elevated-card);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           padding: 3px;
// //           gap: 3px;
// //         }

// //         .segmented-control-button {
// //           padding: 6px 18px;
// //           border: none;
// //           border-radius: 4px;
// //           cursor: pointer;
// //           font-size: 14px;
// //           font-weight: 700;
// //           letter-spacing: 0.05em;
// //           transition: all 0.15s ease;
// //         }

// //         .theme-toggle-button {
// //           display: inline-flex;
// //           align-items: center;
// //           gap: 8px;
// //           border: 1px solid var(--border);
// //           background: var(--elevated-card);
// //           color: var(--text-primary);
// //           border-radius: 6px;
// //           padding: 6px 10px;
// //           cursor: pointer;
// //           font-size: 13px;
// //           font-weight: 700;
// //         }

// //         .theme-toggle-track {
// //           width: 32px;
// //           height: 16px;
// //           border-radius: 999px;
// //           background: var(--main-bg);
// //           border: 1px solid var(--border);
// //           position: relative;
// //         }

// //         .theme-toggle-thumb {
// //           position: absolute;
// //           top: 2px;
// //           left: 2px;
// //           width: 10px;
// //           height: 10px;
// //           border-radius: 50%;
// //           background: var(--text-primary);
// //           transition: transform 0.2s ease;
// //         }

// //         .quality-dashboard[data-theme="dark"] .theme-toggle-thumb {
// //           transform: translateX(15px);
// //         }

// //         .top-layout {
// //           display: grid;
// //           grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
// //           gap: 12px;
// //         }

// //         .metric-grid {
// //           display: grid;
// //           grid-template-columns: repeat(4, minmax(130px, 1fr));
// //           gap: 8px;
// //         }

// //         .metric-tile {
// //           background: var(--card-bg);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           padding: 14px 16px;
// //           min-height: 100px;
// //         }

// //         .metric-title {
// //           display: flex;
// //           align-items: center;
// //           gap: 8px;
// //           margin-bottom: 8px;
// //         }

// //         .metric-title span {
// //           font-size: 13px;
// //           font-weight: 700;
// //           color: var(--text-muted);
// //           letter-spacing: 0.04em;
// //           text-transform: uppercase;
// //         }

// //         .metric-value {
// //           font-size: 38px;
// //           font-weight: 800;
// //           color: var(--text-primary);
// //           line-height: 1;
// //           letter-spacing: -0.02em;
// //         }

// //         .fpy-panel {
// //           background: var(--card-bg);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           padding: 12px;
// //         }

// //         .fpy-banner {
// //           border-radius: 4px;
// //           padding: 14px 16px;
// //           display: flex;
// //           justify-content: space-between;
// //           align-items: center;
// //           margin-bottom: 10px;
// //         }

// //         .fpy-line {
// //           font-size: 11px;
// //           font-weight: 700;
// //           color: rgba(255,255,255,0.75);
// //           letter-spacing: 0.1em;
// //           text-transform: uppercase;
// //         }

// //         .fpy-title {
// //           font-size: 17px;
// //           font-weight: 800;
// //           color: #ffffff;
// //           margin-top: 4px;
// //           letter-spacing: 0.05em;
// //         }

// //         .fpy-value {
// //           font-size: 42px;
// //           font-weight: 900;
// //           color: #ffffff;
// //           line-height: 1;
// //         }

// //         .fpy-grid {
// //           display: grid;
// //           grid-template-columns: 1fr 1fr;
// //           gap: 8px;
// //         }

// //         .fpy-row {
// //           background: var(--elevated-card);
// //           border: 1px solid var(--border);
// //           border-radius: 5px;
// //           padding: 10px 12px;
// //           display: flex;
// //           align-items: center;
// //           justify-content: space-between;
// //         }

// //         .fpy-row span {
// //           font-size: 13px;
// //           font-weight: 700;
// //           color: var(--text-secondary);
// //           text-transform: uppercase;
// //         }

// //         .fpy-row strong {
// //           font-size: 21px;
// //           color: var(--text-primary);
// //         }

// //         .row-two {
// //           display: grid;
// //           grid-template-columns: 8fr 4fr;
// //           gap: 10px;
// //           margin-bottom: 10px;
// //         }

// //         .row-three {
// //           display: grid;
// //           grid-template-columns: 3.5fr 3.5fr 5fr;
// //           gap: 10px;
// //         }

// //         /* CHANGED: chart-card — taller fixed height, flex column so chart fills it */
// //         .chart-card {
// //           padding: 14px 16px;
// //           height: 420px;
// //           display: flex;
// //           flex-direction: column;
// //         }

// //         /* CHANGED: search-card — same fixed height, overflow hidden, flex column */
// //         .search-card {
// //           padding: 14px 16px;
// //           height: 420px;
// //           display: flex;
// //           flex-direction: column;
// //           overflow: hidden;
// //         }

// //         /* NEW: scrollable area inside search card */
// //         .search-results-scroll {
// //           flex: 1;
// //           overflow-y: auto;
// //           overflow-x: hidden;
// //           min-height: 0;
// //           scrollbar-width: thin;
// //           scrollbar-color: var(--border) transparent;
// //         }

// //         .search-results-scroll::-webkit-scrollbar {
// //           width: 5px;
// //         }

// //         .search-results-scroll::-webkit-scrollbar-thumb {
// //           background: var(--border);
// //           border-radius: 4px;
// //         }

// //         .search-results-scroll::-webkit-scrollbar-track {
// //           background: transparent;
// //         }

// //         .list-card, .pareto-card {
// //           padding: 14px 16px;
// //           min-height: 300px;
// //         }

// //         .shift-select, .search-box input {
// //           border: 1px solid var(--input-border);
// //           background: var(--input-bg);
// //           color: var(--text-primary);
// //           border-radius: 5px;
// //           font-size: 14px;
// //           font-weight: 700;
// //         }

// //         .shift-select {
// //           padding: 6px 10px;
// //           cursor: pointer;
// //         }

// //         .search-box {
// //           display: flex;
// //           align-items: center;
// //           gap: 10px;
// //           background: var(--elevated-card);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           padding: 10px 12px;
// //           color: var(--text-muted);
// //           flex-shrink: 0;
// //         }

// //         .search-box input {
// //           width: 100%;
// //           outline: none;
// //           border: none;
// //           background: transparent;
// //         }

// //         .empty-state {
// //           margin-top: 10px;
// //           background: var(--elevated-card);
// //           border: 1px solid var(--border);
// //           border-radius: 6px;
// //           padding: 12px 14px;
// //           color: var(--text-muted);
// //           font-weight: 700;
// //           line-height: 1.5;
// //           font-size: 13px;
// //         }

// //         .empty-state.danger {
// //           color: var(--status-nok);
// //           background: var(--status-nok-soft);
// //           border-color: var(--status-nok-border);
// //         }

// //         .engine-result { margin-top: 10px; display: grid; gap: 8px; }

// //         .engine-main, .info-box, .list-block {
// //           background: var(--elevated-card);
// //           border: 1px solid var(--border);
// //           border-radius: 5px;
// //           padding: 8px 12px;
// //         }

// //         .engine-main span, .info-box span, .list-title {
// //           display: block;
// //           font-size: 11px;
// //           font-weight: 700;
// //           color: var(--text-muted);
// //           text-transform: uppercase;
// //           letter-spacing: 0.05em;
// //           margin-bottom: 3px;
// //         }

// //         .engine-main strong {
// //           font-size: 18px;
// //           color: var(--text-primary);
// //         }

// //         .engine-grid {
// //           display: grid;
// //           grid-template-columns: 1fr 1fr;
// //           gap: 6px;
// //         }

// //         .info-box {
// //           border-left: 4px solid var(--status-ok);
// //         }

// //         .info-box strong {
// //           font-size: 13px;
// //           font-weight: 900;
// //         }

// //         .list-item {
// //           font-size: 13px;
// //           font-weight: 800;
// //           padding: 3px 0;
// //         }

// //         .list-item.muted {
// //           color: var(--text-muted);
// //         }

// //         .rank-list {
// //           display: grid;
// //           gap: 12px;
// //         }

// //         .rank-head {
// //           display: flex;
// //           align-items: center;
// //           justify-content: space-between;
// //           color: var(--text-secondary);
// //           font-size: 14px;
// //           font-weight: 800;
// //           margin-bottom: 5px;
// //         }

// //         .rank-head strong {
// //           color: var(--text-primary);
// //           font-size: 18px;
// //         }

// //         .rank-track {
// //           height: 9px;
// //           border-radius: 999px;
// //           background: var(--elevated-card);
// //           overflow: hidden;
// //           border: 1px solid var(--border);
// //         }

// //         .rank-track div {
// //           height: 100%;
// //           border-radius: 999px;
// //         }

// //         .chart-tooltip {
// //           background: var(--tooltip-bg);
// //           color: var(--tooltip-text);
// //           border-radius: 6px;
// //           padding: 10px 14px;
// //           font-size: 13px;
// //           font-weight: 600;
// //           border: 1px solid var(--tooltip-border);
// //           box-shadow: var(--shadow-card);
// //         }

// //         .tooltip-label {
// //           color: var(--tooltip-muted);
// //           margin-bottom: 6px;
// //           font-size: 12px;
// //         }

// //         .tooltip-row {
// //           display: flex;
// //           align-items: center;
// //           gap: 8px;
// //           margin-bottom: 3px;
// //         }

// //         .tooltip-row span {
// //           width: 10px;
// //           height: 10px;
// //           border-radius: 50%;
// //           flex-shrink: 0;
// //         }

// //         .recharts-wrapper text {
// //           font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
// //         }

// //         .recharts-legend-item-text {
// //           color: var(--text-secondary) !important;
// //         }

// //         .rank-list-blank {
// //   min-height: 220px;
// // }

// // .rank-row-button {
// //   width: 100%;
// //   display: block;
// //   border: none;
// //   background: transparent;
// //   padding: 0;
// //   text-align: left;
// //   cursor: pointer;
// // }

// // .rank-row-button:hover .rank-head span {
// //   color: var(--text-primary);
// // }

// // .stage-popup-backdrop {
// //   position: fixed;
// //   inset: 0;
// //   z-index: 9999;
// //   background: rgba(0, 0, 0, 0.72);
// //   display: flex;
// //   align-items: center;
// //   justify-content: center;
// //   padding: 20px;
// // }

// // .stage-popup {
// //   width: min(860px, 96vw);
// //   max-height: 90vh;
// //   overflow-y: auto;
// //   background: var(--card-bg);
// //   border: 1px solid var(--border);
// //   border-radius: 8px;
// //   box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
// //   padding: 18px;
// // }

// // .stage-popup-header {
// //   display: flex;
// //   justify-content: space-between;
// //   gap: 12px;
// //   border-bottom: 1px solid var(--border);
// //   padding-bottom: 12px;
// //   margin-bottom: 14px;
// // }

// // .stage-popup-header span {
// //   font-size: 12px;
// //   font-weight: 800;
// //   color: var(--text-muted);
// //   text-transform: uppercase;
// //   letter-spacing: 0.08em;
// // }

// // .stage-popup-header h3 {
// //   margin: 5px 0 0;
// //   font-size: 22px;
// //   color: var(--text-primary);
// // }

// // .stage-popup-header button {
// //   width: 34px;
// //   height: 34px;
// //   border: 1px solid var(--border);
// //   background: var(--elevated-card);
// //   color: var(--text-primary);
// //   border-radius: 6px;
// //   cursor: pointer;
// //   font-size: 24px;
// //   line-height: 1;
// // }

// // .stage-popup-total {
// //   background: var(--elevated-card);
// //   border: 1px solid var(--border);
// //   border-left: 5px solid var(--status-nok);
// //   border-radius: 6px;
// //   padding: 14px;
// //   margin-bottom: 12px;
// // }

// // .stage-popup-total span {
// //   display: block;
// //   font-size: 12px;
// //   font-weight: 800;
// //   color: var(--text-muted);
// //   text-transform: uppercase;
// // }

// // .stage-popup-total strong {
// //   display: block;
// //   margin-top: 4px;
// //   font-size: 42px;
// //   line-height: 1;
// //   color: var(--text-primary);
// // }

// // .stage-popup-total p {
// //   margin: 8px 0 0;
// //   font-size: 13px;
// //   font-weight: 700;
// //   color: var(--text-secondary);
// // }

// // .stage-popup-count-grid {
// //   display: grid;
// //   grid-template-columns: repeat(4, minmax(130px, 1fr));
// //   gap: 8px;
// //   margin-bottom: 12px;
// // }

// // .stage-popup-count-box {
// //   background: var(--elevated-card);
// //   border: 1px solid var(--border);
// //   border-left: 4px solid var(--text-muted);
// //   border-radius: 6px;
// //   padding: 10px 12px;
// // }

// // .stage-popup-count-box span,
// // .stage-popup-info-box span {
// //   display: block;
// //   font-size: 11px;
// //   font-weight: 800;
// //   color: var(--text-muted);
// //   text-transform: uppercase;
// //   letter-spacing: 0.05em;
// //   margin-bottom: 4px;
// // }

// // .stage-popup-count-box strong {
// //   font-size: 26px;
// //   font-weight: 900;
// // }

// // .stage-popup-info-grid {
// //   display: grid;
// //   grid-template-columns: repeat(2, minmax(180px, 1fr));
// //   gap: 8px;
// // }

// // .stage-popup-info-box {
// //   background: var(--elevated-card);
// //   border: 1px solid var(--border);
// //   border-radius: 6px;
// //   padding: 10px 12px;
// // }

// // .stage-popup-info-box strong {
// //   font-size: 14px;
// //   color: var(--text-primary);
// // }
  

// //         @media (max-width: 1200px) {
// //           .top-layout, .row-two, .row-three {
// //             grid-template-columns: 1fr !important;
// //           }
// //           .chart-card, .search-card {
// //             height: auto;
// //             min-height: 340px;
// //           }
// //           .search-card {
// //             max-height: 520px;
// //           }
// //         }

// //         @media (max-width: 900px) {
// //           .metric-grid, .fpy-grid, .engine-grid {
// //             grid-template-columns: repeat(2, 1fr) !important;
// //           }
// //         }

// //         @media (max-width: 520px) {
// //           .metric-grid, .fpy-grid, .engine-grid {
// //             grid-template-columns: 1fr !important;
// //           }

// //           h1 { font-size: 18px; }

// //           .theme-toggle-button span:nth-child(2) {
// //             display: none;
// //           }
// //         }
// //       `}</style>

// //       <HeaderRow
// //         data={data}
// //         activeLine={activeLine}
// //         setActiveLine={setActiveLine}
// //         theme={theme}
// //         onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
// //       />

// //       <div className="row-two">
// //         <ProductionQualityChart
// //   data={data}
// //   mode={qualityMode}
// //   setMode={setQualityMode}
// //   shiftsList={shiftsList}
// //   selectedShiftNo={selectedShiftNo}
// //   setSelectedShiftNo={setSelectedShiftNo}
// //   currentShiftNo={liveShiftNo}
// // />
// //         <EngineSearchBox data={data} />
// //       </div>

// //       <div className="row-three">
// //         <TopListCard title="Top 5 Quality Issues" data={data.topIssues} icon={ShieldAlert} color="#ef4444" />
// //         <TopListCard
// //   title="Top 5 Quality Stages"
// //   data={data.topStages}
// //   icon={ClipboardCheck}
// //   color="#7c3aed"
// //   onItemClick={setSelectedTopStage}
// // />
// //         <ParetoCard data={data} />
// //       </div>
// //       <StageBreakdownPopup
// //   stage={selectedTopStage}
// //   onClose={() => setSelectedTopStage(null)}
// // />
// //     </main>
// //   );
// // }





// import React, { useEffect, useMemo, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   Bar,
//   BarChart,
//   CartesianGrid,
//   Cell,
//   Legend,
//   Line,
//   Pie,
//   PieChart,
//   ResponsiveContainer,
//   Tooltip,
//   XAxis,
//   YAxis,
//    ComposedChart,
// } from "recharts";
// import {
//   Activity,
//   AlertTriangle,
//   BarChart3,
//   CheckCircle2,
//   ClipboardCheck,
//   Factory,
//   Gauge,
//   Moon,
//   RadioTower,
//   Search,
//   ShieldAlert,
//   ShieldCheck,
//   Sun,
//   TimerReset,
//   Wrench,
//   Zap,
// } from "lucide-react";

// const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
// const THEME_STORAGE_KEY = "operatex-quality-dashboard-theme";

// const API_BASE_URL = "http://localhost:5003";
// const TRACEABILITY_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/traceability-data`;
// const HOURLY_PRODUCTION_SHIFT_API =
//   `${API_BASE_URL}/api/stage-flow/hourly-production-shift`;


//   const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

// async function fetchShiftsList() {
//   const response = await fetch(SHIFTS_API);

//   if (!response.ok) {
//     throw new Error(`Shifts API failed with ${response.status}`);
//   }

//   const payload = await response.json();

//   if (payload?.success === false) {
//     throw new Error(payload?.message || "Shifts API returned success=false");
//   }

//   return payload;
// }

// function mapShiftsList(payload) {
//   const rows = Array.isArray(payload)
//     ? payload
//     : payload?.data || payload?.shifts || [];

//   if (!Array.isArray(rows)) return [];

//   return rows
//     .map((row) => ({
//       shiftNo: toNumber(firstValue(row.shift_no, row.shiftNo), NaN),
//       label: row.shift_name || row.shiftName || `Shift ${row.shift_no}`,
//       startTime: row.shift_start_time || null,
//       endTime: row.shift_end_time || null,
//     }))
//     .filter((row) => Number.isFinite(row.shiftNo))
//     .sort((a, b) => a.shiftNo - b.shiftNo);
// }

// const LINE_API_CONFIG = {
//   engine: {
//     label: "Engine Line",
//     lineId: "f28ab265-e150-4e52-84fd-1e3ecf37ddbd",
//   },
//   frame: {
//     label: "Frame Line",
//     lineId: "0e099dea-1f39-4fc5-b451-ecec3336f0b0",
//   },
// };

// const EMPTY_SUMMARY = {
//   todayProduction: 0,
//   ok: 0,
//   nok: 0,
//   inlineRework: 0,
//   offlineRework: 0,
//   bypassStages: 0,
//   interlockedStages: 0,
//   fpy: 0,
//   ctqCompliance: 0,
//   rejectionRate: 0,
//   rejectionCount: 0,
//   reworkCount: 0,
// };

// const toNumber = (value, defaultValue = 0) => {
//   const n = Number(value);
//   return Number.isFinite(n) ? n : defaultValue;
// };

// const firstValue = (...values) => values.find((value) => value !== undefined && value !== null);

// function getShiftNoFromLabel(selectedShift) {
//   if (!selectedShift || selectedShift === "All") return undefined;

//   const match = String(selectedShift).match(/\d+/);
//   return match ? Number(match[0]) : undefined;
// }

// function createEmptyQualityData(activeLine, updatedAt = "No API data") {
//   return {
//     label: LINE_API_CONFIG[activeLine]?.label || "Quality Line",
//     updatedAt,
//     summary: { ...EMPTY_SUMMARY },
//     hourlyQuality: [],
//     engines: [],
//     topIssues: [],
//     topStages: [],
//     pareto: [],
//   };
// }

// const buildStageLabel = (stage) => {
//   if (!stage) return "-";
//   const code = stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "");
//   return [code, stage.stage_name].filter(Boolean).join(" ") || "-";
// };

// const getDisplayTime = (value) => {
//   if (!value) return "";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return "";
//   return d.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });
// };

// async function fetchTraceabilityDashboard({ lineId, shiftNo }) {
//   if (!lineId) {
//     throw new Error("line_id is missing for selected line");
//   }

//   const params = new URLSearchParams({ line_id: lineId });
//   if (shiftNo) {
//   params.set("shift_no", shiftNo);
// }
//   const response = await fetch(`${TRACEABILITY_DASHBOARD_API}?${params.toString()}`);

//   if (!response.ok) {
//     throw new Error(`Traceability API failed with ${response.status}`);
//   }

//   const payload = await response.json();

//   if (payload?.success === false) {
//     throw new Error(payload?.message || "Traceability API returned success=false");
//   }

//   return payload;
// }

// async function fetchHourlyProductionShift({ lineId, shiftNo }) {
//   if (!lineId) {
//     throw new Error("line_id is missing for hourly production API");
//   }

//   const params = new URLSearchParams({
//     line_id: lineId,
//   });

//   if (shiftNo) {
//     params.set("shift_no", shiftNo);
//   }

//   const response = await fetch(
//     `${HOURLY_PRODUCTION_SHIFT_API}?${params.toString()}`
//   );

//   if (!response.ok) {
//     throw new Error(`Hourly production API failed with ${response.status}`);
//   }

//   const payload = await response.json();

//   if (payload?.success === false) {
//     throw new Error(payload?.message || "Hourly production API returned success=false");
//   }

//   return payload;
// }


// function mapHourlyQuality(hourlyPayload) {
//   const rows = hourlyPayload?.data || [];
//   if (!Array.isArray(rows) || !rows.length) return [];

//   return rows.map((row) => ({
//     hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
//     production: toNumber(firstValue(row.actual, row.production)),
//     ok: toNumber(row.ok),
//     nok: toNumber(row.nok),
//     rework: toNumber(row.rework),
//     rejection: 0,
//   }));
// }

// // function mapEnginesFromStages(stages) {
// //   if (!Array.isArray(stages) || !stages.length) return [];

// //   const byEngine = new Map();

// //   stages.forEach((stage) => {
// //     const engineNo = stage.live_engine || stage.engine_no || stage.vin_no;
// //     if (!engineNo) return;

// //     if (!byEngine.has(engineNo)) byEngine.set(engineNo, []);
// //     byEngine.get(engineNo).push(stage);
// //   });

// //   return Array.from(byEngine.entries()).map(([engineNo, rows]) => {
// //     const sortedRows = [...rows].sort((a, b) => toNumber(a.stage_no) - toNumber(b.stage_no));
// //     const latest = sortedRows[sortedRows.length - 1];

// //     const nokStages = sortedRows
// //       .filter((stage) => toNumber(stage.nok) > 0 || String(stage.live_engine_status || "").toUpperCase() === "NOK")
// //       .map(buildStageLabel);

// //     const reworkStages = sortedRows
// //       .filter((stage) => toNumber(stage.rework) > 0)
// //       .map(buildStageLabel);

// //     const rejected = sortedRows.some(
// //       (stage) =>
// //         toNumber(stage.rejection) > 0 ||
// //         String(stage.live_engine_status || "").toUpperCase() === "REJECTED"
// //     );

// //     const hasNok = nokStages.length > 0;
// //     const hasRework = reworkStages.length > 0;
// //     const apiStatus = String(latest.live_engine_status || "")
// //       .replace(/_/g, " ")
// //       .trim();

// //     const status = rejected
// //       ? "REJECTED"
// //       : hasRework
// //       ? "REWORK"
// //       : hasNok
// //       ? "NOK"
// //       : apiStatus || "IN PROCESS";

// //     return {
// //       engineNo,
// //       model: [latest.model_code, latest.model_name].filter(Boolean).join(" - ") || "-",
// //       currentStage: buildStageLabel(latest),
// //       nokStages,
// //       reworkStages,
// //       rejected,
// //       status,
// //     };
// //   });
// // }


// function mapEnginesFromStages(stages, reworkRecords = []) {
//   const byEngine = new Map();

//   const normalizeKey = (value) => String(value || "").trim().toUpperCase();

//   // =========================
//   // 1. LIVE STAGE DATA
//   // =========================
//   if (Array.isArray(stages)) {
//     stages.forEach((stage) => {
//       const engineNo = stage.live_engine || stage.engine_no || stage.vin_no;
//       if (!engineNo) return;

//       const key = normalizeKey(engineNo);

//       if (!byEngine.has(key)) {
//         byEngine.set(key, {
//           engineNo,
//           model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
//           currentStage: buildStageLabel(stage),
//           nokStages: [],
//           reworkStages: [],
//           rejected: false,
//           status: "IN PROCESS",

//           reworkDone: false,
//           reworkStatus: "-",
//           reworkType: "-",
//           reworkRemarks: "-",
//           reworkDateTime: null,
//         });
//       }

//       const item = byEngine.get(key);

//       item.model =
//         item.model !== "-"
//           ? item.model
//           : [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-";

//       item.currentStage = buildStageLabel(stage);

//       const liveStatus = String(stage.live_engine_status || "").toUpperCase();

//       if (
//         toNumber(stage.nok) > 0 ||
//         liveStatus === "NOK" ||
//         liveStatus === "FAIL" ||
//         liveStatus === "FAILED"
//       ) {
//         const stageLabel = buildStageLabel(stage);
//         if (!item.nokStages.includes(stageLabel)) {
//           item.nokStages.push(stageLabel);
//         }
//       }

//       if (
//         toNumber(stage.rejection) > 0 ||
//         liveStatus === "REJECTED"
//       ) {
//         item.rejected = true;
//       }

//       const hasNok = item.nokStages.length > 0;

//       item.status = item.rejected
//         ? "REJECTED"
//         : hasNok
//         ? "NOK"
//         : String(stage.live_engine_status || "")
//             .replace(/_/g, " ")
//             .trim() || "IN PROCESS";
//     });
//   }

//   // =========================
//   // 2. REWORK RECORD DATA
//   // =========================
//   if (Array.isArray(reworkRecords)) {
//     reworkRecords.forEach((rw) => {
//       const engineNo = rw.engine_no || rw.vin_no;
//       if (!engineNo) return;

//       const key = normalizeKey(engineNo);

//       const stageLabel = rw.stage_code
//         ? `ST${String(rw.stage_code).replace(/^ST/i, "")}`
//         : "-";

//       if (!byEngine.has(key)) {
//         byEngine.set(key, {
//           engineNo,
//           model: rw.engine_model || rw.engine_sku || "-",
//           currentStage: stageLabel,
//           nokStages: [],
//           reworkStages: [],
//           rejected: false,
//           status: "REWORK",

//           reworkDone: true,
//           reworkStatus: rw.status || "-",
//           reworkType: rw.rework_type || "-",
//           reworkRemarks: rw.remarks || "-",
//           reworkDateTime: rw.rework_datetime || null,
//         });
//       }

//       const item = byEngine.get(key);

//       item.reworkDone = true;
//       item.reworkStatus = rw.status || "-";
//       item.reworkType = rw.rework_type || "-";
//       item.reworkRemarks = rw.remarks || "-";
//       item.reworkDateTime = rw.rework_datetime || null;

//       if (item.model === "-" || !item.model) {
//         item.model = rw.engine_model || rw.engine_sku || "-";
//       }

//       if (item.currentStage === "-" || !item.currentStage) {
//         item.currentStage = stageLabel;
//       }

//       if (stageLabel !== "-" && !item.reworkStages.includes(stageLabel)) {
//         item.reworkStages.push(stageLabel);
//       }

//       const status = String(rw.status || "").toUpperCase();

//       if (status === "COMPLETED") {
//         item.status = "REWORK DONE";
//         item.rejected = false;
//       } else if (status === "PENDING") {
//         item.status = "REWORK PENDING";
//       } else {
//         item.status = "REWORK";
//       }
//     });
//   }

//   return Array.from(byEngine.values());
// } 

// function mapTopStages(stages) {
//   if (!Array.isArray(stages) || !stages.length) return [];

//   return stages
//     .map((stage) => {
//       const nok = toNumber(stage.nok);
//       const rework = toNumber(stage.rework);
//       const rejection = toNumber(stage.rejection);

//       const bypass = toNumber(stage.bypass);
//       const interlock = toNumber(stage.interlock);
//       const ok = toNumber(stage.ok);
//       const sampleCount = toNumber(stage.sample_count);

//       const qualityIssueTotal = nok + rework + rejection;

//       return {
//         name: buildStageLabel(stage),
//         value: qualityIssueTotal,

//         nok,
//         rework,
//         rejection,
//         bypass,
//         interlock,
//         ok,
//         sampleCount,

//         stageCode: stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "-"),
//         stageName: stage.stage_name || "-",
//         stageType: stage.stage_type || "-",
//         operationName: stage.operation_name || "-",
//         liveEngine: stage.live_engine || stage.engine_no || stage.vin_no || "-",
//         model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
//         stageStatus: stage.stage_status || "-",
//         engineStatus: stage.live_engine_status || "-",
//         lastResultTime: stage.last_result_time || null,
//       };
//     })
//     .filter((row) => row.value > 0)
//     .sort((a, b) => b.value - a.value)
//     .slice(0, 5);
// }

// function mapRankList(rows) {
//   if (!Array.isArray(rows) || !rows.length) return [];

//   return rows
//     .map((row) => ({
//       name:
//         row.name ||
//         row.defect_name ||
//         row.loss_name ||
//         row.stage_name ||
//         row.stage_code ||
//         row.reason ||
//         row.category ||
//         "Unknown",
//       value: toNumber(firstValue(row.value, row.count, row.total, row.defect, row.loss, row.nok)),
//     }))
//     .filter((row) => row.value > 0)
//     .sort((a, b) => b.value - a.value)
//     .slice(0, 5);
// }

// function mapPareto(losses, defects) {
//   const lossRows = mapRankList(losses);
//   const defectRows = mapRankList(defects);

//   if (!lossRows.length && !defectRows.length) return [];

//   const names = new Set([...lossRows.map((row) => row.name), ...defectRows.map((row) => row.name)]);

//   return Array.from(names)
//     .map((name) => ({
//       name,
//       loss: lossRows.find((row) => row.name === name)?.value || 0,
//       defect: defectRows.find((row) => row.name === name)?.value || 0,
//     }))
//     .sort((a, b) => b.loss + b.defect - (a.loss + a.defect))
//     .slice(0, 5);
// }

// function buildQualityDataFromApi(apiData, activeLine, queryState = {}) {
//   if (queryState.isLoading && !apiData) {
//     return createEmptyQualityData(activeLine, "Loading API data...");
//   }

//   if (queryState.isError && !apiData) {
//     return createEmptyQualityData(activeLine, "API error");
//   }

//   if (!apiData?.success) {
//     return createEmptyQualityData(activeLine, "No API data");
//   }

//   const production = apiData.production || {};
//   const productionQuality = apiData.productionQuality || {};
//   const fpy = apiData.fpy || {};
//   const reworkSummary = apiData.reworkSummary || {};
//   const shift = apiData.shift || {};
//   const generatedAt = getDisplayTime(apiData.meta?.generated_at);
//   const shiftText = shift.shift_no ? `Shift ${shift.shift_no}` : "";
//   const liveText = shift.is_live === false ? "Shift Data" : "Live";

//   return {
//     label: apiData.line?.line_name || LINE_API_CONFIG[activeLine]?.label || "Quality Line",
//     updatedAt: `${liveText}${shiftText ? ` · ${shiftText}` : ""}${generatedAt ? ` · ${generatedAt}` : ""}`,
//     summary: {
//       todayProduction: toNumber(firstValue(production.actualToday, production.today)),
//       ok: toNumber(productionQuality.ok),
//       nok: toNumber(productionQuality.nok),
//       inlineRework: toNumber(firstValue(fpy.inlineRework, reworkSummary.inline)),
//       offlineRework: toNumber(firstValue(fpy.offlineRework, reworkSummary.offline)),
//       bypassStages: toNumber(firstValue(fpy.bypass, productionQuality.bypass)),
//       interlockedStages: toNumber(firstValue(fpy.interlock, productionQuality.interlock)),
//       fpy: toNumber(fpy.value),
//       ctqCompliance: toNumber(fpy.ctqCompliance),
//       rejectionRate: toNumber(fpy.rejectionRate),
//       rejectionCount: toNumber(fpy.rejectionCount),
//       reworkCount: toNumber(firstValue(reworkSummary.total, productionQuality.rework)),
//     },
//     hourlyQuality: [],
//     engines: mapEnginesFromStages(apiData.stages, reworkSummary.records),
//     topIssues: mapRankList(apiData.defects),
//     topStages: mapTopStages(apiData.stages),
//     pareto: mapPareto(apiData.losses, apiData.defects),
//   };
// }



// function fmtNum(v) {
//   return Number(v || 0).toLocaleString("en-IN");
// }

// function fmtPct(v) {
//   const n = Number(v || 0);
//   return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
// }

// function AnimatedCount({ value, suffix = "", decimals = 0, duration = 1800 }) {
//   const target = Number(String(value).replace(/[^\d.-]/g, "") || 0);
//   const [display, setDisplay] = useState(0);

//   useEffect(() => {
//     let raf;
//     const start = performance.now();

//     const tick = (now) => {
//       const p = Math.min((now - start) / duration, 1);
//       const eased = 1 - Math.pow(1 - p, 3);
//       setDisplay(target * eased);
//       if (p < 1) raf = requestAnimationFrame(tick);
//     };

//     raf = requestAnimationFrame(tick);
//     return () => cancelAnimationFrame(raf);
//   }, [target, duration]);

//   return (
//     <span>
//       {Number(display).toLocaleString("en-IN", {
//         minimumFractionDigits: decimals,
//         maximumFractionDigits: decimals,
//       })}
//       {suffix}
//     </span>
//   );
// }

// function Toggle({ activeLine, setActiveLine }) {
//   return (
//     <div className="segmented-control">
//       {["engine", "frame"].map((line) => (
//         <button
//           key={line}
//           type="button"
//           onClick={() => setActiveLine(line)}
//           className="segmented-control-button"
//           style={{
//             background: activeLine === line ? LINE_THEME[line] : "transparent",
//             color: activeLine === line ? "#ffffff" : "var(--text-muted)",
//           }}
//         >
//           {line === "engine" ? "ENGINE" : "FRAME"}
//         </button>
//       ))}
//     </div>
//   );
// }

// function ThemeToggle({ theme, onToggle }) {
//   const isDark = theme === "dark";
//   const Icon = isDark ? Moon : Sun;

//   return (
//     <button type="button" className="theme-toggle-button" onClick={onToggle}>
//       <Icon size={16} strokeWidth={2.2} />
//       <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
//       <span className="theme-toggle-track">
//         <span className="theme-toggle-thumb" />
//       </span>
//     </button>
//   );
// }

// function SectionHead({ title, right }) {
//   return (
//     <div className="section-head">
//       <h2>{title}</h2>
//       {right}
//     </div>
//   );
// }

// function ChartTooltip({ active, payload, label }) {
//   if (!active || !payload?.length) return null;

//   return (
//     <div className="chart-tooltip">
//       <div className="tooltip-label">Hour: {label}</div>
//       {payload.map((item) => (
//         <div key={item.dataKey} className="tooltip-row">
//           <span style={{ background: item.color }} />
//           {item.name}: <strong>{item.value}</strong>
//         </div>
//       ))}
//     </div>
//   );
// }

// function MetricTile({ label, value, icon: Icon, tone, suffix = "" }) {
//   return (
//     <div className="metric-tile" style={{ borderLeft: `4px solid ${tone}` }}>
//       <div className="metric-title">
//         <Icon size={20} color={tone} />
//         <span>{label}</span>
//       </div>
//       <div className="metric-value">
//         <AnimatedCount value={value} suffix={suffix} decimals={String(value).includes(".") ? 1 : 0} />
//       </div>
//     </div>
//   );
// }

// function FpyPanel({ data, activeLine }) {
//   const s = data.summary;
//   const accent = LINE_THEME[activeLine];

//   const rows = [
//     { label: "CTQ Compliance", value: fmtPct(s.ctqCompliance), color: "#16a34a" },
//     { label: "Rejection Rate", value: fmtPct(s.rejectionRate), color: "#ef4444" },
//     { label: "Rejection Count", value: fmtNum(s.rejectionCount), color: "#dc2626" },
//     { label: "Rework Count", value: fmtNum(s.reworkCount), color: "#f59e0b" },
//   ];

//   return (
//     <div className="fpy-panel" style={{ borderTop: `4px solid ${accent}` }}>
//       <div className="fpy-banner" style={{ background: accent }}>
//         <div>
//           <div className="fpy-line">{data.label.toUpperCase()}</div>
//           <div className="fpy-title">First Pass Yield</div>
//         </div>
//         <div className="fpy-value">
//           <AnimatedCount value={s.fpy} suffix="%" decimals={1} />
//         </div>
//       </div>

//       <div className="fpy-grid">
//         {rows.map((r) => (
//           <div key={r.label} className="fpy-row" style={{ borderLeft: `3px solid ${r.color}` }}>
//             <span>{r.label}</span>
//             <strong>{r.value}</strong>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function HeaderRow({ data, activeLine, setActiveLine, theme, onToggleTheme }) {
//   const s = data.summary;
//   const accent = LINE_THEME[activeLine];

//   const metrics = [
//     { label: "Production", value: s.todayProduction, icon: Factory, tone: "#ef4444" },
//     { label: "OK ", value: s.ok, icon: CheckCircle2, tone: "#16a34a" },
//     { label: "NOK", value: s.nok, icon: AlertTriangle, tone: "#dc2626" },
//     { label: "Inline Rework", value: s.inlineRework, icon: Wrench, tone: "#2563eb" },
//     { label: "Offline Rework", value: s.offlineRework, icon: TimerReset, tone: "#eab308" },
//     { label: "Bypass Stages (live)", value: s.bypassStages, icon: RadioTower, tone: "#f59e0b" },
//     { label: "Interlocked Stages (live)", value: s.interlockedStages, icon: ShieldAlert, tone: "#64748b" },
//   ];

//   return (
//     <section className="top-card" style={{ borderTop: `5px solid ${accent}` }}>
//       <div className="dashboard-header">
//         <div className="title-wrap">
//           <Factory size={28} color={accent} />
//           <h1>
//             Quality Dashboard
//             <span style={{ color: accent }}> | </span>
//             <span style={{ color: accent }}>{data.label.toUpperCase()}</span>
//           </h1>
//         </div>

//         <div className="header-actions">
//           <span className="live-badge">● {data.updatedAt}</span>
//           <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />
//           <ThemeToggle theme={theme} onToggle={onToggleTheme} />
//         </div>
//       </div>

//       <div className="top-layout">
//         <div className="metric-grid">
//           {metrics.map((m) => (
//             <MetricTile key={m.label} {...m} />
//           ))}
//         </div>
//         <FpyPanel data={data} activeLine={activeLine} />
//       </div>
//     </section>
//   );
// }

// function ProductionQualityChart({
//   data,
//   mode,
//   setMode,
//   shiftsList,
//   selectedShiftNo,
//   setSelectedShiftNo,
//   currentShiftNo,
//   shiftsLoading,
//   shiftsError,
//   shiftsErrorMessage,
// }) {
//   const chartData = data.hourlyQuality; // already scoped server-side

//   const secondKey = mode === "rejection" ? "rejection" : "rework";
//   const secondLabel = mode === "rejection" ? "Rejection" : "Rework";
//   const secondColor = mode === "rejection" ? "#ef4444" : "#eab308";

//   return (
//     <section className="theme-card chart-card">
//       <SectionHead
//         title={mode === "rejection" ? "Hourly Production & Rejection" : "Hourly Production & Rework"}
//         right={
//           <div className="chart-actions">
//             <div className="segmented-control">
//               {[
//                 ["rejection", "Rejection", "#ef4444"],
//                 ["rework", "Rework", "#eab308"],
//               ].map(([key, label, color]) => (
//                 <button
//                   key={key}
//                   type="button"
//                   className="segmented-control-button"
//                   onClick={() => setMode(key)}
//                   style={{
//                     background: mode === key ? color : "transparent",
//                     color: mode === key ? "#fff" : "var(--text-muted)",
//                   }}
//                 >
//                   {label}
//                 </button>
//               ))}
//             </div>

//          <select
//   value={selectedShiftNo ?? ""}
//   onChange={(e) => {
//     const value = e.target.value;
//     setSelectedShiftNo(value ? Number(value) : null);
//   }}
//   className="shift-select"
//   disabled={shiftsLoading || shiftsError || !shiftsList.length}
// >
//   {shiftsLoading && <option value="">Loading shifts...</option>}

//   {shiftsError && (
//     <option value="">
//       {shiftsErrorMessage || "Shift fetch failed"}
//     </option>
//   )}

//   {!shiftsLoading && !shiftsError && !shiftsList.length && (
//     <option value="">No shifts found</option>
//   )}

//   {!shiftsLoading &&
//     !shiftsError &&
//     shiftsList.map((s) => (
//       <option key={s.shiftNo} value={s.shiftNo}>
//         {s.label}
//         {s.shiftNo === currentShiftNo ? " (Current)" : ""}
//       </option>
//     ))}
// </select>
//           </div>
//         }
//       />

//       <div style={{ flex: 1, minHeight: 0 }}>
//         <ResponsiveContainer width="100%" height="100%">
//           <BarChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
//             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
//             <XAxis dataKey="hour" tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} />
//             <YAxis tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} allowDecimals={false} />
//             <Tooltip content={<ChartTooltip />} />
//             <Legend wrapperStyle={{ fontSize: 13, fontWeight: 700 }} />
//             <Bar name="Production" dataKey="production" fill="#1ec7f1" radius={[4, 4, 0, 0]} maxBarSize={34} />
//             <Bar name={secondLabel} dataKey={secondKey} fill={secondColor} radius={[4, 4, 0, 0]} maxBarSize={34} />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </section>
//   );
// }

// // CHANGE: EngineSearchBox — search input stays fixed at top, results scroll inside
// function EngineSearchBox({ data }) {
//   const [query, setQuery] = useState("");
//   const result = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return null;
//     return data.engines.find((e) => String(e.engineNo).toLowerCase().includes(q));
//   }, [query, data]);

//   return (
//     <section className="theme-card search-card">
//       <SectionHead title="Engine Quality Trace" right={<Search size={18} color="var(--text-muted)" />} />

//       {/* Search input — outside scroll area, always visible */}
//       <div className="search-box">
//         <Search size={18} />
//         <input
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           placeholder="Search engine / VIN..."
//         />
//       </div>

//       {/* CHANGE: all result states wrapped in scrollable div */}
//       <div className="search-results-scroll">
//         {!query && (
//           <div className="empty-state">
//             Search engine number to view current stage, NOK stages, rework stages, model and rejection status.
//           </div>
//         )}

//         {query && !result && (
//           <div className="empty-state danger">No matching engine found.</div>
//         )}

//         {result && (
//           <div className="engine-result">
//             <div className="engine-main">
//               <span>Engine / VIN</span>
//               <strong>{result.engineNo}</strong>
//             </div>

//             <div className="engine-grid">
//   <Info label="Model" value={result.model} />
//   <Info label="Current Stage" value={result.currentStage} />

//   <Info
//     label="Rejected"
//     value={result.rejected ? "YES" : "NO"}
//     danger={result.rejected}
//   />

//   <Info
//     label="Status"
//     value={result.status}
//     danger={
//       result.status === "REJECTED" ||
//       result.status === "NOK" ||
//       result.status === "REWORK PENDING"
//     }
//   />

//   <Info
//     label="Rework Done"
//     value={result.reworkDone ? "YES" : "NO"}
//   />

//   <Info
//     label="Rework Status"
//     value={result.reworkStatus || "-"}
//     danger={result.reworkStatus === "PENDING"}
//   />

//   <Info
//     label="Rework Type"
//     value={result.reworkType || "-"}
//   />
// </div>

//             <ListBlock title="NOK Stages" items={result.nokStages} danger />
//             <ListBlock title="Rework Stages" items={result.reworkStages} />

//             {result.reworkDone && (
//   <div className="rework-detail-box">
//     <div>
//       <span>Remarks</span>
//       <strong>{result.reworkRemarks || "-"}</strong>
//     </div>

//     <div>
//       <span>Rework Date Time</span>
//       <strong>
//         {result.reworkDateTime
//           ? new Date(result.reworkDateTime).toLocaleString("en-IN")
//           : "-"}
//       </strong>
//     </div>
//   </div>
// )}
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }

// function Info({ label, value, danger }) {
//   return (
//     <div className="info-box" style={{ borderLeftColor: danger ? "var(--status-nok)" : "var(--status-ok)" }}>
//       <span>{label}</span>
//       <strong style={{ color: danger ? "var(--status-nok)" : "var(--text-primary)" }}>{value}</strong>
//     </div>
//   );
// }

// function ListBlock({ title, items, danger }) {
//   return (
//     <div className="list-block">
//       <div className="list-title">{title}</div>
//       {items.length ? (
//         items.map((item) => (
//           <div key={item} className="list-item" style={{ color: danger ? "var(--status-nok)" : "var(--text-secondary)" }}>
//             {item}
//           </div>
//         ))
//       ) : (
//         <div className="list-item muted">None</div>
//       )}
//     </div>
//   );
// }

// function TopListCard({ title, data, icon: Icon, color, onItemClick }) {
//   const rows = Array.isArray(data) ? data : [];
//   const max = Math.max(...rows.map((x) => x.value), 1);

//   return (
//     <section className="theme-card list-card">
//       <SectionHead title={title} right={<Icon size={18} color={color} />} />

//       <div className={rows.length ? "rank-list" : "rank-list rank-list-blank"}>
//         {rows.map((item, index) => {
//           const content = (
//             <>
//               <div className="rank-head">
//                 <span>
//                   {index + 1}. {item.name}
//                 </span>
//                 <strong>{item.value}</strong>
//               </div>

//               <div className="rank-track">
//                 <div
//                   style={{
//                     width: `${(item.value / max) * 100}%`,
//                     background: color,
//                   }}
//                 />
//               </div>
//             </>
//           );

//           if (onItemClick) {
//             return (
//               <button
//                 key={item.name}
//                 type="button"
//                 className="rank-row rank-row-button"
//                 onClick={() => onItemClick(item)}
//               >
//                 {content}
//               </button>
//             );
//           }

//           return (
//             <div key={item.name} className="rank-row">
//               {content}
//             </div>
//           );
//         })}
//       </div>
//     </section>
//   );
// }

// function ParetoAnimatedBarShape(props) {
//   const { x, y, width, height, payload, fill } = props;
//   const renderProgress = Math.max(Number(payload.renderProgress || 0), 0.035);
//   const barProgress = Math.max(0, Math.min(1, Number(payload.barProgress || 0)));

//   const actualHeight = height / renderProgress;
//   const bottomY = y + height;
//   const trackY = bottomY - actualHeight;
//   const fillHeight = actualHeight * barProgress;
//   const fillY = bottomY - fillHeight;

//   return (
//     <g>
//       <rect x={x} y={trackY} width={width} height={actualHeight} rx={4} ry={4} fill={payload.trackFill} />
//       {fillHeight > 0.4 && (
//         <rect x={x} y={fillY} width={width} height={fillHeight} rx={4} ry={4} fill={fill} />
//       )}
//     </g>
//   );
// }

// function ParetoCard({ data, activeLine }) {
//   const [mode, setMode] = useState("losses");
//   const [animationProgress, setAnimationProgress] = useState(0);
//   const pauseRef = React.useRef(false);

//   const countLabel = activeLine === "frame" ? "VIN Count" : "EIN Count";

//   const source = useMemo(() => {
//     const pareto = Array.isArray(data?.pareto) ? data.pareto : [];

//     return mode === "losses"
//       ? pareto.map((item) => ({
//           name: item.name,
//           value: Number(item.loss || 0),
//         }))
//       : pareto.map((item) => ({
//           name: item.name,
//           value: Number(item.defect || 0),
//         }));
//   }, [data?.pareto, mode]);

//   const chartTheme =
//     mode === "losses"
//       ? {
//           bar: "#1ec7f1",
//           track: "rgba(30,199,241,0.12)",
//           line: "#ef4444",
//           hover: "rgba(30,199,241,0.08)",
//         }
//       : {
//           bar: "#f59e0b",
//           track: "rgba(245,158,11,0.12)",
//           line: "#ef4444",
//           hover: "rgba(245,158,11,0.08)",
//         };

//   const total =
//     source.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1;

//   const maxValue = Math.max(
//     ...source.map((item) => Number(item.value || 0)),
//     1
//   );

//   const leftAxisMax = Math.ceil(maxValue * 1.2);

//   const smoothStep = (value) => {
//     const t = Math.max(0, Math.min(1, value));
//     return t * t * (3 - 2 * t);
//   };

//   const paretoData = useMemo(() => {
//     let running = 0;

//     return source.map((item, index) => {
//       const actualValue = Number(item.value || 0);
//       running += actualValue;

//       const actualCumulative = Number(((running / total) * 100).toFixed(1));

//       const startDelay = index * 0.13;
//       const barProgress = smoothStep((animationProgress - startDelay) / 0.3);
//       const lineProgress = smoothStep(
//         (animationProgress - startDelay - 0.08) / 0.3
//       );

//       const renderProgress = Math.max(barProgress, 0.035);

//       return {
//         ...item,

//         // animated bar value
//         value: Number((actualValue * renderProgress).toFixed(2)),

//         // original count value for tooltip
//         actualValue,

//         // animated cumulative value for line
//         cumulative: Number((actualCumulative * lineProgress).toFixed(1)),

//         // original cumulative value for tooltip
//         actualCumulative,

//         barProgress,
//         renderProgress,
//         trackFill: chartTheme.track,
//       };
//     });
//   }, [source, total, animationProgress, chartTheme.track]);

//   useEffect(() => {
//     setAnimationProgress(0);

//     let frameId;
//     let startFrame;
//     let lastTime = performance.now();
//     let elapsed = 0;

//     const ANIMATION_DURATION = 3600;
//     const HOLD_DURATION = 3000;

//     const animate = (currentTime) => {
//       const delta = currentTime - lastTime;
//       lastTime = currentTime;

//       if (!pauseRef.current) {
//         elapsed += delta;

//         if (elapsed <= ANIMATION_DURATION) {
//           setAnimationProgress(elapsed / ANIMATION_DURATION);
//         } else if (elapsed <= ANIMATION_DURATION + HOLD_DURATION) {
//           setAnimationProgress(1);
//         } else {
//           elapsed = 0;
//           setAnimationProgress(0);
//         }
//       }

//       frameId = requestAnimationFrame(animate);
//     };

//     startFrame = requestAnimationFrame(() => {
//       frameId = requestAnimationFrame(animate);
//     });

//     return () => {
//       cancelAnimationFrame(startFrame);
//       cancelAnimationFrame(frameId);
//     };
//   }, [mode, data]);

//   return (
//     <section
//       className="theme-card pareto-card"
//       onMouseEnter={() => {
//         pauseRef.current = true;
//       }}
//       onMouseLeave={() => {
//         pauseRef.current = false;
//       }}
//     >
//       <SectionHead
//         title={mode === "losses" ? "Top Losses (Pareto)" : "Top Defects (Pareto)"}
//         right={
//           <div className="segmented-control">
//             {[
//               ["losses", "#1ec7f1"],
//               ["defects", "#f59e0b"],
//             ].map(([m, col]) => (
//               <button
//                 key={m}
//                 type="button"
//                 onClick={() => {
//                   pauseRef.current = false;
//                   setMode(m);
//                 }}
//                 className="segmented-control-button"
//                 style={{
//                   background: mode === m ? col : "transparent",
//                   color: mode === m ? "#fff" : "var(--text-muted)",
//                 }}
//               >
//                 {m}
//               </button>
//             ))}
//           </div>
//         }
//       />

//       <ResponsiveContainer width="100%" height={245}>
//         <ComposedChart
//           data={paretoData}
//           margin={{ top: 12, right: 22, left: -18, bottom: -10 }}
//         >
//           <CartesianGrid
//             strokeDasharray="3 3"
//             vertical={false}
//             stroke="var(--chart-grid)"
//           />

//           <XAxis
//             dataKey="name"
//             tick={{
//               fontSize: 12,
//               fill: "var(--chart-text)",
//               fontWeight: 700,
//             }}
//             axisLine={false}
//             tickLine={false}
//             interval={0}
//             height={48}
//           />

//           <YAxis
//             yAxisId="left"
//             domain={[0, leftAxisMax]}
//             tick={{ fontSize: 12, fill: "var(--text-muted)" }}
//             axisLine={false}
//             tickLine={false}
//           />

//           <YAxis
//             yAxisId="right"
//             orientation="right"
//             domain={[0, 100]}
//             tickFormatter={(v) => `${v}%`}
//             tick={{ fontSize: 12, fill: "var(--text-muted)" }}
//             axisLine={false}
//             tickLine={false}
//           />

//           <Tooltip
//             cursor={{ fill: chartTheme.hover }}
//             formatter={(value, name, props) => {
//               const row = props?.payload;

//               if (name === countLabel) {
//   return [row?.actualValue ?? value, countLabel];
// }

//               if (name === "Cumulative") {
//                 return [`${row?.actualCumulative ?? value}%`, "Cumulative"];
//               }

//               return [value, name];
//             }}
//             contentStyle={{
//               borderRadius: 6,
//               border: "1px solid var(--tooltip-border)",
//               background: "var(--tooltip-bg)",
//               color: "var(--tooltip-text)",
//               fontSize: 12,
//               boxShadow: "var(--shadow-card)",
//             }}
//           />

//           <Bar
//             yAxisId="left"
//             dataKey="value"
//               name={countLabel} 
//             fill={chartTheme.bar}
//             radius={[4, 4, 0, 0]}
//             isAnimationActive={false}
//             shape={<ParetoAnimatedBarShape />}
//           />

//           <Line
//             yAxisId="right"
//             type="monotone"
//             dataKey="cumulative"
//             name="Cumulative"
//             stroke={chartTheme.line}
//             strokeWidth={3}
//             dot={{
//               r: 3,
//               strokeWidth: 2,
//               fill: "var(--card-bg)",
//               stroke: chartTheme.line,
//             }}
//             activeDot={{
//               r: 5,
//               strokeWidth: 2,
//               fill: "var(--card-bg)",
//               stroke: chartTheme.line,
//             }}
//             isAnimationActive={false}
//           />

//           <Legend
//             verticalAlign="bottom"
//             height={18}
//             iconType="circle"
//             wrapperStyle={{
//               fontSize: 12,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//             }}
//           />
//         </ComposedChart>
//       </ResponsiveContainer>
//     </section>
//   );
// }


// function StageBreakdownPopup({ stage, onClose }) {
//   if (!stage) return null;

//   const countRows = [
//     { label: "NOK", value: stage.nok, tone: "var(--status-nok)" },
//     { label: "Rejection", value: stage.rejection, tone: "var(--status-nok)" },
//     { label: "Rework", value: stage.rework, tone: "var(--status-warning)" },
//     { label: "Bypass", value: stage.bypass, tone: "var(--status-bypass)" },
//     { label: "Interlock", value: stage.interlock, tone: "var(--text-muted)" },
//     { label: "OK", value: stage.ok, tone: "var(--status-ok)" },
//     { label: "Sample Count", value: stage.sampleCount, tone: "#1ec7f1" },
//   ];

//   const infoRows = [
//     { label: "Stage Code", value: stage.stageCode },
//     { label: "Stage Name", value: stage.stageName },
//     { label: "Stage Type", value: stage.stageType },
//     { label: "Operation", value: stage.operationName },
//     { label: "Live Engine / VIN", value: stage.liveEngine },
//     { label: "Model", value: stage.model },
//     { label: "Stage Status", value: stage.stageStatus },
//     { label: "Engine Status", value: stage.engineStatus },
//   ];

//   return (
//     <div className="stage-popup-backdrop" onClick={onClose}>
//       <div className="stage-popup" onClick={(e) => e.stopPropagation()}>
//         <div className="stage-popup-header">
//           <div>
//             <span>Top 5 Quality Stage Breakdown</span>
//             <h3>{stage.name}</h3>
//           </div>

//           <button type="button" onClick={onClose}>
//             ×
//           </button>
//         </div>

//         <div className="stage-popup-total">
//           <span>Why this stage is in Top 5</span>
//           <strong>{stage.value}</strong>
//           <p>Quality issue count = NOK + Rejection + Rework</p>
//         </div>

//         <div className="stage-popup-count-grid">
//           {countRows.map((row) => (
//             <div
//               key={row.label}
//               className="stage-popup-count-box"
//               style={{ borderLeftColor: row.tone }}
//             >
//               <span>{row.label}</span>
//               <strong style={{ color: row.tone }}>{fmtNum(row.value)}</strong>
//             </div>
//           ))}
//         </div>

//         <div className="stage-popup-info-grid">
//           {infoRows.map((row) => (
//             <div key={row.label} className="stage-popup-info-box">
//               <span>{row.label}</span>
//               <strong>{row.value || "-"}</strong>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


// export default function QualityDashboard() {
//   const [activeLine, setActiveLine] = useState("engine");
//   const [qualityMode, setQualityMode] = useState("rework");

//   const [selectedTopStage, setSelectedTopStage] = useState(null);


//   // null = "not resolved yet" — backend will pick the current live shift
// const [selectedShiftNo, setSelectedShiftNo] = useState(null);
// const [liveShiftNo, setLiveShiftNo] = useState(null);
// const [hasAutoSelectedShift, setHasAutoSelectedShift] = useState(false);

// const {
//   data: shiftsApiData,
//   isLoading: shiftsLoading,
//   isError: shiftsError,
//   error: shiftsErrorObj,
// } = useQuery({
//   queryKey: ["shifts-list"],
//   queryFn: fetchShiftsList,
//   staleTime: 5 * 60 * 1000,
//   refetchOnWindowFocus: false,
// });

// const shiftsList = useMemo(
//   () => mapShiftsList(shiftsApiData),
//   [shiftsApiData]
// );

// const activeLineId = LINE_API_CONFIG[activeLine]?.lineId;

// const {
//   data: hourlyProductionApiData,
//   isLoading: isHourlyProductionLoading,
//   isError: isHourlyProductionError,
// } = useQuery({
//   queryKey: ["hourly-production-shift", activeLineId, selectedShiftNo],
//   queryFn: () => fetchHourlyProductionShift({ lineId: activeLineId, shiftNo: selectedShiftNo }),
//   enabled: Boolean(activeLineId),
//   refetchInterval: 10000,
//   refetchOnWindowFocus: false,
// });

// // Lock the dropdown onto whatever shift the backend resolves as "current"
// // the first time we see it — and keep tracking which one is live.
// useEffect(() => {
//   const shift = hourlyProductionApiData?.shift;
//   if (!shift?.shift_no) return;

//   if (shift.is_live) {
//     setLiveShiftNo(shift.shift_no);
//   }

//   if (!hasAutoSelectedShift) {
//     setSelectedShiftNo(shift.shift_no);
//     setHasAutoSelectedShift(true);
//   }
// }, [hourlyProductionApiData, hasAutoSelectedShift]);

//   const [theme, setTheme] = useState(() => {
//     if (typeof window === "undefined") return "dark";
//     const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
//     return saved === "light" || saved === "dark" ? saved : "dark";
//   });


// const {
//   data: traceabilityApiData,
//   isLoading: isTraceabilityLoading,
//   isError: isTraceabilityError,
// } = useQuery({
//   queryKey: ["quality-dashboard", activeLineId, selectedShiftNo],
//   queryFn: () =>
//     fetchTraceabilityDashboard({
//       lineId: activeLineId,
//       shiftNo: selectedShiftNo,
//     }),
//   enabled: Boolean(activeLineId),
//   refetchInterval: 10000,
//   refetchOnWindowFocus: false,
// });


// const data = useMemo(() => {
//   const baseData = buildQualityDataFromApi(traceabilityApiData, activeLine, {
//     isLoading: isTraceabilityLoading,
//     isError: isTraceabilityError,
//   });

//   const hourlyQuality = mapHourlyQuality(hourlyProductionApiData);

//   return {
//     ...baseData,
//     hourlyQuality,
//   };
// }, [
//   traceabilityApiData,
//   activeLine,
//   isTraceabilityLoading,
//   isTraceabilityError,
//   hourlyProductionApiData,
// ]);

//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     window.localStorage.setItem(THEME_STORAGE_KEY, theme);
//     document.documentElement.setAttribute("data-operatex-quality-theme", theme);
//   }, [theme]);

//   return (
//     <main
//       className="quality-dashboard"
//       data-theme={theme}
//       style={{
//         minHeight: "100vh",
//         background: "var(--main-bg)",
//         padding: "10px 14px 40px",
//         fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
//       }}
//     >
//       <style>{`
//         * { box-sizing: border-box; }

//         .quality-dashboard {
//           --main-bg: #0b1220;
//           --card-bg: #172033;
//           --elevated-card: #1e293b;
//           --border: rgba(255,255,255,0.08);
//           --text-primary: #f8fafc;
//           --text-secondary: #cbd5e1;
//           --text-muted: #94a3b8;
//           --status-ok: #10b981;
//           --status-nok: #ef4444;
//           --status-warning: #f59e0b;
//           --status-bypass: #8b5cf6;
//           --status-ok-soft: rgba(16,185,129,0.12);
//           --status-nok-soft: rgba(239,68,68,0.12);
//           --status-ok-border: rgba(16,185,129,0.34);
//           --status-nok-border: rgba(239,68,68,0.34);
//           --chart-grid: rgba(148,163,184,0.16);
//           --chart-text: #cbd5e1;
//           --tooltip-bg: #111827;
//           --tooltip-text: #ffffff;
//           --tooltip-muted: #94a3b8;
//           --tooltip-border: rgba(255,255,255,0.12);
//           --input-bg: #111827;
//           --input-border: rgba(255,255,255,0.14);
//           --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
//         }

//         .quality-dashboard[data-theme="light"] {
//           --main-bg: #eef1f6;
//           --card-bg: #ffffff;
//           --elevated-card: #f8fafc;
//           --border: #dde3ec;
//           --text-primary: #0f172a;
//           --text-secondary: #475569;
//           --text-muted: #64748b;
//           --status-ok: #16a34a;
//           --status-nok: #dc2626;
//           --status-warning: #f59e0b;
//           --status-bypass: #7c3aed;
//           --status-ok-soft: #ecfdf5;
//           --status-nok-soft: #fef2f2;
//           --status-ok-border: #a7f3d0;
//           --status-nok-border: #fecaca;
//           --chart-grid: #e8edf4;
//           --chart-text: #475569;
//           --tooltip-bg: #1e293b;
//           --tooltip-text: #ffffff;
//           --tooltip-muted: #94a3b8;
//           --tooltip-border: #334155;
//           --input-bg: #f8fafc;
//           --input-border: #cbd5e1;
//           --shadow-card: none;
//         }

//         .top-card, .theme-card {
//           background: var(--card-bg);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           box-shadow: var(--shadow-card);
//         }

//         .top-card {
//           padding: 14px 16px;
//           margin-bottom: 10px;
//         }

//         .dashboard-header {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           border-bottom: 1px solid var(--border);
//           padding-bottom: 12px;
//           margin-bottom: 14px;
//           flex-wrap: wrap;
//           gap: 10px;
//         }

//         .title-wrap, .header-actions, .chart-actions {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           flex-wrap: wrap;
//         }

//         h1 {
//           margin: 0;
//           font-size: 22px;
//           font-weight: 900;
//           color: var(--text-primary);
//           letter-spacing: 0.06em;
//           text-transform: uppercase;
//         }

//         .section-head {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           margin-bottom: 12px;
//           gap: 10px;
//           flex-shrink: 0;
//         }

//         .section-head h2 {
//           margin: 0;
//           font-size: 18px;
//           font-weight: 700;
//           color: var(--text-primary);
//           letter-spacing: 0.03em;
//           text-transform: uppercase;
//         }

//         .live-badge {
//           font-size: 13px;
//           font-weight: 700;
//           color: var(--status-ok);
//           background: var(--status-ok-soft);
//           border: 1px solid var(--status-ok-border);
//           border-radius: 4px;
//           padding: 5px 12px;
//         }

//         .segmented-control {
//           display: inline-flex;
//           background: var(--elevated-card);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           padding: 3px;
//           gap: 3px;
//         }

//         .segmented-control-button {
//           padding: 6px 18px;
//           border: none;
//           border-radius: 4px;
//           cursor: pointer;
//           font-size: 14px;
//           font-weight: 700;
//           letter-spacing: 0.05em;
//           transition: all 0.15s ease;
//         }

//         .theme-toggle-button {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           border: 1px solid var(--border);
//           background: var(--elevated-card);
//           color: var(--text-primary);
//           border-radius: 6px;
//           padding: 6px 10px;
//           cursor: pointer;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .theme-toggle-track {
//           width: 32px;
//           height: 16px;
//           border-radius: 999px;
//           background: var(--main-bg);
//           border: 1px solid var(--border);
//           position: relative;
//         }

//         .theme-toggle-thumb {
//           position: absolute;
//           top: 2px;
//           left: 2px;
//           width: 10px;
//           height: 10px;
//           border-radius: 50%;
//           background: var(--text-primary);
//           transition: transform 0.2s ease;
//         }

//         .quality-dashboard[data-theme="dark"] .theme-toggle-thumb {
//           transform: translateX(15px);
//         }

//         .top-layout {
//           display: grid;
//           grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
//           gap: 12px;
//         }

//         .metric-grid {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(130px, 1fr));
//           gap: 8px;
//         }

//         .metric-tile {
//           background: var(--card-bg);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           padding: 14px 16px;
//           min-height: 100px;
//         }

//         .metric-title {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 8px;
//         }

//         .metric-title span {
//           font-size: 13px;
//           font-weight: 700;
//           color: var(--text-muted);
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         .metric-value {
//           font-size: 38px;
//           font-weight: 800;
//           color: var(--text-primary);
//           line-height: 1;
//           letter-spacing: -0.02em;
//         }

//         .fpy-panel {
//           background: var(--card-bg);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           padding: 12px;
//         }

//         .fpy-banner {
//           border-radius: 4px;
//           padding: 14px 16px;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 10px;
//         }

//         .fpy-line {
//           font-size: 11px;
//           font-weight: 700;
//           color: rgba(255,255,255,0.75);
//           letter-spacing: 0.1em;
//           text-transform: uppercase;
//         }

//         .fpy-title {
//           font-size: 17px;
//           font-weight: 800;
//           color: #ffffff;
//           margin-top: 4px;
//           letter-spacing: 0.05em;
//         }

//         .fpy-value {
//           font-size: 42px;
//           font-weight: 900;
//           color: #ffffff;
//           line-height: 1;
//         }

//         .fpy-grid {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 8px;
//         }

//         .fpy-row {
//           background: var(--elevated-card);
//           border: 1px solid var(--border);
//           border-radius: 5px;
//           padding: 10px 12px;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//         }

//         .fpy-row span {
//           font-size: 13px;
//           font-weight: 700;
//           color: var(--text-secondary);
//           text-transform: uppercase;
//         }

//         .fpy-row strong {
//           font-size: 21px;
//           color: var(--text-primary);
//         }

//         .row-two {
//           display: grid;
//           grid-template-columns: 8fr 4fr;
//           gap: 10px;
//           margin-bottom: 10px;
//         }

//         .row-three {
//           display: grid;
//           grid-template-columns: 3.5fr 3.5fr 5fr;
//           gap: 10px;
//         }

//         /* CHANGED: chart-card — taller fixed height, flex column so chart fills it */
//         .chart-card {
//           padding: 14px 16px;
//           height: 420px;
//           display: flex;
//           flex-direction: column;
//         }

//         /* CHANGED: search-card — same fixed height, overflow hidden, flex column */
//         .search-card {
//           padding: 14px 16px;
//           height: 420px;
//           display: flex;
//           flex-direction: column;
//           overflow: hidden;
//         }

//         /* NEW: scrollable area inside search card */
//         .search-results-scroll {
//           flex: 1;
//           overflow-y: auto;
//           overflow-x: hidden;
//           min-height: 0;
//           scrollbar-width: thin;
//           scrollbar-color: var(--border) transparent;
//         }

//         .search-results-scroll::-webkit-scrollbar {
//           width: 5px;
//         }

//         .search-results-scroll::-webkit-scrollbar-thumb {
//           background: var(--border);
//           border-radius: 4px;
//         }

//         .search-results-scroll::-webkit-scrollbar-track {
//           background: transparent;
//         }

//         .list-card, .pareto-card {
//           padding: 14px 16px;
//           min-height: 300px;
//         }

//         .shift-select, .search-box input {
//           border: 1px solid var(--input-border);
//           background: var(--input-bg);
//           color: var(--text-primary);
//           border-radius: 5px;
//           font-size: 14px;
//           font-weight: 700;
//         }

//         .shift-select {
//           padding: 6px 10px;
//           cursor: pointer;
//         }

//         .search-box {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           background: var(--elevated-card);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           padding: 10px 12px;
//           color: var(--text-muted);
//           flex-shrink: 0;
//         }

//         .search-box input {
//           width: 100%;
//           outline: none;
//           border: none;
//           background: transparent;
//         }

//         .empty-state {
//           margin-top: 10px;
//           background: var(--elevated-card);
//           border: 1px solid var(--border);
//           border-radius: 6px;
//           padding: 12px 14px;
//           color: var(--text-muted);
//           font-weight: 700;
//           line-height: 1.5;
//           font-size: 13px;
//         }

//         .empty-state.danger {
//           color: var(--status-nok);
//           background: var(--status-nok-soft);
//           border-color: var(--status-nok-border);
//         }

//         .engine-result { margin-top: 10px; display: grid; gap: 8px; }

//         .engine-main, .info-box, .list-block {
//           background: var(--elevated-card);
//           border: 1px solid var(--border);
//           border-radius: 5px;
//           padding: 8px 12px;
//         }

//         .engine-main span, .info-box span, .list-title {
//           display: block;
//           font-size: 11px;
//           font-weight: 700;
//           color: var(--text-muted);
//           text-transform: uppercase;
//           letter-spacing: 0.05em;
//           margin-bottom: 3px;
//         }

//         .engine-main strong {
//           font-size: 18px;
//           color: var(--text-primary);
//         }

//         .engine-grid {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 6px;
//         }

//         .info-box {
//           border-left: 4px solid var(--status-ok);
//         }

//         .info-box strong {
//           font-size: 13px;
//           font-weight: 900;
//         }

//         .list-item {
//           font-size: 13px;
//           font-weight: 800;
//           padding: 3px 0;
//         }

//         .list-item.muted {
//           color: var(--text-muted);
//         }

//         .rank-list {
//           display: grid;
//           gap: 12px;
//         }

//         .rank-head {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           color: var(--text-secondary);
//           font-size: 14px;
//           font-weight: 800;
//           margin-bottom: 5px;
//         }

//         .rank-head strong {
//           color: var(--text-primary);
//           font-size: 18px;
//         }

//         .rank-track {
//           height: 9px;
//           border-radius: 999px;
//           background: var(--elevated-card);
//           overflow: hidden;
//           border: 1px solid var(--border);
//         }

//         .rank-track div {
//           height: 100%;
//           border-radius: 999px;
//         }

//         .chart-tooltip {
//           background: var(--tooltip-bg);
//           color: var(--tooltip-text);
//           border-radius: 6px;
//           padding: 10px 14px;
//           font-size: 13px;
//           font-weight: 600;
//           border: 1px solid var(--tooltip-border);
//           box-shadow: var(--shadow-card);
//         }

//         .tooltip-label {
//           color: var(--tooltip-muted);
//           margin-bottom: 6px;
//           font-size: 12px;
//         }

//         .tooltip-row {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 3px;
//         }

//         .tooltip-row span {
//           width: 10px;
//           height: 10px;
//           border-radius: 50%;
//           flex-shrink: 0;
//         }

//         .recharts-wrapper text {
//           font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
//         }

//         .recharts-legend-item-text {
//           color: var(--text-secondary) !important;
//         }

//         .rank-list-blank {
//   min-height: 220px;
// }

// .rank-row-button {
//   width: 100%;
//   display: block;
//   border: none;
//   background: transparent;
//   padding: 0;
//   text-align: left;
//   cursor: pointer;
// }

// .rank-row-button:hover .rank-head span {
//   color: var(--text-primary);
// }

// .stage-popup-backdrop {
//   position: fixed;
//   inset: 0;
//   z-index: 9999;
//   background: rgba(0, 0, 0, 0.72);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   padding: 20px;
// }

// .stage-popup {
//   width: min(860px, 96vw);
//   max-height: 90vh;
//   overflow-y: auto;
//   background: var(--card-bg);
//   border: 1px solid var(--border);
//   border-radius: 8px;
//   box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
//   padding: 18px;
// }

// .stage-popup-header {
//   display: flex;
//   justify-content: space-between;
//   gap: 12px;
//   border-bottom: 1px solid var(--border);
//   padding-bottom: 12px;
//   margin-bottom: 14px;
// }

// .stage-popup-header span {
//   font-size: 12px;
//   font-weight: 800;
//   color: var(--text-muted);
//   text-transform: uppercase;
//   letter-spacing: 0.08em;
// }

// .stage-popup-header h3 {
//   margin: 5px 0 0;
//   font-size: 22px;
//   color: var(--text-primary);
// }

// .stage-popup-header button {
//   width: 34px;
//   height: 34px;
//   border: 1px solid var(--border);
//   background: var(--elevated-card);
//   color: var(--text-primary);
//   border-radius: 6px;
//   cursor: pointer;
//   font-size: 24px;
//   line-height: 1;
// }

// .stage-popup-total {
//   background: var(--elevated-card);
//   border: 1px solid var(--border);
//   border-left: 5px solid var(--status-nok);
//   border-radius: 6px;
//   padding: 14px;
//   margin-bottom: 12px;
// }

// .stage-popup-total span {
//   display: block;
//   font-size: 12px;
//   font-weight: 800;
//   color: var(--text-muted);
//   text-transform: uppercase;
// }

// .stage-popup-total strong {
//   display: block;
//   margin-top: 4px;
//   font-size: 42px;
//   line-height: 1;
//   color: var(--text-primary);
// }

// .stage-popup-total p {
//   margin: 8px 0 0;
//   font-size: 13px;
//   font-weight: 700;
//   color: var(--text-secondary);
// }

// .stage-popup-count-grid {
//   display: grid;
//   grid-template-columns: repeat(4, minmax(130px, 1fr));
//   gap: 8px;
//   margin-bottom: 12px;
// }

// .stage-popup-count-box {
//   background: var(--elevated-card);
//   border: 1px solid var(--border);
//   border-left: 4px solid var(--text-muted);
//   border-radius: 6px;
//   padding: 10px 12px;
// }

// .stage-popup-count-box span,
// .stage-popup-info-box span {
//   display: block;
//   font-size: 11px;
//   font-weight: 800;
//   color: var(--text-muted);
//   text-transform: uppercase;
//   letter-spacing: 0.05em;
//   margin-bottom: 4px;
// }

// .stage-popup-count-box strong {
//   font-size: 26px;
//   font-weight: 900;
// }

// .stage-popup-info-grid {
//   display: grid;
//   grid-template-columns: repeat(2, minmax(180px, 1fr));
//   gap: 8px;
// }

// .stage-popup-info-box {
//   background: var(--elevated-card);
//   border: 1px solid var(--border);
//   border-radius: 6px;
//   padding: 10px 12px;
// }

// .stage-popup-info-box strong {
//   font-size: 14px;
//   color: var(--text-primary);
// }

// .rework-detail-box {
//   margin-top: 12px;
//   padding: 12px;
//   border-radius: 6px;
//   border: 1px solid var(--border);
//   background: var(--elevated-card);
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 12px;
// }

// .rework-detail-box div {
//   display: flex;
//   flex-direction: column;
//   gap: 4px;
// }

// .rework-detail-box span {
//   font-size: 12px;
//   font-weight: 700;
//   color: var(--text-muted);
//   text-transform: uppercase;
// }

// .rework-detail-box strong {
//   font-size: 13px;
//   font-weight: 700;
//   color: var(--text-primary);
//   word-break: break-word;
// }
  

//         @media (max-width: 1200px) {
//           .top-layout, .row-two, .row-three {
//             grid-template-columns: 1fr !important;
//           }
//           .chart-card, .search-card {
//             height: auto;
//             min-height: 340px;
//           }
//           .search-card {
//             max-height: 520px;
//           }
//         }

//         @media (max-width: 900px) {
//           .metric-grid, .fpy-grid, .engine-grid {
//             grid-template-columns: repeat(2, 1fr) !important;
//           }
//         }

//         @media (max-width: 520px) {
//           .metric-grid, .fpy-grid, .engine-grid {
//             grid-template-columns: 1fr !important;
//           }

//           h1 { font-size: 18px; }

//           .theme-toggle-button span:nth-child(2) {
//             display: none;
//           }
//         }
//       `}</style>

//       <HeaderRow
//         data={data}
//         activeLine={activeLine}
//         setActiveLine={setActiveLine}
//         theme={theme}
//         onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
//       />

//       <div className="row-two">
// <ProductionQualityChart
//   data={data}
//   mode={qualityMode}
//   setMode={setQualityMode}
//   shiftsList={shiftsList}
//   selectedShiftNo={selectedShiftNo}
//   setSelectedShiftNo={setSelectedShiftNo}
//   currentShiftNo={liveShiftNo}
//   shiftsLoading={shiftsLoading}
//   shiftsError={shiftsError}
//   shiftsErrorMessage={shiftsErrorObj?.message}
// />
//         <EngineSearchBox data={data} />
//       </div>

//       <div className="row-three">
//         <TopListCard title="Top 5 Quality Issues" data={data.topIssues} icon={ShieldAlert} color="#ef4444" />
//         <TopListCard
//   title="Top 5 Quality Stages"
//   data={data.topStages}
//   icon={ClipboardCheck}
//   color="#7c3aed"
//   onItemClick={setSelectedTopStage}
// />
//         <ParetoCard data={data} activeLine={activeLine} />
//       </div>
//       <StageBreakdownPopup
//   stage={selectedTopStage}
//   onClose={() => setSelectedTopStage(null)}
// />
//     </main>
//   );
// }






import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
   ComposedChart,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  ArrowLeft,
  Gauge,
  Moon,
  RadioTower,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  TimerReset,
    TrendingUp,
  Wrench,
  Zap,
} from "lucide-react";

const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";

const API_BASE_URL = "http://localhost:5003";
const TRACEABILITY_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/traceability-data`;
const HOURLY_PRODUCTION_SHIFT_API =
  `${API_BASE_URL}/api/stage-flow/hourly-production-shift`;


  const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

async function fetchShiftsList() {
  const response = await fetch(SHIFTS_API);

  if (!response.ok) {
    throw new Error(`Shifts API failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload?.success === false) {
    throw new Error(payload?.message || "Shifts API returned success=false");
  }

  return payload;
}

function mapShiftsList(payload) {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data || payload?.shifts || [];

  if (!Array.isArray(rows)) return [];

  return rows
    .map((row) => ({
      shiftNo: toNumber(firstValue(row.shift_no, row.shiftNo), NaN),
      label: row.shift_name || row.shiftName || `Shift ${row.shift_no}`,
      startTime: row.shift_start_time || null,
      endTime: row.shift_end_time || null,
    }))
    .filter((row) => Number.isFinite(row.shiftNo))
    .sort((a, b) => a.shiftNo - b.shiftNo);
}

const LINE_API_CONFIG = {
  engine: {
    label: "Engine Line",
    lineId: "f28ab265-e150-4e52-84fd-1e3ecf37ddbd",
  },
  frame: {
    label: "Frame Line",
    lineId: "0e099dea-1f39-4fc5-b451-ecec3336f0b0",
  },
};

const EMPTY_SUMMARY = {
  todayProduction: 0,
  ok: 0,
  nok: 0,
  inlineRework: 0,
  offlineRework: 0,
  bypassStages: 0,
  interlockedStages: 0,
  fpy: 0,
  ctqCompliance: 0,
  rejectionRate: 0,
  rejectionCount: 0,
  reworkCount: 0,
};

const toNumber = (value, defaultValue = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : defaultValue;
};

const firstValue = (...values) => values.find((value) => value !== undefined && value !== null);

function getShiftNoFromLabel(selectedShift) {
  if (!selectedShift || selectedShift === "All") return undefined;

  const match = String(selectedShift).match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

function createEmptyQualityData(activeLine, updatedAt = "No API data") {
  return {
    label: LINE_API_CONFIG[activeLine]?.label || "Quality Line",
    updatedAt,
    summary: { ...EMPTY_SUMMARY },
     efficiency: {
      ole: 0,
      availability: 0,
      performance: 0,
      quality: 0,
      lastMonthOle: 0,
    },
    hourlyQuality: [],
    engines: [],
    topIssues: [],
    topStages: [],
    ctqStages: [],   
    pareto: [],
  };
}

const buildStageLabel = (stage) => {
  if (!stage) return "-";
  const code = stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "");
  return [code, stage.stage_name].filter(Boolean).join(" ") || "-";
};

const getDisplayTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

async function fetchTraceabilityDashboard({ lineId }) {
  if (!lineId) {
    throw new Error("line_id is missing for selected line");
  }

  // Shift is intentionally not passed here.
  // The hourly chart has its own separate shift filter.
  const params = new URLSearchParams({
    line_id: lineId,
  });

  const response = await fetch(
    `${TRACEABILITY_DASHBOARD_API}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Traceability API failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload?.success === false) {
    throw new Error(
      payload?.message || "Traceability API returned success=false"
    );
  }

  return payload;
}

async function fetchHourlyProductionShift({ lineId, shiftNo }) {
  if (!lineId) {
    throw new Error("line_id is missing for hourly production API");
  }

  const params = new URLSearchParams({
    line_id: lineId,
  });

  if (shiftNo) {
    params.set("shift_no", shiftNo);
  }

  const response = await fetch(
    `${HOURLY_PRODUCTION_SHIFT_API}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Hourly production API failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload?.success === false) {
    throw new Error(payload?.message || "Hourly production API returned success=false");
  }

  return payload;
}


function mapHourlyQuality(hourlyPayload) {
  const rows = hourlyPayload?.data || [];
  if (!Array.isArray(rows) || !rows.length) return [];

  return rows.map((row) => ({
    hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
    production: toNumber(firstValue(row.actual, row.production)),
    ok: toNumber(row.ok),
    nok: toNumber(row.nok),
    rework: toNumber(row.rework),
    rejection: 0,
  }));
}

// function mapEnginesFromStages(stages) {
//   if (!Array.isArray(stages) || !stages.length) return [];

//   const byEngine = new Map();

//   stages.forEach((stage) => {
//     const engineNo = stage.live_engine || stage.engine_no || stage.vin_no;
//     if (!engineNo) return;

//     if (!byEngine.has(engineNo)) byEngine.set(engineNo, []);
//     byEngine.get(engineNo).push(stage);
//   });

//   return Array.from(byEngine.entries()).map(([engineNo, rows]) => {
//     const sortedRows = [...rows].sort((a, b) => toNumber(a.stage_no) - toNumber(b.stage_no));
//     const latest = sortedRows[sortedRows.length - 1];

//     const nokStages = sortedRows
//       .filter((stage) => toNumber(stage.nok) > 0 || String(stage.live_engine_status || "").toUpperCase() === "NOK")
//       .map(buildStageLabel);

//     const reworkStages = sortedRows
//       .filter((stage) => toNumber(stage.rework) > 0)
//       .map(buildStageLabel);

//     const rejected = sortedRows.some(
//       (stage) =>
//         toNumber(stage.rejection) > 0 ||
//         String(stage.live_engine_status || "").toUpperCase() === "REJECTED"
//     );

//     const hasNok = nokStages.length > 0;
//     const hasRework = reworkStages.length > 0;
//     const apiStatus = String(latest.live_engine_status || "")
//       .replace(/_/g, " ")
//       .trim();

//     const status = rejected
//       ? "REJECTED"
//       : hasRework
//       ? "REWORK"
//       : hasNok
//       ? "NOK"
//       : apiStatus || "IN PROCESS";

//     return {
//       engineNo,
//       model: [latest.model_code, latest.model_name].filter(Boolean).join(" - ") || "-",
//       currentStage: buildStageLabel(latest),
//       nokStages,
//       reworkStages,
//       rejected,
//       status,
//     };
//   });
// }


function mapEnginesFromStages(stages, reworkRecords = []) {
  const byEngine = new Map();

  const normalizeKey = (value) => String(value || "").trim().toUpperCase();

  // =========================
  // 1. LIVE STAGE DATA
  // =========================
  if (Array.isArray(stages)) {
    stages.forEach((stage) => {
      const engineNo = stage.live_engine || stage.engine_no || stage.vin_no;
      if (!engineNo) return;

      const key = normalizeKey(engineNo);

      if (!byEngine.has(key)) {
        byEngine.set(key, {
          engineNo,
          model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
          currentStage: buildStageLabel(stage),
          nokStages: [],
          reworkStages: [],
          rejected: false,
          status: "IN PROCESS",

          reworkDone: false,
          reworkStatus: "-",
          reworkType: "-",
          reworkRemarks: "-",
          reworkDateTime: null,
        });
      }

      const item = byEngine.get(key);

      item.model =
        item.model !== "-"
          ? item.model
          : [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-";

      item.currentStage = buildStageLabel(stage);

      const liveStatus = String(stage.live_engine_status || "").toUpperCase();

      if (
        toNumber(stage.nok) > 0 ||
        liveStatus === "NOK" ||
        liveStatus === "FAIL" ||
        liveStatus === "FAILED"
      ) {
        const stageLabel = buildStageLabel(stage);
        if (!item.nokStages.includes(stageLabel)) {
          item.nokStages.push(stageLabel);
        }
      }

      if (
        toNumber(stage.rejection) > 0 ||
        liveStatus === "REJECTED"
      ) {
        item.rejected = true;
      }

      const hasNok = item.nokStages.length > 0;

      item.status = item.rejected
        ? "REJECTED"
        : hasNok
        ? "NOK"
        : String(stage.live_engine_status || "")
            .replace(/_/g, " ")
            .trim() || "IN PROCESS";
    });
  }

  // =========================
  // 2. REWORK RECORD DATA
  // =========================
  if (Array.isArray(reworkRecords)) {
    reworkRecords.forEach((rw) => {
      const engineNo = rw.engine_no || rw.vin_no;
      if (!engineNo) return;

      const key = normalizeKey(engineNo);

      const stageLabel = rw.stage_code
        ? `ST${String(rw.stage_code).replace(/^ST/i, "")}`
        : "-";

      if (!byEngine.has(key)) {
        byEngine.set(key, {
          engineNo,
          model: rw.engine_model || rw.engine_sku || "-",
          currentStage: stageLabel,
          nokStages: [],
          reworkStages: [],
          rejected: false,
          status: "REWORK",

          reworkDone: true,
          reworkStatus: rw.status || "-",
          reworkType: rw.rework_type || "-",
          reworkRemarks: rw.remarks || "-",
          reworkDateTime: rw.rework_datetime || null,
        });
      }

      const item = byEngine.get(key);

      item.reworkDone = true;
      item.reworkStatus = rw.status || "-";
      item.reworkType = rw.rework_type || "-";
      item.reworkRemarks = rw.remarks || "-";
      item.reworkDateTime = rw.rework_datetime || null;

      if (item.model === "-" || !item.model) {
        item.model = rw.engine_model || rw.engine_sku || "-";
      }

      if (item.currentStage === "-" || !item.currentStage) {
        item.currentStage = stageLabel;
      }

      if (stageLabel !== "-" && !item.reworkStages.includes(stageLabel)) {
        item.reworkStages.push(stageLabel);
      }

      const status = String(rw.status || "").toUpperCase();

      if (status === "COMPLETED") {
        item.status = "REWORK DONE";
        item.rejected = false;
      } else if (status === "PENDING") {
        item.status = "REWORK PENDING";
      } else {
        item.status = "REWORK";
      }
    });
  }

  return Array.from(byEngine.values());
} 

function mapTopStages(stages) {
  if (!Array.isArray(stages) || !stages.length) return [];

  return stages
    .map((stage) => {
      const nok = toNumber(stage.nok);
      const rework = toNumber(stage.rework);
      const rejection = toNumber(stage.rejection);

      const bypass = toNumber(stage.bypass);
      const interlock = toNumber(stage.interlock);
      const ok = toNumber(stage.ok);
      const sampleCount = toNumber(stage.sample_count);

      const qualityIssueTotal = nok + rework + rejection;

      return {
        name: buildStageLabel(stage),
        value: qualityIssueTotal,

        nok,
        rework,
        rejection,
        bypass,
        interlock,
        ok,
        sampleCount,

        stageCode: stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "-"),
        stageName: stage.stage_name || "-",
        stageType: stage.stage_type || "-",
        operationName: stage.operation_name || "-",
        liveEngine: stage.live_engine || stage.engine_no || stage.vin_no || "-",
        model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
        stageStatus: stage.stage_status || "-",
        engineStatus: stage.live_engine_status || "-",
        lastResultTime: stage.last_result_time || null,
      };
    })
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}


function mapCtqStages(stages) {
  if (!Array.isArray(stages) || !stages.length) return [];

  return stages
    .filter((stage) => stage.is_ctq === true)
    .map((stage) => {
      const nok = toNumber(stage.nok);
      const rework = toNumber(stage.rework);
      const rejection = toNumber(stage.rejection);
      const bypass = toNumber(stage.bypass);
      const interlock = toNumber(stage.interlock);
      const ok = toNumber(stage.ok);
      const sampleCount = toNumber(stage.sample_count);

      const qualityIssueTotal = nok + rework + rejection;

      return {
        name: buildStageLabel(stage),
        value: qualityIssueTotal,

        nok,
        rework,
        rejection,
        bypass,
        interlock,
        ok,
        sampleCount,

        stageCode: stage.stage_code || (stage.stage_no ? `ST${stage.stage_no}` : "-"),
        stageName: stage.stage_name || "-",
        stageType: stage.stage_type || "-",
        operationName: stage.operation_name || "-",
        liveEngine: stage.live_engine || stage.engine_no || stage.vin_no || "-",
        model: [stage.model_code, stage.model_name].filter(Boolean).join(" - ") || "-",
        stageStatus: stage.stage_status || "-",
        engineStatus: stage.live_engine_status || "-",
        lastResultTime: stage.last_result_time || null,
      };
    })
    .sort((a, b) => b.value - a.value);
}

function mapRankList(rows) {
  if (!Array.isArray(rows) || !rows.length) {
    return [];
  }

  return rows
    .map((row) => ({
      id:
        row.defect_id ||
        row.loss_id ||
        null,

      code:
        row.defect_code ||
        row.loss_code ||
        null,

      name:
        row.name ||
        row.defect_name ||
        row.loss_name ||
        row.stage_name ||
        row.stage_code ||
        row.reason ||
        row.category ||
        "Unknown",

      category:
        row.category ||
        null,

      value: toNumber(
        firstValue(
          row.value,
          row.count,
          row.total,
          row.defect,
          row.loss,
          row.nok
        )
      ),

      details: Array.isArray(row.details)
        ? row.details
        : [],
    }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

function mapPareto(losses, defects) {
  const lossRows = mapRankList(losses);
  const defectRows = mapRankList(defects);

  if (!lossRows.length && !defectRows.length) {
    return [];
  }

  const names = new Set([
    ...lossRows.map((row) => row.name),
    ...defectRows.map((row) => row.name),
  ]);

  return Array.from(names)
    .map((name) => {
      const lossRow =
        lossRows.find((row) => row.name === name);

      const defectRow =
        defectRows.find((row) => row.name === name);

      return {
        name,

        loss: lossRow?.value || 0,
        lossId: lossRow?.id || null,
        lossCode: lossRow?.code || null,
        lossCategory: lossRow?.category || null,
        lossDetails: lossRow?.details || [],

        defect: defectRow?.value || 0,
        defectId: defectRow?.id || null,
        defectCode: defectRow?.code || null,
        defectCategory: defectRow?.category || null,
        defectDetails: defectRow?.details || [],
      };
    })
    .sort(
      (a, b) =>
        b.loss +
        b.defect -
        (a.loss + a.defect)
    )
    .slice(0, 5);
}

function buildQualityDataFromApi(apiData, activeLine, queryState = {}) {
  if (queryState.isLoading && !apiData) {
    return createEmptyQualityData(activeLine, "Loading API data...");
  }

  if (queryState.isError && !apiData) {
    return createEmptyQualityData(activeLine, "API error");
  }

  if (!apiData?.success) {
    return createEmptyQualityData(activeLine, "No API data");
  }

  const production = apiData.production || {};
  const productionQuality = apiData.productionQuality || {};
  const efficiency = apiData.efficiency || {};
  const fpy = apiData.fpy || {};
  const reworkSummary = apiData.reworkSummary || {};
  const shift = apiData.shift || {};
  const generatedAt = getDisplayTime(apiData.meta?.generated_at);
  const shiftText = shift.shift_no ? `Shift ${shift.shift_no}` : "";
  const liveText = shift.is_live === false ? "Shift Data" : "Live";

  return {
      label: apiData.line?.line_name || LINE_API_CONFIG[activeLine]?.label || "Quality Line",
    updatedAt: `${liveText}${shiftText ? ` · ${shiftText}` : ""}${generatedAt ? ` · ${generatedAt}` : ""}`,
    efficiency: {
  ole: toNumber(
    firstValue(
      efficiency.ole,
      efficiency.OLE
    )
  ),

  availability: toNumber(
    firstValue(
      efficiency.availability,
      efficiency.availability_percentage
    )
  ),

  performance: toNumber(
    firstValue(
      efficiency.performance,
      efficiency.performance_percentage
    )
  ),

  quality: toNumber(
    firstValue(
      efficiency.quality,
      efficiency.quality_percentage
    )
  ),

  lastMonthOle: toNumber(
    firstValue(
      efficiency.lastMonthOle,
      efficiency.last_month_ole
    )
  ),
},
    summary: {
      todayProduction: toNumber(firstValue(production.actualToday, production.today)),
      ok: toNumber(productionQuality.ok),
      nok: toNumber(productionQuality.nok),
      inlineRework: toNumber(firstValue(fpy.inlineRework, reworkSummary.inline)),
      offlineRework: toNumber(firstValue(fpy.offlineRework, reworkSummary.offline)),
      bypassStages: toNumber(firstValue(fpy.bypass, productionQuality.bypass)),
      interlockedStages: toNumber(firstValue(fpy.interlock, productionQuality.interlock)),
      fpy: toNumber(fpy.value),
      ctqCompliance: toNumber(fpy.ctqCompliance),
      rejectionRate: toNumber(fpy.rejectionRate),
      rejectionCount: toNumber(fpy.rejectionCount),
      reworkCount: toNumber(firstValue(reworkSummary.total, productionQuality.rework)),
    },
       hourlyQuality: [],
    engines: mapEnginesFromStages(apiData.stages, reworkSummary.records),
    topIssues: mapRankList(apiData.defects),
    topStages: mapTopStages(apiData.stages),
    ctqStages: mapCtqStages(apiData.stages),   // ADD THIS
    pareto: mapPareto(apiData.losses, apiData.defects),
  };
}



function fmtNum(v) {
  return Number(v || 0).toLocaleString("en-IN");
}

function fmtPct(v) {
  const n = Number(v || 0);
  return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
}

function AnimatedCount({ value, suffix = "", decimals = 0, duration = 1800 }) {
  const target = Number(String(value).replace(/[^\d.-]/g, "") || 0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return (
    <span>
      {Number(display).toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

function Toggle({ activeLine, setActiveLine }) {
  return (
    <div className="segmented-control">
      {["engine", "frame"].map((line) => (
        <button
          key={line}
          type="button"
          onClick={() => setActiveLine(line)}
          className="segmented-control-button"
          style={{
            background: activeLine === line ? LINE_THEME[line] : "transparent",
            color: activeLine === line ? "#ffffff" : "var(--text-muted)",
          }}
        >
          {line === "engine" ? "ENGINE" : "FRAME"}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";
  const Icon = isDark ? Moon : Sun;

  return (
    <button type="button" className="theme-toggle-button" onClick={onToggle}>
      <Icon size={16} strokeWidth={2.2} />
      <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb" />
      </span>
    </button>
  );
}

function SectionHead({ title, right }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {right}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">Hour: {label}</div>
      {payload.map((item) => (
        <div key={item.dataKey} className="tooltip-row">
          <span style={{ background: item.color }} />
          {item.name}: <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

function MetricTile({ label, value, icon: Icon, tone, suffix = "" }) {
  return (
    <div className="metric-tile" style={{ borderLeft: `4px solid ${tone}` }}>
      <div className="metric-title">
        <Icon size={20} color={tone} />
        <span>{label}</span>
      </div>
      <div className="metric-value">
        <AnimatedCount value={value} suffix={suffix} decimals={String(value).includes(".") ? 1 : 0} />
      </div>
    </div>
  );
}

function FpyPanel({ data, activeLine }) {
  const s = data.summary;
  const accent = LINE_THEME[activeLine];

  const rows = [
    { label: "CTQ Compliance", value: fmtPct(s.ctqCompliance), color: "#16a34a" },
    { label: "Rejection Rate", value: fmtPct(s.rejectionRate), color: "#ef4444" },
    { label: "Rejection Count", value: fmtNum(s.rejectionCount), color: "#dc2626" },
    { label: "Rework Count", value: fmtNum(s.reworkCount), color: "#f59e0b" },
  ];

  return (
    <div className="fpy-panel" style={{ borderTop: `4px solid ${accent}` }}>
      <div className="fpy-banner" style={{ background: accent }}>
        <div>
          <div className="fpy-line">{data.label.toUpperCase()}</div>
          <div className="fpy-title">First Pass Yield</div>
        </div>
        <div className="fpy-value">
          <AnimatedCount value={s.fpy} suffix="%" decimals={1} />
        </div>
      </div>

      <div className="fpy-grid">
        {rows.map((r) => (
          <div key={r.label} className="fpy-row" style={{ borderLeft: `3px solid ${r.color}` }}>
            <span>{r.label}</span>
            <strong>{r.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeaderRow({ data, activeLine, setActiveLine, theme, onToggleTheme }) {
  const navigate = useNavigate();
  const s = data.summary;
  const accent = LINE_THEME[activeLine];

  const metrics = [
    { label: "Production", value: s.todayProduction, icon: Factory, tone: "#ef4444" },
    { label: "OK ", value: s.ok, icon: CheckCircle2, tone: "#16a34a" },
    { label: "NOK", value: s.nok, icon: AlertTriangle, tone: "#dc2626" },
    { label: "Inline Rework", value: s.inlineRework, icon: Wrench, tone: "#2563eb" },
    { label: "Offline Rework", value: s.offlineRework, icon: TimerReset, tone: "#eab308" },
    { label: "Bypass Stages (live)", value: s.bypassStages, icon: RadioTower, tone: "#f59e0b" },
    { label: "Interlocked Stages (live)", value: s.interlockedStages, icon: ShieldAlert, tone: "#64748b" },
  ];

  return (
    <section className="top-card" style={{ borderTop: `5px solid ${accent}` }}>
      <div className="dashboard-header">
        <div className="title-wrap">
  <button
    type="button"
    onClick={() => navigate("/dashboard")}
    title="Back to Dashboard"
    aria-label="Back to Dashboard"
    style={{
      width: 38,
      height: 38,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 6,
      border: "1px solid var(--border)",
      background: "var(--elevated-card)",
      color: "var(--text-primary)",
      cursor: "pointer",
      flexShrink: 0,
    }}
  >
    <ArrowLeft size={22} strokeWidth={2.5} />
  </button>

  <Factory size={28} color={accent} />
          <h1>
            Quality Dashboard
            <span style={{ color: accent }}> | </span>
            <span style={{ color: accent }}>{data.label.toUpperCase()}</span>
          </h1>
        </div>

        <div className="header-actions">
          <span className="live-badge">● {data.updatedAt}</span>
          <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />
          {/* <ThemeToggle theme={theme} onToggle={onToggleTheme} /> */}
        </div>
      </div>

      <div className="top-layout">
        <div className="metric-grid">
          {metrics.map((m) => (
            <MetricTile key={m.label} {...m} />
          ))}
        </div>
        <FpyPanel data={data} activeLine={activeLine} />
      </div>
    </section>
  );
}

function ProductionQualityChart({
  data,
  mode,
  setMode,
  shiftsList,
  selectedShiftNo,
  setSelectedShiftNo,
  currentShiftNo,
  shiftsLoading,
  shiftsError,
  shiftsErrorMessage,
}) {
  const chartData = data.hourlyQuality; // already scoped server-side

  const secondKey = mode === "rejection" ? "rejection" : "rework";
  const secondLabel = mode === "rejection" ? "Rejection" : "Rework";
  const secondColor = mode === "rejection" ? "#ef4444" : "#eab308";

  return (
    <section className="theme-card chart-card">
      <SectionHead
        title={mode === "rejection" ? "Hourly Production & Rejection" : "Hourly Production & Rework"}
        right={
          <div className="chart-actions">
            <div className="segmented-control">
              {[
                ["rejection", "Rejection", "#ef4444"],
                ["rework", "Rework", "#eab308"],
              ].map(([key, label, color]) => (
                <button
                  key={key}
                  type="button"
                  className="segmented-control-button"
                  onClick={() => setMode(key)}
                  style={{
                    background: mode === key ? color : "transparent",
                    color: mode === key ? "#fff" : "var(--text-muted)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

         <select
  value={selectedShiftNo ?? ""}
  onChange={(e) => {
    const value = e.target.value;
    setSelectedShiftNo(value ? Number(value) : null);
  }}
  className="shift-select"
  disabled={shiftsLoading || shiftsError || !shiftsList.length}
>
  {shiftsLoading && <option value="">Loading shifts...</option>}

  {shiftsError && (
    <option value="">
      {shiftsErrorMessage || "Shift fetch failed"}
    </option>
  )}

  {!shiftsLoading && !shiftsError && !shiftsList.length && (
    <option value="">No shifts found</option>
  )}

  {!shiftsLoading &&
    !shiftsError &&
    shiftsList.map((s) => (
      <option key={s.shiftNo} value={s.shiftNo}>
        {s.label}
        {s.shiftNo === currentShiftNo ? " (Current)" : ""}
      </option>
    ))}
</select>
          </div>
        }
      />

      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="hour" tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 13, fontWeight: 700, fill: "var(--chart-text)" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 13, fontWeight: 700 }} />
            <Bar name="Production" dataKey="production" fill="#1ec7f1" radius={[4, 4, 0, 0]} maxBarSize={34} />
            <Bar name={secondLabel} dataKey={secondKey} fill={secondColor} radius={[4, 4, 0, 0]} maxBarSize={34} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}



function OleCard({
  data,
  activeLine,
}) {
  const efficiency = data.efficiency || {};
  const accent =
    LINE_THEME[activeLine] || "#037e94";

  const metrics = [
    {
      label: "Availability",
      value: efficiency.availability,
      tone: "#2563eb",
      icon: TimerReset,
    },
    {
      label: "Performance",
      value: efficiency.performance,
      tone: "#f59e0b",
      icon: Gauge,
    },
    {
      label: "Quality",
      value: efficiency.quality,
      tone: "#16a34a",
      icon: ShieldCheck,
    },
    {
      label: "Last Month OLE",
      value: efficiency.lastMonthOle,
      tone: "#7c3aed",
      icon: BarChart3,
    },
  ];

  return (
    <section className="theme-card ole-card">
      <SectionHead
        title="Overall Line Efficiency"
        right={
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 10px",
              borderRadius: 5,
              background:
                "var(--elevated-card)",
              border:
                "1px solid var(--border)",
              color:
                "var(--text-secondary)",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            <TrendingUp
              size={15}
              color={accent}
            />

            {data.label}
          </span>
        }
      />

      <div
  className="ole-main-banner"
  style={{
    background: accent,
  }}
>
        <div>
          <span className="ole-banner-label">
            Current OLE
          </span>

          <strong className="ole-banner-title">
            Overall Line Efficiency
          </strong>

          <span className="ole-banner-subtitle">
            Availability × Performance ×
            Quality
          </span>
        </div>

        <div className="ole-main-value">
          <AnimatedCount
            value={efficiency.ole}
            suffix="%"
            decimals={1}
          />
        </div>
      </div>

      <div className="ole-metric-grid">
        {metrics.map(
          ({
            label,
            value,
            tone,
            icon: Icon,
          }) => (
            <div
              key={label}
              className="ole-metric-box"
              style={{
                borderLeftColor: tone,
              }}
            >
              <div className="ole-metric-label">
                <Icon
                  size={18}
                  color={tone}
                />

                <span>{label}</span>
              </div>

              <strong>
                <AnimatedCount
                  value={value}
                  suffix="%"
                  decimals={1}
                />
              </strong>
            </div>
          )
        )}
      </div>
    </section>
  );
}


// CHANGE: EngineSearchBox — search input stays fixed at top, results scroll inside
function EngineSearchBox({
  data,
  compact = false,
}) {
  const [query, setQuery] = useState("");
  const result = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return data.engines.find((e) => String(e.engineNo).toLowerCase().includes(q));
  }, [query, data]);

  return (
   <section
  className={`theme-card search-card ${
    compact ? "search-card-compact" : ""
  }`}
>
      <SectionHead title="Engine Quality Trace" right={<Search size={18} color="var(--text-muted)" />} />

      {/* Search input — outside scroll area, always visible */}
      <div className="search-box">
        <Search size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search engine / VIN..."
        />
      </div>

      {/* CHANGE: all result states wrapped in scrollable div */}
      <div className="search-results-scroll">
        {!query && (
          <div className="empty-state">
            Search engine number to view current stage, NOK stages, rework stages, model and rejection status.
          </div>
        )}

        {query && !result && (
          <div className="empty-state danger">No matching engine found.</div>
        )}

        {result && (
          <div className="engine-result">
            <div className="engine-main">
              <span>Engine / VIN</span>
              <strong>{result.engineNo}</strong>
            </div>

            <div className="engine-grid">
  <Info label="Model" value={result.model} />
  <Info label="Current Stage" value={result.currentStage} />

  <Info
    label="Rejected"
    value={result.rejected ? "YES" : "NO"}
    danger={result.rejected}
  />

  <Info
    label="Status"
    value={result.status}
    danger={
      result.status === "REJECTED" ||
      result.status === "NOK" ||
      result.status === "REWORK PENDING"
    }
  />

  <Info
    label="Rework Done"
    value={result.reworkDone ? "YES" : "NO"}
  />

  <Info
    label="Rework Status"
    value={result.reworkStatus || "-"}
    danger={result.reworkStatus === "PENDING"}
  />

  <Info
    label="Rework Type"
    value={result.reworkType || "-"}
  />
</div>

            <ListBlock title="NOK Stages" items={result.nokStages} danger />
            <ListBlock title="Rework Stages" items={result.reworkStages} />

            {result.reworkDone && (
  <div className="rework-detail-box">
    <div>
      <span>Remarks</span>
      <strong>{result.reworkRemarks || "-"}</strong>
    </div>

    <div>
      <span>Rework Date Time</span>
      <strong>
        {result.reworkDateTime
          ? new Date(result.reworkDateTime).toLocaleString("en-IN")
          : "-"}
      </strong>
    </div>
  </div>
)}
          </div>
        )}
      </div>
    </section>
  );
}

function Info({ label, value, danger }) {
  return (
    <div className="info-box" style={{ borderLeftColor: danger ? "var(--status-nok)" : "var(--status-ok)" }}>
      <span>{label}</span>
      <strong style={{ color: danger ? "var(--status-nok)" : "var(--text-primary)" }}>{value}</strong>
    </div>
  );
}

function ListBlock({ title, items, danger }) {
  return (
    <div className="list-block">
      <div className="list-title">{title}</div>
      {items.length ? (
        items.map((item) => (
          <div key={item} className="list-item" style={{ color: danger ? "var(--status-nok)" : "var(--text-secondary)" }}>
            {item}
          </div>
        ))
      ) : (
        <div className="list-item muted">None</div>
      )}
    </div>
  );
}

function TopListCard({ title, data, icon: Icon, color, onItemClick }) {
  const rows = Array.isArray(data) ? data : [];
  const max = Math.max(...rows.map((x) => x.value), 1);

  return (
    <section className="theme-card list-card">
      <SectionHead title={title} right={<Icon size={18} color={color} />} />

      <div className="rank-list-scroll">
        <div className={rows.length ? "rank-list" : "rank-list rank-list-blank"}>
          {rows.map((item, index) => {
            const content = (
              <>
                <div className="rank-head">
                  <span>
                    {index + 1}. {item.name}
                  </span>
                  <strong>{item.value}</strong>
                </div>

                <div className="rank-track">
                  <div
                    style={{
                      width: `${(item.value / max) * 100}%`,
                      background: color,
                    }}
                  />
                </div>
              </>
            );

            const key = `${item.stageCode || item.name}-${index}`;

            if (onItemClick) {
              return (
                <button
                  key={key}
                  type="button"
                  className="rank-row rank-row-button"
                  onClick={() => onItemClick(item)}
                >
                  {content}
                </button>
              );
            }

            return (
              <div key={key} className="rank-row">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ParetoAnimatedBarShape(props) {
  const { x, y, width, height, payload, fill } = props;
  const renderProgress = Math.max(Number(payload.renderProgress || 0), 0.035);
  const barProgress = Math.max(0, Math.min(1, Number(payload.barProgress || 0)));

  const actualHeight = height / renderProgress;
  const bottomY = y + height;
  const trackY = bottomY - actualHeight;
  const fillHeight = actualHeight * barProgress;
  const fillY = bottomY - fillHeight;

  return (
    <g>
      <rect x={x} y={trackY} width={width} height={actualHeight} rx={4} ry={4} fill={payload.trackFill} />
      {fillHeight > 0.4 && (
        <rect x={x} y={fillY} width={width} height={fillHeight} rx={4} ry={4} fill={fill} />
      )}
    </g>
  );
}

function ParetoCard({
  data,
  activeLine,
  onBarClick,
}) {
  const [mode, setMode] = useState("losses");
  const [animationProgress, setAnimationProgress] = useState(0);
  const pauseRef = React.useRef(false);

  const countLabel = activeLine === "frame" ? "VIN Count" : "EIN Count";

 const source = useMemo(() => {
  const pareto = Array.isArray(data?.pareto)
    ? data.pareto
    : [];

  if (mode === "losses") {
    return pareto
      .map((item) => ({
        type: "Loss",
        name: item.name,
        code: item.lossCode || null,
        category: item.lossCategory || null,
        value: Number(item.loss || 0),
        details: Array.isArray(item.lossDetails)
          ? item.lossDetails
          : [],
      }))
      .filter((item) => item.value > 0);
  }

  return pareto
    .map((item) => ({
      type: "Defect",
      name: item.name,
      code: item.defectCode || null,
      category: item.defectCategory || null,
      value: Number(item.defect || 0),
      details: Array.isArray(item.defectDetails)
        ? item.defectDetails
        : [],
    }))
    .filter((item) => item.value > 0);
}, [data?.pareto, mode]);

  const chartTheme =
    mode === "losses"
      ? {
          bar: "#1ec7f1",
          track: "rgba(30,199,241,0.12)",
          line: "#ef4444",
          hover: "rgba(30,199,241,0.08)",
        }
      : {
          bar: "#f59e0b",
          track: "rgba(245,158,11,0.12)",
          line: "#ef4444",
          hover: "rgba(245,158,11,0.08)",
        };

  const total =
    source.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1;

  const maxValue = Math.max(
    ...source.map((item) => Number(item.value || 0)),
    1
  );

  const leftAxisMax = Math.ceil(maxValue * 1.2);

  const smoothStep = (value) => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };

  const paretoData = useMemo(() => {
    let running = 0;

    return source.map((item, index) => {
      const actualValue = Number(item.value || 0);
      running += actualValue;

      const actualCumulative = Number(((running / total) * 100).toFixed(1));

      const startDelay = index * 0.13;
      const barProgress = smoothStep((animationProgress - startDelay) / 0.3);
      const lineProgress = smoothStep(
        (animationProgress - startDelay - 0.08) / 0.3
      );

      const renderProgress = Math.max(barProgress, 0.035);

      return {
        ...item,

        // animated bar value
        value: Number((actualValue * renderProgress).toFixed(2)),

        // original count value for tooltip
        actualValue,

        // animated cumulative value for line
        cumulative: Number((actualCumulative * lineProgress).toFixed(1)),

        // original cumulative value for tooltip
        actualCumulative,

        barProgress,
        renderProgress,
        trackFill: chartTheme.track,
      };
    });
  }, [source, total, animationProgress, chartTheme.track]);

  useEffect(() => {
    setAnimationProgress(0);

    let frameId;
    let startFrame;
    let lastTime = performance.now();
    let elapsed = 0;

    const ANIMATION_DURATION = 3600;
    const HOLD_DURATION = 3000;

    const animate = (currentTime) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      if (!pauseRef.current) {
        elapsed += delta;

        if (elapsed <= ANIMATION_DURATION) {
          setAnimationProgress(elapsed / ANIMATION_DURATION);
        } else if (elapsed <= ANIMATION_DURATION + HOLD_DURATION) {
          setAnimationProgress(1);
        } else {
          elapsed = 0;
          setAnimationProgress(0);
        }
      }

      frameId = requestAnimationFrame(animate);
    };

    startFrame = requestAnimationFrame(() => {
      frameId = requestAnimationFrame(animate);
    });

    return () => {
      cancelAnimationFrame(startFrame);
      cancelAnimationFrame(frameId);
    };
  }, [mode, data]);

  return (
    <section
      className="theme-card pareto-card"
      onMouseEnter={() => {
        pauseRef.current = true;
      }}
      onMouseLeave={() => {
        pauseRef.current = false;
      }}
    >
      <SectionHead
        title={mode === "losses" ? "Top Losses (Pareto)" : "Top Defects (Pareto)"}
        right={
          <div className="segmented-control">
            {[
              ["losses", "#1ec7f1"],
              ["defects", "#f59e0b"],
            ].map(([m, col]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  pauseRef.current = false;
                  setMode(m);
                }}
                className="segmented-control-button"
                style={{
                  background: mode === m ? col : "transparent",
                  color: mode === m ? "#fff" : "var(--text-muted)",
                }}
              >
                {m}
              </button>
            ))}
          </div>
        }
      />

      <ResponsiveContainer width="100%" height={245}>
        <ComposedChart
          data={paretoData}
          margin={{ top: 12, right: 22, left: -18, bottom: -10 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--chart-grid)"
          />

          <XAxis
            dataKey="name"
            tick={{
              fontSize: 12,
              fill: "var(--chart-text)",
              fontWeight: 700,
            }}
            axisLine={false}
            tickLine={false}
            interval={0}
            height={48}
          />

          <YAxis
            yAxisId="left"
            domain={[0, leftAxisMax]}
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            cursor={{ fill: chartTheme.hover }}
            formatter={(value, name, props) => {
              const row = props?.payload;

              if (name === countLabel) {
  return [row?.actualValue ?? value, countLabel];
}

              if (name === "Cumulative") {
                return [`${row?.actualCumulative ?? value}%`, "Cumulative"];
              }

              return [value, name];
            }}
            contentStyle={{
              borderRadius: 6,
              border: "1px solid var(--tooltip-border)",
              background: "var(--tooltip-bg)",
              color: "var(--tooltip-text)",
              fontSize: 12,
              boxShadow: "var(--shadow-card)",
            }}
          />

          <Bar
  yAxisId="left"
  dataKey="value"
  name={countLabel}
  fill={chartTheme.bar}
  radius={[4, 4, 0, 0]}
  isAnimationActive={false}
  shape={<ParetoAnimatedBarShape />}
  cursor="pointer"
  onClick={(clickedData) => {
    const row =
      clickedData?.payload ||
      clickedData;

    if (
      !row ||
      !onBarClick ||
      Number(row.actualValue || 0) <= 0
    ) {
      return;
    }

    onBarClick({
      type: row.type,
      name: row.name,
      code: row.code,
      category: row.category,

      count: Number(
        row.actualValue || 0
      ),

      details: Array.isArray(row.details)
        ? row.details
        : [],
    });
  }}
/>

          <Line
            yAxisId="right"
            type="monotone"
            dataKey="cumulative"
            name="Cumulative"
            stroke={chartTheme.line}
            strokeWidth={3}
            dot={{
              r: 3,
              strokeWidth: 2,
              fill: "var(--card-bg)",
              stroke: chartTheme.line,
            }}
            activeDot={{
              r: 5,
              strokeWidth: 2,
              fill: "var(--card-bg)",
              stroke: chartTheme.line,
            }}
            isAnimationActive={false}
          />

          <Legend
            verticalAlign="bottom"
            height={18}
            iconType="circle"
            wrapperStyle={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--text-secondary)",
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </section>
  );
}


function ParetoDrilldownPopup({
  item,
  activeLine,
  onClose,
}) {
  if (!item) {
    return null;
  }

  const details = Array.isArray(item.details)
    ? item.details
    : [];

  const unitLabel =
    activeLine === "frame"
      ? "VIN"
      : "Engine No";

  return (
    <div
      className="stage-popup-backdrop"
      onClick={onClose}
    >
      <div
        className="stage-popup pareto-drilldown-popup"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div className="stage-popup-header">
          <div>
            <span>
              {item.type} Drill-Down
            </span>

            <h3>
              {item.code
                ? `${item.code} - ${item.name}`
                : item.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="pareto-drilldown-summary">
          <div>
            <span>Category</span>
            <strong>
              {item.category || "-"}
            </strong>
          </div>

          <div>
            <span>Total Count</span>
            <strong>{fmtNum(item.count)}</strong>
          </div>

          <div>
            <span>Rework Records</span>
            <strong>
              {fmtNum(details.length)}
            </strong>
          </div>
        </div>

        {details.length > 0 ? (
          <div className="pareto-detail-list">
            {details.map((detail, index) => (
              <div
                key={
                  detail.rework_id ||
                  `${detail.engine_no}-${detail.stage_code}-${index}`
                }
                className="pareto-detail-record"
              >
                <div className="pareto-detail-record-head">
                  <div>
                    <span>{unitLabel}</span>
                    <strong>
                      {detail.engine_no || "-"}
                    </strong>
                  </div>

                  <span className="pareto-rework-badge">
                    {detail.rework_type ||
                      "REWORK"}
                  </span>
                </div>

                <div className="pareto-detail-grid">
                  <div>
                    <span>Stage</span>
                    <strong>
                      {[
                        detail.stage_code,
                        detail.stage_name,
                      ]
                        .filter(Boolean)
                        .join(" - ") || "-"}
                    </strong>
                  </div>

                  <div>
                    <span>Model</span>
                    <strong>
                      {[
                        detail.engine_sku,
                        detail.engine_model,
                      ]
                        .filter(Boolean)
                        .join(" - ") || "-"}
                    </strong>
                  </div>

                  <div>
                    <span>Rework Status</span>
                    <strong>
                      {detail.rework_status ||
                        detail.status ||
                        "-"}
                    </strong>
                  </div>

                  <div>
                    <span>Rework Date/Time</span>
                    <strong>
                      {detail.rework_datetime
                        ? new Date(
                            detail.rework_datetime
                          ).toLocaleString(
                            "en-IN"
                          )
                        : "-"}
                    </strong>
                  </div>
                </div>

                <div className="pareto-detail-remarks">
                  <span>Remarks</span>

                  <strong>
                    {detail.remarks || "-"}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No detailed rework records were
            returned for this {item.type.toLowerCase()}.
          </div>
        )}
      </div>
    </div>
  );
}


function StageBreakdownPopup({ stage, onClose, eyebrow = "Stage Breakdown", reasonLabel = "Quality issue count" }) {
  if (!stage) return null;

  const countRows = [
    { label: "NOK", value: stage.nok, tone: "var(--status-nok)" },
    { label: "Rejection", value: stage.rejection, tone: "var(--status-nok)" },
    { label: "Rework", value: stage.rework, tone: "var(--status-warning)" },
    { label: "Bypass", value: stage.bypass, tone: "var(--status-bypass)" },
    { label: "Interlock", value: stage.interlock, tone: "var(--text-muted)" },
    { label: "OK", value: stage.ok, tone: "var(--status-ok)" },
    { label: "Sample Count", value: stage.sampleCount, tone: "#1ec7f1" },
  ];

  const infoRows = [
    { label: "Stage Code", value: stage.stageCode },
    { label: "Stage Name", value: stage.stageName },
    { label: "Stage Type", value: stage.stageType },
    { label: "Operation", value: stage.operationName },
    { label: "Live Engine / VIN", value: stage.liveEngine },
    { label: "Model", value: stage.model },
    { label: "Stage Status", value: stage.stageStatus },
    { label: "Engine Status", value: stage.engineStatus },
  ];

  return (
    <div className="stage-popup-backdrop" onClick={onClose}>
      <div className="stage-popup" onClick={(e) => e.stopPropagation()}>
        <div className="stage-popup-header">
          <div>
            <span>{eyebrow}</span>
            <h3>{stage.name}</h3>
          </div>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="stage-popup-total">
          <span>{reasonLabel}</span>
          <strong>{stage.value}</strong>
          <p>Quality issue count = NOK + Rejection + Rework</p>
        </div>

        <div className="stage-popup-count-grid">
          {countRows.map((row) => (
            <div
              key={row.label}
              className="stage-popup-count-box"
              style={{ borderLeftColor: row.tone }}
            >
              <span>{row.label}</span>
              <strong style={{ color: row.tone }}>{fmtNum(row.value)}</strong>
            </div>
          ))}
        </div>

        <div className="stage-popup-info-grid">
          {infoRows.map((row) => (
            <div key={row.label} className="stage-popup-info-box">
              <span>{row.label}</span>
              <strong>{row.value || "-"}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function QualityDashboard() {
  const [activeLine, setActiveLine] = useState("engine");
  const [qualityMode, setQualityMode] = useState("rework");

  const [selectedTopStage, setSelectedTopStage] = useState(null);
  const [selectedCtqStage, setSelectedCtqStage] = useState(null);

  const [
  selectedParetoItem,
  setSelectedParetoItem,
] = useState(null);


  // null = "not resolved yet" — backend will pick the current live shift
const [selectedShiftNo, setSelectedShiftNo] = useState(null);
const [liveShiftNo, setLiveShiftNo] = useState(null);
const [hasAutoSelectedShift, setHasAutoSelectedShift] = useState(false);

const {
  data: shiftsApiData,
  isLoading: shiftsLoading,
  isError: shiftsError,
  error: shiftsErrorObj,
} = useQuery({
  queryKey: ["shifts-list"],
  queryFn: fetchShiftsList,
  staleTime: 5 * 60 * 1000,
  refetchOnWindowFocus: false,
});

const shiftsList = useMemo(
  () => mapShiftsList(shiftsApiData),
  [shiftsApiData]
);

const activeLineId = LINE_API_CONFIG[activeLine]?.lineId;

const {
  data: hourlyProductionApiData,
  isLoading: isHourlyProductionLoading,
  isError: isHourlyProductionError,
} = useQuery({
  queryKey: [
    "hourly-production-shift",
    activeLineId,
    selectedShiftNo,
  ],
  queryFn: () =>
    fetchHourlyProductionShift({
      lineId: activeLineId,
      shiftNo: selectedShiftNo,
    }),
  enabled: Boolean(activeLineId),
  refetchInterval: 10000,
  refetchOnWindowFocus: false,
});

// Lock the dropdown onto whatever shift the backend resolves as "current"
// the first time we see it — and keep tracking which one is live.
useEffect(() => {
  const shift = hourlyProductionApiData?.shift;
  if (!shift?.shift_no) return;

  if (shift.is_live) {
    setLiveShiftNo(shift.shift_no);
  }

  if (!hasAutoSelectedShift) {
    setSelectedShiftNo(shift.shift_no);
    setHasAutoSelectedShift(true);
  }
}, [hourlyProductionApiData, hasAutoSelectedShift]);

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  });


const {
  data: traceabilityApiData,
  isLoading: isTraceabilityLoading,
  isError: isTraceabilityError,
} = useQuery({
  queryKey: ["quality-dashboard", activeLineId],
  queryFn: () =>
    fetchTraceabilityDashboard({
      lineId: activeLineId,
    }),
  enabled: Boolean(activeLineId),
  refetchInterval: 10000,
  refetchOnWindowFocus: false,
});


const data = useMemo(() => {
  const baseData = buildQualityDataFromApi(traceabilityApiData, activeLine, {
    isLoading: isTraceabilityLoading,
    isError: isTraceabilityError,
  });

  const hourlyQuality = mapHourlyQuality(hourlyProductionApiData);

  return {
    ...baseData,
    hourlyQuality,
  };
}, [
  traceabilityApiData,
  activeLine,
  isTraceabilityLoading,
  isTraceabilityError,
  hourlyProductionApiData,
]);

 useEffect(() => {
  if (typeof window === "undefined") return;
  document.documentElement.setAttribute("data-operatex-quality-theme", theme);
}, [theme]);

useEffect(() => {
  if (typeof window === "undefined") return;

  const syncTheme = () => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    setTheme(saved === "light" || saved === "dark" ? saved : "dark");
  };

  window.addEventListener("storage", syncTheme);
  window.addEventListener(THEME_EVENT, syncTheme);

  return () => {
    window.removeEventListener("storage", syncTheme);
    window.removeEventListener(THEME_EVENT, syncTheme);
  };
}, []);

  return (
    <main
      className="quality-dashboard"
      data-theme={theme}
      style={{
        minHeight: "100vh",
        background: "var(--main-bg)",
        padding: "10px 14px 40px",
        fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
      }}
    >
      <style>{`
        * { box-sizing: border-box; }

        .quality-dashboard {
          --main-bg: #0b1220;
          --card-bg: #172033;
          --elevated-card: #1e293b;
          --border: rgba(255,255,255,0.08);
          --text-primary: #f8fafc;
          --text-secondary: #cbd5e1;
          --text-muted: #94a3b8;
          --status-ok: #10b981;
          --status-nok: #ef4444;
          --status-warning: #f59e0b;
          --status-bypass: #8b5cf6;
          --status-ok-soft: rgba(16,185,129,0.12);
          --status-nok-soft: rgba(239,68,68,0.12);
          --status-ok-border: rgba(16,185,129,0.34);
          --status-nok-border: rgba(239,68,68,0.34);
          --chart-grid: rgba(148,163,184,0.16);
          --chart-text: #cbd5e1;
          --tooltip-bg: #111827;
          --tooltip-text: #ffffff;
          --tooltip-muted: #94a3b8;
          --tooltip-border: rgba(255,255,255,0.12);
          --input-bg: #111827;
          --input-border: rgba(255,255,255,0.14);
          --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
        }

        .quality-dashboard[data-theme="light"] {
          --main-bg: #eef1f6;
          --card-bg: #ffffff;
          --elevated-card: #f8fafc;
          --border: #dde3ec;
          --text-primary: #0f172a;
          --text-secondary: #475569;
          --text-muted: #64748b;
          --status-ok: #16a34a;
          --status-nok: #dc2626;
          --status-warning: #f59e0b;
          --status-bypass: #7c3aed;
          --status-ok-soft: #ecfdf5;
          --status-nok-soft: #fef2f2;
          --status-ok-border: #a7f3d0;
          --status-nok-border: #fecaca;
          --chart-grid: #e8edf4;
          --chart-text: #475569;
          --tooltip-bg: #1e293b;
          --tooltip-text: #ffffff;
          --tooltip-muted: #94a3b8;
          --tooltip-border: #334155;
          --input-bg: #f8fafc;
          --input-border: #cbd5e1;
          --shadow-card: none;
        }

        .top-card, .theme-card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          box-shadow: var(--shadow-card);
        }

        .top-card {
          padding: 14px 16px;
          margin-bottom: 10px;
        }

        .dashboard-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border);
          padding-bottom: 12px;
          margin-bottom: 14px;
          flex-wrap: wrap;
          gap: 10px;
        }

        .title-wrap, .header-actions, .chart-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        h1 {
          margin: 0;
          font-size: 22px;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
          gap: 10px;
          flex-shrink: 0;
        }

        .section-head h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }

        .live-badge {
          font-size: 13px;
          font-weight: 700;
          color: var(--status-ok);
          background: var(--status-ok-soft);
          border: 1px solid var(--status-ok-border);
          border-radius: 4px;
          padding: 5px 12px;
        }

        .segmented-control {
          display: inline-flex;
          background: var(--elevated-card);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 3px;
          gap: 3px;
        }

        .segmented-control-button {
          padding: 6px 18px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.05em;
          transition: all 0.15s ease;
        }

        .theme-toggle-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--border);
          background: var(--elevated-card);
          color: var(--text-primary);
          border-radius: 6px;
          padding: 6px 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
        }

        .theme-toggle-track {
          width: 32px;
          height: 16px;
          border-radius: 999px;
          background: var(--main-bg);
          border: 1px solid var(--border);
          position: relative;
        }

        .theme-toggle-thumb {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--text-primary);
          transition: transform 0.2s ease;
        }

        .quality-dashboard[data-theme="dark"] .theme-toggle-thumb {
          transform: translateX(15px);
        }

        .top-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
          gap: 12px;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(130px, 1fr));
          gap: 8px;
        }

        .metric-tile {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 14px 16px;
          min-height: 100px;
        }

        .metric-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .metric-title span {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .metric-value {
          font-size: 38px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1;
          letter-spacing: -0.02em;
        }

        .fpy-panel {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 12px;
        }

        .fpy-banner {
          border-radius: 4px;
          padding: 14px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .fpy-line {
          font-size: 11px;
          font-weight: 700;
          color: rgba(255,255,255,0.75);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .fpy-title {
          font-size: 17px;
          font-weight: 800;
          color: #ffffff;
          margin-top: 4px;
          letter-spacing: 0.05em;
        }

        .fpy-value {
          font-size: 42px;
          font-weight: 900;
          color: #ffffff;
          line-height: 1;
        }

        .fpy-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .fpy-row {
          background: var(--elevated-card);
          border: 1px solid var(--border);
          border-radius: 5px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .fpy-row span {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
        }

        .fpy-row strong {
          font-size: 21px;
          color: var(--text-primary);
        }

        .row-two {
          display: grid;
          grid-template-columns: 8fr 4fr;
          gap: 10px;
          margin-bottom: 10px;
        }

        .row-three {
          display: grid;
          grid-template-columns: 3.5fr 3.5fr 5fr;
          gap: 10px;
        }

        /* CHANGED: chart-card — taller fixed height, flex column so chart fills it */
.chart-card,
.ole-card {
  height: 420px;
  min-height: 420px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Normal search position */
.search-card {
  height: 420px;
  min-height: 420px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* All cards in row three will have exactly the same height */
.row-three {
  display: grid;
  grid-template-columns: 3.5fr 3.5fr 5fr;
  grid-auto-rows: 340px;
  align-items: stretch;
  gap: 10px;
}

.search-card-compact {
  height: 100%;
  min-height: 0;
  max-height: none;
}

        /* NEW: scrollable area inside search card */
        .search-results-scroll {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          min-height: 0;
          scrollbar-width: thin;
          scrollbar-color: var(--border) transparent;
        }

        .search-results-scroll::-webkit-scrollbar {
          width: 5px;
        }

        .search-results-scroll::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 4px;
        }

        .search-results-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .rank-list-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.rank-list-scroll::-webkit-scrollbar {
  width: 5px;
}

.rank-list-scroll::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}

.rank-list-scroll::-webkit-scrollbar-track {
  background: transparent;
}


        .list-card,
.pareto-card {
  height: 100%;
  min-height: 0;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* =====================================================
   OLE CARD
===================================================== */

.ole-card {
  color: var(--text-primary);
}

.ole-main-banner {
  min-height: 120px;
  flex-shrink: 0;
  margin-bottom: 10px;
  padding: 16px 18px;
  border-radius: 6px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  overflow: hidden;
}

.ole-main-banner > div:first-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ole-banner-label {
  display: block;
  margin-bottom: 5px;

  color: rgba(255, 255, 255, 0.76);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.ole-banner-title {
  display: block;

  color: #ffffff;
  font-size: 20px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: 0.02em;
}

.ole-banner-subtitle {
  display: block;
  margin-top: 6px;

  color: rgba(255, 255, 255, 0.82);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
}

.ole-main-value {
  flex-shrink: 0;

  color: #ffffff;
  font-size: 48px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.04em;
  white-space: nowrap;
}

.ole-metric-grid {
  flex: 1;
  min-height: 0;

  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.ole-metric-box {
  min-width: 0;
  padding: 12px 14px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;

  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-left: 4px solid;
  border-radius: 6px;
}

.ole-metric-label {
  min-width: 0;

  display: flex;
  align-items: center;
  gap: 8px;
}

.ole-metric-label span {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.ole-metric-box strong {
  flex-shrink: 0;

  color: var(--text-primary);
  font-size: 23px;
  font-weight: 900;
  line-height: 1;
}

        .shift-select, .search-box input {
          border: 1px solid var(--input-border);
          background: var(--input-bg);
          color: var(--text-primary);
          border-radius: 5px;
          font-size: 14px;
          font-weight: 700;
        }

        .shift-select {
          padding: 6px 10px;
          cursor: pointer;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background: var(--elevated-card);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 10px 12px;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .search-box input {
          width: 100%;
          outline: none;
          border: none;
          background: transparent;
        }

        .empty-state {
          margin-top: 10px;
          background: var(--elevated-card);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 12px 14px;
          color: var(--text-muted);
          font-weight: 700;
          line-height: 1.5;
          font-size: 13px;
        }

        .empty-state.danger {
          color: var(--status-nok);
          background: var(--status-nok-soft);
          border-color: var(--status-nok-border);
        }

        .engine-result { margin-top: 10px; display: grid; gap: 8px; }

        .engine-main, .info-box, .list-block {
          background: var(--elevated-card);
          border: 1px solid var(--border);
          border-radius: 5px;
          padding: 8px 12px;
        }

        .engine-main span, .info-box span, .list-title {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 3px;
        }

        .engine-main strong {
          font-size: 18px;
          color: var(--text-primary);
        }

        .engine-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .info-box {
          border-left: 4px solid var(--status-ok);
        }

        .info-box strong {
          font-size: 13px;
          font-weight: 900;
        }

        .list-item {
          font-size: 13px;
          font-weight: 800;
          padding: 3px 0;
        }

        .list-item.muted {
          color: var(--text-muted);
        }

        .rank-list {
          display: grid;
          gap: 12px;
        }

        .rank-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 5px;
        }

        .rank-head strong {
          color: var(--text-primary);
          font-size: 18px;
        }

        .rank-track {
          height: 9px;
          border-radius: 999px;
          background: var(--elevated-card);
          overflow: hidden;
          border: 1px solid var(--border);
        }

        .rank-track div {
          height: 100%;
          border-radius: 999px;
        }

        .chart-tooltip {
          background: var(--tooltip-bg);
          color: var(--tooltip-text);
          border-radius: 6px;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 600;
          border: 1px solid var(--tooltip-border);
          box-shadow: var(--shadow-card);
        }

        .tooltip-label {
          color: var(--tooltip-muted);
          margin-bottom: 6px;
          font-size: 12px;
        }

        .tooltip-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 3px;
        }

        .tooltip-row span {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .recharts-wrapper text {
          font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
        }

        .recharts-legend-item-text {
          color: var(--text-secondary) !important;
        }

        .rank-list-blank {
  min-height: 220px;
}

.rank-row-button {
  width: 100%;
  display: block;
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
}

.rank-row-button:hover .rank-head span {
  color: var(--text-primary);
}

.stage-popup-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.stage-popup {
  width: min(860px, 96vw);
  max-height: 90vh;
  overflow-y: auto;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
  padding: 18px;
}

.stage-popup-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
  margin-bottom: 14px;
}

.stage-popup-header span {
  font-size: 12px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.stage-popup-header h3 {
  margin: 5px 0 0;
  font-size: 22px;
  color: var(--text-primary);
}

.stage-popup-header button {
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  background: var(--elevated-card);
  color: var(--text-primary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 24px;
  line-height: 1;
}

.stage-popup-total {
  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-left: 5px solid var(--status-nok);
  border-radius: 6px;
  padding: 14px;
  margin-bottom: 12px;
}

.stage-popup-total span {
  display: block;
  font-size: 12px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
}

.stage-popup-total strong {
  display: block;
  margin-top: 4px;
  font-size: 42px;
  line-height: 1;
  color: var(--text-primary);
}

.stage-popup-total p {
  margin: 8px 0 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-secondary);
}

.stage-popup-count-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(130px, 1fr));
  gap: 8px;
  margin-bottom: 12px;
}

.stage-popup-count-box {
  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-left: 4px solid var(--text-muted);
  border-radius: 6px;
  padding: 10px 12px;
}

.stage-popup-count-box span,
.stage-popup-info-box span {
  display: block;
  font-size: 11px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.stage-popup-count-box strong {
  font-size: 26px;
  font-weight: 900;
}

.stage-popup-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(180px, 1fr));
  gap: 8px;
}

.stage-popup-info-box {
  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 10px 12px;
}

.stage-popup-info-box strong {
  font-size: 14px;
  color: var(--text-primary);
}

.rework-detail-box {
  margin-top: 12px;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--elevated-card);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.rework-detail-box div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rework-detail-box span {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
}

.rework-detail-box strong {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  word-break: break-word;
}


.pareto-drilldown-popup {
  width: min(1050px, 96vw);
}

.pareto-drilldown-summary {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(150px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.pareto-drilldown-summary > div {
  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-left: 4px solid var(--status-warning);
  border-radius: 6px;
  padding: 11px 13px;
}

.pareto-drilldown-summary span,
.pareto-detail-grid span,
.pareto-detail-record-head div span,
.pareto-detail-remarks span {
  display: block;
  margin-bottom: 4px;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.pareto-drilldown-summary strong {
  color: var(--text-primary);
  font-size: 20px;
}

.pareto-detail-list {
  display: grid;
  gap: 10px;
}

.pareto-detail-record {
  background: var(--elevated-card);
  border: 1px solid var(--border);
  border-left: 4px solid var(--status-nok);
  border-radius: 7px;
  padding: 12px;
}

.pareto-detail-record-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 11px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--border);
}

.pareto-detail-record-head strong {
  color: var(--text-primary);
  font-size: 16px;
}

.pareto-rework-badge {
  padding: 5px 9px;
  border: 1px solid var(--status-warning-border);
  border-radius: 5px;
  background: var(--status-warning-soft);
  color: var(--status-warning);
  font-size: 11px;
  font-weight: 800;
}

.pareto-detail-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(130px, 1fr));
  gap: 9px;
}

.pareto-detail-grid > div,
.pareto-detail-remarks {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 5px;
  padding: 9px 10px;
}

.pareto-detail-grid strong,
.pareto-detail-remarks strong {
  color: var(--text-primary);
  font-size: 13px;
  word-break: break-word;
}

.pareto-detail-remarks {
  margin-top: 9px;
}

@media (max-width: 800px) {
  .pareto-drilldown-summary,
  .pareto-detail-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 520px) {
  .pareto-drilldown-summary,
  .pareto-detail-grid {
    grid-template-columns: 1fr;
  }
}
  
@media (max-width: 1200px) {
  .top-layout,
  .row-two,
  .row-three {
    grid-template-columns: 1fr !important;
  }

  .row-three {
    grid-auto-rows: auto;
  }

  .chart-card,
  .ole-card,
  .search-card,
  .search-card-compact,
  .list-card,
  .pareto-card {
    height: auto;
    min-height: 340px;
    max-height: none;
  }
}

@media (max-width: 700px) {
  .ole-main-banner {
    min-height: 110px;
    align-items: flex-start;
  }

  .ole-main-value {
    font-size: 38px;
  }

  .ole-metric-grid {
    grid-template-columns: 1fr;
  }
}

        @media (max-width: 900px) {
          .metric-grid, .fpy-grid, .engine-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (max-width: 520px) {
          .metric-grid, .fpy-grid, .engine-grid {
            grid-template-columns: 1fr !important;
          }

          h1 { font-size: 18px; }

          .theme-toggle-button span:nth-child(2) {
            display: none;
          }
        }
      `}</style>

      <HeaderRow
        data={data}
        activeLine={activeLine}
        setActiveLine={setActiveLine}
        theme={theme}
     
      />

  <div className="row-two">
  <ProductionQualityChart
    data={data}
    mode={qualityMode}
    setMode={setQualityMode}
    shiftsList={shiftsList}
    selectedShiftNo={selectedShiftNo}
    setSelectedShiftNo={
      setSelectedShiftNo
    }
    currentShiftNo={liveShiftNo}
    shiftsLoading={shiftsLoading}
    shiftsError={shiftsError}
    shiftsErrorMessage={
      shiftsErrorObj?.message
    }
  />

  <OleCard
    data={data}
    activeLine={activeLine}
  />
</div>

 <div className="row-three">
  <EngineSearchBox
    data={data}
    compact
  />

<TopListCard
  title="CTQ Stages"
  data={data.ctqStages}
  icon={ShieldCheck}
  color="#16a34a"
  onItemClick={setSelectedCtqStage}
/>

  <ParetoCard
    data={data}
    activeLine={activeLine}
    onBarClick={setSelectedParetoItem}
  />
</div>

<StageBreakdownPopup
  stage={selectedCtqStage}
  onClose={() => setSelectedCtqStage(null)}
  eyebrow="CTQ Stage Breakdown"
  reasonLabel="Quality issue count"
/>

<ParetoDrilldownPopup
  item={selectedParetoItem}
  activeLine={activeLine}
  onClose={() =>
    setSelectedParetoItem(null)
  }
/>
    </main>
  );
}
