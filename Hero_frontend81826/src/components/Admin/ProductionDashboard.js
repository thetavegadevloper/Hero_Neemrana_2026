// // import React, { useMemo, useState, useEffect } from "react";
// // import {
// //   Bar,
// //   BarChart,
// //   CartesianGrid,
// //   Cell,
// //   Legend,
// //   Line,
// //   PieChart,
// //   Pie,
// //   ResponsiveContainer,
// //   Tooltip,
// //   XAxis,
// //   YAxis,
// // } from "recharts";
// // import {
// //   Activity,
// //   BarChart3,
// //   CalendarDays,
// //   CheckCircle2,
// //   Clock3,
// //   Factory,
// //   Gauge,
// //   Moon,
// //   RadioTower,
// //   ShieldCheck,
// //   Sun,
// //   Target,
// //   TimerReset,
// // } from "lucide-react";

// // const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
// // const THEME_STORAGE_KEY = "operatex-production-dashboard-theme";

// // const DASHBOARD_DATA = {
// //   engine: {
// //     label: "Engine Line",
// //     updatedAt: "Live · Shift 1",
// //     summary: {
// //       totalProduction: 9047,
// //       todayProduction: 97,
// //       weeklyProduction: 684,
// //       monthlyProduction: 12829,
// //       todaysTarget: 130,
// //       actualProduction: 97,
// //       dynamicTarget: 104,
// //       ole: 69,
// //     },
// //     lineKpis: {
// //       taktTime: "47 sec",
// //       throughput: 118,
// //       ok: 8972,
// //       nok: 75,
// //       availability: 86,
// //       performance: 89,
// //       quality: 98,
// //     },
// //     throughputHourly: [
// //       { shift: "Shift 1", hour: "06", throughput: 11, target: 13 },
// //       { shift: "Shift 1", hour: "07", throughput: 12, target: 13 },
// //       { shift: "Shift 1", hour: "08", throughput: 10, target: 13 },
// //       { shift: "Shift 2", hour: "14", throughput: 11, target: 13 },
// //       { shift: "Shift 2", hour: "15", throughput: 12, target: 13 },
// //       { shift: "Shift 3", hour: "22", throughput: 10, target: 13 },
// //       { shift: "Shift 3", hour: "23", throughput: 11, target: 13 },
// //     ],
// //     okNokHourly: [
// //       { hour: "06", ok: 11, nok: 0 },
// //       { hour: "07", ok: 12, nok: 0 },
// //       { hour: "08", ok: 9, nok: 1 },
// //       { hour: "09", ok: 13, nok: 1 },
// //       { hour: "10", ok: 8, nok: 1 },
// //       { hour: "11", ok: 13, nok: 0 },
// //       { hour: "12", ok: 11, nok: 1 },
// //       { hour: "13", ok: 7, nok: 1 },
// //       { hour: "14", ok: 7, nok: 1 },
// //     ],
// //     uptime: [
// //       { name: "Running", value: 76 },
// //       { name: "Down Time", value: 24 },
// //     ],
// //     timeline: [
// //       { status: "RUNNING", start: "06:30", end: "07:45", minutes: 75 },
// //       {
// //         status: "STOPPED",
// //         start: "07:45",
// //         end: "07:57",
// //         minutes: 12,
// //         reason: "Material Wait",
// //       },
// //       { status: "RUNNING", start: "07:57", end: "09:25", minutes: 88 },
// //       {
// //         status: "STOPPED",
// //         start: "09:25",
// //         end: "09:36",
// //         minutes: 11,
// //         reason: "Quality Hold",
// //       },
// //       { status: "RUNNING", start: "09:36", end: "11:50", minutes: 134 },
// //       {
// //         status: "STOPPED",
// //         start: "11:50",
// //         end: "12:05",
// //         minutes: 15,
// //         reason: "Tool Change",
// //       },
// //       { status: "RUNNING", start: "12:05", end: "14:45", minutes: 160 },
// //     ],
// //     hourlyTrend: [
// //       { hour: "06", actual: 11, target: 13, dynamic: 10 },
// //       { hour: "07", actual: 23, target: 26, dynamic: 23 },
// //       { hour: "08", actual: 33, target: 39, dynamic: 35 },
// //       { hour: "09", actual: 47, target: 52, dynamic: 48 },
// //       { hour: "10", actual: 56, target: 65, dynamic: 58 },
// //       { hour: "11", actual: 69, target: 78, dynamic: 70 },
// //       { hour: "12", actual: 81, target: 91, dynamic: 84 },
// //       { hour: "13", actual: 89, target: 104, dynamic: 94 },
// //       { hour: "14", actual: 97, target: 117, dynamic: 104 },
// //     ],
// //     fpy: {
// //       value: 95.8,
// //       rejectionCount: 46,
// //       rejectionRate: 0.51,
// //       inlineRework: 21,
// //       offlineRework: 8,
// //       ctqCompliance: 98.7,
// //       bypass: 8,
// //       interlock: 3,
// //     },
// //   },

// //   frame: {
// //     label: "Frame Line",
// //     updatedAt: "Live · Shift 1",
// //     summary: {
// //       totalProduction: 8142,
// //       todayProduction: 91,
// //       weeklyProduction: 642,
// //       monthlyProduction: 11860,
// //       todaysTarget: 125,
// //       actualProduction: 91,
// //       dynamicTarget: 99,
// //       ole: 72,
// //     },
// //     lineKpis: {
// //       taktTime: "50 sec",
// //       throughput: 111,
// //       ok: 8069,
// //       nok: 73,
// //       availability: 88,
// //       performance: 91,
// //       quality: 97,
// //     },
// //     throughputHourly: [
// //       { hour: "06", throughput: 10, target: 12 },
// //       { hour: "07", throughput: 12, target: 12 },
// //       { hour: "08", throughput: 11, target: 12 },
// //       { hour: "09", throughput: 13, target: 12 },
// //       { hour: "10", throughput: 8, target: 12 },
// //       { hour: "11", throughput: 12, target: 12 },
// //       { hour: "12", throughput: 11, target: 12 },
// //       { hour: "13", throughput: 7, target: 12 },
// //       { hour: "14", throughput: 7, target: 12 },
// //     ],
// //     okNokHourly: [
// //       { hour: "06", ok: 10, nok: 0 },
// //       { hour: "07", ok: 12, nok: 0 },
// //       { hour: "08", ok: 10, nok: 1 },
// //       { hour: "09", ok: 12, nok: 1 },
// //       { hour: "10", ok: 7, nok: 1 },
// //       { hour: "11", ok: 11, nok: 1 },
// //       { hour: "12", ok: 11, nok: 0 },
// //       { hour: "13", ok: 6, nok: 1 },
// //       { hour: "14", ok: 6, nok: 1 },
// //     ],
// //     uptime: [
// //       { name: "Running", value: 81 },
// //       { name: "Down Time", value: 19 },
// //     ],
// //     timeline: [
// //       { status: "RUNNING", start: "06:30", end: "08:10", minutes: 100 },
// //       {
// //         status: "STOPPED",
// //         start: "08:10",
// //         end: "08:20",
// //         minutes: 10,
// //         reason: "Conveyor Stop",
// //       },
// //       { status: "RUNNING", start: "08:20", end: "10:15", minutes: 115 },
// //       {
// //         status: "STOPPED",
// //         start: "10:15",
// //         end: "10:28",
// //         minutes: 13,
// //         reason: "Part Shortage",
// //       },
// //       { status: "RUNNING", start: "10:28", end: "12:30", minutes: 122 },
// //       {
// //         status: "STOPPED",
// //         start: "12:30",
// //         end: "12:38",
// //         minutes: 8,
// //         reason: "Gun Fault",
// //       },
// //       { status: "RUNNING", start: "12:38", end: "14:45", minutes: 127 },
// //     ],
// //     hourlyTrend: [
// //       { hour: "06", actual: 10, target: 12, dynamic: 10 },
// //       { hour: "07", actual: 22, target: 24, dynamic: 21 },
// //       { hour: "08", actual: 33, target: 36, dynamic: 32 },
// //       { hour: "09", actual: 46, target: 48, dynamic: 45 },
// //       { hour: "10", actual: 54, target: 60, dynamic: 54 },
// //       { hour: "11", actual: 66, target: 72, dynamic: 66 },
// //       { hour: "12", actual: 77, target: 84, dynamic: 77 },
// //       { hour: "13", actual: 84, target: 96, dynamic: 89 },
// //       { hour: "14", actual: 91, target: 108, dynamic: 99 },
// //     ],
// //     fpy: {
// //       value: 96.4,
// //       rejectionCount: 38,
// //       rejectionRate: 0.47,
// //       inlineRework: 26,
// //       offlineRework: 9,
// //       ctqCompliance: 99.1,
// //       bypass: 6,
// //       interlock: 5,
// //     },
// //   },
// // };

// // function fmtNum(v) {
// //   return Number(v || 0).toLocaleString("en-IN");
// // }

// // function fmtPct(v) {
// //   const n = Number(v || 0);
// //   return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
// // }

// // function AnimatedCount({ value, suffix = "", decimals = 0, duration = 2000 }) {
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

// //   const formatted = Number(display).toLocaleString("en-IN", {
// //     minimumFractionDigits: decimals,
// //     maximumFractionDigits: decimals,
// //   });

// //   return (
// //     <span>
// //       {formatted}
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
// //     <button
// //       type="button"
// //       className="theme-toggle-button"
// //       onClick={onToggle}
// //       aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
// //       title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
// //     >
// //       <span className="theme-toggle-icon">
// //         <Icon size={16} strokeWidth={2.2} />
// //       </span>
// //       <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
// //       <span className="theme-toggle-track">
// //         <span className="theme-toggle-thumb" />
// //       </span>
// //     </button>
// //   );
// // }

// // function SectionHead({ title, right }) {
// //   return (
// //     <div
// //       style={{
// //         display: "flex",
// //         alignItems: "center",
// //         justifyContent: "space-between",
// //         marginBottom: 12,
// //       }}
// //     >
// //       <h2
// //         style={{
// //           margin: 0,
// //           fontSize: 18,
// //           fontWeight: 700,
// //           color: "var(--text-primary)",
// //           letterSpacing: "0.03em",
// //           textTransform: "uppercase",
// //         }}
// //       >
// //         {title}
// //       </h2>
// //       {right}
// //     </div>
// //   );
// // }

// // function ChartTooltip({ active, payload, label }) {
// //   if (!active || !payload?.length) return null;

// //   return (
// //     <div
// //       style={{
// //         background: "var(--tooltip-bg)",
// //         color: "var(--tooltip-text)",
// //         borderRadius: 6,
// //         padding: "10px 14px",
// //         fontSize: 13,
// //         fontWeight: 600,
// //         border: "1px solid var(--tooltip-border)",
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           color: "var(--tooltip-muted)",
// //           marginBottom: 6,
// //           fontSize: 12,
// //         }}
// //       >
// //         Hour: {label}
// //       </div>

// //       {payload.map((item) => (
// //         <div
// //           key={item.dataKey}
// //           style={{
// //             display: "flex",
// //             alignItems: "center",
// //             gap: 8,
// //             marginBottom: 3,
// //           }}
// //         >
// //           <span
// //             style={{
// //               width: 10,
// //               height: 10,
// //               borderRadius: "50%",
// //               background: item.color,
// //               flexShrink: 0,
// //             }}
// //           />
// //           <span>
// //             {item.name}: <strong>{item.value}</strong>
// //           </span>
// //         </div>
// //       ))}
// //     </div>
// //   );
// // }

// // function MetricTile({ label, value, icon: Icon, tone }) {
// //   return (
// //     <div
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderLeft: `4px solid ${tone}`,
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         minHeight: 100,
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           gap: 8,
// //           marginBottom: 8,
// //         }}
// //       >
// //         <span style={{ color: tone }}>
// //           <Icon size={20} />
// //         </span>
// //         <span
// //           style={{
// //             fontSize: 13,
// //             fontWeight: 700,
// //             color: "var(--text-muted)",
// //             letterSpacing: "0.04em",
// //             textTransform: "uppercase",
// //           }}
// //         >
// //           {label}
// //         </span>
// //       </div>

// //       <div
// //         style={{
// //           fontSize: 38,
// //           fontWeight: 800,
// //           color: "var(--text-primary)",
// //           lineHeight: 1,
// //           letterSpacing: "-0.02em",
// //         }}
// //       >
// //         <AnimatedCount value={String(value).replace(/[^\d.-]/g, "")} />
// //         {String(value).includes("%") && (
// //           <span style={{ fontSize: 22, fontWeight: 700, color: tone }}>%</span>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // function LineKpiPanel({ data, activeLine }) {
// //   const k = data.lineKpis;
// //   const accent = LINE_THEME[activeLine];

// //   const kpis = [
// //     { label: "Takt Time", value: k.taktTime, icon: Clock3, tone: "#0ea5e9" },
// //     {
// //       label: "Availability",
// //       value: fmtPct(k.availability),
// //       icon: TimerReset,
// //       tone: "#2563eb",
// //     },
// //     {
// //       label: "Performance",
// //       value: fmtPct(k.performance),
// //       icon: Gauge,
// //       tone: "#f59e0b",
// //     },
// //     {
// //       label: "Quality",
// //       value: fmtPct(k.quality),
// //       icon: ShieldCheck,
// //       tone: "#16a34a",
// //     },
// //   ];

// //   return (
// //     <div
// //       style={{
// //         background: "var(--card-bg)",
// //         border: `1px solid ${accent}40`,
// //         borderTop: `4px solid ${accent}`,
// //         borderRadius: 6,
// //         padding: 12,
// //         height: "100%",
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           background: accent,
// //           borderRadius: 4,
// //           padding: "14px 16px",
// //           display: "flex",
// //           justifyContent: "space-between",
// //           alignItems: "center",
// //           marginBottom: 10,
// //         }}
// //       >
// //         <div>
// //           <div
// //             style={{
// //               fontSize: 11,
// //               fontWeight: 700,
// //               color: "rgba(255,255,255,0.75)",
// //               letterSpacing: "0.1em",
// //               textTransform: "uppercase",
// //             }}
// //           >
// //             {data.label.toUpperCase()}
// //           </div>

// //           <div
// //             style={{
// //               fontSize: 17,
// //               fontWeight: 800,
// //               color: "#ffffff",
// //               marginTop: 4,
// //               letterSpacing: "0.05em",
// //             }}
// //           >
// //             Overall Line Efficiency
// //           </div>
// //         </div>

// //         <div style={{ textAlign: "right" }}>
// //           <div
// //             style={{
// //               fontSize: 42,
// //               fontWeight: 900,
// //               color: "#ffffff",
// //               lineHeight: 1,
// //             }}
// //           >
// //             <AnimatedCount value={data.summary.ole} suffix="%" decimals={0} />
// //           </div>
// //         </div>
// //       </div>

// //       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
// //         {kpis.map(({ label, value, icon: Icon, tone }) => (
// //           <div
// //             key={label}
// //             style={{
// //               background: "var(--elevated-card)",
// //               border: "1px solid var(--border)",
// //               borderLeft: `3px solid ${tone}`,
// //               borderRadius: 5,
// //               padding: "10px 12px",
// //               display: "flex",
// //               alignItems: "center",
// //               justifyContent: "space-between",
// //             }}
// //           >
// //             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
// //               <Icon size={18} color={tone} />
// //               <span
// //                 style={{
// //                   fontSize: 13,
// //                   fontWeight: 700,
// //                   color: "var(--text-secondary)",
// //                   textTransform: "uppercase",
// //                   letterSpacing: "0.03em",
// //                 }}
// //               >
// //                 {label}
// //               </span>
// //             </div>

// //             <span
// //               style={{
// //                 fontSize: 22,
// //                 fontWeight: 800,
// //                 color: "var(--text-primary)",
// //               }}
// //             >
// //               {value}
// //             </span>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// // function TopProductionRow({
// //   data,
// //   activeLine,
// //   setActiveLine,
// //   theme,
// //   onToggleTheme,
// // }) {
// //   const s = data.summary;
// //   const accent = LINE_THEME[activeLine];

// //   const todayPct =
// //     s.todaysTarget > 0
// //       ? ((s.actualProduction / s.todaysTarget) * 100).toFixed(1)
// //       : 0;

// //   const metrics = [
// //     {
// //       label: "Today's Production %",
// //       value: `${todayPct}`,
// //       icon: Factory,
// //       tone: "#ef4444",
// //     },
// //     {
// //       label: "Today's Production",
// //       value: fmtNum(s.todayProduction),
// //       icon: Activity,
// //       tone: "#16a34a",
// //     },
// //     {
// //       label: "Weekly Production",
// //       value: fmtNum(s.weeklyProduction),
// //       icon: CalendarDays,
// //       tone: "#2563eb",
// //     },
// //     {
// //       label: "Monthly Production",
// //       value: fmtNum(s.monthlyProduction),
// //       icon: BarChart3,
// //       tone: "#7c3aed",
// //     },
// //     {
// //       label: "Today's Target",
// //       value: fmtNum(s.todaysTarget),
// //       icon: Target,
// //       tone: "#f59e0b",
// //     },
// //     {
// //       label: "Actual Production",
// //       value: fmtNum(s.actualProduction),
// //       icon: CheckCircle2,
// //       tone: "#047857",
// //     },
// //     {
// //       label: "Dynamic Target",
// //       value: fmtNum(s.dynamicTarget),
// //       icon: RadioTower,
// //       tone: "#0ea5e9",
// //     },
// //   ];

// //   return (
// //     <section
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderTop: `5px solid ${accent}`,
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         marginBottom: 10,
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           justifyContent: "space-between",
// //           borderBottom: "1px solid var(--border)",
// //           paddingBottom: 12,
// //           marginBottom: 14,
// //           flexWrap: "wrap",
// //           gap: 10,
// //         }}
// //       >
// //         <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
// //           <Factory size={28} color={accent} />

// //           <div>
// //             <h1
// //               style={{
// //                 margin: 0,
// //                 fontSize: 22,
// //                 fontWeight: 900,
// //                 color: "var(--text-primary)",
// //                 letterSpacing: "0.06em",
// //                 textTransform: "uppercase",
// //               }}
// //             >
// //               Production Dashboard
// //               <span style={{ color: accent, marginLeft: 10 }}>|</span>
// //               <span style={{ color: accent, marginLeft: 10 }}>
// //                 {data.label.toUpperCase()}
// //               </span>
// //             </h1>
// //           </div>
// //         </div>

// //         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
// //           <span
// //             style={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               color: "var(--status-ok)",
// //               background: "var(--status-ok-soft)",
// //               border: "1px solid var(--status-ok-border)",
// //               borderRadius: 4,
// //               padding: "5px 12px",
// //             }}
// //           >
// //             ● {data.updatedAt}
// //           </span>

// //           <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />

// //           <ThemeToggle theme={theme} onToggle={onToggleTheme} />
// //         </div>
// //       </div>

// //       <div className="prod-top-layout">
// //         <div className="prod-grid-metrics">
// //           {metrics.map((m) => (
// //             <MetricTile key={m.label} {...m} />
// //           ))}
// //         </div>

// //         <LineKpiPanel data={data} activeLine={activeLine} />
// //       </div>
// //     </section>
// //   );
// // }

// // function ThroughputCard({ data, selectedShift, setSelectedShift }) {
// //   const chartData = useMemo(() => {
// //     const trend = data.hourlyTrend || [];

// //     return (data.throughputHourly || []).map((item, i) => {
// //       const curr = Number(trend[i]?.actual || 0);
// //       const prev = i === 0 ? 0 : Number(trend[i - 1]?.actual || 0);

// //       return {
// //         ...item,
// //         production: Math.max(0, curr - prev),
// //         target: Number(item.target) || Number(trend[i]?.target || 0),
// //         dynamic: Number(trend[i]?.dynamic || 0),
// //       };
// //     });
// //   }, [data.throughputHourly, data.hourlyTrend]);

// //   return (
// //     <section
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         height: 360,
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <SectionHead
// //         title="Hourly Production & Throughput"
// //         right={
// //           <select
// //             value={selectedShift}
// //             onChange={(e) => setSelectedShift(e.target.value)}
// //             style={{
// //               fontSize: 14,
// //               fontWeight: 700,
// //               padding: "5px 10px",
// //               border: "1px solid var(--input-border)",
// //               borderRadius: 5,
// //               cursor: "pointer",
// //               background: "var(--input-bg)",
// //               color: "var(--text-primary)",
// //             }}
// //           >
// //             <option>Shift 1</option>
// //             <option>Shift 2</option>
// //             <option>Shift 3</option>
// //           </select>
// //         }
// //       />

// //       <ResponsiveContainer width="100%" height={300}>
// //         <BarChart
// //           data={chartData}
// //           margin={{ top: 8, right: 16, left: -20, bottom: 0 }}
// //           barGap={4}
// //           barCategoryGap="22%"
// //         >
// //           <CartesianGrid
// //             strokeDasharray="3 3"
// //             vertical={false}
// //             stroke="var(--chart-grid)"
// //           />

// //           <XAxis
// //             dataKey="hour"
// //             tick={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               fill: "var(--chart-text)",
// //             }}
// //             axisLine={false}
// //             tickLine={false}
// //           />

// //           <YAxis
// //             tick={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               fill: "var(--chart-text)",
// //             }}
// //             axisLine={false}
// //             tickLine={false}
// //             allowDecimals={false}
// //           />

// //           <Tooltip content={<ChartTooltip />} />

// //           <Legend
// //             wrapperStyle={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               paddingTop: 4,
// //               color: "var(--text-primary)",
// //             }}
// //           />

// //           <Bar
// //             name="Throughput"
// //             dataKey="throughput"
// //             fill="#1ec7f1"
// //             radius={[4, 4, 0, 0]}
// //             maxBarSize={32}
// //             animationDuration={1200}
// //           />

// //           <Bar
// //             name="Hourly Production"
// //             dataKey="production"
// //             fill="#f59e0b"
// //             radius={[4, 4, 0, 0]}
// //             maxBarSize={32}
// //             animationDuration={1400}
// //           />

// //           <Line
// //             name="Target"
// //             type="monotone"
// //             dataKey="target"
// //             stroke="#ef4444"
// //             strokeWidth={2.5}
// //             dot={{ r: 4, fill: "#ef4444", strokeWidth: 0 }}
// //           />
// //         </BarChart>
// //       </ResponsiveContainer>
// //     </section>
// //   );
// // }

// // function OkNokCard({ data }) {
// //   const k = data.lineKpis;
// //   const ok = Number(k.ok || 0);
// //   const nok = Number(k.nok || 0);
// //   const total = ok + nok;
// //   const okPct = total > 0 ? ((ok / total) * 100).toFixed(1) : 0;
// //   const nokPct = total > 0 ? ((nok / total) * 100).toFixed(1) : 0;

// //   const cols = [
// //     {
// //       label: "OK",
// //       value: ok,
// //       pct: okPct,
// //       color: "var(--status-ok)",
// //       bg: "var(--status-ok-soft)",
// //       border: "var(--status-ok-border)",
// //       fill: "var(--status-ok)",
// //     },
// //     {
// //       label: "NOK",
// //       value: nok,
// //       pct: nokPct,
// //       color: "var(--status-nok)",
// //       bg: "var(--status-nok-soft)",
// //       border: "var(--status-nok-border)",
// //       fill: "var(--status-nok)",
// //     },
// //     {
// //       label: "Total",
// //       value: total,
// //       pct: null,
// //       color: "var(--text-secondary)",
// //       bg: "var(--elevated-card)",
// //       border: "var(--border)",
// //       fill: null,
// //     },
// //   ];

// //   return (
// //     <section
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         display: "flex",
// //         flexDirection: "column",
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <SectionHead
// //         title="OK / NOK Count"
// //         right={
// //           <span
// //             style={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               color: "var(--text-secondary)",
// //               background: "var(--elevated-card)",
// //               border: "1px solid var(--border)",
// //               borderRadius: 4,
// //               padding: "5px 10px",
// //               display: "flex",
// //               alignItems: "center",
// //               gap: 6,
// //             }}
// //           >
// //             <CheckCircle2 size={15} /> Quality
// //           </span>
// //         }
// //       />

// //       <div style={{ flex: 1, display: "flex", gap: 10, alignItems: "stretch" }}>
// //         {cols.map(({ label, value, pct, color, bg, border, fill }, i) => (
// //           <React.Fragment key={label}>
// //             <div
// //               style={{
// //                 flex: 1,
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 alignItems: "center",
// //                 gap: 6,
// //               }}
// //             >
// //               <span
// //                 style={{
// //                   fontSize: 24,
// //                   fontWeight: 900,
// //                   color: "var(--text-primary)",
// //                   lineHeight: 1,
// //                 }}
// //               >
// //                 {fmtNum(value)}
// //               </span>

// //               <div
// //                 style={{
// //                   width: "100%",
// //                   flex: 1,
// //                   background: bg,
// //                   borderRadius: "4px 4px 0 0",
// //                   border: `1px solid ${border}`,
// //                   position: "relative",
// //                   overflow: "hidden",
// //                 }}
// //               >
// //                 {fill && (
// //                   <div
// //                     style={{
// //                       position: "absolute",
// //                       bottom: 0,
// //                       left: 0,
// //                       right: 0,
// //                       height: `${pct}%`,
// //                       background: fill,
// //                       borderRadius: "3px 3px 0 0",
// //                       minHeight: pct > 0 ? 4 : 0,
// //                       transition: "height 1.2s ease",
// //                     }}
// //                   />
// //                 )}
// //               </div>

// //               <span
// //                 style={{
// //                   fontSize: 13,
// //                   fontWeight: 800,
// //                   color,
// //                   textTransform: "uppercase",
// //                   letterSpacing: "0.05em",
// //                 }}
// //               >
// //                 {label}
// //               </span>

// //               {pct !== null ? (
// //                 <span
// //                   style={{
// //                     fontSize: 13,
// //                     fontWeight: 700,
// //                     color: "var(--text-muted)",
// //                   }}
// //                 >
// //                   {pct}%
// //                 </span>
// //               ) : (
// //                 <span
// //                   style={{
// //                     fontSize: 13,
// //                     fontWeight: 700,
// //                     color: "var(--text-muted)",
// //                   }}
// //                 >
// //                   Inspected
// //                 </span>
// //               )}
// //             </div>

// //             {i < cols.length - 1 && (
// //               <div
// //                 style={{
// //                   width: 1,
// //                   background: "var(--border)",
// //                   alignSelf: "stretch",
// //                   flexShrink: 0,
// //                 }}
// //               />
// //             )}
// //           </React.Fragment>
// //         ))}
// //       </div>
// //     </section>
// //   );
// // }

// // function UptimeDonut({ data }) {
// //   const runningValue =
// //     data.uptime.find((item) =>
// //       String(item.name || "").toLowerCase().includes("running"),
// //     )?.value || 0;

// //   const downtimeValue =
// //     data.uptime.find((item) =>
// //       String(item.name || "").toLowerCase().includes("down"),
// //     )?.value || 0;

// //   return (
// //     <section
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         display: "flex",
// //         flexDirection: "column",
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <SectionHead
// //         title="Uptime vs Down Time"
// //         right={
// //           <span
// //             style={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               color: "var(--text-secondary)",
// //               background: "var(--elevated-card)",
// //               border: "1px solid var(--border)",
// //               borderRadius: 4,
// //               padding: "5px 10px",
// //               display: "flex",
// //               alignItems: "center",
// //               gap: 6,
// //             }}
// //           >
// //             <TimerReset size={15} /> Shift
// //           </span>
// //         }
// //       />

// //       <div style={{ position: "relative", width: "100%", flex: 1, minHeight: 180 }}>
// //         <ResponsiveContainer width="100%" height="100%">
// //           <PieChart>
// //             <Pie
// //               data={[{ name: "Track", value: 100 }]}
// //               dataKey="value"
// //               cx="50%"
// //               cy="50%"
// //               innerRadius={62}
// //               outerRadius={84}
// //               startAngle={90}
// //               endAngle={-270}
// //               stroke="none"
// //               fill="var(--chart-track)"
// //               isAnimationActive={false}
// //             />

// //             <Pie
// //               data={data.uptime}
// //               dataKey="value"
// //               nameKey="name"
// //               cx="50%"
// //               cy="50%"
// //               innerRadius={62}
// //               outerRadius={84}
// //               startAngle={90}
// //               endAngle={-270}
// //               paddingAngle={3}
// //               stroke="var(--card-bg)"
// //               strokeWidth={3}
// //               isAnimationActive
// //               animationBegin={100}
// //               animationDuration={1600}
// //               animationEasing="ease-out"
// //             >
// //               {data.uptime.map((_, i) => (
// //                 <Cell
// //                   key={i}
// //                   fill={i === 0 ? "var(--status-ok)" : "var(--status-nok)"}
// //                 />
// //               ))}
// //             </Pie>

// //             <Tooltip
// //               formatter={(v) => `${v}%`}
// //               contentStyle={{
// //                 background: "var(--tooltip-bg)",
// //                 border: "1px solid var(--tooltip-border)",
// //                 borderRadius: 6,
// //                 color: "var(--tooltip-text)",
// //               }}
// //             />
// //           </PieChart>
// //         </ResponsiveContainer>

// //         <div
// //           style={{
// //             position: "absolute",
// //             top: "50%",
// //             left: "50%",
// //             transform: "translate(-50%, -50%)",
// //             textAlign: "center",
// //             pointerEvents: "none",
// //             background: "var(--card-bg)",
// //             borderRadius: "50%",
// //             width: 100,
// //             height: 100,
// //             display: "flex",
// //             flexDirection: "column",
// //             alignItems: "center",
// //             justifyContent: "center",
// //             border: "1px solid var(--border)",
// //           }}
// //         >
// //           <strong
// //             style={{
// //               fontSize: 28,
// //               fontWeight: 900,
// //               color: "var(--status-ok)",
// //               lineHeight: 1,
// //               letterSpacing: "-0.03em",
// //             }}
// //           >
// //             <AnimatedCount value={runningValue} suffix="%" />
// //           </strong>

// //           <span
// //             style={{
// //               fontSize: 11,
// //               fontWeight: 700,
// //               color: "var(--text-muted)",
// //               textTransform: "uppercase",
// //               letterSpacing: "0.07em",
// //               marginTop: 3,
// //             }}
// //           >
// //             Running
// //           </span>
// //         </div>
// //       </div>

// //       <div
// //         style={{
// //           display: "grid",
// //           gridTemplateColumns: "1fr 1fr",
// //           gap: 8,
// //           marginTop: 10,
// //         }}
// //       >
// //         {[
// //           {
// //             label: "Running",
// //             value: runningValue,
// //             color: "var(--status-ok)",
// //             bg: "var(--status-ok-soft)",
// //             border: "var(--status-ok-border)",
// //           },
// //           {
// //             label: "Down Time",
// //             value: downtimeValue,
// //             color: "var(--status-nok)",
// //             bg: "var(--status-nok-soft)",
// //             border: "var(--status-nok-border)",
// //           },
// //         ].map(({ label, value, color, bg, border }) => (
// //           <div
// //             key={label}
// //             style={{
// //               background: bg,
// //               border: `1px solid ${border}`,
// //               borderLeft: `4px solid ${color}`,
// //               borderRadius: 5,
// //               padding: "8px 12px",
// //               display: "flex",
// //               alignItems: "center",
// //               justifyContent: "space-between",
// //             }}
// //           >
// //             <span
// //               style={{
// //                 fontSize: 13,
// //                 fontWeight: 700,
// //                 color,
// //                 textTransform: "uppercase",
// //                 letterSpacing: "0.04em",
// //               }}
// //             >
// //               {label}
// //             </span>

// //             <strong
// //               style={{
// //                 fontSize: 20,
// //                 fontWeight: 900,
// //                 color: "var(--text-primary)",
// //               }}
// //             >
// //               <AnimatedCount value={value} suffix="%" />
// //             </strong>
// //           </div>
// //         ))}
// //       </div>
// //     </section>
// //   );
// // }

// // function TimelineChart({ data }) {
// //   const total =
// //     data.timeline.reduce((s, i) => s + Number(i.minutes || 0), 0) || 1;

// //   return (
// //     <section
// //       style={{
// //         background: "var(--card-bg)",
// //         border: "1px solid var(--border)",
// //         borderRadius: 6,
// //         padding: "14px 16px",
// //         height: 300,
// //         boxShadow: "var(--shadow-card)",
// //       }}
// //     >
// //       <SectionHead
// //         title="Running / Stopped Timeline"
// //         right={
// //           <span
// //             style={{
// //               fontSize: 13,
// //               fontWeight: 700,
// //               color: "var(--text-secondary)",
// //               background: "var(--elevated-card)",
// //               border: "1px solid var(--border)",
// //               borderRadius: 4,
// //               padding: "5px 10px",
// //               display: "flex",
// //               alignItems: "center",
// //               gap: 6,
// //             }}
// //           >
// //             <Activity size={15} /> Shift View
// //           </span>
// //         }
// //       />

// //       <div
// //         style={{
// //           background: "var(--timeline-bg)",
// //           borderRadius: 5,
// //           padding: "14px 12px",
// //         }}
// //       >
// //         <div
// //           style={{
// //             display: "flex",
// //             height: 40,
// //             borderRadius: 4,
// //             overflow: "hidden",
// //             border: "1px solid var(--border)",
// //           }}
// //         >
// //           {data.timeline.map((item, i) => (
// //             <div
// //               key={i}
// //               title={`${item.status}: ${item.start}–${item.end}${
// //                 item.reason ? ` · ${item.reason}` : ""
// //               }`}
// //               style={{
// //                 width: `${(item.minutes / total) * 100}%`,
// //                 minWidth: 14,
// //                 background: item.status === "RUNNING" ? "#22c55e" : "#ef4444",
// //                 borderRight: "1px solid rgba(255,255,255,0.3)",
// //               }}
// //             />
// //           ))}
// //         </div>

// //         <div
// //           style={{
// //             display: "flex",
// //             justifyContent: "space-between",
// //             fontSize: 12,
// //             fontWeight: 700,
// //             color: "var(--text-muted)",
// //             marginTop: 5,
// //           }}
// //         >
// //           <span>{data.timeline[0]?.start}</span>
// //           <span>{data.timeline[data.timeline.length - 1]?.end}</span>
// //         </div>

// //         <div
// //           style={{
// //             marginTop: 10,
// //             maxHeight: 148,
// //             overflowY: "auto",
// //             display: "flex",
// //             flexDirection: "column",
// //             gap: 5,
// //           }}
// //         >
// //           {data.timeline.map((item, i) => {
// //             const running = item.status === "RUNNING";

// //             return (
// //               <div
// //                 key={i}
// //                 style={{
// //                   display: "flex",
// //                   alignItems: "center",
// //                   justifyContent: "space-between",
// //                   background: "var(--card-bg)",
// //                   border: "1px solid var(--border)",
// //                   borderLeft: `4px solid ${running ? "#22c55e" : "#ef4444"}`,
// //                   borderRadius: 4,
// //                   padding: "7px 12px",
// //                 }}
// //               >
// //                 <span
// //                   style={{
// //                     fontSize: 14,
// //                     fontWeight: 700,
// //                     color: "var(--text-secondary)",
// //                   }}
// //                 >
// //                   {item.start} – {item.end}
// //                   <span
// //                     style={{
// //                       marginLeft: 10,
// //                       fontSize: 13,
// //                       fontWeight: 600,
// //                       color: "var(--text-muted)",
// //                     }}
// //                   >
// //                     {item.minutes} min
// //                   </span>
// //                 </span>

// //                 <span
// //                   style={{
// //                     fontSize: 14,
// //                     fontWeight: 800,
// //                     color: running ? "var(--status-ok)" : "var(--status-nok)",
// //                     letterSpacing: "0.03em",
// //                   }}
// //                 >
// //                   {running ? "RUNNING" : item.reason || "STOPPED"}
// //                 </span>
// //               </div>
// //             );
// //           })}
// //         </div>
// //       </div>
// //     </section>
// //   );
// // }

// // export default function ProductionDashboard() {
// //   const [activeLine, setActiveLine] = useState("engine");
// //   const [selectedShift, setSelectedShift] = useState("Shift 1");

// //   const [theme, setTheme] = useState(() => {
// //     if (typeof window === "undefined") return "dark";

// //     const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

// //     return savedTheme === "light" || savedTheme === "dark"
// //       ? savedTheme
// //       : "dark";
// //   });

// //   const data = useMemo(() => DASHBOARD_DATA[activeLine], [activeLine]);

// //   useEffect(() => {
// //     if (typeof window === "undefined") return;

// //     window.localStorage.setItem(THEME_STORAGE_KEY, theme);
// //     document.documentElement.setAttribute("data-operatex-production-theme", theme);
// //   }, [theme]);

// //   const toggleTheme = () => {
// //     setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
// //   };

// //   return (
// //     <main
// //       className="production-dashboard"
// //       data-theme={theme}
// //       style={{
// //         minHeight: "100vh",
// //         background: "var(--main-bg)",
// //         padding: "10px 14px 40px",
// //         fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
// //       }}
// //     >
// //       <style>{`
// //         * {
// //           box-sizing: border-box;
// //         }

// //         .production-dashboard {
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
// //           --status-warning-soft: rgba(245,158,11,0.12);
// //           --status-bypass-soft: rgba(139,92,246,0.12);

// //           --status-ok-border: rgba(16,185,129,0.34);
// //           --status-nok-border: rgba(239,68,68,0.34);
// //           --status-warning-border: rgba(245,158,11,0.34);
// //           --status-bypass-border: rgba(139,92,246,0.38);

// //           --chart-grid: rgba(148,163,184,0.16);
// //           --chart-text: #cbd5e1;
// //           --chart-track: #273449;

// //           --tooltip-bg: #111827;
// //           --tooltip-text: #f8fafc;
// //           --tooltip-muted: #94a3b8;
// //           --tooltip-border: rgba(255,255,255,0.12);

// //           --input-bg: #111827;
// //           --input-border: rgba(255,255,255,0.14);

// //           --timeline-bg: #111827;

// //           --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
// //         }

// //         .production-dashboard[data-theme="light"] {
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
// //           --status-warning-soft: #fffbeb;
// //           --status-bypass-soft: #f5f3ff;

// //           --status-ok-border: #a7f3d0;
// //           --status-nok-border: #fecaca;
// //           --status-warning-border: #fde68a;
// //           --status-bypass-border: #ddd6fe;

// //           --chart-grid: #e8edf4;
// //           --chart-text: #475569;
// //           --chart-track: #e2e8f0;

// //           --tooltip-bg: #1e293b;
// //           --tooltip-text: #ffffff;
// //           --tooltip-muted: #94a3b8;
// //           --tooltip-border: #334155;

// //           --input-bg: #f8fafc;
// //           --input-border: #cbd5e1;

// //           --timeline-bg: #f1f5f9;

// //           --shadow-card: none;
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
// //           letter-spacing: 0.02em;
// //           transition: all 0.2s ease;
// //         }

// //         .theme-toggle-button:hover {
// //           transform: translateY(-1px);
// //         }

// //         .theme-toggle-icon {
// //           display: inline-flex;
// //           align-items: center;
// //           justify-content: center;
// //           color: var(--text-primary);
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

// //         .production-dashboard[data-theme="dark"] .theme-toggle-thumb {
// //           transform: translateX(15px);
// //         }

// //         .prod-grid-metrics {
// //           display: grid;
// //           grid-template-columns: repeat(4, minmax(130px, 1fr));
// //           gap: 8px;
// //         }

// //         .prod-top-layout {
// //           display: grid;
// //           grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
// //           gap: 12px;
// //           align-items: stretch;
// //         }

// //         .prod-main-row {
// //           display: grid;
// //           grid-template-columns: 8fr 4fr;
// //           gap: 10px;
// //           margin-bottom: 10px;
// //         }

// //         .prod-second-row {
// //           display: grid;
// //           grid-template-columns: 3fr 9fr;
// //           gap: 10px;
// //           margin-bottom: 10px;
// //         }

// //         @media (max-width: 1200px) {
// //           .prod-top-layout,
// //           .prod-main-row,
// //           .prod-second-row {
// //             grid-template-columns: 1fr !important;
// //           }
// //         }

// //         @media (max-width: 900px) {
// //           .prod-grid-metrics {
// //             grid-template-columns: repeat(2, 1fr) !important;
// //           }
// //         }

// //         @media (max-width: 480px) {
// //           .prod-grid-metrics {
// //             grid-template-columns: 1fr !important;
// //           }

// //           main {
// //             padding: 8px !important;
// //           }

// //           .theme-toggle-button span:nth-child(2) {
// //             display: none;
// //           }
// //         }

// //         .recharts-wrapper text {
// //           font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
// //         }

// //         .recharts-legend-item-text {
// //           color: var(--text-secondary) !important;
// //         }
// //       `}</style>

// //       <TopProductionRow
// //         data={data}
// //         activeLine={activeLine}
// //         setActiveLine={setActiveLine}
// //         theme={theme}
// //         onToggleTheme={toggleTheme}
// //       />

// //       <div className="prod-main-row">
// //         <ThroughputCard
// //           data={data}
// //           selectedShift={selectedShift}
// //           setSelectedShift={setSelectedShift}
// //         />
// //         <OkNokCard data={data} />
// //       </div>

// //       <div className="prod-second-row">
// //         <UptimeDonut data={data} />
// //         <TimelineChart data={data} />
// //       </div>
// //     </main>
// //   );
// // }








// import React, { useMemo, useState, useEffect } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   Bar,
//   BarChart,
//   CartesianGrid,
//   Cell,
//   Legend,
//   Line,
//   PieChart,
//   Pie,
//   ResponsiveContainer,
//   Tooltip,
//   XAxis,
//   YAxis,
// } from "recharts";
// import {
//   Activity,
//   BarChart3,
//   CalendarDays,
//   CheckCircle2,
//   Clock3,
//   Factory,
//   Gauge,
//   Moon,
//   RadioTower,
//   ShieldCheck,
//   Sun,
//   Target,
//   TimerReset,
// } from "lucide-react";

// const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
// const THEME_STORAGE_KEY = "operatex-production-dashboard-theme";

// const API_BASE_URL = "http://localhost:5003";
// const TRACEABILITY_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/traceability-data`;
// const HOURLY_PRODUCTION_SHIFT_API = `${API_BASE_URL}/api/stage-flow/hourly-production-shift`;
// const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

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

// const EMPTY_DASHBOARD_DATA = {
//   label: "Production Line",
//   updatedAt: "No API data",
//   summary: {
//     totalProduction: 0,
//     todayProduction: 0,
//     weeklyProduction: 0,
//     monthlyProduction: 0,
//     todaysTarget: 0,
//     actualProduction: 0,
//     dynamicTarget: 0,
//     ole: 0,
//   },
//   lineKpis: {
//     taktTime: "-",
//     ok: 0,
//     nok: 0,
//     availability: 0,
//     performance: 0,
//     quality: 0,
//   },
//   throughputHourly: [],
//   okNokHourly: [],
//   uptime: [
//     { name: "Running", value: 0 },
//     { name: "Down Time", value: 0 },
//   ],
//   timeline: [],
//   hourlyTrend: [],
//   fpy: {
//     value: 0,
//     rejectionCount: 0,
//     rejectionRate: 0,
//     inlineRework: 0,
//     offlineRework: 0,
//     ctqCompliance: 0,
//     bypass: 0,
//     interlock: 0,
//   },
// };

// const firstValue = (...values) =>
//   values.find((value) => value !== undefined && value !== null && value !== "");

// const toNumber = (value, defaultValue = 0) => {
//   const n = Number(value);
//   return Number.isFinite(n) ? n : defaultValue;
// };

// function getDisplayTime(value) {
//   if (!value) return "";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return "";
//   return d.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });
// }

// function getShiftRows(payload) {
//   const rows = Array.isArray(payload)
//     ? payload
//     : payload?.data || payload?.shifts || payload?.rows || [];

//   return Array.isArray(rows) ? rows : [];
// }

// async function fetchTraceabilityDashboard({ lineId, shiftNo }) {
//   if (!lineId) {
//     throw new Error("line_id is missing for selected line");
//   }

//   const params = new URLSearchParams({ line_id: lineId });

//   if (shiftNo) {
//     params.set("shift_no", shiftNo);
//   }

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

//   const params = new URLSearchParams({ line_id: lineId });

//   if (shiftNo) {
//     params.set("shift_no", shiftNo);
//   }

//   const response = await fetch(`${HOURLY_PRODUCTION_SHIFT_API}?${params.toString()}`);

//   if (!response.ok) {
//     throw new Error(`Hourly production API failed with ${response.status}`);
//   }

//   const payload = await response.json();

//   if (payload?.success === false) {
//     throw new Error(payload?.message || "Hourly production API returned success=false");
//   }

//   return payload;
// }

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

// function mapProductionDashboardData({ apiData, hourlyApiData, activeLine, loading, error }) {
//   const fallbackLabel = LINE_API_CONFIG[activeLine]?.label || "Production Line";

//   if (loading && !apiData) {
//     return {
//       ...EMPTY_DASHBOARD_DATA,

      
//       label: fallbackLabel,
//       updatedAt: "Loading API data...",
//     };
//   }

//   if (error || !apiData?.success) {
//     return {
//       ...EMPTY_DASHBOARD_DATA,
//       label: fallbackLabel,
//       updatedAt: "API error / No data",
//     };
//   }

//   const production = apiData.production || {};
//   const efficiency = apiData.efficiency || {};
//   const productionQuality = apiData.productionQuality || {};
//   const throughput = apiData.throughput || {};
//   const fpy = apiData.fpy || {};
//   const generatedAt = getDisplayTime(apiData.meta?.generated_at);
//   const shiftNo = apiData.shift?.shift_no;

//   const hourlyRows = Array.isArray(hourlyApiData?.data)
//     ? hourlyApiData.data
//     : Array.isArray(apiData.hourlyProduction)
//     ? apiData.hourlyProduction
//     : [];

//   const throughputHourly = hourlyRows.map((row) => {
//     const ok = toNumber(row.ok);
//     const nok = toNumber(row.nok);
//     const actual = toNumber(firstValue(row.actual, row.production, ok + nok));
//     const hourlyThroughput = toNumber(firstValue(row.throughput, actual || ok + nok));

//     return {
//       hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
//       production: actual,
//       throughput: hourlyThroughput,
//       target: toNumber(firstValue(row.target, row.hourly_target, row.throughput_target, row.planned_target)),
//       dynamic: toNumber(firstValue(row.dynamic, row.dynamic_target)),
//     };
//   });

//   return {
//     ...EMPTY_DASHBOARD_DATA,
    

//     label: apiData.line?.line_name || fallbackLabel,

//     updatedAt: `${apiData.shift?.is_live === false ? "Shift Data" : "Live"}${
//       shiftNo ? ` · Shift ${shiftNo}` : ""
//     }${generatedAt ? ` · ${generatedAt}` : ""}`,

//     summary: {
//       totalProduction: toNumber(firstValue(production.totalProduction, production.total, production.totalProduction, production.thisMonth)),
//       todayProduction: toNumber(firstValue(production.today, production.actualToday)),
//       weeklyProduction: toNumber(production.thisWeek),
//       monthlyProduction: toNumber(production.thisMonth),
//       todaysTarget: toNumber(firstValue(production.plannedToday, production.todaysTarget, production.todayTarget, production.targetToday)),
//       actualProduction: toNumber(firstValue(production.actualToday, production.today)),
//       dynamicTarget: toNumber(firstValue(production.dynamicTarget, production.dynamic_target)),
//       ole: toNumber(efficiency.ole),
//     },

//     lineKpis: {
//       taktTime: firstValue(apiData.takt_time, apiData.taktTime, production.taktTime) || "-",
//       ok: toNumber(firstValue(productionQuality.ok, throughput.ok)),
//       nok: toNumber(firstValue(productionQuality.nok, throughput.nok)),
//       availability: toNumber(efficiency.availability),
//       performance: toNumber(efficiency.performance),
//       quality: toNumber(efficiency.quality),
//     },

//     throughputHourly,

//     okNokHourly: hourlyRows.map((row) => ({
//       hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
//       ok: toNumber(row.ok),
//       nok: toNumber(row.nok),
//     })),

//     uptime: Array.isArray(apiData.uptime) && apiData.uptime.length
//       ? apiData.uptime.map((item) => ({
//           name: item.name || "-",
//           value: toNumber(item.value),
//         }))
//       : EMPTY_DASHBOARD_DATA.uptime,

//     timeline: Array.isArray(apiData.timeline)
//       ? apiData.timeline.map((item) => ({
//           status: item.status || "STOPPED",
//           start: item.start || "",
//           end: item.end || "",
//           minutes: toNumber(item.minutes),
//           reason: item.reason || "",
//         }))
//       : [],

//     hourlyTrend: [],

//     fpy: {
//       value: toNumber(fpy.value),
//       rejectionCount: toNumber(fpy.rejectionCount),
//       rejectionRate: toNumber(fpy.rejectionRate),
//       inlineRework: toNumber(fpy.inlineRework),
//       offlineRework: toNumber(fpy.offlineRework),
//       ctqCompliance: toNumber(fpy.ctqCompliance),
//       bypass: toNumber(fpy.bypass),
//       interlock: toNumber(fpy.interlock),
//     },
//   };
// }

// function fmtNum(v) {
//   return Number(v || 0).toLocaleString("en-IN");
// }

// function fmtPct(v) {
//   const n = Number(v || 0);
//   return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
// }

// function AnimatedCount({ value, suffix = "", decimals = 0, duration = 2000 }) {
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

//   const formatted = Number(display).toLocaleString("en-IN", {
//     minimumFractionDigits: decimals,
//     maximumFractionDigits: decimals,
//   });

//   return (
//     <span>
//       {formatted}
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
//     <button
//       type="button"
//       className="theme-toggle-button"
//       onClick={onToggle}
//       aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
//       title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
//     >
//       <span className="theme-toggle-icon">
//         <Icon size={16} strokeWidth={2.2} />
//       </span>
//       <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
//       <span className="theme-toggle-track">
//         <span className="theme-toggle-thumb" />
//       </span>
//     </button>
//   );
// }

// function SectionHead({ title, right }) {
//   return (
//     <div
//       style={{
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "space-between",
//         marginBottom: 12,
//       }}
//     >
//       <h2
//         style={{
//           margin: 0,
//           fontSize: 18,
//           fontWeight: 700,
//           color: "var(--text-primary)",
//           letterSpacing: "0.03em",
//           textTransform: "uppercase",
//         }}
//       >
//         {title}
//       </h2>
//       {right}
//     </div>
//   );
// }

// function ChartTooltip({ active, payload, label }) {
//   if (!active || !payload?.length) return null;

//   return (
//     <div
//       style={{
//         background: "var(--tooltip-bg)",
//         color: "var(--tooltip-text)",
//         borderRadius: 6,
//         padding: "10px 14px",
//         fontSize: 13,
//         fontWeight: 600,
//         border: "1px solid var(--tooltip-border)",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <div
//         style={{
//           color: "var(--tooltip-muted)",
//           marginBottom: 6,
//           fontSize: 12,
//         }}
//       >
//         Hour: {label}
//       </div>

//       {payload.map((item) => (
//         <div
//           key={item.dataKey}
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 8,
//             marginBottom: 3,
//           }}
//         >
//           <span
//             style={{
//               width: 10,
//               height: 10,
//               borderRadius: "50%",
//               background: item.color,
//               flexShrink: 0,
//             }}
//           />
//           <span>
//             {item.name}: <strong>{item.value}</strong>
//           </span>
//         </div>
//       ))}
//     </div>
//   );
// }

// function MetricTile({ label, value, icon: Icon, tone }) {
//   return (
//     <div
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderLeft: `4px solid ${tone}`,
//         borderRadius: 6,
//         padding: "14px 16px",
//         minHeight: 100,
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <div
//         style={{
//           display: "flex",
//           alignItems: "center",
//           gap: 8,
//           marginBottom: 8,
//         }}
//       >
//         <span style={{ color: tone }}>
//           <Icon size={20} />
//         </span>
//         <span
//           style={{
//             fontSize: 13,
//             fontWeight: 700,
//             color: "var(--text-muted)",
//             letterSpacing: "0.04em",
//             textTransform: "uppercase",
//           }}
//         >
//           {label}
//         </span>
//       </div>

//       <div
//         style={{
//           fontSize: 38,
//           fontWeight: 800,
//           color: "var(--text-primary)",
//           lineHeight: 1,
//           letterSpacing: "-0.02em",
//         }}
//       >
//         <AnimatedCount value={String(value).replace(/[^\d.-]/g, "")} />
//         {String(value).includes("%") && (
//           <span style={{ fontSize: 22, fontWeight: 700, color: tone }}>%</span>
//         )}
//       </div>
//     </div>
//   );
// }

// function LineKpiPanel({ data, activeLine }) {
//   const k = data.lineKpis;
//   const accent = LINE_THEME[activeLine];

//   const kpis = [
//     { label: "Takt Time", value: k.taktTime, icon: Clock3, tone: "#0ea5e9" },
//     {
//       label: "Availability",
//       value: fmtPct(k.availability),
//       icon: TimerReset,
//       tone: "#2563eb",
//     },
//     {
//       label: "Performance",
//       value: fmtPct(k.performance),
//       icon: Gauge,
//       tone: "#f59e0b",
//     },
//     {
//       label: "Quality",
//       value: fmtPct(k.quality),
//       icon: ShieldCheck,
//       tone: "#16a34a",
//     },
//   ];

//   return (
//     <div
//       style={{
//         background: "var(--card-bg)",
//         border: `1px solid ${accent}40`,
//         borderTop: `4px solid ${accent}`,
//         borderRadius: 6,
//         padding: 12,
//         height: "100%",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <div
//         style={{
//           background: accent,
//           borderRadius: 4,
//           padding: "14px 16px",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           marginBottom: 10,
//         }}
//       >
//         <div>
//           <div
//             style={{
//               fontSize: 11,
//               fontWeight: 700,
//               color: "rgba(255,255,255,0.75)",
//               letterSpacing: "0.1em",
//               textTransform: "uppercase",
//             }}
//           >
//             {data.label.toUpperCase()}
//           </div>

//           <div
//             style={{
//               fontSize: 17,
//               fontWeight: 800,
//               color: "#ffffff",
//               marginTop: 4,
//               letterSpacing: "0.05em",
//             }}
//           >
//             Overall Line Efficiency
//           </div>
//         </div>

//         <div style={{ textAlign: "right" }}>
//           <div
//             style={{
//               fontSize: 42,
//               fontWeight: 900,
//               color: "#ffffff",
//               lineHeight: 1,
//             }}
//           >
//             <AnimatedCount value={data.summary.ole} suffix="%" decimals={0} />
//           </div>
//         </div>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
//         {kpis.map(({ label, value, icon: Icon, tone }) => (
//           <div
//             key={label}
//             style={{
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderLeft: `3px solid ${tone}`,
//               borderRadius: 5,
//               padding: "10px 12px",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//             }}
//           >
//             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
//               <Icon size={18} color={tone} />
//               <span
//                 style={{
//                   fontSize: 13,
//                   fontWeight: 700,
//                   color: "var(--text-secondary)",
//                   textTransform: "uppercase",
//                   letterSpacing: "0.03em",
//                 }}
//               >
//                 {label}
//               </span>
//             </div>

//             <span
//               style={{
//                 fontSize: 22,
//                 fontWeight: 800,
//                 color: "var(--text-primary)",
//               }}
//             >
//               {value}
//             </span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function TopProductionRow({
//   data,
//   activeLine,
//   setActiveLine,
//   theme,
//   onToggleTheme,
// }) {
//   const s = data.summary;
//   const accent = LINE_THEME[activeLine];

//   const todayPct =
//     s.todaysTarget > 0
//       ? ((s.actualProduction / s.todaysTarget) * 100).toFixed(1)
//       : 0;

//   const metrics = [
//     {
//       label: "Today's Production %",
//       value: `${todayPct}`,
//       icon: Factory,
//       tone: "#ef4444",
//     },
//     {
//       label: "Today's Production",
//       value: fmtNum(s.todayProduction),
//       icon: Activity,
//       tone: "#16a34a",
//     },
//     {
//       label: "Weekly Production",
//       value: fmtNum(s.weeklyProduction),
//       icon: CalendarDays,
//       tone: "#2563eb",
//     },
//     {
//       label: "Monthly Production",
//       value: fmtNum(s.monthlyProduction),
//       icon: BarChart3,
//       tone: "#7c3aed",
//     },
//     {
//       label: "Today's Target",
//       value: fmtNum(s.todaysTarget),
//       icon: Target,
//       tone: "#f59e0b",
//     },
//     {
//       label: "Actual Production",
//       value: fmtNum(s.actualProduction),
//       icon: CheckCircle2,
//       tone: "#047857",
//     },
//     {
//       label: "Dynamic Target",
//       value: fmtNum(s.dynamicTarget),
//       icon: RadioTower,
//       tone: "#0ea5e9",
//     },
//   ];

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderTop: `5px solid ${accent}`,
//         borderRadius: 6,
//         padding: "14px 16px",
//         marginBottom: 10,
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <div
//         style={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "space-between",
//           borderBottom: "1px solid var(--border)",
//           paddingBottom: 12,
//           marginBottom: 14,
//           flexWrap: "wrap",
//           gap: 10,
//         }}
//       >
//         <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//           <Factory size={28} color={accent} />

//           <div>
//             <h1
//               style={{
//                 margin: 0,
//                 fontSize: 22,
//                 fontWeight: 900,
//                 color: "var(--text-primary)",
//                 letterSpacing: "0.06em",
//                 textTransform: "uppercase",
//               }}
//             >
//               Production Dashboard
//               <span style={{ color: accent, marginLeft: 10 }}>|</span>
//               <span style={{ color: accent, marginLeft: 10 }}>
//                 {data.label.toUpperCase()}
//               </span>
//             </h1>
//           </div>
//         </div>

//         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//           <span
//             style={{
//               fontSize: 13,
//               fontWeight: 700,
//               color: "var(--status-ok)",
//               background: "var(--status-ok-soft)",
//               border: "1px solid var(--status-ok-border)",
//               borderRadius: 4,
//               padding: "5px 12px",
//             }}
//           >
//             ● {data.updatedAt}
//           </span>

//           <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />

//           <ThemeToggle theme={theme} onToggle={onToggleTheme} />
//         </div>
//       </div>

//       <div className="prod-top-layout">
//         <div className="prod-grid-metrics">
//           {metrics.map((m) => (
//             <MetricTile key={m.label} {...m} />
//           ))}
//         </div>

//         <LineKpiPanel data={data} activeLine={activeLine} />
//       </div>
//     </section>
//   );
// }

// function ThroughputCard({
//   data,
//   selectedShift,
//   setSelectedShift,
//   shiftsApiData,
//   currentShiftNo,
// }) {
//   const shiftRows = getShiftRows(shiftsApiData);

//   const chartData = useMemo(() => {
//     return (data.throughputHourly || []).map((item) => ({
//       ...item,
//       production: toNumber(item.production),
//       throughput: toNumber(item.throughput),
//       target: toNumber(item.target),
//       dynamic: toNumber(item.dynamic),
//     }));
//   }, [data.throughputHourly]);

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         height: 360,
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <SectionHead
//         title="Hourly Production & Throughput"
//         right={
//           <select
//             value={selectedShift || ""}
//             onChange={(e) => setSelectedShift(e.target.value ? Number(e.target.value) : null)}
//             style={{
//               fontSize: 14,
//               fontWeight: 700,
//               padding: "5px 10px",
//               border: "1px solid var(--input-border)",
//               borderRadius: 5,
//               cursor: "pointer",
//               background: "var(--input-bg)",
//               color: "var(--text-primary)",
//             }}
//           >
// {shiftRows.length ? (
//   shiftRows.map((shift) => {
//     const shiftNo = Number(firstValue(shift.shift_no, shift.shiftNo, shift.no));

//     const shiftName =
//       shift.shift_name ||
//       shift.shiftName ||
//       `Shift ${shiftNo}`;

//     const isCurrentShift = Number(currentShiftNo) === shiftNo;

//     return (
//       <option key={shiftNo} value={shiftNo}>
//         {isCurrentShift ? `${shiftName} (Current Shift)` : shiftName}
//       </option>
//     );
//   })
// ) : (
//   <option value="" disabled>
//     No shifts found
//   </option>
// )}
//           </select>
//         }
//       />

//       <ResponsiveContainer width="100%" height={300}>
//         <BarChart
//           data={chartData}
//           margin={{ top: 8, right: 16, left: -20, bottom: 0 }}
//           barGap={4}
//           barCategoryGap="22%"
//         >
//           <CartesianGrid
//             strokeDasharray="3 3"
//             vertical={false}
//             stroke="var(--chart-grid)"
//           />

//           <XAxis
//             dataKey="hour"
//             tick={{
//               fontSize: 13,
//               fontWeight: 700,
//               fill: "var(--chart-text)",
//             }}
//             axisLine={false}
//             tickLine={false}
//           />

//           <YAxis
//             tick={{
//               fontSize: 13,
//               fontWeight: 700,
//               fill: "var(--chart-text)",
//             }}
//             axisLine={false}
//             tickLine={false}
//             allowDecimals={false}
//           />

//           <Tooltip content={<ChartTooltip />} />

//           <Legend
//             wrapperStyle={{
//               fontSize: 13,
//               fontWeight: 700,
//               paddingTop: 4,
//               color: "var(--text-primary)",
//             }}
//           />

//           <Bar
//             name="Hourly Production"
//             dataKey="production"
//             fill="#f59e0b"
//             radius={[4, 4, 0, 0]}
//             maxBarSize={32}
//             animationDuration={1200}
//           />

//           <Bar
//             name="Target"
//             dataKey="target"
//             fill="#ef4444"
//             radius={[4, 4, 0, 0]}
//             maxBarSize={32}
//             animationDuration={1400}
//           />

//           <Line
//             name="Hourly Throughput"
//             type="monotone"
//             dataKey="throughput"
//             stroke="#1ec7f1"
//             strokeWidth={2.8}
//             dot={{ r: 4, fill: "#1ec7f1", strokeWidth: 0 }}
//             activeDot={{ r: 6, fill: "#1ec7f1", strokeWidth: 0 }}
//           />
//         </BarChart>
//       </ResponsiveContainer>
//     </section>
//   );
// }

// function OkNokCard({ data }) {
//   const k = data.lineKpis;
//   const ok = Number(k.ok || 0);
//   const nok = Number(k.nok || 0);
//   const total = ok + nok;
//   const okPct = total > 0 ? ((ok / total) * 100).toFixed(1) : 0;
//   const nokPct = total > 0 ? ((nok / total) * 100).toFixed(1) : 0;

//   const cols = [
//     {
//       label: "OK",
//       value: ok,
//       pct: okPct,
//       color: "var(--status-ok)",
//       bg: "var(--status-ok-soft)",
//       border: "var(--status-ok-border)",
//       fill: "var(--status-ok)",
//     },
//     {
//       label: "NOK",
//       value: nok,
//       pct: nokPct,
//       color: "var(--status-nok)",
//       bg: "var(--status-nok-soft)",
//       border: "var(--status-nok-border)",
//       fill: "var(--status-nok)",
//     },
//     {
//       label: "Total",
//       value: total,
//       pct: null,
//       color: "var(--text-secondary)",
//       bg: "var(--elevated-card)",
//       border: "var(--border)",
//       fill: null,
//     },
//   ];

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         display: "flex",
//         flexDirection: "column",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <SectionHead
//         title="OK / NOK Count"
//         right={
//           <span
//             style={{
//               fontSize: 13,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderRadius: 4,
//               padding: "5px 10px",
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//             }}
//           >
//             <CheckCircle2 size={15} /> Quality
//           </span>
//         }
//       />

//       <div style={{ flex: 1, display: "flex", gap: 10, alignItems: "stretch" }}>
//         {cols.map(({ label, value, pct, color, bg, border, fill }, i) => (
//           <React.Fragment key={label}>
//             <div
//               style={{
//                 flex: 1,
//                 display: "flex",
//                 flexDirection: "column",
//                 alignItems: "center",
//                 gap: 6,
//               }}
//             >
//               <span
//                 style={{
//                   fontSize: 24,
//                   fontWeight: 900,
//                   color: "var(--text-primary)",
//                   lineHeight: 1,
//                 }}
//               >
//                 {fmtNum(value)}
//               </span>

//               <div
//                 style={{
//                   width: "100%",
//                   flex: 1,
//                   background: bg,
//                   borderRadius: "4px 4px 0 0",
//                   border: `1px solid ${border}`,
//                   position: "relative",
//                   overflow: "hidden",
//                 }}
//               >
//                 {fill && (
//                   <div
//                     style={{
//                       position: "absolute",
//                       bottom: 0,
//                       left: 0,
//                       right: 0,
//                       height: `${pct}%`,
//                       background: fill,
//                       borderRadius: "3px 3px 0 0",
//                       minHeight: pct > 0 ? 4 : 0,
//                       transition: "height 1.2s ease",
//                     }}
//                   />
//                 )}
//               </div>

//               <span
//                 style={{
//                   fontSize: 13,
//                   fontWeight: 800,
//                   color,
//                   textTransform: "uppercase",
//                   letterSpacing: "0.05em",
//                 }}
//               >
//                 {label}
//               </span>

//               {pct !== null ? (
//                 <span
//                   style={{
//                     fontSize: 13,
//                     fontWeight: 700,
//                     color: "var(--text-muted)",
//                   }}
//                 >
//                   {pct}%
//                 </span>
//               ) : (
//                 <span
//                   style={{
//                     fontSize: 13,
//                     fontWeight: 700,
//                     color: "var(--text-muted)",
//                   }}
//                 >
//                   Inspected
//                 </span>
//               )}
//             </div>

//             {i < cols.length - 1 && (
//               <div
//                 style={{
//                   width: 1,
//                   background: "var(--border)",
//                   alignSelf: "stretch",
//                   flexShrink: 0,
//                 }}
//               />
//             )}
//           </React.Fragment>
//         ))}
//       </div>
//     </section>
//   );
// }

// function UptimeDonut({ data }) {
//   const runningValue =
//     data.uptime.find((item) =>
//       String(item.name || "").toLowerCase().includes("running"),
//     )?.value || 0;

//   const downtimeValue =
//     data.uptime.find((item) =>
//       String(item.name || "").toLowerCase().includes("down"),
//     )?.value || 0;

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         display: "flex",
//         flexDirection: "column",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <SectionHead
//         title="Uptime vs Down Time"
//         right={
//           <span
//             style={{
//               fontSize: 13,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderRadius: 4,
//               padding: "5px 10px",
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//             }}
//           >
//             <TimerReset size={15} /> Shift
//           </span>
//         }
//       />

//       <div style={{ position: "relative", width: "100%", flex: 1, minHeight: 180 }}>
//         <ResponsiveContainer width="100%" height="100%">
//           <PieChart>
//             <Pie
//               data={[{ name: "Track", value: 100 }]}
//               dataKey="value"
//               cx="50%"
//               cy="50%"
//               innerRadius={62}
//               outerRadius={84}
//               startAngle={90}
//               endAngle={-270}
//               stroke="none"
//               fill="var(--chart-track)"
//               isAnimationActive={false}
//             />

//             <Pie
//               data={data.uptime}
//               dataKey="value"
//               nameKey="name"
//               cx="50%"
//               cy="50%"
//               innerRadius={62}
//               outerRadius={84}
//               startAngle={90}
//               endAngle={-270}
//               paddingAngle={3}
//               stroke="var(--card-bg)"
//               strokeWidth={3}
//               isAnimationActive
//               animationBegin={100}
//               animationDuration={1600}
//               animationEasing="ease-out"
//             >
//               {data.uptime.map((_, i) => (
//                 <Cell
//                   key={i}
//                   fill={i === 0 ? "var(--status-ok)" : "var(--status-nok)"}
//                 />
//               ))}
//             </Pie>

//             <Tooltip
//               formatter={(v) => `${v}%`}
//               contentStyle={{
//                 background: "var(--tooltip-bg)",
//                 border: "1px solid var(--tooltip-border)",
//                 borderRadius: 6,
//                 color: "var(--tooltip-text)",
//               }}
//             />
//           </PieChart>
//         </ResponsiveContainer>

//         <div
//           style={{
//             position: "absolute",
//             top: "50%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             textAlign: "center",
//             pointerEvents: "none",
//             background: "var(--card-bg)",
//             borderRadius: "50%",
//             width: 100,
//             height: 100,
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             justifyContent: "center",
//             border: "1px solid var(--border)",
//           }}
//         >
//           <strong
//             style={{
//               fontSize: 28,
//               fontWeight: 900,
//               color: "var(--status-ok)",
//               lineHeight: 1,
//               letterSpacing: "-0.03em",
//             }}
//           >
//             <AnimatedCount value={runningValue} suffix="%" />
//           </strong>

//           <span
//             style={{
//               fontSize: 11,
//               fontWeight: 700,
//               color: "var(--text-muted)",
//               textTransform: "uppercase",
//               letterSpacing: "0.07em",
//               marginTop: 3,
//             }}
//           >
//             Running
//           </span>
//         </div>
//       </div>

//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "1fr 1fr",
//           gap: 8,
//           marginTop: 10,
//         }}
//       >
//         {[
//           {
//             label: "Running",
//             value: runningValue,
//             color: "var(--status-ok)",
//             bg: "var(--status-ok-soft)",
//             border: "var(--status-ok-border)",
//           },
//           {
//             label: "Down Time",
//             value: downtimeValue,
//             color: "var(--status-nok)",
//             bg: "var(--status-nok-soft)",
//             border: "var(--status-nok-border)",
//           },
//         ].map(({ label, value, color, bg, border }) => (
//           <div
//             key={label}
//             style={{
//               background: bg,
//               border: `1px solid ${border}`,
//               borderLeft: `4px solid ${color}`,
//               borderRadius: 5,
//               padding: "8px 12px",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//             }}
//           >
//             <span
//               style={{
//                 fontSize: 13,
//                 fontWeight: 700,
//                 color,
//                 textTransform: "uppercase",
//                 letterSpacing: "0.04em",
//               }}
//             >
//               {label}
//             </span>

//             <strong
//               style={{
//                 fontSize: 20,
//                 fontWeight: 900,
//                 color: "var(--text-primary)",
//               }}
//             >
//               <AnimatedCount value={value} suffix="%" />
//             </strong>
//           </div>
//         ))}
//       </div>
//     </section>
//   );
// }

// function TimelineChart({ data }) {
//   const total =
//     data.timeline.reduce((s, i) => s + Number(i.minutes || 0), 0) || 1;

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         height: 300,
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <SectionHead
//         title="Running / Stopped Timeline"
//         right={
//           <span
//             style={{
//               fontSize: 13,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderRadius: 4,
//               padding: "5px 10px",
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//             }}
//           >
//             <Activity size={15} /> Shift View
//           </span>
//         }
//       />

//       <div
//         style={{
//           background: "var(--timeline-bg)",
//           borderRadius: 5,
//           padding: "14px 12px",
//         }}
//       >
//         <div
//           style={{
//             display: "flex",
//             height: 40,
//             borderRadius: 4,
//             overflow: "hidden",
//             border: "1px solid var(--border)",
//           }}
//         >
//           {data.timeline.map((item, i) => (
//             <div
//               key={i}
//               title={`${item.status}: ${item.start}–${item.end}${
//                 item.reason ? ` · ${item.reason}` : ""
//               }`}
//               style={{
//                 width: `${(item.minutes / total) * 100}%`,
//                 minWidth: 14,
//                 background: item.status === "RUNNING" ? "#22c55e" : "#ef4444",
//                 borderRight: "1px solid rgba(255,255,255,0.3)",
//               }}
//             />
//           ))}
//         </div>

//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             fontSize: 12,
//             fontWeight: 700,
//             color: "var(--text-muted)",
//             marginTop: 5,
//           }}
//         >
//           <span>{data.timeline[0]?.start}</span>
//           <span>{data.timeline[data.timeline.length - 1]?.end}</span>
//         </div>

//         <div
//           style={{
//             marginTop: 10,
//             maxHeight: 148,
//             overflowY: "auto",
//             display: "flex",
//             flexDirection: "column",
//             gap: 5,
//           }}
//         >
//           {data.timeline.map((item, i) => {
//             const running = item.status === "RUNNING";

//             return (
//               <div
//                 key={i}
//                 style={{
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "space-between",
//                   background: "var(--card-bg)",
//                   border: "1px solid var(--border)",
//                   borderLeft: `4px solid ${running ? "#22c55e" : "#ef4444"}`,
//                   borderRadius: 4,
//                   padding: "7px 12px",
//                 }}
//               >
//                 <span
//                   style={{
//                     fontSize: 14,
//                     fontWeight: 700,
//                     color: "var(--text-secondary)",
//                   }}
//                 >
//                   {item.start} – {item.end}
//                   <span
//                     style={{
//                       marginLeft: 10,
//                       fontSize: 13,
//                       fontWeight: 600,
//                       color: "var(--text-muted)",
//                     }}
//                   >
//                     {item.minutes} min
//                   </span>
//                 </span>

//                 <span
//                   style={{
//                     fontSize: 14,
//                     fontWeight: 800,
//                     color: running ? "var(--status-ok)" : "var(--status-nok)",
//                     letterSpacing: "0.03em",
//                   }}
//                 >
//                   {running ? "RUNNING" : item.reason || "STOPPED"}
//                 </span>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </section>
//   );
// }

// export default function ProductionDashboard() {
//   const [activeLine, setActiveLine] = useState("engine");
//   const [selectedShift, setSelectedShift] = useState(null);

//   const [theme, setTheme] = useState(() => {
//     if (typeof window === "undefined") return "dark";

//     const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

//     return savedTheme === "light" || savedTheme === "dark"
//       ? savedTheme
//       : "dark";
//   });

//   const activeLineId = LINE_API_CONFIG[activeLine]?.lineId;

//   const {
//     data: traceabilityApiData,
//     isLoading: isTraceabilityLoading,
//     isError: isTraceabilityError,
//   } = useQuery({
//     queryKey: ["production-dashboard-main", activeLineId, selectedShift],
//     queryFn: () =>
//       fetchTraceabilityDashboard({
//         lineId: activeLineId,
//         shiftNo: selectedShift,
//       }),
//     enabled: Boolean(activeLineId),
//     refetchInterval: 10000,
//     refetchOnWindowFocus: false,
//   });

//   const { data: hourlyApiData } = useQuery({
//     queryKey: ["production-dashboard-hourly", activeLineId, selectedShift],
//     queryFn: () =>
//       fetchHourlyProductionShift({
//         lineId: activeLineId,
//         shiftNo: selectedShift,
//       }),
//     enabled: Boolean(activeLineId),
//     refetchInterval: 10000,
//     refetchOnWindowFocus: false,
//   });

//   const { data: shiftsApiData } = useQuery({
//     queryKey: ["production-dashboard-shifts"],
//     queryFn: fetchShiftsList,
//     staleTime: 5 * 60 * 1000,
//     refetchOnWindowFocus: false,
//   });

//   const data = useMemo(
//     () =>
//       mapProductionDashboardData({
//         apiData: traceabilityApiData,
//         hourlyApiData,
//         activeLine,
//         loading: isTraceabilityLoading,
//         error: isTraceabilityError,
//       }),
//     [
//       traceabilityApiData,
//       hourlyApiData,
//       activeLine,
//       isTraceabilityLoading,
//       isTraceabilityError,
//     ],
//   );

//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     window.localStorage.setItem(THEME_STORAGE_KEY, theme);
//     document.documentElement.setAttribute("data-operatex-production-theme", theme);
//   }, [theme]);

//   const toggleTheme = () => {
//     setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
//   };

//   return (
//     <main
//       className="production-dashboard"
//       data-theme={theme}
//       style={{
//         minHeight: "100vh",
//         background: "var(--main-bg)",
//         padding: "10px 14px 40px",
//         fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
//       }}
//     >
//       <style>{`
//         * {
//           box-sizing: border-box;
//         }

//         .production-dashboard {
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
//           --status-warning-soft: rgba(245,158,11,0.12);
//           --status-bypass-soft: rgba(139,92,246,0.12);

//           --status-ok-border: rgba(16,185,129,0.34);
//           --status-nok-border: rgba(239,68,68,0.34);
//           --status-warning-border: rgba(245,158,11,0.34);
//           --status-bypass-border: rgba(139,92,246,0.38);

//           --chart-grid: rgba(148,163,184,0.16);
//           --chart-text: #cbd5e1;
//           --chart-track: #273449;

//           --tooltip-bg: #111827;
//           --tooltip-text: #f8fafc;
//           --tooltip-muted: #94a3b8;
//           --tooltip-border: rgba(255,255,255,0.12);

//           --input-bg: #111827;
//           --input-border: rgba(255,255,255,0.14);

//           --timeline-bg: #111827;

//           --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
//         }

//         .production-dashboard[data-theme="light"] {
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
//           --status-warning-soft: #fffbeb;
//           --status-bypass-soft: #f5f3ff;

//           --status-ok-border: #a7f3d0;
//           --status-nok-border: #fecaca;
//           --status-warning-border: #fde68a;
//           --status-bypass-border: #ddd6fe;

//           --chart-grid: #e8edf4;
//           --chart-text: #475569;
//           --chart-track: #e2e8f0;

//           --tooltip-bg: #1e293b;
//           --tooltip-text: #ffffff;
//           --tooltip-muted: #94a3b8;
//           --tooltip-border: #334155;

//           --input-bg: #f8fafc;
//           --input-border: #cbd5e1;

//           --timeline-bg: #f1f5f9;

//           --shadow-card: none;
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
//           letter-spacing: 0.02em;
//           transition: all 0.2s ease;
//         }

//         .theme-toggle-button:hover {
//           transform: translateY(-1px);
//         }

//         .theme-toggle-icon {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           color: var(--text-primary);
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

//         .production-dashboard[data-theme="dark"] .theme-toggle-thumb {
//           transform: translateX(15px);
//         }

//         .prod-grid-metrics {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(130px, 1fr));
//           gap: 8px;
//         }

//         .prod-top-layout {
//           display: grid;
//           grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
//           gap: 12px;
//           align-items: stretch;
//         }

//         .prod-main-row {
//           display: grid;
//           grid-template-columns: 8fr 4fr;
//           gap: 10px;
//           margin-bottom: 10px;
//         }

//         .prod-second-row {
//           display: grid;
//           grid-template-columns: 3fr 9fr;
//           gap: 10px;
//           margin-bottom: 10px;
//         }

//         @media (max-width: 1200px) {
//           .prod-top-layout,
//           .prod-main-row,
//           .prod-second-row {
//             grid-template-columns: 1fr !important;
//           }
//         }

//         @media (max-width: 900px) {
//           .prod-grid-metrics {
//             grid-template-columns: repeat(2, 1fr) !important;
//           }
//         }

//         @media (max-width: 480px) {
//           .prod-grid-metrics {
//             grid-template-columns: 1fr !important;
//           }

//           main {
//             padding: 8px !important;
//           }

//           .theme-toggle-button span:nth-child(2) {
//             display: none;
//           }
//         }

//         .recharts-wrapper text {
//           font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
//         }

//         .recharts-legend-item-text {
//           color: var(--text-secondary) !important;
//         }
//       `}</style>

//       <TopProductionRow
//         data={data}
//         activeLine={activeLine}
//         setActiveLine={setActiveLine}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//       />

//       <div className="prod-main-row">
//         <ThroughputCard
//   data={data}
//   selectedShift={selectedShift}
//   setSelectedShift={setSelectedShift}
//   shiftsApiData={shiftsApiData}
//   currentShiftNo={data?.currentShiftNo}
// />
//         <OkNokCard data={data} />
//       </div>

//       <div className="prod-second-row">
//         <UptimeDonut data={data} />
//         <TimelineChart data={data} />
//       </div>
//     </main>
//   );
// }










import React, { useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Factory,

  Gauge,
  Moon,
  RadioTower,
  ShieldCheck,
  Sun,
    ArrowLeft,
  Target,
  TimerReset,
} from "lucide-react";

const LINE_THEME = { engine: "#037e94", frame: "#7c3aed" };
const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";

const API_BASE_URL = "http://localhost:5003";
const TRACEABILITY_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/traceability-data`;
const HOURLY_PRODUCTION_SHIFT_API = `${API_BASE_URL}/api/stage-flow/hourly-production-shift`;
const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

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

const EMPTY_DASHBOARD_DATA = {
  label: "Production Line",
  updatedAt: "No API data",
  summary: {
    totalProduction: 0,
    shiftProduction: 0,
    todayProduction: 0,
    weeklyProduction: 0,
    monthlyProduction: 0,
    todaysTarget: 0,
    actualProduction: 0,
    dynamicTarget: 0,
    ole: 0,
  },
  lineKpis: {
    taktTime: "-",
    ok: 0,
    nok: 0,
    availability: 0,
    performance: 0,
    quality: 0,
  },
  throughputHourly: [],
  modelWiseProduction: [],
  okNokHourly: [],
  uptime: [
    { name: "Running", value: 0 },
    { name: "Down Time", value: 0 },
  ],
  timeline: [],
  hourlyTrend: [],
  fpy: {
    value: 0,
    rejectionCount: 0,
    rejectionRate: 0,
    inlineRework: 0,
    offlineRework: 0,
    ctqCompliance: 0,
    bypass: 0,
    interlock: 0,
  },
};

const firstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== "");

const toNumber = (value, defaultValue = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : defaultValue;
};

function getDisplayTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function getShiftRows(payload) {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data || payload?.shifts || payload?.rows || [];

  return Array.isArray(rows) ? rows : [];
}

async function fetchTraceabilityDashboard({ lineId, shiftNo }) {
  if (!lineId) {
    throw new Error("line_id is missing for selected line");
  }

  const params = new URLSearchParams({ line_id: lineId });

  if (shiftNo) {
    params.set("shift_no", shiftNo);
  }

  const response = await fetch(`${TRACEABILITY_DASHBOARD_API}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Traceability API failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload?.success === false) {
    throw new Error(payload?.message || "Traceability API returned success=false");
  }

  return payload;
}

async function fetchHourlyProductionShift({ lineId, shiftNo }) {
  if (!lineId) {
    throw new Error("line_id is missing for hourly production API");
  }

  const params = new URLSearchParams({ line_id: lineId });

  if (shiftNo) {
    params.set("shift_no", shiftNo);
  }

  const response = await fetch(`${HOURLY_PRODUCTION_SHIFT_API}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Hourly production API failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload?.success === false) {
    throw new Error(payload?.message || "Hourly production API returned success=false");
  }

  return payload;
}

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

function mapProductionDashboardData({ apiData, hourlyApiData, activeLine, loading, error }) {
  const fallbackLabel = LINE_API_CONFIG[activeLine]?.label || "Production Line";

  if (loading && !apiData) {
    return {
      ...EMPTY_DASHBOARD_DATA,

      
      label: fallbackLabel,
      updatedAt: "Loading API data...",
    };
  }

  if (error || !apiData?.success) {
    return {
      ...EMPTY_DASHBOARD_DATA,
      label: fallbackLabel,
      updatedAt: "API error / No data",
    };
  }

  const production = apiData.production || {};
  const efficiency = apiData.efficiency || {};
  const productionQuality = apiData.productionQuality || {};
  const throughput = apiData.throughput || {};
  const fpy = apiData.fpy || {};
  const generatedAt = getDisplayTime(apiData.meta?.generated_at);
  const shiftNo = apiData.shift?.shift_no;
  const modelWiseRows = Array.isArray(apiData.modelWiseProduction)
  ? apiData.modelWiseProduction
  : [];

  const hourlyRows = Array.isArray(hourlyApiData?.data)
    ? hourlyApiData.data
    : Array.isArray(apiData.hourlyProduction)
    ? apiData.hourlyProduction
    : [];

  const throughputHourly = hourlyRows.map((row) => {
    const ok = toNumber(row.ok);
    const nok = toNumber(row.nok);
    const actual = toNumber(firstValue(row.actual, row.production, ok + nok));
    const hourlyThroughput = toNumber(firstValue(row.throughput, actual || ok + nok));

    return {
      hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
      production: actual,
      throughput: hourlyThroughput,
      target: toNumber(firstValue(row.target, row.hourly_target, row.throughput_target, row.planned_target)),
      dynamic: toNumber(firstValue(row.dynamic, row.dynamic_target)),
    };
  });

  return {
    ...EMPTY_DASHBOARD_DATA,
    

    label: apiData.line?.line_name || fallbackLabel,

    updatedAt: `${apiData.shift?.is_live === false ? "Shift Data" : "Live"}${
      shiftNo ? ` · Shift ${shiftNo}` : ""
    }${generatedAt ? ` · ${generatedAt}` : ""}`,

    summary: {
  totalProduction: toNumber(firstValue(production.totalProduction, production.total, production.totalProduction, production.thisMonth)),
  shiftProduction: toNumber(firstValue(apiData.throughput?.completedUnits, productionQuality.ok + productionQuality.nok)), // NEW
  todayProduction: toNumber(firstValue(production.today, production.actualToday)),
  weeklyProduction: toNumber(production.thisWeek),
  monthlyProduction: toNumber(production.thisMonth),
  todaysTarget: toNumber(firstValue(production.plannedToday, production.todaysTarget, production.todayTarget, production.targetToday)),
  actualProduction: toNumber(firstValue(production.actualToday, production.today)),
  dynamicTarget: toNumber(firstValue(production.dynamicTarget, production.dynamic_target)),
  ole: toNumber(efficiency.ole),
},

    lineKpis: {
      taktTime: firstValue(apiData.takt_time, apiData.taktTime, production.taktTime) || "-",
      ok: toNumber(firstValue(productionQuality.ok, throughput.ok)),
      nok: toNumber(firstValue(productionQuality.nok, throughput.nok)),
      availability: toNumber(efficiency.availability),
      performance: toNumber(efficiency.performance),
      quality: toNumber(efficiency.quality),
    },

    throughputHourly,

    modelWiseProduction: modelWiseRows
  .map((row) => ({
    modelId: row.model_id || null,

    modelCode:
      firstValue(
        row.model_code,
        row.modelCode
      ) || "UNKNOWN",

    modelName:
      firstValue(
        row.model_name,
        row.modelName,
        row.model_code
      ) || "Unknown Model",

    production: toNumber(row.production),
    ok: toNumber(row.ok),
    nok: toNumber(row.nok),
  }))
  .sort((a, b) => b.production - a.production),

    okNokHourly: hourlyRows.map((row) => ({
      hour: row.hour || [row.hour_start, row.hour_end].filter(Boolean).join("-") || "-",
      ok: toNumber(row.ok),
      nok: toNumber(row.nok),
    })),

    uptime: Array.isArray(apiData.uptime) && apiData.uptime.length
      ? apiData.uptime.map((item) => ({
          name: item.name || "-",
          value: toNumber(item.value),
        }))
      : EMPTY_DASHBOARD_DATA.uptime,

    timeline: Array.isArray(apiData.timeline)
      ? apiData.timeline.map((item) => ({
          status: item.status || "STOPPED",
          start: item.start || "",
          end: item.end || "",
          minutes: toNumber(item.minutes),
          reason: item.reason || "",
        }))
      : [],

    hourlyTrend: [],

    fpy: {
      value: toNumber(fpy.value),
      rejectionCount: toNumber(fpy.rejectionCount),
      rejectionRate: toNumber(fpy.rejectionRate),
      inlineRework: toNumber(fpy.inlineRework),
      offlineRework: toNumber(fpy.offlineRework),
      ctqCompliance: toNumber(fpy.ctqCompliance),
      bypass: toNumber(fpy.bypass),
      interlock: toNumber(fpy.interlock),
    },
  };
}

function fmtNum(v) {
  return Number(v || 0).toLocaleString("en-IN");
}

function fmtPct(v) {
  const n = Number(v || 0);
  return `${n % 1 === 0 ? n : n.toFixed(1)}%`;
}

function AnimatedCount({ value, suffix = "", decimals = 0, duration = 2000 }) {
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

  const formatted = Number(display).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span>
      {formatted}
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
    <button
      type="button"
      className="theme-toggle-button"
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
    >
      <span className="theme-toggle-icon">
        <Icon size={16} strokeWidth={2.2} />
      </span>
      <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb" />
      </span>
    </button>
  );
}

function SectionHead({ title, right }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 18,
          fontWeight: 700,
          color: "var(--text-primary)",
          letterSpacing: "0.03em",
          textTransform: "uppercase",
        }}
      >
        {title}
      </h2>
      {right}
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background: "var(--tooltip-bg)",
        color: "var(--tooltip-text)",
        borderRadius: 6,
        padding: "10px 14px",
        fontSize: 13,
        fontWeight: 600,
        border: "1px solid var(--tooltip-border)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div
        style={{
          color: "var(--tooltip-muted)",
          marginBottom: 6,
          fontSize: 12,
        }}
      >
        Hour: {label}
      </div>

      {payload.map((item) => (
        <div
          key={item.dataKey}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 3,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: item.color,
              flexShrink: 0,
            }}
          />
          <span>
            {item.name}: <strong>{item.value}</strong>
          </span>
        </div>
      ))}
    </div>
  );
}

function MetricTile({ label, value, icon: Icon, tone }) {
  return (
    <div
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderLeft: `4px solid ${tone}`,
        borderRadius: 6,
        padding: "14px 16px",
        minHeight: 100,
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <span style={{ color: tone }}>
          <Icon size={20} />
        </span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "var(--text-muted)",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
      </div>

      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          color: "var(--text-primary)",
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        <AnimatedCount value={String(value).replace(/[^\d.-]/g, "")} />
        {String(value).includes("%") && (
          <span style={{ fontSize: 22, fontWeight: 700, color: tone }}>%</span>
        )}
      </div>
    </div>
  );
}

function LineKpiPanel({ data, activeLine }) {
  const k = data.lineKpis;
  const accent = LINE_THEME[activeLine];

  const kpis = [
    { label: "Takt Time", value: k.taktTime, icon: Clock3, tone: "#0ea5e9" },
    {
      label: "Availability",
      value: fmtPct(k.availability),
      icon: TimerReset,
      tone: "#2563eb",
    },
    {
      label: "Performance",
      value: fmtPct(k.performance),
      icon: Gauge,
      tone: "#f59e0b",
    },
    {
      label: "Quality",
      value: fmtPct(k.quality),
      icon: ShieldCheck,
      tone: "#16a34a",
    },
  ];

  return (
    <div
      style={{
        background: "var(--card-bg)",
        border: `1px solid ${accent}40`,
        borderTop: `4px solid ${accent}`,
        borderRadius: 6,
        padding: 12,
        height: "100%",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div
        style={{
          background: accent,
          borderRadius: 4,
          padding: "14px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "rgba(255,255,255,0.75)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            {data.label.toUpperCase()}
          </div>

          <div
            style={{
              fontSize: 17,
              fontWeight: 800,
              color: "#ffffff",
              marginTop: 4,
              letterSpacing: "0.05em",
            }}
          >
            Overall Line Efficiency
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: "#ffffff",
              lineHeight: 1,
            }}
          >
            <AnimatedCount value={data.summary.ole} suffix="%" decimals={0} />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            style={{
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderLeft: `3px solid ${tone}`,
              borderRadius: 5,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Icon size={18} color={tone} />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                }}
              >
                {label}
              </span>
            </div>

            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: "var(--text-primary)",
              }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopProductionRow({
  data,
  activeLine,
  setActiveLine,
  theme,
}) {
  const navigate = useNavigate();
  const s = data.summary;
  const accent = LINE_THEME[activeLine];



const metrics = [
  {
    label: "Production (Current Shift)",
    value: fmtNum(s.shiftProduction),
    icon: Factory,
    tone: "#0284c7",
  },
  {
    label: "OK Count",
    value: fmtNum(data.lineKpis.ok),
    icon: CheckCircle2,
    tone: "#16a34a",
  },
  {
    label: "NOK Count",
    value: fmtNum(data.lineKpis.nok),
    icon: AlertTriangle,
    tone: "#ef4444",
  },
  {
    label: "Today's Production",
    value: fmtNum(s.todayProduction),
    icon: Activity,
    tone: "#16a34a",
  },
  {
    label: "Weekly Production",
    value: fmtNum(s.weeklyProduction),
    icon: CalendarDays,
    tone: "#2563eb",
  },
  {
    label: "Monthly Production",
    value: fmtNum(s.monthlyProduction),
    icon: BarChart3,
    tone: "#7c3aed",
  },
  {
    label: "Today's Target",
    value: fmtNum(s.todaysTarget),
    icon: Target,
    tone: "#f59e0b",
  },
  {
    label: "Dynamic Target",
    value: fmtNum(s.dynamicTarget),
    icon: RadioTower,
    tone: "#0ea5e9",
  },
];

  return (
    <section
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderTop: `5px solid ${accent}`,
        borderRadius: 6,
        padding: "14px 16px",
        marginBottom: 10,
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--border)",
          paddingBottom: 12,
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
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

          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 900,
                color: "var(--text-primary)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Production Dashboard
              <span style={{ color: accent, marginLeft: 10 }}>|</span>
              <span style={{ color: accent, marginLeft: 10 }}>
                {data.label.toUpperCase()}
              </span>
            </h1>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--status-ok)",
              background: "var(--status-ok-soft)",
              border: "1px solid var(--status-ok-border)",
              borderRadius: 4,
              padding: "5px 12px",
            }}
          >
            ● {data.updatedAt}
          </span>

          <Toggle activeLine={activeLine} setActiveLine={setActiveLine} />

          {/* <ThemeToggle theme={theme} onToggle={onToggleTheme} /> */}
        </div>
      </div>

      <div className="prod-top-layout">
  <div
    className="prod-grid-metrics"
    onClick={() => navigate("/sap-reports")}
    style={{ cursor: "pointer" }}
  >
    {metrics.map((m) => (
      <MetricTile key={m.label} {...m} />
    ))}
  </div>

  <LineKpiPanel data={data} activeLine={activeLine} />
</div>
    </section>
  );
}

function ThroughputCard({
  data,
  selectedShift,
  setSelectedShift,
  shiftsApiData,
  currentShiftNo,
}) {
  const shiftRows = getShiftRows(shiftsApiData);

  const chartData = useMemo(() => {
    return (data.throughputHourly || []).map((item) => ({
      ...item,
      production: toNumber(item.production),
      throughput: toNumber(item.throughput),
      target: toNumber(item.target),
      dynamic: toNumber(item.dynamic),
    }));
  }, [data.throughputHourly]);

  return (
   <section
  style={{
    background: "var(--card-bg)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    padding: "14px 16px",
    height: 360,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    boxShadow: "var(--shadow-card)",
  }}
>
      <SectionHead
        title="Hourly Production & Throughput"
        right={
          <select
            value={selectedShift || ""}
            onChange={(e) => setSelectedShift(e.target.value ? Number(e.target.value) : null)}
            style={{
              fontSize: 14,
              fontWeight: 700,
              padding: "5px 10px",
              border: "1px solid var(--input-border)",
              borderRadius: 5,
              cursor: "pointer",
              background: "var(--input-bg)",
              color: "var(--text-primary)",
            }}
          >
{shiftRows.length ? (
  shiftRows.map((shift) => {
    const shiftNo = Number(firstValue(shift.shift_no, shift.shiftNo, shift.no));

    const shiftName =
      shift.shift_name ||
      shift.shiftName ||
      `Shift ${shiftNo}`;

    const isCurrentShift = Number(currentShiftNo) === shiftNo;

    return (
      <option key={shiftNo} value={shiftNo}>
        {isCurrentShift ? `${shiftName} (Current Shift)` : shiftName}
      </option>
    );
  })
) : (
  <option value="" disabled>
    No shifts found
  </option>
)}
          </select>
        }
      />

    <div style={{ flex: 1, minHeight: 0 }}>
  <ResponsiveContainer width="100%" height="100%">
    <BarChart
          data={chartData}
          margin={{ top: 8, right: 16, left: -20, bottom: 0 }}
          barGap={4}
          barCategoryGap="22%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--chart-grid)"
          />

          <XAxis
            dataKey="hour"
            tick={{
              fontSize: 13,
              fontWeight: 700,
              fill: "var(--chart-text)",
            }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{
              fontSize: 13,
              fontWeight: 700,
              fill: "var(--chart-text)",
            }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />

          <Tooltip content={<ChartTooltip />} />

          <Legend
            wrapperStyle={{
              fontSize: 13,
              fontWeight: 700,
              paddingTop: 4,
              color: "var(--text-primary)",
            }}
          />

          <Bar
            name="Hourly Production"
            dataKey="production"
            fill="#f59e0b"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
            animationDuration={1200}
          />

          <Bar
            name="Target"
            dataKey="target"
            fill="#ef4444"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
            animationDuration={1400}
          />

          <Line
            name="Hourly Throughput"
            type="monotone"
            dataKey="throughput"
            stroke="#1ec7f1"
            strokeWidth={2.8}
            dot={{ r: 4, fill: "#1ec7f1", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#1ec7f1", strokeWidth: 0 }}
          />
        </BarChart>
      </ResponsiveContainer>
      </div>
    </section>
  );
}

// function OkNokCard({ data }) {
//   const k = data.lineKpis;
//   const ok = Number(k.ok || 0);
//   const nok = Number(k.nok || 0);
//   const total = ok + nok;
//   const okPct = total > 0 ? ((ok / total) * 100).toFixed(1) : 0;
//   const nokPct = total > 0 ? ((nok / total) * 100).toFixed(1) : 0;

//   const cols = [
//     {
//       label: "OK",
//       value: ok,
//       pct: okPct,
//       color: "var(--status-ok)",
//       bg: "var(--status-ok-soft)",
//       border: "var(--status-ok-border)",
//       fill: "var(--status-ok)",
//     },
//     {
//       label: "NOK",
//       value: nok,
//       pct: nokPct,
//       color: "var(--status-nok)",
//       bg: "var(--status-nok-soft)",
//       border: "var(--status-nok-border)",
//       fill: "var(--status-nok)",
//     },
//     {
//       label: "Total",
//       value: total,
//       pct: null,
//       color: "var(--text-secondary)",
//       bg: "var(--elevated-card)",
//       border: "var(--border)",
//       fill: null,
//     },
//   ];

//   return (
//     <section
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         display: "flex",
//         flexDirection: "column",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <SectionHead
//         title="OK / NOK Count"
//         right={
//           <span
//             style={{
//               fontSize: 13,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderRadius: 4,
//               padding: "5px 10px",
//               display: "flex",
//               alignItems: "center",
//               gap: 6,
//             }}
//           >
//             <CheckCircle2 size={15} /> Quality
//           </span>
//         }
//       />

//       <div style={{ flex: 1, display: "flex", gap: 10, alignItems: "stretch" }}>
//         {cols.map(({ label, value, pct, color, bg, border, fill }, i) => (
//           <React.Fragment key={label}>
//             <div
//               style={{
//                 flex: 1,
//                 display: "flex",
//                 flexDirection: "column",
//                 alignItems: "center",
//                 gap: 6,
//               }}
//             >
//               <span
//                 style={{
//                   fontSize: 24,
//                   fontWeight: 900,
//                   color: "var(--text-primary)",
//                   lineHeight: 1,
//                 }}
//               >
//                 {fmtNum(value)}
//               </span>

//               <div
//                 style={{
//                   width: "100%",
//                   flex: 1,
//                   background: bg,
//                   borderRadius: "4px 4px 0 0",
//                   border: `1px solid ${border}`,
//                   position: "relative",
//                   overflow: "hidden",
//                 }}
//               >
//                 {fill && (
//                   <div
//                     style={{
//                       position: "absolute",
//                       bottom: 0,
//                       left: 0,
//                       right: 0,
//                       height: `${pct}%`,
//                       background: fill,
//                       borderRadius: "3px 3px 0 0",
//                       minHeight: pct > 0 ? 4 : 0,
//                       transition: "height 1.2s ease",
//                     }}
//                   />
//                 )}
//               </div>

//               <span
//                 style={{
//                   fontSize: 13,
//                   fontWeight: 800,
//                   color,
//                   textTransform: "uppercase",
//                   letterSpacing: "0.05em",
//                 }}
//               >
//                 {label}
//               </span>

//               {pct !== null ? (
//                 <span
//                   style={{
//                     fontSize: 13,
//                     fontWeight: 700,
//                     color: "var(--text-muted)",
//                   }}
//                 >
//                   {pct}%
//                 </span>
//               ) : (
//                 <span
//                   style={{
//                     fontSize: 13,
//                     fontWeight: 700,
//                     color: "var(--text-muted)",
//                   }}
//                 >
//                   Inspected
//                 </span>
//               )}
//             </div>

//             {i < cols.length - 1 && (
//               <div
//                 style={{
//                   width: 1,
//                   background: "var(--border)",
//                   alignSelf: "stretch",
//                   flexShrink: 0,
//                 }}
//               />
//             )}
//           </React.Fragment>
//         ))}
//       </div>
//     </section>
//   );
// }


function ModelWiseTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const row = payload[0]?.payload || {};

  return (
    <div
      style={{
        background: "var(--tooltip-bg)",
        color: "var(--tooltip-text)",
        border: "1px solid var(--tooltip-border)",
        borderRadius: 6,
        padding: "10px 14px",
        boxShadow: "var(--shadow-card)",
        fontSize: 13,
      }}
    >
      <div
        style={{
          fontWeight: 800,
          marginBottom: 4,
          color: "var(--tooltip-text)",
        }}
      >
        {row.modelCode || "Unknown Model"}
      </div>

      <div
        style={{
          color: "var(--tooltip-muted)",
          marginBottom: 8,
        }}
      >
        {row.modelName || "-"}
      </div>

      <div style={{ marginBottom: 3 }}>
        Production:{" "}
        <strong>{fmtNum(row.production)}</strong>
      </div>

      <div
        style={{
          marginBottom: 3,
          color: "var(--status-ok)",
        }}
      >
        OK: <strong>{fmtNum(row.ok)}</strong>
      </div>

      <div style={{ color: "var(--status-nok)" }}>
        NOK: <strong>{fmtNum(row.nok)}</strong>
      </div>
    </div>
  );
}

function ModelWiseProductionCard({
  data,
  activeLine,
}) {
  const accent = LINE_THEME[activeLine];

  const chartData = useMemo(() => {
    return Array.isArray(data.modelWiseProduction)
      ? data.modelWiseProduction
      : [];
  }, [data.modelWiseProduction]);

  const totalProduction = chartData.reduce(
    (sum, row) =>
      sum + toNumber(row.production),
    0
  );

  return (
    <section
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "14px 16px",
        height: 360,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        boxShadow: "var(--shadow-card)",
      }}
    >
      <SectionHead
        title="Model-Wise Production"
        right={
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--text-secondary)",
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              padding: "5px 10px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Factory size={15} />

            Total: {fmtNum(totalProduction)}
          </span>
        }
      />

      {chartData.length > 0 ? (
        <div style={{ flex: 1, minHeight: 0 }}>
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={chartData}
              margin={{
                top: 12,
                right: 14,
                left: -16,
                bottom: 12,
              }}
              barCategoryGap="28%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--chart-grid)"
              />

              <XAxis
                dataKey="modelCode"
                axisLine={false}
                tickLine={false}
                interval={0}
                height={44}
                tick={{
                  fontSize: 12,
                  fontWeight: 700,
                  fill: "var(--chart-text)",
                }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fontWeight: 700,
                  fill: "var(--chart-text)",
                }}
              />

              <Tooltip
                content={<ModelWiseTooltip />}
                cursor={{
                  fill: "var(--elevated-card)",
                  opacity: 0.45,
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              />

              <Bar
                name="Production"
                dataKey="production"
                fill={accent}
                radius={[5, 5, 0, 0]}
                maxBarSize={48}
                animationDuration={1200}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-muted)",
            fontSize: 14,
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          No model-wise production data found
          for the selected shift.
        </div>
      )}
    </section>
  );
}

function UptimeDonut({ data }) {
  const runningValue =
    data.uptime.find((item) =>
      String(item.name || "").toLowerCase().includes("running"),
    )?.value || 0;

  const downtimeValue =
    data.uptime.find((item) =>
      String(item.name || "").toLowerCase().includes("down"),
    )?.value || 0;

  return (
    <section
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <SectionHead
        title="Uptime vs Down Time"
        right={
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--text-secondary)",
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              padding: "5px 10px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <TimerReset size={15} /> Shift
          </span>
        }
      />

      <div style={{ position: "relative", width: "100%", flex: 1, minHeight: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={[{ name: "Track", value: 100 }]}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={84}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              fill="var(--chart-track)"
              isAnimationActive={false}
            />

            <Pie
              data={data.uptime}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={84}
              startAngle={90}
              endAngle={-270}
              paddingAngle={3}
              stroke="var(--card-bg)"
              strokeWidth={3}
              isAnimationActive
              animationBegin={100}
              animationDuration={1600}
              animationEasing="ease-out"
            >
              {data.uptime.map((_, i) => (
                <Cell
                  key={i}
                  fill={i === 0 ? "var(--status-ok)" : "var(--status-nok)"}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(v) => `${v}%`}
              contentStyle={{
                background: "var(--tooltip-bg)",
                border: "1px solid var(--tooltip-border)",
                borderRadius: 6,
                color: "var(--tooltip-text)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
            background: "var(--card-bg)",
            borderRadius: "50%",
            width: 100,
            height: 100,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border)",
          }}
        >
          <strong
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: "var(--status-ok)",
              lineHeight: 1,
              letterSpacing: "-0.03em",
            }}
          >
            <AnimatedCount value={runningValue} suffix="%" />
          </strong>

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              marginTop: 3,
            }}
          >
            Running
          </span>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginTop: 10,
        }}
      >
        {[
          {
            label: "Running",
            value: runningValue,
            color: "var(--status-ok)",
            bg: "var(--status-ok-soft)",
            border: "var(--status-ok-border)",
          },
          {
            label: "Down Time",
            value: downtimeValue,
            color: "var(--status-nok)",
            bg: "var(--status-nok-soft)",
            border: "var(--status-nok-border)",
          },
        ].map(({ label, value, color, bg, border }) => (
          <div
            key={label}
            style={{
              background: bg,
              border: `1px solid ${border}`,
              borderLeft: `4px solid ${color}`,
              borderRadius: 5,
              padding: "8px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {label}
            </span>

            <strong
              style={{
                fontSize: 20,
                fontWeight: 900,
                color: "var(--text-primary)",
              }}
            >
              <AnimatedCount value={value} suffix="%" />
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function TimelineChart({ data }) {
  const total =
    data.timeline.reduce((s, i) => s + Number(i.minutes || 0), 0) || 1;

  return (
    <section
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "14px 16px",
        height: 300,
        boxShadow: "var(--shadow-card)",
      }}
    >
      <SectionHead
        title="Running / Stopped Timeline"
        right={
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "var(--text-secondary)",
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              padding: "5px 10px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Activity size={15} /> Shift View
          </span>
        }
      />

      <div
        style={{
          background: "var(--timeline-bg)",
          borderRadius: 5,
          padding: "14px 12px",
        }}
      >
        <div
          style={{
            display: "flex",
            height: 40,
            borderRadius: 4,
            overflow: "hidden",
            border: "1px solid var(--border)",
          }}
        >
          {data.timeline.map((item, i) => (
            <div
              key={i}
              title={`${item.status}: ${item.start}–${item.end}${
                item.reason ? ` · ${item.reason}` : ""
              }`}
              style={{
                width: `${(item.minutes / total) * 100}%`,
                minWidth: 14,
                background: item.status === "RUNNING" ? "#22c55e" : "#ef4444",
                borderRight: "1px solid rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--text-muted)",
            marginTop: 5,
          }}
        >
          <span>{data.timeline[0]?.start}</span>
          <span>{data.timeline[data.timeline.length - 1]?.end}</span>
        </div>

        <div
          style={{
            marginTop: 10,
            maxHeight: 148,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 5,
          }}
        >
          {data.timeline.map((item, i) => {
            const running = item.status === "RUNNING";

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "var(--card-bg)",
                  border: "1px solid var(--border)",
                  borderLeft: `4px solid ${running ? "#22c55e" : "#ef4444"}`,
                  borderRadius: 4,
                  padding: "7px 12px",
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--text-secondary)",
                  }}
                >
                  {item.start} – {item.end}
                  <span
                    style={{
                      marginLeft: 10,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                    }}
                  >
                    {item.minutes} min
                  </span>
                </span>

                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: running ? "var(--status-ok)" : "var(--status-nok)",
                    letterSpacing: "0.03em",
                  }}
                >
                  {running ? "RUNNING" : item.reason || "STOPPED"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function ProductionDashboard() {
 const [activeLine, setActiveLine] = useState("engine");
  const [selectedShift, setSelectedShift] = useState(null);
  const [liveShiftNo, setLiveShiftNo] = useState(null);
  const [hasAutoSelectedShift, setHasAutoSelectedShift] = useState(false);

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";

    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    return savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : "dark";
  });

  const activeLineId = LINE_API_CONFIG[activeLine]?.lineId;

  const {
    data: traceabilityApiData,
    isLoading: isTraceabilityLoading,
    isError: isTraceabilityError,
  } = useQuery({
    queryKey: ["production-dashboard-main", activeLineId, selectedShift],
    queryFn: () =>
      fetchTraceabilityDashboard({
        lineId: activeLineId,
        shiftNo: selectedShift,
      }),
    enabled: Boolean(activeLineId),
    refetchInterval: 10000,
    refetchOnWindowFocus: false,
  });



  useEffect(() => {
  setSelectedShift(null);
  setHasAutoSelectedShift(false);
  setLiveShiftNo(null);
}, [activeLine]);


  // NEW: lock onto whatever shift the backend resolves as "current" the first
  // time we see it, and keep tracking which one is actually live.
  useEffect(() => {
    const shift = traceabilityApiData?.shift;
    if (!shift?.shift_no) return;

    if (shift.is_live) {
      setLiveShiftNo(shift.shift_no);
    }

    if (!hasAutoSelectedShift) {
      setSelectedShift(shift.shift_no);
      setHasAutoSelectedShift(true);
    }
  }, [traceabilityApiData, hasAutoSelectedShift]);

  const { data: hourlyApiData } = useQuery({
    queryKey: ["production-dashboard-hourly", activeLineId, selectedShift],
    queryFn: () =>
      fetchHourlyProductionShift({
        lineId: activeLineId,
        shiftNo: selectedShift,
      }),
    enabled: Boolean(activeLineId),
    refetchInterval: 10000,
    refetchOnWindowFocus: false,
  });

  const { data: shiftsApiData } = useQuery({
    queryKey: ["production-dashboard-shifts"],
    queryFn: fetchShiftsList,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const data = useMemo(
    () =>
      mapProductionDashboardData({
        apiData: traceabilityApiData,
        hourlyApiData,
        activeLine,
        loading: isTraceabilityLoading,
        error: isTraceabilityError,
      }),
    [
      traceabilityApiData,
      hourlyApiData,
      activeLine,
      isTraceabilityLoading,
      isTraceabilityError,
    ],
  );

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

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <main
      className="production-dashboard"
      data-theme={theme}
      style={{
        minHeight: "100vh",
        background: "var(--main-bg)",
        padding: "10px 14px 40px",
        fontFamily: "'Montserrat', 'Inter', Arial, sans-serif",
      }}
    >
      <style>{`
        * {
          box-sizing: border-box;
        }

        .production-dashboard {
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
          --status-warning-soft: rgba(245,158,11,0.12);
          --status-bypass-soft: rgba(139,92,246,0.12);

          --status-ok-border: rgba(16,185,129,0.34);
          --status-nok-border: rgba(239,68,68,0.34);
          --status-warning-border: rgba(245,158,11,0.34);
          --status-bypass-border: rgba(139,92,246,0.38);

          --chart-grid: rgba(148,163,184,0.16);
          --chart-text: #cbd5e1;
          --chart-track: #273449;

          --tooltip-bg: #111827;
          --tooltip-text: #f8fafc;
          --tooltip-muted: #94a3b8;
          --tooltip-border: rgba(255,255,255,0.12);

          --input-bg: #111827;
          --input-border: rgba(255,255,255,0.14);

          --timeline-bg: #111827;

          --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
        }

        .production-dashboard[data-theme="light"] {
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
          --status-warning-soft: #fffbeb;
          --status-bypass-soft: #f5f3ff;

          --status-ok-border: #a7f3d0;
          --status-nok-border: #fecaca;
          --status-warning-border: #fde68a;
          --status-bypass-border: #ddd6fe;

          --chart-grid: #e8edf4;
          --chart-text: #475569;
          --chart-track: #e2e8f0;

          --tooltip-bg: #1e293b;
          --tooltip-text: #ffffff;
          --tooltip-muted: #94a3b8;
          --tooltip-border: #334155;

          --input-bg: #f8fafc;
          --input-border: #cbd5e1;

          --timeline-bg: #f1f5f9;

          --shadow-card: none;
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
          letter-spacing: 0.02em;
          transition: all 0.2s ease;
        }

        .theme-toggle-button:hover {
          transform: translateY(-1px);
        }

        .theme-toggle-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--text-primary);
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

        .production-dashboard[data-theme="dark"] .theme-toggle-thumb {
          transform: translateX(15px);
        }

        .prod-grid-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(130px, 1fr));
          gap: 8px;
        }

        .prod-top-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.7fr) minmax(400px, 0.9fr);
          gap: 12px;
          align-items: stretch;
        }

       .prod-main-row {
  display: grid;
  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);
  gap: 10px;
  margin-bottom: 10px;
  align-items: stretch;
}

        .prod-second-row {
          display: grid;
          grid-template-columns: 3fr 9fr;
          gap: 10px;
          margin-bottom: 10px;
        }

        @media (max-width: 1200px) {
          .prod-top-layout,
          .prod-main-row,
          .prod-second-row {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 900px) {
          .prod-grid-metrics {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }

        @media (max-width: 480px) {
          .prod-grid-metrics {
            grid-template-columns: 1fr !important;
          }

          main {
            padding: 8px !important;
          }

          .theme-toggle-button span:nth-child(2) {
            display: none;
          }
        }

        .recharts-wrapper text {
          font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
        }

        .recharts-legend-item-text {
          color: var(--text-secondary) !important;
        }
      `}</style>

      <TopProductionRow
        data={data}
        activeLine={activeLine}
        setActiveLine={setActiveLine}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="prod-main-row">
<ThroughputCard
  data={data}
  selectedShift={selectedShift}
  setSelectedShift={setSelectedShift}
  shiftsApiData={shiftsApiData}
  currentShiftNo={liveShiftNo}   
/>

  <ModelWiseProductionCard
    data={data}
    activeLine={activeLine}
  />
</div>

      <div className="prod-second-row">
        <UptimeDonut data={data} />
        <TimelineChart data={data} />
      </div>
    </main>
  );
}