



// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { useNavigate } from "react-router-dom";
// import {
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   CartesianGrid,
//   Line,
//   Legend,
//   ComposedChart,
// } from "recharts";

// import {
//   BarChart3,
//   Gauge,
//   ShieldCheck,
//   TrendingUp,
//   Factory,
//   Moon,
//   Sun,
//   Maximize2,
//   X,
// } from "lucide-react";

// const STATUS_CONFIG = {
//   OK: {
//     label: "OK",
//     badgeLabel: "OK",
//     color: "var(--status-ok)",
//     text: "var(--status-ok)",
//     softText: "var(--status-ok)",
//     bg: "var(--status-ok-bg)",
//     chipBg: "var(--status-ok-soft)",
//     chipBorder: "var(--status-ok-border)",
//     glow: "var(--status-ok-glow)",
//   },
//   NOK: {
//     label: "NOK",
//     badgeLabel: "NOK",
//     color: "var(--status-nok)",
//     text: "var(--status-nok)",
//     softText: "var(--status-nok)",
//     bg: "var(--status-nok-bg)",
//     chipBg: "var(--status-nok-soft)",
//     chipBorder: "var(--status-nok-border)",
//     glow: "var(--status-nok-glow)",
//   },
// BYPASS: {
//   label: "BYPASS",
//   badgeLabel: "BYPASS",
//   color: "var(--status-bypass)",
//   text: "var(--status-bypass)",
//   softText: "var(--status-bypass)",
//   bg: "var(--status-bypass-bg)",
//   chipBg: "var(--status-bypass-soft)",
//   chipBorder: "var(--status-bypass-border)",
//   glow: "var(--status-bypass-glow)",
// },
// INTERLOCKED: {
//   label: "INTERLOCKED",
//   badgeLabel: "INTERLOCKED",
//   color: "var(--status-warning)",
//   text: "var(--status-warning)",
//   softText: "var(--status-warning)",
//   bg: "var(--status-warning-bg)",
//   chipBg: "var(--status-warning-soft)",
//   chipBorder: "var(--status-warning-border)",
//   glow: "var(--status-warning-glow)",
// },
//  IN_PROCESS: {
//   label: "IN PROCESS",
//   badgeLabel: "IN PROCESS",
//   color: "var(--status-warning)",
//   text: "var(--status-warning)",
//   softText: "var(--status-warning)",
//   bg: "var(--status-warning-bg)",
//   chipBg: "var(--status-warning-soft)",
//   chipBorder: "var(--status-warning-border)",
//   glow: "var(--status-warning-glow)",
// },
//   NO_DATA: {
//     label: "NO DATA",
//     badgeLabel: "NO DATA",
//     color: "var(--status-idle)",
//     text: "var(--status-idle)",
//     softText: "var(--status-idle)",
//     bg: "var(--elevated-card)",
//     chipBg: "var(--elevated-card)",
//     chipBorder: "var(--border)",
//     glow: "rgba(100,116,139,0.16)",
//   },
// };

// const STATUS_LEGEND = ["OK", "NOK", "BYPASS", "INTERLOCKED", "IN_PROCESS"]; 

// function getStageStatusConfig(status) {
//   const normalized = String(status || "")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");

//   if (!normalized) return STATUS_CONFIG.NO_DATA;

//   if (normalized === "BYPASSED") return STATUS_CONFIG.BYPASS;

//   if (
//     normalized === "INTERLOCK" ||
//     normalized === "INTERLOCKED" ||
//     normalized === "LOCKED"
//   ) {
//     return STATUS_CONFIG.INTERLOCKED;
//   }

//   if (
//     normalized === "RUNNING" ||
//     normalized === "PROCESS" ||
//     normalized === "INPROCESS"
//   ) {
//     return STATUS_CONFIG.IN_PROCESS;
//   }

//   return STATUS_CONFIG[normalized] || STATUS_CONFIG.NO_DATA;
// }

// const LINE_THEME = {
//   engine: "var(--accent-primary)",
//   frame: "#A855F7",  // Purple
// };





// const THEME_STORAGE_KEY = "operatex-theme";
// const THEME_EVENT = "operatex-theme-change";
// const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5003";
// const TRACEABILITY_DASHBOARD_ENDPOINT = "/api/stage-flow/traceability-data"; 
// const DASHBOARD_REFRESH_MS = 10000;

// const EMPTY_LINE_DATA = {
//   label: "",
//   liveLabel: "Live Engine",
//   production: {
//     totalProduction: 0,
//     lastDay: 0,
//     lastMonth: 0,
//     plannedToday: 0,
//     actualToday: 0,
//   },
//   efficiency: {
//     ole: 0,
//     availability: 0,
//     performance: 0,
//     quality: 0,
//     lastMonthOle: 0,
//   },
//   productionQuality: {
//     ok: 0,
//     nok: 0,
//     rework: 0,
//     rejection: 0,
//     bypass: 0,
//     interlock: 0,
//   },
//   uptime: [],
//   losses: [],
//   defects: [],
//   fpy: {
//     value: 0,
//     rejectionCount: 0,
//     rejectionRate: 0,
//     inlineRework: 0,
//     offlineRework: 0,
//     ctqCompliance: 0,
//   },
//   stages: [],
//   stageSummary: {},
// };  


// const OVAL_GEOMETRY = {
//   topY: 15.5,     // was 15.2
//   bottomY: 78.5,  // was 81.8 — this was the actual bug
//   leftX: 16.8,
//   rightX: 83.2,
//   arcRx: 8.3,
// };

// const FULLSCREEN_CONVEYOR_GEOMETRY = {
//   left: 8.5,
//   right: 8.5,
//   top: 13,
//   height: 68,
//   borderWidth: 12,
// };


// const COUNT_ANIMATION_DURATION = 2200;

// function AnimatedCount({
//   value,
//   suffix = "",
//   prefix = "",
//   decimals = 0,
//   compact = true,
//   duration = COUNT_ANIMATION_DURATION,
//   pulseScale = 1.38,
//   pulseDuration = 600,
// }) {
//   const target = Number(value || 0);
//   const [displayValue, setDisplayValue] = useState(target === 0 ? 0 : 1);
//   const [isPulsing, setIsPulsing] = useState(false);

//   useEffect(() => {
//     let animationFrame;
//     let pulseTimer;

//     const startTime = performance.now();
//     const startValue = target === 0 ? 0 : 1;

//     const animate = (currentTime) => {
//       const elapsed = currentTime - startTime;
//       const progress = Math.min(elapsed / duration, 1);

//       const easedProgress = 1 - Math.pow(1 - progress, 3);
//       const nextValue = startValue + (target - startValue) * easedProgress;

//       setDisplayValue(progress === 1 ? target : nextValue);

//       if (progress < 1) {
//         animationFrame = requestAnimationFrame(animate);
//       } else {
//         setIsPulsing(true);

//         pulseTimer = setTimeout(() => {
//           setIsPulsing(false);
//         }, pulseDuration);
//       }
//     };

//     setIsPulsing(false);
//     setDisplayValue(startValue);
//     animationFrame = requestAnimationFrame(animate);

//     return () => {
//       cancelAnimationFrame(animationFrame);
//       clearTimeout(pulseTimer);
//     };
//   }, [target, duration, pulseDuration]);

//   const formattedValue = compact
//     ? Number(displayValue).toLocaleString("en-IN", {
//         minimumFractionDigits: decimals,
//         maximumFractionDigits: decimals,
//       })
//     : Number(displayValue).toFixed(decimals);

//   return (
//     <span
//       style={{
//         display: "inline-block",
//         transform: isPulsing ? `scale(${pulseScale})` : "scale(1)",
//         transition: `transform ${pulseDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
//         transformOrigin: "center",
//       }}
//     >
//       {prefix}
//       {formattedValue}
//       {suffix}
//     </span>
//   );
// }

// function calculateProductionPercentage(data) {
//   const { ok, nok, rework, rejection } = data.productionQuality;
//   const totalChecked = ok + nok + rework + rejection;
//   return totalChecked > 0 ? ((ok + rework) / totalChecked) * 100 : 0;
// }

// function visualDistance(a, b, size) {
//   const dx = ((a.left - b.left) / 100) * size.width;
//   const dy = ((a.top - b.top) / 100) * size.height;
//   return Math.hypot(dx, dy);
// }

// function buildOvalPath(size, isFullscreen = false) {

// if (isFullscreen) {
//   const g = FULLSCREEN_CONVEYOR_GEOMETRY;
//   const safeWidth = Math.max(size.width || 1, 1);
//   const safeHeight = Math.max(size.height || 1, 1);

//   // Same belt-band % as inline — the ring CSS is identical in both modes.
//   const topY = OVAL_GEOMETRY.topY;
//   const bottomY = OVAL_GEOMETRY.bottomY;

//   const cy = (topY + bottomY) / 2;
//   const ry = (bottomY - topY) / 2;

//   // Radius in px stays circular regardless of aspect ratio, then convert to % of width.
//   const radiusPx = ((bottomY - topY) / 100) * safeHeight / 2;
//   const arcRx = (radiusPx / safeWidth) * 100;

//   const leftX = g.left + arcRx;
//   const rightX = 100 - g.right - arcRx;

//   const points = [{ left: 50, top: topY }];

//   const addLine = (from, to, steps) => {
//     for (let i = 1; i <= steps; i += 1) {
//       const t = i / steps;

//       points.push({
//         left: from.left + (to.left - from.left) * t,
//         top: from.top + (to.top - from.top) * t,
//       });
//     }
//   };

//   const addArc = (
//     cx,
//     side,
//     startAngle,
//     endAngle,
//     steps,
//   ) => {
//     for (let i = 1; i <= steps; i += 1) {
//       const t = i / steps;
//       const angle =
//         startAngle +
//         (endAngle - startAngle) * t;

//       points.push({
//         left:
//           cx +
//           side *
//             arcRx *
//             Math.cos(angle),

//         top:
//           cy +
//           ry *
//             Math.sin(angle),
//       });
//     }
//   };

//   addLine(
//     { left: 50, top: topY },
//     { left: leftX, top: topY },
//     60,
//   );

//   addArc(
//     leftX,
//     -1,
//     -Math.PI / 2,
//     Math.PI / 2,
//     90,
//   );

//   addLine(
//     { left: leftX, top: bottomY },
//     { left: rightX, top: bottomY },
//     120,
//   );

//   addArc(
//     rightX,
//     1,
//     Math.PI / 2,
//     -Math.PI / 2,
//     90,
//   );

//   addLine(
//     { left: rightX, top: topY },
//     { left: 50, top: topY },
//     60,
//   );

//   let totalLength = 0;

//   const samples = points.map((point, index) => {
//     if (index > 0) {
//       totalLength += visualDistance(
//         points[index - 1],
//         point,
//         size,
//       );
//     }

//     return {
//       ...point,
//       distance: totalLength,
//     };
//   });

//   return {
//     samples,
//     totalLength,
//   };
// }
//   const g = OVAL_GEOMETRY;
//   const cy = (g.topY + g.bottomY) / 2;
//   const ry = (g.bottomY - g.topY) / 2;

//   const points = [{ left: 50, top: g.topY }];

  

//   const addLine = (from, to, steps) => {
//     for (let i = 1; i <= steps; i += 1) {
//       const t = i / steps;
//       points.push({
//         left: from.left + (to.left - from.left) * t,
//         top: from.top + (to.top - from.top) * t,
//       });
//     }
//   };

//   const addArc = (cx, side, startAngle, endAngle, steps) => {
//     for (let i = 1; i <= steps; i += 1) {
//       const t = i / steps;
//       const angle = startAngle + (endAngle - startAngle) * t;

//       points.push({
//         left: cx + side * g.arcRx * Math.cos(angle),
//         top: cy + ry * Math.sin(angle),
//       });
//     }
//   };

//   addLine({ left: 50, top: g.topY }, { left: g.leftX, top: g.topY }, 60);
//   addArc(g.leftX, -1, -Math.PI / 2, Math.PI / 2, 90);
//   addLine(
//     { left: g.leftX, top: g.bottomY },
//     { left: g.rightX, top: g.bottomY },
//     120,
//   );
//   addArc(g.rightX, 1, Math.PI / 2, -Math.PI / 2, 90);
//   addLine({ left: g.rightX, top: g.topY }, { left: 50, top: g.topY }, 60);

//   let totalLength = 0;

//   const samples = points.map((point, index) => {
//     if (index > 0) {
//       totalLength += visualDistance(points[index - 1], point, size);
//     }

//     return {
//       ...point,
//       distance: totalLength,
//     };
//   });

//   return { samples, totalLength };
// }

// function getPointAtDistance(path, distance) {
//   const target =
//     ((distance % path.totalLength) + path.totalLength) % path.totalLength;

//   for (let i = 1; i < path.samples.length; i += 1) {
//     const prev = path.samples[i - 1];
//     const next = path.samples[i];

//     if (target <= next.distance) {
//       const segmentLength = next.distance - prev.distance || 1;
//       const t = (target - prev.distance) / segmentLength;

//       return {
//         left: prev.left + (next.left - prev.left) * t,
//         top: prev.top + (next.top - prev.top) * t,
//       };
//     }
//   }

//   return path.samples[0];
// }

// function getOvalPoint(path, step, total) {
//   if (!total || !path.totalLength) {
//     return { left: 50, top: 50 };
//   }

//   return getPointAtDistance(path, (path.totalLength * step) / total);
// }

// function getArrowAngleAtDistance(path, distance, size) {
//   const epsilon = Math.max(path.totalLength * 0.008, 3);
//   const p1 = getPointAtDistance(path, distance - epsilon);
//   const p2 = getPointAtDistance(path, distance + epsilon);
//   const dx = ((p2.left - p1.left) / 100) * size.width;
//   const dy = ((p2.top - p1.top) / 100) * size.height;
//   return Math.atan2(dy, dx) * (180 / Math.PI);
// }

// function getStageCardSize(total) {
//   const extraStages = Math.max(total - 15, 0);
//   const width = Math.max(72, 118 - extraStages * 5);

//   return {
//     width,
//     minHeight: width <= 82 ? 54 : width <= 100 ? 58 : 64,
//     nameFont: width <= 82 ? 8.8 : width <= 100 ? 9.6 : 11,
//     noFont: width <= 82 ? 9.2 : width <= 100 ? 10 : 11,
//   };
// }


// function normalizeText(value) {
//   return String(value ?? "").trim();
// }

// function normalizeStatusValue(value) {
//   return String(value || "")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");
// }

// function getLineKeyFromLine(line = {}, fallbackKey = "engine") {
//   const lineText = [
//     line.line_name,
//     line.line_code,
//     line.name,
//     line.label,
//     line.line_type,
//     line.type,
//   ]
//     .filter(Boolean)
//     .join(" ")
//     .toLowerCase();

//   if (lineText.includes("engine")) return "engine";
//   if (lineText.includes("frame") || lineText.includes("vin")) return "frame";

//   return fallbackKey;
// }

// function normalizeLineOption(line = {}, index = 0) {
//   const fallbackKey = index === 0 ? "engine" : "frame";
//   const key = getLineKeyFromLine(line, fallbackKey);
//   const lineId = line.line_id || line.id || line.value || line.route_line_id;

//   return {
//     key,
//     line_id: lineId,
//     label:
//       line.line_name ||
//       line.name ||
//       line.label ||
//       (key === "engine" ? "Engine Line" : "Frame Line"),
//     liveLabel: key === "engine" ? "Engine No" : "VIN",
//     raw: line,
//   };
// }

// function getLiveValueByLine(item = {}, activeLine = "engine") {
//   const engineNo = normalizeText(item.engine_no);
//   const vinNo = normalizeText(item.vin_no);

//   if (activeLine === "engine") {
//     return engineNo || vinNo || "—";
//   }

//   return vinNo || engineNo || "—";
// }

// function deriveStageStatus(item = {}) {
//   const directStatus = normalizeStatusValue(
//     item.stage_status ||
//       item.status ||
//       item.line_status ||
//       item.current_engine_status ||
//       item.result ||
//       item.overall_status,
//   );

//   if (!directStatus) return "NO_DATA";

//   if (
//     directStatus === "BYPASS" ||
//     directStatus === "BYPASSED" ||
//     directStatus === "BYPASS_MODE"
//   ) {
//     return "BYPASS";
//   }

//   if (
//     directStatus === "INTERLOCK" ||
//     directStatus === "INTERLOCKED" ||
//     directStatus === "LOCKED"
//   ) {
//     return "INTERLOCKED";
//   }

//   if (
//     directStatus === "OK" ||
//     directStatus === "PASS" ||
//     directStatus === "PASSED"
//   ) {
//     return "OK";
//   }

//   if (
//     directStatus === "NOK" ||
//     directStatus === "NG" ||
//     directStatus === "FAIL" ||
//     directStatus === "FAILED"
//   ) {
//     return "NOK";
//   }

//   if (
//     directStatus === "IN_PROCESS" ||
//     directStatus === "INPROCESS" ||
//     directStatus === "RUNNING" ||
//     directStatus === "PROCESS"
//   ) {
//     return "IN_PROCESS";
//   }

//   return "NO_DATA";
// }

// function isReservedStage(item = {}) {
//   const stageType = normalizeStatusValue(item.stage_type || item.type);
//   const stageName = normalizeStatusValue(item.stage_name || item.name);
//   const operationName = normalizeStatusValue(item.operation_name);

//   return (
//     stageType !== "UNRESERVED" &&
//     stageName !== "UNRESERVED" &&
//     operationName !== "UNRESERVED"
//   );
// }

// function normalizeStageFlowRows(flowData = [], activeLine = "engine") {
//   return flowData
//     .filter(isReservedStage)
//     .map((item = {}, index) => {
//       const liveValue = getLiveValueByLine(item, activeLine);
//       const stageStatus = deriveStageStatus(item);

//       return {
//         id: item.route_step_id || item.stage_id || index + 1,
//         stage_id: item.stage_id || null,
//         route_step_id: item.route_step_id || null,
//         line_id: item.line_id || null,

//         no: item.stage_no || null,
//         stageNo: item.stage_no
//           ? `ST-${item.stage_no}`
//           : item.stage_code || null,

//         name: item.stage_name || null,
//         type: normalizeStageType(item.stage_type || item.type),

//         live: liveValue || null,
//         liveEngineStatus:
//           item.current_engine_status ||
//           item.live_engine_status ||
//           item.engine_status ||
//           null,

//         engineNo: item.engine_no || null,
//         vinNo: item.vin_no || null,
//         modelSku: item.model_sku || item.model_code || null,
//         operation: item.operation_name || null,

//         status: stageStatus,

//         cp: item.cp ?? null,
//         cpk: item.cpk ?? null,
//         mean: item.mean ?? null,
//         sd: item.sd ?? null,
//         sampleCount: item.sample_count || 0,
//         cpGroups: item.cp_groups || [],

//         ok: item.ok_count || item.ok || 0,
//         nok: item.nok_count || item.nok || 0,
//         rejection: item.rejection_count || item.rejection || 0,
//         rework: item.rework_count || item.rework || 0,

//         raw: item,
//       };
//     });
// }


// function normalizeTraceabilityDashboard(payload, activeLine = "engine", selectedLine = null) {
//   const liveLabel =
//     payload?.line?.live_label ||
//     selectedLine?.liveLabel ||
//     (activeLine === "engine" ? "Engine No" : "VIN");

//   return {
//     ...EMPTY_LINE_DATA,

//     label:
//       payload?.line?.line_name ||
//       selectedLine?.label ||
//       (activeLine === "engine" ? "Engine Line" : "Frame Line"),

//     liveLabel,

//     production: {
//       totalProduction: payload?.production?.totalProduction || 0,
//       lastDay: payload?.production?.lastDay || payload?.production?.yesterday || 0,
//       lastMonth: payload?.production?.lastMonth || 0,
//       plannedToday: payload?.production?.plannedToday || 0,
//       actualToday:
//         payload?.production?.actualToday ??
//         payload?.production?.today ??
//         0,
//     },

//     efficiency: {
//       ole: payload?.efficiency?.ole || 0,
//       availability: payload?.efficiency?.availability || 0,
//       performance: payload?.efficiency?.performance || 0,
//       quality: payload?.efficiency?.quality || 0,
//       lastMonthOle: payload?.efficiency?.lastMonthOle || 0,
//     },

//     productionQuality: {
//       ok: payload?.productionQuality?.ok || 0,
//       nok: payload?.productionQuality?.nok || 0,
//       rework: payload?.productionQuality?.rework || 0,
//       rejection: payload?.productionQuality?.rejection || 0,
//       bypass: payload?.productionQuality?.bypass || 0,
//       interlock: payload?.productionQuality?.interlock || 0,
//     },

//     uptime: payload?.uptime || [],
//     losses: payload?.losses || [],
//     defects: payload?.defects || [],

//     fpy: {
//       value: payload?.fpy?.value || 0,
//       rejectionCount: payload?.fpy?.rejectionCount || 0,
//       rejectionRate: payload?.fpy?.rejectionRate || 0,
//       inlineRework: payload?.fpy?.inlineRework || 0,
//       offlineRework: payload?.fpy?.offlineRework || 0,
//       ctqCompliance: payload?.fpy?.ctqCompliance || 0,
//       bypass: payload?.fpy?.bypass || 0,
//       interlock: payload?.fpy?.interlock || 0,
//       bypassInterlockText: payload?.fpy?.bypassInterlockText || "0 / 0",
//     },

//     reworkSummary: payload?.reworkSummary || {},

//     stages: normalizeStageFlowRows(payload?.stages || [], activeLine),

//     stageSummary: {
//       total: payload?.stages?.length || 0,
//       bypass: payload?.productionQuality?.bypass || 0,
//       interlock: payload?.productionQuality?.interlock || 0,
//       ok: payload?.productionQuality?.ok || 0,
//       nok: payload?.productionQuality?.nok || 0,
//       rework: payload?.productionQuality?.rework || 0,
//       rejection: payload?.productionQuality?.rejection || 0,
//     },

//     shift: payload?.shift || null,
//     filters: payload?.filters || null,
//     meta: payload?.meta || null,
//     hourlyProduction: payload?.hourlyProduction || [],
//   };
// }

// function normalizeStageType(type) {
//   const normalized = normalizeStatusValue(type);

//   if (normalized === "TIGHTENING") return "DC_TOOL";
//   if (normalized === "DC_TOOL") return "DC_TOOL";
//   if (normalized === "PART_SCAN") return "PART_SCAN";
//   if (normalized === "LEAK_TEST") return "LEAK_TEST";
//   if (normalized === "OIL_FILL") return "OIL_FILL";
//   if (normalized === "CTQ") return "CTQ";

//   return normalized || "PART_SCAN";
// }



// function buildUrl(path, params = {}) {
//   const base = String(API_BASE_URL || "").replace(/\/$/, "");
//   const url = new URL(`${base}${path}`);

//   Object.entries(params).forEach(([key, value]) => {
//     if (value !== undefined && value !== null && value !== "") {
//       url.searchParams.set(key, value);
//     }
//   });

//   return url.toString();
// }


// async function fetchJson(url, errorMessage) {
//   const response = await fetch(url);

//   if (!response.ok) {
//     throw new Error(`${errorMessage} (${response.status})`);
//   }

//   return response.json();
// }

// async function fetchLinesApi() {
//   const payload = await fetchJson(buildUrl("/api/lines"), "Lines API failed");

//   const lineData = Array.isArray(payload?.data)
//     ? payload.data
//     : Array.isArray(payload?.lines)
//       ? payload.lines
//       : Array.isArray(payload)
//         ? payload
//         : [];

//   return lineData
//     .map((line, index) => normalizeLineOption(line, index))
//     .filter((line) => line.line_id);
// }

// async function fetchTraceabilityDashboardApi({ lineId, date, shiftNo }) {
//   const payload = await fetchJson(
//     buildUrl(TRACEABILITY_DASHBOARD_ENDPOINT, {
//       line_id: lineId,
//       date,
//       ...(shiftNo ? { shift_no: shiftNo } : {}),
//     }),
//     "Traceability dashboard API failed",
//   );

//   if (payload?.success === false) {
//     throw new Error(payload?.message || "Traceability dashboard API failed");
//   }

//   return payload;
// }


// function Toggle({ activeLine, setActiveLine, lineOptions = [], setSelectedLineId }) {
//   const handleLineSelect = (line) => {
//     setActiveLine(line);

//     const selectedOption =
//       lineOptions.find((item) => item.key === line) ||
//       lineOptions.find((item) => getLineKeyFromLine(item.raw, line) === line);

//     if (selectedOption?.line_id) {
//       setSelectedLineId(selectedOption.line_id);
//     }
//   };

//   return (
//     <div className="segmented-control">
//       {["engine", "frame"].map((line) => (
//         <button
//           key={line}
//           type="button"
//           onClick={(e) => {
//             e.stopPropagation();
//             handleLineSelect(line);
//           }}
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
//       onClick={(event) => {
//         event.stopPropagation();
//         onToggle();
//       }}
//       aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
//       aria-pressed={isDark}
//       title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
//     >
//       <span className="theme-toggle-icon" aria-hidden="true">
//         <Icon size={16} strokeWidth={2.2} />
//       </span>
//       <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
//       <span className="theme-toggle-track" aria-hidden="true">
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
//           fontSize: 15,
//           fontWeight: 800,
//           color: "var(--text-primary)",
//           letterSpacing: "0.06em",
//           textTransform: "uppercase",
//         }}
//       >
//         {title}
//       </h2>
//       {right}
//     </div>
//   );
// }

// function DashboardHeader({
//   activeLine,
//   setActiveLine,
//   selectedLineId,
//   setSelectedLineId,
//   lineOptions,
//   data,
//   theme,
//   onToggleTheme,
// }) {
//   const accent = LINE_THEME[activeLine];

//   const shiftNo = data?.shift?.shift_no;
//   const isLive = data?.shift?.is_live !== false; // only false explicitly turns it off
//   const shiftLabel = `${isLive ? "Live" : "Shift Data"}${shiftNo ? ` · Shift ${shiftNo}` : ""}`;

//   return (
//     <section
//       className="dashboard-header theme-card"
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderTop: `5px solid ${accent}`,
//         padding: "12px 16px",
//         marginBottom: 10,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "space-between",
//         flexWrap: "wrap",
//         gap: 10,
//       }}
//     >
//       <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//         <Factory size={26} color={accent} />
//         <h1
//           style={{
//             margin: 0,
//             fontSize: 20,
//             fontWeight: 900,
//             color: "var(--text-primary)",
//             letterSpacing: "0.06em",
//             textTransform: "uppercase",
//           }}
//         >
//           Traceability Dashboard
//         </h1>
//         <span
//           style={{
//             color: accent,
//             fontSize: 20,
//             fontWeight: 900,
//             margin: "0 2px",
//           }}
//         >
//           |
//         </span>
//         <span
//           style={{
//             fontSize: 16,
//             fontWeight: 800,
//             color: accent,
//             letterSpacing: "0.06em",
//             textTransform: "uppercase",
//           }}
//         >
//           {data.label.toUpperCase()}
//         </span>
//       </div>

//       <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//  <span
//         style={{
//           fontSize: 13,
//           fontWeight: 700,
//           color: isLive ? "var(--status-ok)" : "var(--text-secondary)",
//           background: isLive ? "var(--status-ok-soft)" : "var(--elevated-card)",
//           border: `1px solid ${isLive ? "var(--status-ok-border)" : "var(--border)"}`,
//           borderRadius: 4,
//           padding: "5px 12px",
//         }}
//       >
//         ● {shiftLabel}
//       </span>
//         <Toggle
//           activeLine={activeLine}
//           setActiveLine={setActiveLine}
//           selectedLineId={selectedLineId}
//           setSelectedLineId={setSelectedLineId}
//           lineOptions={lineOptions}
//         />
//         <ThemeToggle theme={theme} onToggle={onToggleTheme} />
//       </div>
//     </section>
//   );
// }

// function StatPair({ label, value, color }) {
//   return (
//     <div
//       className="stat-pair"
//       style={{
//         background: "var(--elevated-card)",
//         border: "1px solid var(--border)",
//         borderLeft: `3px solid ${color}`,
//         padding: "8px 12px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "space-between",
//       }}
//     >
//       <span
//         style={{
//           fontSize: 13,
//           fontWeight: 700,
//           color: "var(--text-muted)",
//           textTransform: "uppercase",
//           letterSpacing: "0.03em",
//         }}
//       >
//         {label}
//       </span>
//       <strong
//         style={{
//           fontSize: 18,
//           fontWeight: 900,
//           color: "var(--text-primary)",
//         }}
//       >
//         {value}
//       </strong>
//     </div>
//   );
// }

// function KpiCard({
//   label,
//   subtitle,
//   icon: Icon,
//   accent,
//   headerValue,
//   headerSuffix,
//   headerDecimals = 0,
//   children,
//   onClick,
//   clickableLabel,
// }) {
//   return (
//     <section
//       role={onClick ? "button" : undefined}
//       tabIndex={onClick ? 0 : undefined}
//       aria-label={clickableLabel || label}
//       className="theme-card kpi-card"
//       onClick={onClick}
//       onKeyDown={(e) => {
//         if (!onClick) return;
//         if (e.key === "Enter" || e.key === " ") {
//           e.preventDefault();
//           onClick(e);
//         }
//       }}
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderTop: `4px solid ${accent}`,
//         padding: "14px 16px",
//         minHeight: 160,
//         cursor: onClick ? "pointer" : "default",
//         boxShadow: "var(--shadow-card)",
//       }}
//     >
//       <div
//         style={{
//           display: "flex",
//           alignItems: "flex-start",
//           justifyContent: "space-between",
//           borderBottom: "1px solid var(--border)",
//           paddingBottom: 10,
//           marginBottom: 12,
//         }}
//       >
//         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//           <div
//             style={{
//               width: 40,
//               height: 40,
//               background: `${accent}22`,
//               border: `1px solid ${accent}38`,
//               borderRadius: 10,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               flexShrink: 0,
//               boxShadow: `0 0 20px ${accent}1f`,
//             }}
//           >
//             <Icon size={22} color={accent} />
//           </div>
//           <div>
//             <div
//               style={{
//                 fontSize: 22,
//                 fontWeight: 800,
//                 color: accent,
//                 letterSpacing: "0.06em",
//                 textTransform: "uppercase",
//               }}
//             >
//               {label}
//             </div>
           
//           </div>
//         </div>

//         <div style={{ textAlign: "right" }}>
//           <strong
//             style={{
//               fontSize: 26,
//               fontWeight: 900,
//               color: "var(--text-primary)",
//               lineHeight: 1,
//             }}
//           >
//             <AnimatedCount
//               value={headerValue}
//               suffix={headerSuffix}
//               decimals={headerDecimals}
//             />
//           </strong>
//           <div
//             style={{
//               fontSize: 11,
//               fontWeight: 700,
//               color: "var(--text-muted)",
//               textTransform: "uppercase",
//               letterSpacing: "0.08em",
//               marginTop: 3,
//             }}
//           >
//             Today
//           </div>
//         </div>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
//         {children}
//       </div>
//     </section>
//   );
// }

// function ProductionCard({ data, activeLine, setActiveLine }) {
//   const navigate = useNavigate();
//   const p = data.production;
//   const accent = "var(--status-nok)";

//   return (
//     <KpiCard
//       label="Production"
//       subtitle="Live Overview"
//       icon={BarChart3}
//       accent={accent}
//       headerValue={p.actualToday}
//       onClick={() => navigate("/production-dashboard")}
//       clickableLabel="Open production dashboard"
//     >
//       <StatPair
//         label="Today"
//         value={<AnimatedCount value={p.actualToday} />}
//         color="var(--status-ok)"
//       />
//       <StatPair
//         label="Last Day"
//         value={<AnimatedCount value={p.lastDay} />}
//         color="var(--status-ok)"
//       />
//       <StatPair
//         label="This Month"
//         value={<AnimatedCount value={p.totalProduction} />}
//         color="var(--blue-accent)"
//       />
//       <StatPair
//         label="Last Month"
//         value={<AnimatedCount value={p.lastMonth} />}
//         color="var(--status-bypass)"
//       />
//     </KpiCard>
//   );
// }

// function EfficiencyCard({ data, activeLine }) {
//   const e = data.efficiency;

//   return (
//     <KpiCard
//       label="OLE"
//       subtitle="Overall Line Efficiency"
//       icon={TrendingUp}
//       accent="var(--status-ok)"
//       headerValue={e.ole}
//       headerSuffix="%"
//     >
//       <StatPair
//         label="Availability"
//         value={<AnimatedCount value={e.availability} suffix="%" />}
//         color="var(--blue-accent)"
//       />
//       <StatPair
//         label="Performance"
//         value={<AnimatedCount value={e.performance} suffix="%" />}
//         color="var(--status-ok)"
//       />
//       <StatPair
//         label="Quality"
//         value={<AnimatedCount value={e.quality} suffix="%" />}
//         color="var(--status-warning)"
//       />
//       <StatPair
//         label="Last Month"
//         value={<AnimatedCount value={e.lastMonthOle} suffix="%" />}
//         color="var(--status-nok)"
//       />
//     </KpiCard>
//   );
// }

// function ProductionQualityCard({ data, activeLine }) {
//   const navigate = useNavigate();

//   const q = data.productionQuality;
//   const productionPercentage = calculateProductionPercentage(data);

//   return (
//     <KpiCard
//       label="Quality"
//       subtitle="Production Quality"
//       icon={Gauge}
//       accent="var(--status-bypass)"
//       headerValue={productionPercentage}
//       headerSuffix="%"
//       headerDecimals={1}
//       onClick={() => navigate("/quality-dashboard")}
//       clickableLabel="Open quality dashboard"
//     >
//       <StatPair
//         label="OK"
//         value={<AnimatedCount value={q.ok} />}
//         color="var(--status-ok)"
//       />
//       <StatPair
//         label="NOK"
//         value={<AnimatedCount value={q.nok} />}
//         color="var(--status-nok)"
//       />
//       <StatPair
//         label="Rework"
//         value={<AnimatedCount value={q.rework} />}
//         color="var(--status-warning)"
//       />
//       <StatPair
//         label="Rejection"
//         value={<AnimatedCount value={q.rejection} />}
//         color="var(--status-nok)"
//       />
//     </KpiCard>
//   );
// }

// function getStageNameFont(name = "") {
//   const len = String(name || "").trim().length;

//   if (len <= 8) return "15px";
//   if (len <= 12) return "14px";
//   if (len <= 16) return "13px";
//   if (len <= 22) return "11.8px";
//   if (len <= 30) return "10.5px";
//   if (len <= 42) return "9.4px";
//   return "8.4px";
// }

// function getStageNameLineClamp(name = "") {
//   const len = String(name || "").trim().length;
//   return len <= 16 ? 2 : 3;
// }


// function isBlankPitchLiveValue(value) {
//   const normalized = String(value ?? "")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s_-]+/g, "");

//   return (
//     !normalized ||
//     normalized === "NULL" ||
//     normalized === "N/A" ||
//     normalized === "NA" ||
//     normalized === "—" ||
//     normalized === "-" ||
//     normalized === "BLANKPITCH" ||
//     normalized === "BLANPITCH"
//   );
// }

// function resolveKnownCardStatus(value) {
//   const status = normalizeStatusValue(value);

//   if (!status || status === "NO_DATA") return "NO_DATA";

//   if (["OK", "PASS", "PASSED"].includes(status)) {
//     return "OK";
//   }

//   if (["NOK", "NG", "FAIL", "FAILED", "NOT_OK", "NOTOK"].includes(status)) {
//     return "NOK";
//   }

//   if (
//     [
//       "IN_PROCESS",
//       "INPROGRESS",
//       "IN_PROGRESS",
//       "RUNNING",
//       "PROCESS",
//       "WIP",
//     ].includes(status)
//   ) {
//     return "IN_PROCESS";
//   }

//   if (["INTERLOCK", "INTERLOCKED", "LOCKED"].includes(status)) {
//     return "INTERLOCKED";
//   }

//   if (["BYPASS", "BYPASSED", "BYPASS_MODE"].includes(status)) {
//     return "BYPASS";
//   }

//   return "NO_DATA";
// }

// function getEffectiveStageCardStatus(stage = {}, isFirstStage = false) {
//   const stageStatusRaw =
//     stage.status ||
//     stage.stage_status ||
//     stage.raw?.stage_status;

//   const liveEngineStatusRaw =
//     stage.liveEngineStatus ||
//     stage.live_engine_status ||
//     stage.raw?.live_engine_status;

//   const liveValue =
//     stage.live ??
//     stage.live_engine ??
//     stage.engineNo ??
//     stage.engine_no ??
//     stage.vinNo ??
//     stage.vin_no ??
//     stage.raw?.live_engine ??
//     stage.raw?.engine_no ??
//     stage.raw?.vin_no;

//   const stageStatus = resolveKnownCardStatus(stageStatusRaw);
//   const liveEngineStatus = resolveKnownCardStatus(liveEngineStatusRaw);

//   /*
//     Final priority:
//     1. If live engine is null / blank / BLANKPITCH / BLANPITCH => BYPASS
//     2. If stage_status is BYPASS => BYPASS
//     3. Otherwise show live_engine_status color
//     4. If live_engine_status is NO_DATA, fallback to stage_status
//     5. Else NO_DATA
//   */

// if (isBlankPitchLiveValue(liveValue)) {
//   return isFirstStage ? "INTERLOCKED" : "BYPASS";
// }

// /*
//  * Physical rule:
//  * If stage_status has no data, the stage is physically bypassed.
//  */
// if (stageStatus === "NO_DATA") {
//   return isFirstStage ? "INTERLOCKED" : "BYPASS";
// }

// if (stageStatus === "BYPASS") {
//   return "BYPASS";
// }

// if (liveEngineStatus !== "NO_DATA") {
//   return liveEngineStatus;
// }

// return stageStatus;
// }


// // ============================================================
// // LINE LAYOUT POSITION CONFIGURATION
// // ============================================================

// /*
//  * ENGINE LINE:
//  * 18% of the complete oval path always remains empty between
//  * the last stage and the first stage.
//  *
//  * New stages will be distributed between the first and last
//  * stages without filling this permanent reserved gap.
//  */
// const ENGINE_RESERVED_GAP_RATIO = 0.12;



// /*
//  * Number of points checked while finding the requested
//  * starting position on the conveyor.
//  */
// const PATH_SAMPLE_COUNT = 720;

// /**
//  * Keeps a path index inside the valid circular path range.
//  */
// function normalizePathIndex(index, total) {
//   if (!Number.isFinite(total) || total <= 0) {
//     return 0;
//   }

//   return ((index % total) + total) % total;
// }

// /**
//  * Finds the nearest position on the oval path for:
//  *
//  * ENGINE LINE:
//  * First stage starts from left-bottom.
//  *
//  * FRAME LINE:
//  * First stage starts from left-center.
//  */
// function findPathStartIndex(ovalPath, total, startMode) {
//   if (!ovalPath?.totalLength || total <= 0) {
//     return 0;
//   }

//   let selectedIndex = 0;
//   let selectedScore = Number.POSITIVE_INFINITY;

//  const targetTop =
//   startMode === "fullscreen-left-bottom"
//     ? FULLSCREEN_CONVEYOR_GEOMETRY.top +
//       FULLSCREEN_CONVEYOR_GEOMETRY.height
//     : startMode === "left-bottom"
//       ? 75
//       : 50;

//   for (
//     let sampleIndex = 0;
//     sampleIndex < PATH_SAMPLE_COUNT;
//     sampleIndex += 1
//   ) {
//     const pathIndex =
//       (sampleIndex / PATH_SAMPLE_COUNT) * total;

//     const point = getOvalPoint(
//       ovalPath,
//       pathIndex,
//       total,
//     );

//     /*
//      * Priority:
//      * 1. Keep the stage on the left side.
//      * 2. Keep the stage near the required vertical position.
//      */
//     const leftDistance = point.left;
//     const verticalDistance = Math.abs(
//       point.top - targetTop,
//     );

//     const score =
//       leftDistance * 2.5 +
//       verticalDistance;

//     if (score < selectedScore) {
//       selectedScore = score;
//       selectedIndex = pathIndex;
//     }
//   }

//   return selectedIndex;
// }


// function StageNode({
//   stage,
//   liveLabel,
//   position,
//   cardSize,
//   onStageClick,
//   isStart,
//   isFullscreen,
// }) {
//   const effectiveStatus =
//   getEffectiveStageCardStatus(stage, isStart);

//   const statusConfig =
//     getStageStatusConfig(effectiveStatus);

//   const rawStageStatus =
//     stage.status ||
//     stage.stage_status ||
//     stage.raw?.stage_status ||
//     "NO_DATA";

//   const rawStageStatusConfig =
//     getStageStatusConfig(rawStageStatus);

//   const rawStatus = String(
//     effectiveStatus || statusConfig.label || "",
//   )
//     .toLowerCase()
//     .replace(/[\s_-]/g, "");

//   const statusClass = rawStatus.includes("nok")
//     ? "status-nok"
//     : rawStatus.includes("bypass")
//       ? "status-bypass"
//       : rawStatus.includes("process") ||
//           rawStatus.includes("running") ||
//           rawStatus.includes("interlock") ||
//           rawStatus.includes("locked")
//         ? "status-inproc"
//         : rawStatus.includes("ok")
//           ? "status-ok"
//           : "status-nodata";

//   const ledClass =
//     statusClass === "status-ok"
//       ? "stage-led-ok"
//       : statusClass === "status-bypass"
//         ? "stage-led-bypass"
//         : "stage-led";

//   const stageColor =
//     statusConfig.color || "var(--status-ok)";

//   const stageGlow =
//     statusConfig.glow || "var(--status-ok-glow)";

//   const stageName = String(stage.name || "");

//   const dynamicNameFont =
//     getStageNameFont(stageName);

//   const dynamicLineClamp =
//     getStageNameLineClamp(stageName);

//   const handleKeyDown = (event) => {
//     if (
//       event.key === "Enter" ||
//       event.key === " "
//     ) {
//       event.preventDefault();
//       onStageClick(stage);
//     }
//   };


//   const tooltipPlacement = useMemo(() => {
//   const isNearTop = position.top < 28;
//   const isNearBottom = position.top > 68;
//   const isNearLeft = position.left < 18;
//   const isNearRight = position.left > 82;

//   let top;
//   let bottom;
//   let left = "50%";
//   let transform = "translateX(-50%)";

//   if (isNearBottom) {
//     bottom = "calc(100% + 12px)";
//   } else {
//     top = "calc(100% + 12px)";
//   }

//   if (isNearLeft) {
//     left = 0;
//     transform = "none";
//   }

//   if (isNearRight) {
//     left = "auto";
//     transform = "none";
//   }

//   return {
//     top,
//     bottom,
//     left,
//     right: isNearRight ? 0 : "auto",
//     transform,
//   };
// }, [position.left, position.top]);

//   return (
//     <div
//       className={`oval-stage-card premium-stage-card ${statusClass} position-absolute d-flex flex-column justify-content-between`}
//       role="button"
//       tabIndex={0}
//       onClick={() => onStageClick(stage)}
//       onKeyDown={handleKeyDown}
//       style={{
//         left: `${position.left}%`,
//         top: `${position.top}%`,
//         width: `${cardSize.width}px`,
//         minHeight: `${cardSize.minHeight + 14}px`,
//         transform: "translate(-50%, -50%)",
//         border: `2px solid ${stageColor}`,
//         background: statusConfig.bg,
//         borderRadius: 16,
//         padding: "9px 10px 10px",
//         gap: 5,
//         transition:
//           "transform 220ms ease, filter 220ms ease, border-color 220ms ease, box-shadow 220ms ease, background-color 250ms ease, color 250ms ease",
//         zIndex: 5,
//         cursor: "pointer",
//         userSelect: "none",
//         backdropFilter: "blur(5px)",
//         boxShadow: `0 10px 24px var(--stage-shadow), 0 0 18px ${stageGlow}`,
//         "--stage-color": stageColor,
//         "--stage-glow": stageGlow,
//       }}
//     >

//           {isStart && (
//       <span
//         className="stage-start-badge"
//         title="Start of line"
//         style={{
//           position: "absolute",
//           top: -9,
//           left: -9,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           width: 20,
//           height: 20,
//           borderRadius: "50%",
//           background: "var(--accent-primary)",
//           color: "#fff",
//           fontSize: 10,
//           fontWeight: 900,
//           boxShadow: "0 0 0 3px var(--card-bg), 0 0 10px var(--accent-primary)",
//           zIndex: 6,
//         }}
//       >
//         ▶
//       </span>
//     )}

//       <div className="stage-content d-flex align-items-center justify-content-between gap-2">
//         <div className="d-flex align-items-center gap-1">
//           <span
//             className={`rounded-circle ${ledClass}`}
//             style={{
//               width: 10,
//               height: 10,
//               background: stageColor,
//               boxShadow: `0 0 9px ${stageColor}, 0 0 0 4px ${stageGlow}`,
//               flexShrink: 0,
//             }}
//           />

//           <span
//             className="fw-black text-nowrap"
//             style={{
//               fontSize: cardSize.noFont + 2,
//               lineHeight: 1,
//               color: "var(--stage-title)",
//               letterSpacing: "-0.03em",
//               fontWeight: 950,
//             }}
//           >
//             {stage.stageNo ||
//               `ST ${stage.no || "—"}`}
//           </span>
//         </div>
//       </div>

//       <strong
//         className="stage-content stage-card-name"
//         style={{
//           WebkitLineClamp: dynamicLineClamp,
//           minHeight:
//             dynamicLineClamp === 3 ? 39 : 31,
//           color: "var(--stage-title)",
//           fontSize: dynamicNameFont,
//           lineHeight: 1.12,
//           fontWeight: 900,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           textShadow: "var(--stage-text-shadow)",
//         }}
//       >
//         {stage.name}
//       </strong>

//       <div className="stage-content stage-status-strip" />

//       <div
//         className="stage-tooltip position-absolute text-start"
//         style={{
//   display: "none",

//   top: tooltipPlacement.top,
//   bottom: tooltipPlacement.bottom,
//   left: tooltipPlacement.left,
//   right: tooltipPlacement.right,
//   transform: tooltipPlacement.transform,

//   width: isFullscreen ? 280 : 260,
//   maxWidth: "calc(100vw - 48px)",

//   background: "var(--tooltip-bg)",
//   borderRadius: 14,
//   padding: 12,
//   boxShadow: `0 20px 38px rgba(2, 6, 23, 0.38), 0 0 24px ${stageGlow}`,
//   zIndex: 99999,
//   border: `1px solid ${stageColor}`,
//   color: "var(--tooltip-text)",
// }}
//       >
//         <div
//           style={{
//             display: "grid",
//             gap: 8,
//             fontSize: 12,
//             fontWeight: 700,
//           }}
//         >
//           <div>
//             <span
//               style={{
//                 color: "var(--tooltip-muted)",
//               }}
//             >
//               {liveLabel || "Live Engine"}:{" "}
//             </span>

//             <strong
//               style={{
//                 color: "var(--tooltip-text)",
//               }}
//             >
//               {stage.live || ""}
//             </strong>
//           </div>

//           <div>
//             <span
//               style={{
//                 color: "var(--tooltip-muted)",
//               }}
//             >
//               Live Engine Status:{" "}
//             </span>

//             <strong
//               style={{
//                 color: "var(--tooltip-text)",
//               }}
//             >
//               {stage.liveEngineStatus || ""}
//             </strong>
//           </div>

//           <div>
//             <span
//               style={{
//                 color: "var(--tooltip-muted)",
//               }}
//             >
//               Stage Name:{" "}
//             </span>

//             <strong
//               style={{
//                 color: "var(--tooltip-text)",
//               }}
//             >
//               {stage.name || ""}
//             </strong>
//           </div>

// <div>
//   <span
//     style={{
//       color: "var(--tooltip-muted)",
//     }}
//   >
//     Stage Status:{" "}
//   </span>

//   <strong style={{ color: statusConfig.color }}>
//     {isStart
//       ? statusConfig.label
//       : rawStageStatusConfig.label || rawStageStatus}
//   </strong>
// </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function LineLayout({
//   data,
//   activeLine,
//   stageLoading,
//   stageError,
//   onStageClick,
// }) {
//   const containerRef = useRef(null);

//   const stages = data?.stages || [];
//   const total = stages.length;

//   const [layoutSize, setLayoutSize] = useState({
//     width: 1400,
//     height: 360,
//   });


//   // ADD RIGHT AFTER IT
// const [isFullscreen, setIsFullscreen] = useState(false);

// // Lock page scroll while fullscreen is open
// useEffect(() => {
//   if (!isFullscreen) return undefined;
//   const previousOverflow = document.body.style.overflow;
//   document.body.style.overflow = "hidden";
//   return () => {
//     document.body.style.overflow = previousOverflow;
//   };
// }, [isFullscreen]);

// // Close on Escape
// useEffect(() => {
//   if (!isFullscreen) return undefined;
//   const handleKey = (e) => {
//     if (e.key === "Escape") setIsFullscreen(false);
//   };
//   window.addEventListener("keydown", handleKey);
//   return () => window.removeEventListener("keydown", handleKey);
// }, [isFullscreen]);



//  useEffect(() => {
//   const element = containerRef.current;

//   if (!element) {
//     return undefined;
//   }

//     const updateSize = () => {
//       setLayoutSize({
//         width: element.offsetWidth || 1400,
//         height: element.offsetHeight || 360,
//       });
//     };

//     updateSize();

//     const observer = new ResizeObserver(
//       updateSize,
//     );

//     observer.observe(element);

//     return () => {
//       observer.disconnect();
//     };
//   }, []);

// const ovalPath = useMemo(
//   () => buildOvalPath(layoutSize, isFullscreen),
//   [
//     layoutSize.width,
//     layoutSize.height,
//     isFullscreen,
//   ],
// );

//   const cardSize = useMemo(
//     () => getStageCardSize(total),
//     [total],
//   );

//   /*
//    * Detect whether the currently selected line is
//    * Engine Line or Frame Line.
//    */
//   const isEngineLine = useMemo(() => {
//     const lineIdentity = [
//       activeLine,
//       data?.label,
//       data?.lineName,
//       data?.line_name,
//       data?.name,
//       data?.code,
//     ]
//       .filter(Boolean)
//       .join(" ")
//       .toLowerCase();

//     return lineIdentity.includes("engine");
//   }, [
//     activeLine,
//     data?.label,
//     data?.lineName,
//     data?.line_name,
//     data?.name,
//     data?.code,
//   ]);

//   /*
//    * ENGINE LINE:
//    * First stage starts from left-bottom.
//    * A permanent gap remains between last and first stage.
//    *
//    * FRAME LINE:
//    * First stage starts from left-center.
//    * The remaining layout behavior stays unchanged.
//    */
//   const stageItems = useMemo(() => {
//     if (
//       total === 0 ||
//       !ovalPath?.totalLength
//     ) {
//       return [];
//     }

// const startMode = isEngineLine
//   ? isFullscreen
//     ? "fullscreen-left-bottom"
//     : "left-bottom"
//   : "left-center";

//     const startIndex = findPathStartIndex(
//       ovalPath,
//       total,
//       startMode,
//     );

//     /*
//      * Frame Line uses the complete oval.
//      *
//      * Engine Line uses only the available portion after
//      * removing the permanent reserved gap.
//      */
//     const usablePathRatio = isEngineLine
//       ? 1 - ENGINE_RESERVED_GAP_RATIO
//       : 1;

//     /*
//      * With one stage, no spacing calculation is required.
//      *
//      * For Engine Line:
//      * First and last stages stay at the ends of the usable arc.
//      * All newly added stages are placed between them.
//      *
//      * For Frame Line:
//      * Existing equal spacing around the complete oval remains.
//      */
//     const pathStep = isEngineLine
//       ? total > 1
//         ? (total * usablePathRatio) /
//           (total - 1)
//         : 0
//       : 1;

//     return stages.map((stage, index) => {
//       const rawPathIndex =
//         startIndex + index * pathStep;

//       const pathIndex = normalizePathIndex(
//         rawPathIndex,
//         total,
//       );

//       const position = getOvalPoint(
//         ovalPath,
//         pathIndex,
//         total,
//       );

//       return {
//         stage,
//         position,
//         pathIndex,
//         rawPathIndex,
//       };
//     });
//   }, [
//     stages,
//     total,
//     ovalPath,
//     isEngineLine,
//   ]);

//   /*
//    * Create arrows only between actual stages.
//    *
//    * No arrow is created inside the permanent empty gap
//    * between the last and first Engine Line stages.
//    */
//   const arrows = useMemo(() => {
//     if (
//       stageItems.length <= 1 ||
//       !ovalPath?.totalLength
//     ) {
//       return [];
//     }

//     return stageItems
//       .slice(0, -1)
//       .map((currentItem, index) => {
//         const nextItem =
//           stageItems[index + 1];

//         const middleRawIndex =
//           (
//             currentItem.rawPathIndex +
//             nextItem.rawPathIndex
//           ) / 2;

//         const middlePathIndex =
//           normalizePathIndex(
//             middleRawIndex,
//             total,
//           );

//         const position = getOvalPoint(
//           ovalPath,
//           middlePathIndex,
//           total,
//         );

//         const distanceAtMiddle =
//   (ovalPath.totalLength * middlePathIndex) / total;

// const angle = getArrowAngleAtDistance(
//   ovalPath,
//   distanceAtMiddle,
//   layoutSize,
// );

//         return {
//           left: position.left,
//           top: position.top,
//           angle,
//           delay: `${index * 0.12}s`,
//           color:
//             LINE_THEME[activeLine] ||
//             "var(--accent-primary)",
//         };
//       });
//   }, [
//     stageItems,
//     total,
//     ovalPath,
//     layoutSize,
//     activeLine,
//   ]);

// // REPLACE the whole return with this shape
// const layoutContent = (
//   <>
//     <div className="d-flex align-items-start justify-content-between gap-3 mb-2 flex-wrap">
//       <div className="d-flex align-items-center gap-2">
//         <span
//           style={{
//             width: 4,
//             height: 28,
//             borderRadius: 999,
//             background: "var(--status-ok)",
//             boxShadow: "0 0 12px var(--status-ok-glow)",
//           }}
//         />

//         <div>
//           <h2
//             className="m-0 fw-bold"
//             style={{
//               fontSize: 18,
//               letterSpacing: "-0.02em",
//               color: "var(--text-primary)",
//             }}
//           >
//             {data.label} Layout
//           </h2>

//           <div
//             className="fw-bold"
//             style={{
//               fontSize: 10,
//               color: "var(--text-muted)",
//               letterSpacing: "0.12em",
//               textTransform: "uppercase",
//               marginTop: 2,
//             }}
//           >
//             Production Line · {total} Reserved Stations · Live Status
//           </div>
//         </div>
//       </div>

//       <div
//         className="d-flex flex-wrap align-items-center justify-content-end gap-2"
//         style={{ maxWidth: 780 }}
//       >
//         {STATUS_LEGEND.map((key) => {
//           const item = STATUS_CONFIG[key];

//           return (
//             <span
//               key={key}
//               className="d-inline-flex align-items-center rounded-pill fw-bold"
//               style={{
//                 gap: 7,
//                 background: "var(--legend-bg)",
//                 border: "1px solid var(--border)",
//                 padding: "7px 11px",
//                 color: "var(--text-secondary)",
//                 fontSize: 12,
//                 boxShadow: `0 4px 12px rgba(15, 23, 42, 0.06), 0 0 10px ${item.glow}`,
//               }}
//             >
//               <i
//                 className="rounded-circle"
//                 style={{
//                   width: 9,
//                   height: 9,
//                   background: item.color,
//                   boxShadow: `0 0 8px ${item.color}, 0 0 0 3px ${item.glow}`,
//                 }}
//               />
//               {item.label}
//             </span>
//           );
//         })}

//         {!isFullscreen && (
//           <button
//             type="button"
//             onClick={() => setIsFullscreen(true)}
//             title="Expand line layout"
//             aria-label="Expand line layout to full screen"
//             style={{
//               display: "inline-flex",
//               alignItems: "center",
//               gap: 6,
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderRadius: 999,
//               padding: "7px 12px",
//               fontSize: 12,
//               fontWeight: 800,
//               color: "var(--text-secondary)",
//               cursor: "pointer",
//               boxShadow: "var(--shadow-card)",
//             }}
//           >
//             <Maximize2 size={14} />
//             Full Screen
//           </button>
//         )}
//       </div>
//     </div>

//     <div
//       ref={containerRef}
//       className="premium-line-layout position-relative w-100 overflow-visible rounded-4"
//       style={{
//         minWidth: 0,
//         height: isFullscreen ? "100%" : 360,
//         flex: isFullscreen ? 1 : "unset",
//         minHeight: isFullscreen ? 0 : "unset",
//         marginTop: 8,
//         border: "1px solid var(--border)",
//         background: "var(--line-layout-bg)",
//         boxShadow: "var(--line-layout-shadow)",
//       }}
//     >
//       {/* Outer conveyor */}
//       <div
//         className="position-absolute rounded-pill pe-none"
//         style={{
//           left: "8.5%",
//           right: "8.5%",
//           top: "13%",
// height: "68%",
//           border: "12px solid var(--conveyor-outer-border)",
//           background: "var(--conveyor-outer-bg)",
//           boxShadow: "var(--conveyor-outer-shadow)",
//           zIndex: 2,
//         }}
//       />

//       {/* Inner conveyor */}
//       <div
//         className="position-absolute rounded-pill pe-none"
//         style={{
//           left: "10.2%",
//           right: "10.2%",
//           top: "18%",
// height: "58%",
//           border: "11px solid var(--conveyor-inner-border)",
//           background: "var(--conveyor-inner-bg)",
//           boxShadow: "var(--conveyor-inner-shadow)",
//           zIndex: 2,
//         }}
//       />

//       {/* Conveyor center guide */}
//       <div
//         className="position-absolute rounded-pill pe-none"
//         style={{
//           left: "21%",
//           right: "21%",
//           top: "32%",
// height: "31%",
//           border: "2px dashed var(--line-guide)",
//           opacity: 0.9,
//           background: "var(--line-guide-bg)",
//           zIndex: 2,
//         }}
//       />

//       {stageLoading || stageError || total === 0 ? (
//         <div
//           className="position-absolute text-center d-grid"
//           style={{
//             left: "50%",
//             top: "50%",
//             transform: "translate(-50%, -50%)",
//             width: 280,
//             minHeight: 96,
//             placeItems: "center",
//             alignContent: "center",
//             gap: 6,
//             color: "var(--text-secondary)",
//             background: "var(--line-center-bg)",
//             border: "1px solid var(--border)",
//             borderRadius: 18,
//             backdropFilter: "blur(8px)",
//             boxShadow: "var(--line-center-shadow)",
//             zIndex: 6,
//             padding: "14px 18px",
//             fontWeight: 800,
//           }}
//         >
//           <strong style={{ color: "var(--text-primary)", fontSize: 16 }}>
//             {stageLoading
//               ? "Loading stage data..."
//               : stageError || "No stage data found"}
//           </strong>

//           {!stageLoading && !stageError && (
//             <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
//               Please check selected line stage-flow data.
//             </span>
//           )}
//         </div>
//       ) : (
//         <>
//           {/* Direction arrows */}
//           {arrows.map((arrow, index) => (
//             <span
//               key={`arrow-${index}`}
//               className="premium-flow-arrow position-absolute pe-none"
//               style={{
//                 left: `${arrow.left}%`,
//                 top: `${arrow.top}%`,
//                 "--angle": `${arrow.angle}deg`,
//                 "--arrow-delay": arrow.delay,
//                 "--arrow-color": arrow.color,
//                 zIndex: 4,
//               }}
//             >
//               <i className="arrow-chevron arrow-chevron-1" />
//               <i className="arrow-chevron arrow-chevron-2" />
//             </span>
//           ))}

//          {/* Center line information */}
// <div
//   className="position-absolute text-center d-grid"
//   style={{
//     left: "50%",
//     top: "50%",
//     transform: "translate(-50%, -50%)",
//     width: 230,
//     minHeight: 92,
//     placeItems: "center",
//     alignContent: "center",
//     color: "var(--text-secondary)",
//     zIndex: 3,
//   }}
// >
//             <strong
//               className="d-block fw-bold"
//               style={{
//                 fontSize: 20,
//                 lineHeight: 1.1,
//                 color: "var(--text-primary)",
//                 letterSpacing: "-0.02em",
//               }}
//             >
//               {data.label}
//             </strong>

//             <span
//               className="fw-bold mt-1"
//               style={{
//                 fontSize: 12,
//                 color: "var(--text-muted)",
//                 textTransform: "uppercase",
//               }}
//             >
//               {total} Stations Active
//             </span>
//           </div>

//           {/* Stage cards */}
//           {stageItems.map(({ stage, position }, index) => (
//             <StageNode
//               key={`${stage.id}-${stage.no}-${stage.name}`}
//               stage={stage}
//               liveLabel={data.liveLabel}
//               position={position}
//               cardSize={cardSize}
//               onStageClick={onStageClick}
//               isStart={index === 0}
//               isFullscreen={isFullscreen}
//             />
//           ))}
//         </>
//       )}
//     </div>
//   </>
// );

// if (isFullscreen) {
//   return (
//     <div
//       role="dialog"
//       aria-modal="true"
//       aria-label="Line layout full screen"
//       onClick={() => setIsFullscreen(false)}
//       style={{
//         position: "fixed",
//         inset: 0,
//         background: "rgba(0,0,0,0.6)",
//         backdropFilter: "blur(4px)",
//         zIndex: 10000,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         padding: 24,
//       }}
//     >
//       <section
//         className="theme-card"
//         onClick={(e) => e.stopPropagation()}
//         style={{
//           border: "1px solid var(--border)",
//           boxShadow: "var(--shadow-card)",
//          padding: "54px 20px 20px",
//           background: "var(--card-bg)",
//           width: "100%",
//           height: "100%",
//           maxWidth: 1700,
//           display: "flex",
//           flexDirection: "column",
//           position: "relative",
//         }}
//       >
//         <button
//           type="button"
//           onClick={() => setIsFullscreen(false)}
//           aria-label="Close full screen"
//           style={{
//             position: "absolute",
//             top: 10,
// right: 10,
//             width: 32,
//             height: 32,
//             borderRadius: "50%",
//             border: "1px solid var(--border)",
//             background: "var(--elevated-card)",
//             color: "var(--text-secondary)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             cursor: "pointer",
//             zIndex: 10010,
//           }}
//         >
//           <X size={16} />
//         </button>

//         {layoutContent}
//       </section>
//     </div>
//   );
// }

// return (
//   <section
//     className="theme-card card rounded-4 mb-2 overflow-visible"
//     style={{
//       border: "1px solid var(--border)",
//       boxShadow: "var(--shadow-card)",
//       padding: "12px 14px 14px",
//       position: "relative",
//       zIndex: 5,
//       background: "var(--card-bg)",
//     }}
//   >
//     {layoutContent}
//   </section>
// );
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
//       className="theme-card"
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         borderRadius: 6,
//         padding: "14px 16px",
//         display: "flex",
//         flexDirection: "column",
//         minHeight: 275,
//       }}
//     >
//       <SectionHead title="Uptime vs Down Time" />

//       <div
//         style={{ position: "relative", width: "100%", flex: 1, minHeight: 180 }}
//       >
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
//                 border: "1px solid var(--border)",
//                 borderRadius: 8,
//                 color: "var(--tooltip-text)",
//               }}
//               itemStyle={{ color: "var(--tooltip-text)" }}
//               labelStyle={{ color: "var(--tooltip-muted)" }}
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
//             boxShadow: "var(--inner-orb-shadow)",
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

//             <div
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
//   <g style={{ cursor: "pointer" }}>
//       <rect
//         x={x}
//         y={trackY}
//         width={width}
//         height={actualHeight}
//         rx={4}
//         ry={4}
//         fill={payload.trackFill}
//       />
//       {fillHeight > 0.4 && (
//         <rect
//           x={x}
//           y={fillY}
//           width={width}
//           height={fillHeight}
//           rx={4}
//           ry={4}
//           fill={fill}
//         />
//       )}
//     </g>
//   );
// }

// function ParetoChart({
//   data,
//   onItemClick,
// }) {
//   const [mode, setMode] = useState("losses");
//   const [animationProgress, setAnimationProgress] = useState(0);
//   const pauseRef = useRef(false);

//   const source = useMemo(() => {
//   const rows =
//     mode === "losses"
//       ? data.losses || []
//       : data.defects || [];

//   return rows
//     .map((item) => ({
//       ...item,

//       type:
//         mode === "losses"
//           ? "Loss"
//           : "Defect",

//       id:
//         mode === "losses"
//           ? item.loss_id ||
//             item.id ||
//             null
//           : item.defect_id ||
//             item.id ||
//             null,

//       code:
//         mode === "losses"
//           ? item.loss_code ||
//             item.code ||
//             null
//           : item.defect_code ||
//             item.code ||
//             null,

//       name:
//         item.name ||
//         item.description ||
//         item.defect_name ||
//         item.loss_name ||
//         item.code ||
//         "Unknown",

//       category:
//         item.category || null,

//       value: Number(
//         item.value ||
//         item.count ||
//         item.total ||
//         0
//       ),

//       details: Array.isArray(item.details)
//         ? item.details
//         : [],
//     }))
//     .filter((item) => item.value > 0);
// }, [
//   mode,
//   data.losses,
//   data.defects,
// ]);

//   const chartTheme =
//     mode === "losses"
//       ? {
//           bar: "var(--accent-primary)",
//           track: "var(--accent-soft)",
//           line: "var(--status-nok)",
//           hover: "var(--chart-hover)",
//         }
//       : {
//           bar: "var(--status-warning)",
//           track: "var(--status-warning-soft)",
//           line: "var(--status-nok)",
//           hover: "var(--chart-hover)",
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
//         value: Number((actualValue * renderProgress).toFixed(2)),
//         actualValue,
//         cumulative: Number((actualCumulative * lineProgress).toFixed(1)),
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
//       className="theme-card"
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         padding: "14px 16px",
//         minHeight: 275,
//       }}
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
//               ["losses", "var(--accent-primary)"],
//               ["defects", "var(--status-warning)"],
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

//       <ResponsiveContainer width="100%" height={198}>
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
//               fill: "var(--text-secondary)",
//               fontWeight: 700,
//             }}
//             axisLine={{ stroke: "var(--chart-axis)" }}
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

//               if (name === "Count") {
//                 return [row?.actualValue ?? value, "Count"];
//               }

//               if (name === "Cumulative") {
//                 return [`${row?.actualCumulative ?? value}%`, "Cumulative"];
//               }

//               return [value, name];
//             }}
//             contentStyle={{
//               borderRadius: 6,
//               border: "1px solid var(--border)",
//               background: "var(--tooltip-surface)",
//               color: "var(--text-primary)",
//               fontSize: 12,
//               boxShadow: "var(--shadow-card)",
//             }}
//           />

//           <Bar
//   yAxisId="left"
//   dataKey="value"
//   name="Count"
//   fill={chartTheme.bar}
//   radius={[4, 4, 0, 0]}
//   isAnimationActive={false}
//   shape={<ParetoAnimatedBarShape />}
//   style={{
//     cursor: "pointer",
//   }}
//   onClick={(entry) => {
//     const row =
//       entry?.payload ||
//       entry;

//     if (
//       !row ||
//       !onItemClick ||
//       Number(row.actualValue || 0) <= 0
//     ) {
//       return;
//     }

//     onItemClick({
//       id: row.id || null,
//       type: row.type,
//       code: row.code || null,
//       name: row.name || "Unknown",
//       category: row.category || null,

//       count: Number(
//         row.actualValue ||
//         row.value ||
//         0
//       ),

//       details: Array.isArray(row.details)
//         ? row.details
//         : [],
//     });
//   }}
// />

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


// function ParetoDrilldownModal({
//   item,
//   liveLabel,
//   onClose,
// }) {
//   if (!item) {
//     return null;
//   }

//   const details = Array.isArray(item.details)
//     ? item.details
//     : [];

//   const unitLabel =
//     liveLabel || "Engine / VIN";

//   return (
//     <div
//       role="presentation"
//       onClick={onClose}
//       style={{
//         position: "fixed",
//         inset: 0,
//         zIndex: 12000,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         padding: 20,
//         background: "rgba(2, 6, 23, 0.76)",
//         backdropFilter: "blur(5px)",
//       }}
//     >
//       <section
//         role="dialog"
//         aria-modal="true"
//         aria-label={`${item.type} drill-down details`}
//         className="theme-card"
//         onClick={(event) =>
//           event.stopPropagation()
//         }
//         style={{
//           width: "min(1100px, 96vw)",
//           maxHeight: "88vh",
//           display: "flex",
//           flexDirection: "column",
//           background: "var(--card-bg)",
//           border: "1px solid var(--border)",
//           borderRadius: 10,
//           boxShadow:
//             "0 28px 80px rgba(0,0,0,0.45)",
//           overflow: "hidden",
//         }}
//       >
//         <div
//           style={{
//             padding: "14px 18px",
//             display: "flex",
//             alignItems: "flex-start",
//             justifyContent: "space-between",
//             gap: 12,
//             borderBottom:
//               "1px solid var(--border)",
//           }}
//         >
//           <div>
//             <div
//               style={{
//                 color:
//                   item.type === "Defect"
//                     ? "var(--status-warning)"
//                     : "var(--accent-primary)",
//                 fontSize: 12,
//                 fontWeight: 800,
//                 letterSpacing: "0.08em",
//                 textTransform: "uppercase",
//                 marginBottom: 5,
//               }}
//             >
//               {item.type} Drill-Down
//             </div>

//             <h2
//               style={{
//                 margin: 0,
//                 color: "var(--text-primary)",
//                 fontSize: 20,
//                 fontWeight: 900,
//               }}
//             >
//               {item.code
//                 ? `${item.code} - ${item.name}`
//                 : item.name}
//             </h2>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close drill-down"
//             title="Close"
//             style={{
//               width: 34,
//               height: 34,
//               flexShrink: 0,
//               display: "inline-flex",
//               alignItems: "center",
//               justifyContent: "center",
//               borderRadius: "50%",
//               border:
//                 "1px solid var(--border)",
//               background:
//                 "var(--elevated-card)",
//               color:
//                 "var(--text-secondary)",
//               cursor: "pointer",
//             }}
//           >
//             <X size={17} />
//           </button>
//         </div>

//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns:
//               "repeat(3, minmax(0, 1fr))",
//             gap: 10,
//             padding: "14px 18px",
//             borderBottom:
//               "1px solid var(--border)",
//           }}
//         >
//           {[
//             {
//               label: "Category",
//               value: item.category || "-",
//             },
//             {
//               label: "Total Count",
//               value: item.count || 0,
//             },
//             {
//               label: "Rework Records",
//               value: details.length,
//             },
//           ].map((summary) => (
//             <div
//               key={summary.label}
//               style={{
//                 padding: "10px 12px",
//                 background:
//                   "var(--elevated-card)",
//                 border:
//                   "1px solid var(--border)",
//                 borderLeft:
//                   "4px solid var(--status-warning)",
//                 borderRadius: 6,
//               }}
//             >
//               <span
//                 style={{
//                   display: "block",
//                   marginBottom: 5,
//                   color:
//                     "var(--text-muted)",
//                   fontSize: 11,
//                   fontWeight: 800,
//                   letterSpacing: "0.05em",
//                   textTransform: "uppercase",
//                 }}
//               >
//                 {summary.label}
//               </span>

//               <strong
//                 style={{
//                   color:
//                     "var(--text-primary)",
//                   fontSize: 18,
//                   fontWeight: 900,
//                 }}
//               >
//                 {summary.value}
//               </strong>
//             </div>
//           ))}
//         </div>

//         <div
//           style={{
//             padding: 18,
//             overflowY: "auto",
//             display: "grid",
//             gap: 10,
//           }}
//         >
//           {details.length > 0 ? (
//             details.map((detail, index) => {
//               const unitNo =
//                 detail.engine_no ||
//                 detail.vin_no ||
//                 detail.unit_no ||
//                 "-";

//               const stageText = [
//                 detail.stage_code,
//                 detail.stage_name,
//               ]
//                 .filter(Boolean)
//                 .join(" - ");

//               const modelText = [
//                 detail.engine_sku ||
//                   detail.model_code,
//                 detail.engine_model ||
//                   detail.model_name,
//               ]
//                 .filter(Boolean)
//                 .join(" - ");

//               const reworkStatus =
//                 detail.rework_status ||
//                 detail.status ||
//                 "-";

//               return (
//                 <article
//                   key={
//                     detail.rework_id ||
//                     `${unitNo}-${detail.stage_code}-${index}`
//                   }
//                   style={{
//                     padding: 13,
//                     background:
//                       "var(--elevated-card)",
//                     border:
//                       "1px solid var(--border)",
//                     borderLeft:
//                       "4px solid var(--status-nok)",
//                     borderRadius: 7,
//                   }}
//                 >
//                   <div
//                     style={{
//                       display: "flex",
//                       alignItems:
//                         "flex-start",
//                       justifyContent:
//                         "space-between",
//                       gap: 12,
//                       paddingBottom: 10,
//                       marginBottom: 10,
//                       borderBottom:
//                         "1px solid var(--border)",
//                     }}
//                   >
//                     <div>
//                       <span
//                         style={{
//                           display: "block",
//                           color:
//                             "var(--text-muted)",
//                           fontSize: 11,
//                           fontWeight: 800,
//                           textTransform:
//                             "uppercase",
//                           marginBottom: 4,
//                         }}
//                       >
//                         {unitLabel}
//                       </span>

//                       <strong
//                         style={{
//                           color:
//                             "var(--text-primary)",
//                           fontSize: 16,
//                           fontWeight: 900,
//                         }}
//                       >
//                         {unitNo}
//                       </strong>
//                     </div>

//                     <span
//                       style={{
//                         padding: "5px 9px",
//                         borderRadius: 5,
//                         color:
//                           "var(--status-warning)",
//                         background:
//                           "var(--status-warning-soft)",
//                         border:
//                           "1px solid var(--status-warning-border)",
//                         fontSize: 11,
//                         fontWeight: 800,
//                       }}
//                     >
//                       {detail.rework_type ||
//                         "REWORK"}
//                     </span>
//                   </div>

//                   <div
//                     style={{
//                       display: "grid",
//                       gridTemplateColumns:
//                         "repeat(4, minmax(0, 1fr))",
//                       gap: 9,
//                     }}
//                   >
//                     {[
//                       {
//                         label: "Stage",
//                         value:
//                           stageText || "-",
//                       },
//                       {
//                         label: "Model",
//                         value:
//                           modelText || "-",
//                       },
//                       {
//                         label:
//                           "Rework Status",
//                         value: reworkStatus,
//                       },
//                       {
//                         label:
//                           "Rework Date/Time",
//                         value:
//                           detail.rework_datetime
//                             ? new Date(
//                                 detail.rework_datetime
//                               ).toLocaleString(
//                                 "en-IN"
//                               )
//                             : "-",
//                       },
//                     ].map((field) => (
//                       <div
//                         key={field.label}
//                         style={{
//                           padding:
//                             "9px 10px",
//                           background:
//                             "var(--card-bg)",
//                           border:
//                             "1px solid var(--border)",
//                           borderRadius: 5,
//                           minWidth: 0,
//                         }}
//                       >
//                         <span
//                           style={{
//                             display: "block",
//                             marginBottom: 4,
//                             color:
//                               "var(--text-muted)",
//                             fontSize: 10,
//                             fontWeight: 800,
//                             letterSpacing:
//                               "0.04em",
//                             textTransform:
//                               "uppercase",
//                           }}
//                         >
//                           {field.label}
//                         </span>

//                         <strong
//                           style={{
//                             color:
//                               "var(--text-primary)",
//                             fontSize: 12,
//                             fontWeight: 800,
//                             overflowWrap:
//                               "anywhere",
//                           }}
//                         >
//                           {field.value}
//                         </strong>
//                       </div>
//                     ))}
//                   </div>

//                   <div
//                     style={{
//                       marginTop: 9,
//                       padding: "9px 10px",
//                       background:
//                         "var(--card-bg)",
//                       border:
//                         "1px solid var(--border)",
//                       borderRadius: 5,
//                     }}
//                   >
//                     <span
//                       style={{
//                         display: "block",
//                         marginBottom: 4,
//                         color:
//                           "var(--text-muted)",
//                         fontSize: 10,
//                         fontWeight: 800,
//                         textTransform:
//                           "uppercase",
//                       }}
//                     >
//                       Remarks
//                     </span>

//                     <strong
//                       style={{
//                         color:
//                           "var(--text-primary)",
//                         fontSize: 12,
//                         fontWeight: 700,
//                         overflowWrap:
//                           "anywhere",
//                       }}
//                     >
//                       {detail.remarks || "-"}
//                     </strong>
//                   </div>
//                 </article>
//               );
//             })
//           ) : (
//             <div
//               style={{
//                 minHeight: 140,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 color: "var(--text-muted)",
//                 fontSize: 14,
//                 fontWeight: 700,
//                 textAlign: "center",
//               }}
//             >
//               No detailed rework records were
//               returned for this{" "}
//               {String(
//                 item.type || "item"
//               ).toLowerCase()}.
//             </div>
//           )}
//         </div>
//       </section>
//     </div>
//   );
// }



// function FPYCard({ data }) {
//   const f = data.fpy;
//   const q = data.productionQuality;
//   const reworkTotal = data.reworkSummary?.total ?? (f.inlineRework + f.offlineRework);

//   const rows = [
//     {
//       label: "First Pass Yield",
//       value: <AnimatedCount value={f.value} suffix="%" decimals={1} />,
//       color: "var(--status-ok)",
//     },
//     {
//       label: "CTQ Compliance",
//       value: <AnimatedCount value={f.ctqCompliance} suffix="%" decimals={1} />,
//       color: "var(--status-ok)",
//     },
//     {
//       label: "Rejection Rate",
//       value: <AnimatedCount value={f.rejectionRate} suffix="%" decimals={2} />,
//       color: "var(--status-nok)",
//     },
//     {
//       label: "Rework Count",
//       value: <AnimatedCount value={reworkTotal} />,
//       color: "var(--status-warning)",
//     },
//     {
//       label: "Inline Rework",
//       value: <AnimatedCount value={f.inlineRework} />,
//       color: "var(--blue-accent)",
//     },
//     {
//       label: "Offline Rework",
//       value: <AnimatedCount value={f.offlineRework} />,
//       color: "var(--status-bypass)",
//     },
//     {
//       label: "Bypass / Interlock",
//       value: (
//         <>
//           <AnimatedCount value={q.bypass} /> / <AnimatedCount value={q.interlock} />
//         </>
//       ),
//       color: "var(--text-primary)",
//     },
//   ];

//   return (
//     <section
//       className="theme-card"
//       style={{
//         background: "var(--card-bg)",
//         border: "1px solid var(--border)",
//         padding: "14px 16px",
//         minHeight: 275,
//         display: "flex",
//         flexDirection: "column",
//       }}
//     >
//       <SectionHead
//         title="FPY & Quality Control"
//         right={
//           <span
//             style={{
//               fontSize: 12,
//               fontWeight: 700,
//               color: "var(--text-secondary)",
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               padding: "4px 10px",
//               display: "flex",
//               alignItems: "center",
//               gap: 5,
//             }}
//           >
//             <ShieldCheck size={14} /> CTQ
//           </span>
//         }
//       />

//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "1fr 1fr",
//           gap: 8,
//           flex: 1,
//         }}
//       >
//         {rows.map(({ label, value, color }) => (
//           <div
//             key={label}
//             className="fpy-row"
//             style={{
//               background: "var(--elevated-card)",
//               border: "1px solid var(--border)",
//               borderLeft: `4px solid ${color}`,
//               padding: "10px 14px",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//             }}
//           >
//             <span
//               style={{
//                 fontSize: 13,
//                 fontWeight: 700,
//                 color: "var(--text-muted)",
//                 textTransform: "uppercase",
//                 letterSpacing: "0.03em",
//               }}
//             >
//               {label}
//             </span>
//             <strong
//               style={{
//                 fontSize: 22,
//                 fontWeight: 900,
//                 color: "var(--text-primary)",
//                 letterSpacing: "-0.02em",
//               }}
//             >
//               {value}
//             </strong>
//           </div>
//         ))}
//       </div>
//     </section>
//   );
// }

// export default function OperateXWhiteDashboard() {
//   const navigate = useNavigate();
//   const [activeLine, setActiveLine] = useState("engine");
//   const [selectedLineId, setSelectedLineId] = useState(null);
//   const containerRef = useRef(null);

//   const [selectedDate, setSelectedDate] = useState(() =>
//   new Date().toLocaleDateString("en-CA"),
// );

// const [selectedShiftNo, setSelectedShiftNo] = useState(null);

// const [
//   selectedParetoItem,
//   setSelectedParetoItem,
// ] = useState(null);



//   const [theme, setTheme] = useState(() => {
//     if (typeof window === "undefined") return "dark";

//     const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
//     return savedTheme === "light" || savedTheme === "dark"
//       ? savedTheme
//       : "dark";
//   });


//   const linesQuery = useQuery({
//   queryKey: ["traceability-lines"],
//   queryFn: fetchLinesApi,
//   staleTime: 5 * 60 * 1000,
// });

// const lineOptions = useMemo(() => {
//   return linesQuery.data || [];
// }, [linesQuery.data]);

// useEffect(() => {
//   if (!lineOptions.length || selectedLineId) return;

//   const defaultLine =
//     lineOptions.find((line) => line.key === "engine") || lineOptions[0];

//   setActiveLine(defaultLine.key);
//   setSelectedLineId(defaultLine.line_id);
// }, [lineOptions, selectedLineId]);


// useEffect(() => {
//   setSelectedParetoItem(null);
// }, [
//   selectedLineId,
//   selectedShiftNo,
//   selectedDate,
// ]);

// const dashboardQuery = useQuery({
//   queryKey: [
//     "traceability-dashboard",
//     selectedLineId,
//     selectedDate,
//     selectedShiftNo,
//   ],
//   queryFn: () =>
//     fetchTraceabilityDashboardApi({
//       lineId: selectedLineId,
//       date: selectedDate,
//       shiftNo: selectedShiftNo,
//     }),
//   enabled: Boolean(selectedLineId),
//   refetchInterval: DASHBOARD_REFRESH_MS,
// });



//   const selectedLine = useMemo(
//     () => lineOptions.find((line) => String(line.line_id) === String(selectedLineId)),
//     [lineOptions, selectedLineId],
//   );


// const data = useMemo(() => {
//   return normalizeTraceabilityDashboard(
//     dashboardQuery.data,
//     activeLine,
//     selectedLine,
//   );
// }, [dashboardQuery.data, activeLine, selectedLine]);

// const stageLoading = linesQuery.isLoading || dashboardQuery.isLoading;

// const stageError =
//   linesQuery.isError
//     ? "No line data found"
//     : dashboardQuery.isError
//       ? "No dashboard data found"
//       : "";

//   const handleStageClick = (stage) => {
//     const raw = stage.raw || stage;
//     if (!raw) return;

//     const stageType = String(raw.stage_type || raw.type || "").toUpperCase();

//     const params = new URLSearchParams();

//     if (raw.route_step_id) params.set("route_step_id", raw.route_step_id);
//     if (raw.line_id) params.set("line_id", raw.line_id);
//     if (raw.stage_no) params.set("stage_no", raw.stage_no);
//     if (raw.stage_name) params.set("stage_name", raw.stage_name);

//     const stageId = raw.stage_id || stage.stage_id || stage.id || stage.no;

//     if (!stageId) return;

//   if (stageType === "SAP_OFFLINE") {
//   return;
// }

// if (stageType === "PART_SCAN") {
//   navigate(`/part-scan-stage/${stageId}?${params.toString()}`);
//   return;
// }

// navigate(`/stage-dashboard/${stageId}?${params.toString()}`);
//   };

 
// useEffect(() => {
//   if (typeof window === "undefined") return;

//   window.localStorage.setItem(THEME_STORAGE_KEY, theme);
//   document.documentElement.setAttribute("data-operatex-theme", theme);
//   window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
// }, [theme]);

//   const toggleTheme = () => {
//     setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
//   };

//   return (
//     <main
//       className="operatex-dashboard"
//       data-theme={theme}
//       style={{
//         minHeight: "100vh",
//         background: "var(--main-bg)",
//         padding: "10px 14px 40px 14px",
//         fontFamily: "Montserrat, Inter, Poppins, Arial, sans-serif",
//       }}
//     >
//       <style>{`
//         * { box-sizing: border-box; }

//         .operatex-dashboard {
//           --main-bg: #0B1220;
//           --secondary-bg: #111827;
//           --card-bg: #172033;
//           --elevated-card: #1E293B;
//           --border: rgba(255,255,255,0.08);

//           --text-primary: #F8FAFC;
//           --text-secondary: #94A3B8;
//           --text-muted: #64748B;

//           --accent-primary: #00B8D9;
//           --accent-hover: #38DDF8;
//           --accent-soft: rgba(0,184,217,0.12);
//           --blue-accent: #3B82F6;

//          --status-ok: #10B981;        /* Green */
// --status-warning: #F59E0B;   /* Orange */
// --status-nok: #EF4444;       /* Red */
// --status-bypass: #3B82F6;    /* Blue */
//           --status-idle: #64748B;

//           --status-ok-soft: rgba(16,185,129,0.12);
//           --status-warning-soft: rgba(245,158,11,0.12);
//           --status-nok-soft: rgba(239,68,68,0.12);
//           --status-bypass-soft: rgba(139,92,246,0.12);

//           --status-ok-border: rgba(16,185,129,0.34);
//           --status-warning-border: rgba(245,158,11,0.34);
//           --status-nok-border: rgba(239,68,68,0.34);
//           --status-bypass-border: rgba(139,92,246,0.38);

//           --status-ok-glow: rgba(16,185,129,0.20);
//           --status-warning-glow: rgba(245,158,11,0.20);
//           --status-nok-glow: rgba(239,68,68,0.19);
//           --status-bypass-glow: rgba(139,92,246,0.20);

//           --status-ok-bg: linear-gradient(180deg, rgba(16,185,129,0.28), rgba(16,185,129,0.11));
//           --status-warning-bg: linear-gradient(180deg, rgba(245,158,11,0.29), rgba(245,158,11,0.11));
//           --status-nok-bg: linear-gradient(180deg, rgba(239,68,68,0.28), rgba(239,68,68,0.10));
//           --status-bypass-bg: linear-gradient(180deg, rgba(139,92,246,0.28), rgba(139,92,246,0.10));

//           --control-bg: #0B1220;
//           --legend-bg: linear-gradient(180deg, #1E293B, #172033);
//           --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
//           --shadow-card-hover: 0 16px 38px rgba(0,0,0,0.30);

//           --chart-grid: rgba(148,163,184,0.16);
//           --chart-axis: rgba(148,163,184,0.34);
//           --chart-track: #273449;
//           --chart-hover: rgba(0,184,217,0.07);

//           --tooltip-surface: #111827;
//           --tooltip-bg: linear-gradient(180deg, #0B1220 0%, #111827 100%);
//           --tooltip-text: #F8FAFC;
//           --tooltip-muted: #CBD5E1;

//           --stage-title: #F8FAFC;
//           --stage-text-shadow: 0 1px 0 rgba(0,0,0,0.24);
//           --stage-shadow: rgba(0,0,0,0.28);

//           --line-layout-bg: linear-gradient(180deg, #111827 0%, #0F172A 48%, #0B1220 100%);
//           --line-layout-shadow: inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -18px 45px rgba(0,0,0,0.16);
//           --line-grid-one: rgba(56,221,248,0.08);
//           --line-grid-two: rgba(148,163,184,0.07);
//           --flow-line: #38DDF8;
//           --flow-glow: rgba(56,221,248,0.25);

//           --conveyor-outer-border: #263449;
//           --conveyor-outer-bg: linear-gradient(180deg, #263449 0%, #1A2537 100%);
//           --conveyor-outer-shadow: inset 0 0 0 2px rgba(255,255,255,0.04), 0 16px 32px rgba(0,0,0,0.28);

//           --conveyor-inner-border: #334155;
//           --conveyor-inner-bg: linear-gradient(180deg, rgba(30,41,59,0.98), rgba(17,24,39,0.96));
//           --conveyor-inner-shadow: inset 0 0 0 1px rgba(148,163,184,0.16), inset 0 0 22px rgba(0,0,0,0.18);

//           --line-guide: rgba(56,221,248,0.26);
//           --line-guide-bg: linear-gradient(180deg, rgba(0,184,217,0.045), rgba(0,184,217,0.015));

//           --line-center-bg: rgba(17,24,39,0.88);
//           --line-center-shadow: 0 12px 28px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04);
//           --inner-orb-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 12px 28px rgba(0,0,0,0.20);

//           min-height: 100vh;
//           background: var(--main-bg);
//           color: var(--text-primary);
//           color-scheme: dark;
//           transition:
//             background-color 250ms ease,
//             color 250ms ease,
//             border-color 250ms ease,
//             box-shadow 250ms ease;
//         }

//         .operatex-dashboard[data-theme="light"] {
//           --main-bg: #F8FAFC;
//           --secondary-bg: #F1F5F9;
//           --card-bg: #FFFFFF;
//           --elevated-card: #F8FAFC;
//           --border: rgba(15,23,42,0.10);

//           --text-primary: #0F172A;
//           --text-secondary: #475569;
//           --text-muted: #64748B;

//           --accent-primary: #0284C7;
//           --accent-hover: #0369A1;
//           --accent-soft: #E0F2FE;
//           --blue-accent: #2563EB;

//           --status-ok: #059669;
//           --status-warning: #D97706;
//           --status-nok: #DC2626;
//           --status-bypass: #7C3AED;
//           --status-idle: #64748B;

//           --status-ok-soft: #ECFDF5;
//           --status-warning-soft: #FFF7ED;
//           --status-nok-soft: #FEF2F2;
//           --status-bypass-soft: #F5F3FF;

//           --status-ok-border: rgba(5,150,105,0.28);
//           --status-warning-border: rgba(217,119,6,0.28);
//           --status-nok-border: rgba(220,38,38,0.27);
//           --status-bypass-border: rgba(124,58,237,0.28);

//           --status-ok-glow: rgba(5,150,105,0.15);
//           --status-warning-glow: rgba(217,119,6,0.15);
//           --status-nok-glow: rgba(220,38,38,0.14);
//           --status-bypass-glow: rgba(124,58,237,0.15);

//           --status-ok-bg: linear-gradient(180deg, #D1FAE5 0%, #ECFDF5 100%);
//           --status-warning-bg: linear-gradient(180deg, #FFEDD5 0%, #FFF7ED 100%);
//           --status-nok-bg: linear-gradient(180deg, #FEE2E2 0%, #FEF2F2 100%);
//           --status-bypass-bg: linear-gradient(180deg, #EDE9FE 0%, #F5F3FF 100%);

//           --control-bg: #E2E8F0;
//           --legend-bg: linear-gradient(180deg, #FFFFFF, #F8FAFC);
//           --shadow-card: 0 8px 24px rgba(15,23,42,0.07);
//           --shadow-card-hover: 0 14px 32px rgba(15,23,42,0.11);

//           --chart-grid: rgba(100,116,139,0.16);
//           --chart-axis: rgba(100,116,139,0.30);
//           --chart-track: #E2E8F0;
//           --chart-hover: #F0F9FF;

//           --tooltip-surface: #FFFFFF;
//           --tooltip-bg: linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%);
// --tooltip-text: #0F172A;
// --tooltip-muted: #64748B;

//           --stage-title: #0F172A;
//           --stage-text-shadow: 0 1px 0 rgba(255,255,255,0.55);
//           --stage-shadow: rgba(15,23,42,0.10);

//           --line-layout-bg: linear-gradient(180deg, #F8FBFF 0%, #EEF4FB 48%, #E8EEF6 100%);
//           --line-layout-shadow: inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -18px 45px rgba(148,163,184,0.12);
//           --line-grid-one: rgba(37,99,235,0.09);
//           --line-grid-two: rgba(148,163,184,0.13);
//           --flow-line: #2563EB;
//           --flow-glow: rgba(37,99,235,0.18);

//           --conveyor-outer-border: #CBD5E1;
//           --conveyor-outer-bg: linear-gradient(180deg, #E2E8F0 0%, #CBD5E1 100%);
//           --conveyor-outer-shadow: inset 0 0 0 2px rgba(255,255,255,0.68), 0 14px 28px rgba(15,23,42,0.10);

//           --conveyor-inner-border: #E2E8F0;
//           --conveyor-inner-bg: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(241,245,249,0.92));
//           --conveyor-inner-shadow: inset 0 0 0 1px rgba(148,163,184,0.18), inset 0 0 22px rgba(148,163,184,0.12);

//           --line-guide: rgba(37,99,235,0.24);
//           --line-guide-bg: linear-gradient(180deg, rgba(37,99,235,0.045), rgba(37,99,235,0.015));

//           --line-center-bg: rgba(255,255,255,0.78);
//           --line-center-shadow: 0 12px 28px rgba(15,23,42,0.10), inset 0 1px 0 rgba(255,255,255,0.95);
//           --inner-orb-shadow: inset 0 1px 0 rgba(255,255,255,0.95), 0 10px 22px rgba(15,23,42,0.08);

//           color-scheme: light;
//         }

        
//         .theme-card,
//         .stat-pair,
//         .fpy-row,
//         .premium-line-layout,
//         .premium-stage-card,
//         .segmented-control,
//         .theme-toggle-button {
//           transition:
//             background-color 250ms ease,
//             color 250ms ease,
//             border-color 250ms ease,
//             box-shadow 250ms ease,
//             filter 250ms ease;
//         }

//         .theme-card {
//           border-radius: 10px;
//         }

//         .theme-card:hover {
//           box-shadow: var(--shadow-card-hover) !important;
//         }

//         .kpi-card:hover {
//           transform: translateY(-2px);
//         }

//         .segmented-control {
//           display: inline-flex;
//           background: var(--control-bg);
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
//           font-size: 13px;
//           font-weight: 800;
//           letter-spacing: 0.06em;
//           text-transform: uppercase;
//           transition:
//             background-color 180ms ease,
//             color 180ms ease,
//             box-shadow 180ms ease;
//         }

//         .segmented-control-button:hover {
//           color: var(--text-primary) !important;
//         }

//         .theme-toggle-button {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           border: 1px solid var(--border);
//           background: var(--elevated-card);
//           color: var(--text-primary);
//           border-radius: 999px;
//           padding: 5px 8px 5px 10px;
//           cursor: pointer;
//           font-size: 12px;
//           font-weight: 800;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//           box-shadow: var(--shadow-card);
//           white-space: nowrap;
//         }

//         .theme-toggle-button:hover {
//           border-color: var(--accent-primary);
//           color: var(--accent-hover);
//         }

//         .theme-toggle-icon {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           color: var(--accent-primary);
//         }

//         .theme-toggle-track {
//           position: relative;
//           width: 34px;
//           height: 18px;
//           border-radius: 999px;
//           background: var(--control-bg);
//           border: 1px solid var(--border);
//           display: inline-flex;
//           align-items: center;
//           padding: 2px;
//         }

//         .theme-toggle-thumb {
//           width: 12px;
//           height: 12px;
//           border-radius: 999px;
//           background: var(--accent-primary);
//           box-shadow: 0 0 10px var(--accent-soft);
//           transform: translateX(14px);
//           transition:
//             transform 220ms ease,
//             background-color 220ms ease,
//             box-shadow 220ms ease;
//         }

//         .operatex-dashboard[data-theme="light"] .theme-toggle-thumb {
//           transform: translateX(0);
//         }

//         .premium-line-layout {
//           position: relative;
//           isolation: isolate;
//         }

//         .premium-line-layout::before {
//           content: "";
//           position: absolute;
//           inset: 0;
//           border-radius: 24px;
//           pointer-events: none;
//           background:
//             radial-gradient(circle at 18% 22%, var(--accent-soft), transparent 26%),
//             radial-gradient(circle at 82% 76%, var(--status-ok-soft), transparent 26%),
//             linear-gradient(var(--line-grid-two) 1px, transparent 1px),
//             linear-gradient(90deg, var(--line-grid-two) 1px, transparent 1px);
//           background-size: auto, auto, 36px 36px, 36px 36px;
//           opacity: 0.82;
//           z-index: 0;
//         }

//         .premium-stage-card {
//           overflow: visible;
//         }

//         .premium-stage-card::before {
//           content: "";
//           position: absolute;
//           inset: 0;
//           border-radius: 16px;
//           background: linear-gradient(
//             180deg,
//             rgba(255,255,255,0.14) 0%,
//             rgba(255,255,255,0.05) 45%,
//             rgba(255,255,255,0.01) 100%
//           );
//           pointer-events: none;
//           z-index: 1;
//         }

//         .operatex-dashboard[data-theme="light"] .premium-stage-card::before {
//           background: linear-gradient(
//             180deg,
//             rgba(255,255,255,0.52) 0%,
//             rgba(255,255,255,0.16) 45%,
//             rgba(255,255,255,0.04) 100%
//           );
//         }

//         .premium-stage-card::after {
//           display: none !important;
//           content: none !important;
//         }

//         .stage-card-name {
//           display: -webkit-box;
//           -webkit-box-orient: vertical;
//           overflow: hidden;
//           word-break: break-word;
//           overflow-wrap: anywhere;
//           text-align: center;
//         }

//                 .stage-status-strip {
//           height: 4px;
//           width: 100%;
//           border-radius: 999px;
//           margin-top: 3px;
//           background: var(--stage-color);
//           box-shadow: 0 0 8px var(--stage-color);
//           opacity: 0.92;
//         }
//         .premium-stage-card.status-inproc {
//           animation: activeStagePulse 2.5s ease-in-out infinite;
//         }
//         .premium-stage-card.status-bypass {
//           box-shadow: 0 8px 20px rgba(0,0,0,0.14), 0 0 0 1px var(--status-bypass-border);
//         }
//         .premium-stage-card:hover {
//           transform: translate(-50%, -50%) translateY(-6px) scale(1.035) !important;
//           z-index: 9999 !important;
//           border-color: var(--stage-color) !important;
//           filter: brightness(1.025);
//           box-shadow: 0 15px 30px rgba(0,0,0,0.24), 0 0 18px var(--stage-color);
//         }
//         .premium-stage-card:hover .stage-tooltip { display: grid !important; gap: 7px; }
//         .stage-tooltip { pointer-events: none; }
//         .tooltip-box {
//           font-style: normal;
//           background: rgba(255,255,255,0.08);
//           border-radius: 8px;
//           padding: 6px 7px;
//           font-size: 11px;
//           font-weight: 750;
//           border: 1px solid rgba(255,255,255,0.08);
//         }
//         .stage-content { position: relative; z-index: 2; }

//         .stage-start-badge {
//   animation: startBadgePulse 2.4s ease-in-out infinite;
// }
// @keyframes startBadgePulse {
//   0%, 100% { box-shadow: 0 0 0 3px var(--card-bg), 0 0 10px var(--accent-primary); }
//   50%      { box-shadow: 0 0 0 3px var(--card-bg), 0 0 16px var(--accent-primary); }
// }

//         .stage-led { animation: ledPulse 1.5s ease-in-out infinite; }
//         .stage-led-ok, .stage-led-bypass { animation: none; }
//         .premium-flow-arrow {
//           width: 24px;
//   height: 18px;
//           transform: translate(-50%, -50%) rotate(var(--angle, 0deg));
//           animation: premiumArrowTravel 2.2s ease-in-out infinite;
//           animation-delay: var(--arrow-delay, 0s);
//           filter: drop-shadow(0 0 5px var(--flow-glow));
//         }
//         .arrow-chevron {
//           position: absolute;
//           top: 50%;
//           width: 13px;
//           height: 13px;
//           border-top: 4px solid var(--flow-line);
//           border-right: 4px solid var(--flow-line);
//           transform: translateY(-50%) rotate(45deg);
//           border-radius: 1px;
//           opacity: 0.92;
//         }
//         .arrow-chevron::after { display: none; }
//         .arrow-chevron-1 { left: 4px; opacity: 0.55; }
// .arrow-chevron-2 { left: 12px; opacity: 1; }
//         @keyframes premiumArrowTravel {
//           0%   { transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateX(-7px); opacity: 0.55; }
//           25%  { opacity: 0.92; }
//           75%  { opacity: 0.92; }
//           100% { transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateX(10px); opacity: 0.55; }
//         }
//         @keyframes activeStagePulse {
//           0%, 100% { box-shadow: 0 8px 20px rgba(0,0,0,0.16), 0 0 0 1px var(--status-warning-border), 0 0 8px var(--status-warning-glow); }
//           50% { box-shadow: 0 10px 24px rgba(0,0,0,0.19), 0 0 0 1px var(--status-warning), 0 0 16px var(--status-warning-glow); }
//         }
//         @keyframes ledPulse {
//           0%, 100% { opacity: 1; transform: scale(1); }
//           50% { opacity: 0.62; transform: scale(0.88); }
//         }
//         .recharts-wrapper text {
//           font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
//         }
//         .recharts-default-tooltip {
//           background: var(--tooltip-surface) !important;
//           border-color: var(--border) !important;
//           color: var(--text-primary) !important;
//         }

//         @media (max-width: 1100px) {
//           .dashboard-header { align-items: flex-start !important; }
//           .dashboard-header > div:last-child { width: 100%; justify-content: flex-end; }
//         }
//         @media (max-width: 900px) {
//           .top-grid { grid-template-columns: 1fr !important; }
//           .bottom-grid { grid-template-columns: 1fr !important; }
//         }
//         @media (max-width: 620px) {
//           .dashboard-header > div:first-child { flex-wrap: wrap; }
//           .dashboard-header > div:last-child { justify-content: flex-start; flex-wrap: wrap; }
//           .theme-toggle-button > span:nth-child(2) { display: none; }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           .operatex-dashboard *,
//           .operatex-dashboard *::before,
//           .operatex-dashboard *::after {
//             animation-duration: 0.01ms !important;
//             animation-iteration-count: 1 !important;
//             scroll-behavior: auto !important;
//           }
//         }
//       `}</style>

//       <DashboardHeader
//         activeLine={activeLine}
//         setActiveLine={setActiveLine}
//         selectedLineId={selectedLineId}
//         setSelectedLineId={setSelectedLineId}
//         lineOptions={lineOptions}
//         data={data}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//       />

//       <div
//         className="top-grid"
//         style={{
//           display: "grid",
//           gridTemplateColumns: "1fr 1fr 1fr",
//           gap: 10,
//           marginBottom: 10,
//         }}
//       >
//         <ProductionCard
//           data={data}
//           activeLine={activeLine}
//           setActiveLine={setActiveLine}
//         />
//         <EfficiencyCard data={data} activeLine={activeLine} />
//         <ProductionQualityCard data={data} activeLine={activeLine} />
//       </div>

//       <LineLayout
//         data={data}
//         activeLine={activeLine}
//         stageLoading={stageLoading}
//         stageError={stageError}
//         onStageClick={handleStageClick}
//       />

//      <div
//   className="bottom-grid"
//   style={{
//     display: "grid",
//     gridTemplateColumns: "3fr 5fr 4fr",
//     gap: 10,
//   }}
// >
//   <UptimeDonut data={data} />

//   <ParetoChart
//     data={data}
//     onItemClick={setSelectedParetoItem}
//   />

//   <FPYCard data={data} />
// </div>

// <ParetoDrilldownModal
//   item={selectedParetoItem}
//   liveLabel={data.liveLabel}
//   onClose={() =>
//     setSelectedParetoItem(null)
//   }
// />
//     </main>
//   );
// }






import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Line,
  Legend,
  ComposedChart,
} from "recharts";

import {
  BarChart3,
  Gauge,
  ShieldCheck,
  TrendingUp,
  Factory,
  Moon,
  Sun,
  Maximize2,
  X,
} from "lucide-react";

const STATUS_CONFIG = {
  OK: {
    label: "OK",
    badgeLabel: "OK",
    color: "var(--status-ok)",
    text: "var(--status-ok)",
    softText: "var(--status-ok)",
    bg: "var(--status-ok-bg)",
    chipBg: "var(--status-ok-soft)",
    chipBorder: "var(--status-ok-border)",
    glow: "var(--status-ok-glow)",
  },
  NOK: {
    label: "NOK",
    badgeLabel: "NOK",
    color: "var(--status-nok)",
    text: "var(--status-nok)",
    softText: "var(--status-nok)",
    bg: "var(--status-nok-bg)",
    chipBg: "var(--status-nok-soft)",
    chipBorder: "var(--status-nok-border)",
    glow: "var(--status-nok-glow)",
  },
BYPASS: {
  label: "BYPASS",
  badgeLabel: "BYPASS",
  color: "var(--status-bypass)",
  text: "var(--status-bypass)",
  softText: "var(--status-bypass)",
  bg: "var(--status-bypass-bg)",
  chipBg: "var(--status-bypass-soft)",
  chipBorder: "var(--status-bypass-border)",
  glow: "var(--status-bypass-glow)",
},
INTERLOCKED: {
  label: "INTERLOCKED",
  badgeLabel: "INTERLOCKED",
  color: "var(--status-warning)",
  text: "var(--status-warning)",
  softText: "var(--status-warning)",
  bg: "var(--status-warning-bg)",
  chipBg: "var(--status-warning-soft)",
  chipBorder: "var(--status-warning-border)",
  glow: "var(--status-warning-glow)",
},
 IN_PROCESS: {
  label: "IN PROCESS",
  badgeLabel: "IN PROCESS",
  color: "var(--status-warning)",
  text: "var(--status-warning)",
  softText: "var(--status-warning)",
  bg: "var(--status-warning-bg)",
  chipBg: "var(--status-warning-soft)",
  chipBorder: "var(--status-warning-border)",
  glow: "var(--status-warning-glow)",
},
  NO_DATA: {
    label: "NO DATA",
    badgeLabel: "NO DATA",
    color: "var(--status-idle)",
    text: "var(--status-idle)",
    softText: "var(--status-idle)",
    bg: "var(--elevated-card)",
    chipBg: "var(--elevated-card)",
    chipBorder: "var(--border)",
    glow: "rgba(100,116,139,0.16)",
  },
};

const STATUS_LEGEND = ["OK", "NOK", "BYPASS", "INTERLOCKED", "IN_PROCESS"]; 

function getStageStatusConfig(status) {
  const normalized = String(status || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  if (!normalized) return STATUS_CONFIG.NO_DATA;

  if (normalized === "BYPASSED") return STATUS_CONFIG.BYPASS;

  if (
    normalized === "INTERLOCK" ||
    normalized === "INTERLOCKED" ||
    normalized === "LOCKED"
  ) {
    return STATUS_CONFIG.INTERLOCKED;
  }

  if (
    normalized === "RUNNING" ||
    normalized === "PROCESS" ||
    normalized === "INPROCESS"
  ) {
    return STATUS_CONFIG.IN_PROCESS;
  }

  return STATUS_CONFIG[normalized] || STATUS_CONFIG.NO_DATA;
}

const LINE_THEME = {
  engine: "var(--accent-primary)",
  frame: "#A855F7",  // Purple
};





const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5003";
const TRACEABILITY_DASHBOARD_ENDPOINT = "/api/stage-flow/traceability-data"; 
const DASHBOARD_REFRESH_MS = 10000;

const EMPTY_LINE_DATA = {
  label: "",
  liveLabel: "Live Engine",
  production: {
    totalProduction: 0,
    lastDay: 0,
    lastMonth: 0,
    plannedToday: 0,
    actualToday: 0,
  },
  efficiency: {
    ole: 0,
    availability: 0,
    performance: 0,
    quality: 0,
    lastMonthOle: 0,
  },
  productionQuality: {
    ok: 0,
    nok: 0,
    rework: 0,
    rejection: 0,
    bypass: 0,
    interlock: 0,
  },
  uptime: [],
  losses: [],
  defects: [],
  fpy: {
    value: 0,
    rejectionCount: 0,
    rejectionRate: 0,
    inlineRework: 0,
    offlineRework: 0,
    ctqCompliance: 0,
  },
  stages: [],
  stageSummary: {},
};  


const OVAL_GEOMETRY = {
  topY: 15.5,     // was 15.2
  bottomY: 78.5,  // was 81.8 — this was the actual bug
  leftX: 16.8,
  rightX: 83.2,
  arcRx: 8.3,
};

const FULLSCREEN_CONVEYOR_GEOMETRY = {
  left: 8.5,
  right: 8.5,
  top: 13,
  height: 68,
  borderWidth: 12,
};


const COUNT_ANIMATION_DURATION = 2200;

function AnimatedCount({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  compact = true,
  duration = COUNT_ANIMATION_DURATION,
  pulseScale = 1.38,
  pulseDuration = 600,
}) {
  const target = Number(value || 0);
  const [displayValue, setDisplayValue] = useState(target === 0 ? 0 : 1);
  const [isPulsing, setIsPulsing] = useState(false);

  useEffect(() => {
    let animationFrame;
    let pulseTimer;

    const startTime = performance.now();
    const startValue = target === 0 ? 0 : 1;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const nextValue = startValue + (target - startValue) * easedProgress;

      setDisplayValue(progress === 1 ? target : nextValue);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setIsPulsing(true);

        pulseTimer = setTimeout(() => {
          setIsPulsing(false);
        }, pulseDuration);
      }
    };

    setIsPulsing(false);
    setDisplayValue(startValue);
    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(pulseTimer);
    };
  }, [target, duration, pulseDuration]);

  const formattedValue = compact
    ? Number(displayValue).toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : Number(displayValue).toFixed(decimals);

  return (
    <span
      style={{
        display: "inline-block",
        transform: isPulsing ? `scale(${pulseScale})` : "scale(1)",
        transition: `transform ${pulseDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        transformOrigin: "center",
      }}
    >
      {prefix}
      {formattedValue}
      {suffix}
    </span>
  );
}

function calculateProductionPercentage(data) {
  const { ok, nok, rework, rejection } = data.productionQuality;
  const totalChecked = ok + nok + rework + rejection;
  return totalChecked > 0 ? ((ok + rework) / totalChecked) * 100 : 0;
}

function visualDistance(a, b, size) {
  const dx = ((a.left - b.left) / 100) * size.width;
  const dy = ((a.top - b.top) / 100) * size.height;
  return Math.hypot(dx, dy);
}

function buildOvalPath(size, isFullscreen = false) {

if (isFullscreen) {
  const g = FULLSCREEN_CONVEYOR_GEOMETRY;
  const safeWidth = Math.max(size.width || 1, 1);
  const safeHeight = Math.max(size.height || 1, 1);

  // Same belt-band % as inline — the ring CSS is identical in both modes.
  const topY = OVAL_GEOMETRY.topY;
  const bottomY = OVAL_GEOMETRY.bottomY;

  const cy = (topY + bottomY) / 2;
  const ry = (bottomY - topY) / 2;

  // Radius in px stays circular regardless of aspect ratio, then convert to % of width.
  const radiusPx = ((bottomY - topY) / 100) * safeHeight / 2;
  const arcRx = (radiusPx / safeWidth) * 100;

  const leftX = g.left + arcRx;
  const rightX = 100 - g.right - arcRx;

  const points = [{ left: 50, top: topY }];

  const addLine = (from, to, steps) => {
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;

      points.push({
        left: from.left + (to.left - from.left) * t,
        top: from.top + (to.top - from.top) * t,
      });
    }
  };

  const addArc = (
    cx,
    side,
    startAngle,
    endAngle,
    steps,
  ) => {
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const angle =
        startAngle +
        (endAngle - startAngle) * t;

      points.push({
        left:
          cx +
          side *
            arcRx *
            Math.cos(angle),

        top:
          cy +
          ry *
            Math.sin(angle),
      });
    }
  };

  addLine(
    { left: 50, top: topY },
    { left: leftX, top: topY },
    60,
  );

  addArc(
    leftX,
    -1,
    -Math.PI / 2,
    Math.PI / 2,
    90,
  );

  addLine(
    { left: leftX, top: bottomY },
    { left: rightX, top: bottomY },
    120,
  );

  addArc(
    rightX,
    1,
    Math.PI / 2,
    -Math.PI / 2,
    90,
  );

  addLine(
    { left: rightX, top: topY },
    { left: 50, top: topY },
    60,
  );

  let totalLength = 0;

  const samples = points.map((point, index) => {
    if (index > 0) {
      totalLength += visualDistance(
        points[index - 1],
        point,
        size,
      );
    }

    return {
      ...point,
      distance: totalLength,
    };
  });

  return {
    samples,
    totalLength,
  };
}
  const g = OVAL_GEOMETRY;
  const cy = (g.topY + g.bottomY) / 2;
  const ry = (g.bottomY - g.topY) / 2;

  const points = [{ left: 50, top: g.topY }];

  

  const addLine = (from, to, steps) => {
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      points.push({
        left: from.left + (to.left - from.left) * t,
        top: from.top + (to.top - from.top) * t,
      });
    }
  };

  const addArc = (cx, side, startAngle, endAngle, steps) => {
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const angle = startAngle + (endAngle - startAngle) * t;

      points.push({
        left: cx + side * g.arcRx * Math.cos(angle),
        top: cy + ry * Math.sin(angle),
      });
    }
  };

  addLine({ left: 50, top: g.topY }, { left: g.leftX, top: g.topY }, 60);
  addArc(g.leftX, -1, -Math.PI / 2, Math.PI / 2, 90);
  addLine(
    { left: g.leftX, top: g.bottomY },
    { left: g.rightX, top: g.bottomY },
    120,
  );
  addArc(g.rightX, 1, Math.PI / 2, -Math.PI / 2, 90);
  addLine({ left: g.rightX, top: g.topY }, { left: 50, top: g.topY }, 60);

  let totalLength = 0;

  const samples = points.map((point, index) => {
    if (index > 0) {
      totalLength += visualDistance(points[index - 1], point, size);
    }

    return {
      ...point,
      distance: totalLength,
    };
  });

  return { samples, totalLength };
}

function getPointAtDistance(path, distance) {
  const target =
    ((distance % path.totalLength) + path.totalLength) % path.totalLength;

  for (let i = 1; i < path.samples.length; i += 1) {
    const prev = path.samples[i - 1];
    const next = path.samples[i];

    if (target <= next.distance) {
      const segmentLength = next.distance - prev.distance || 1;
      const t = (target - prev.distance) / segmentLength;

      return {
        left: prev.left + (next.left - prev.left) * t,
        top: prev.top + (next.top - prev.top) * t,
      };
    }
  }

  return path.samples[0];
}

function getOvalPoint(path, step, total) {
  if (!total || !path.totalLength) {
    return { left: 50, top: 50 };
  }

  return getPointAtDistance(path, (path.totalLength * step) / total);
}

function getArrowAngleAtDistance(path, distance, size) {
  const epsilon = Math.max(path.totalLength * 0.008, 3);
  const p1 = getPointAtDistance(path, distance - epsilon);
  const p2 = getPointAtDistance(path, distance + epsilon);
  const dx = ((p2.left - p1.left) / 100) * size.width;
  const dy = ((p2.top - p1.top) / 100) * size.height;
  return Math.atan2(dy, dx) * (180 / Math.PI);
}

function getStageCardSize(total) {
  const extraStages = Math.max(total - 15, 0);
  const width = Math.max(72, 118 - extraStages * 5);

  return {
    width,
    minHeight: width <= 82 ? 54 : width <= 100 ? 58 : 64,
    nameFont: width <= 82 ? 8.8 : width <= 100 ? 9.6 : 11,
    noFont: width <= 82 ? 9.2 : width <= 100 ? 10 : 11,
  };
}


function normalizeText(value) {
  return String(value ?? "").trim();
}

function normalizeStatusValue(value) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function getLineKeyFromLine(line = {}, fallbackKey = "engine") {
  const lineText = [
    line.line_name,
    line.line_code,
    line.name,
    line.label,
    line.line_type,
    line.type,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (lineText.includes("engine")) return "engine";
  if (lineText.includes("frame") || lineText.includes("vin")) return "frame";

  return fallbackKey;
}

function normalizeLineOption(line = {}, index = 0) {
  const fallbackKey = index === 0 ? "engine" : "frame";
  const key = getLineKeyFromLine(line, fallbackKey);
  const lineId = line.line_id || line.id || line.value || line.route_line_id;

  return {
    key,
    line_id: lineId,
    label:
      line.line_name ||
      line.name ||
      line.label ||
      (key === "engine" ? "Engine Line" : "Frame Line"),
    liveLabel: key === "engine" ? "Engine No" : "VIN",
    raw: line,
  };
}

function getLiveValueByLine(item = {}, activeLine = "engine") {
  const engineNo = normalizeText(item.engine_no);
  const vinNo = normalizeText(item.vin_no);

  if (activeLine === "engine") {
    return engineNo || vinNo || "—";
  }

  return vinNo || engineNo || "—";
}

function deriveStageStatus(item = {}) {
  const directStatus = normalizeStatusValue(
    item.stage_status ||
      item.status ||
      item.line_status ||
      item.current_engine_status ||
      item.result ||
      item.overall_status,
  );

  if (!directStatus) return "NO_DATA";

  if (
    directStatus === "BYPASS" ||
    directStatus === "BYPASSED" ||
    directStatus === "BYPASS_MODE"
  ) {
    return "BYPASS";
  }

  if (
    directStatus === "INTERLOCK" ||
    directStatus === "INTERLOCKED" ||
    directStatus === "LOCKED"
  ) {
    return "INTERLOCKED";
  }

  if (
    directStatus === "OK" ||
    directStatus === "PASS" ||
    directStatus === "PASSED"
  ) {
    return "OK";
  }

  if (
    directStatus === "NOK" ||
    directStatus === "NG" ||
    directStatus === "FAIL" ||
    directStatus === "FAILED"
  ) {
    return "NOK";
  }

  if (
    directStatus === "IN_PROCESS" ||
    directStatus === "INPROCESS" ||
    directStatus === "RUNNING" ||
    directStatus === "PROCESS"
  ) {
    return "IN_PROCESS";
  }

  return "NO_DATA";
}

function isReservedStage(item = {}) {
  const stageType = normalizeStatusValue(item.stage_type || item.type);
  const stageName = normalizeStatusValue(item.stage_name || item.name);
  const operationName = normalizeStatusValue(item.operation_name);

  return (
    stageType !== "UNRESERVED" &&
    stageName !== "UNRESERVED" &&
    operationName !== "UNRESERVED"
  );
}

function normalizeStageFlowRows(flowData = [], activeLine = "engine") {
  return flowData
    .filter(isReservedStage)
    .map((item = {}, index) => {
      const liveValue = getLiveValueByLine(item, activeLine);
      const stageStatus = deriveStageStatus(item);

      return {
        id: item.route_step_id || item.stage_id || index + 1,
        stage_id: item.stage_id || null,
        route_step_id: item.route_step_id || null,
        line_id: item.line_id || null,

        no: item.stage_no || null,
        stageNo: item.stage_no
          ? `ST-${item.stage_no}`
          : item.stage_code || null,

        name: item.stage_name || null,
        type: normalizeStageType(item.stage_type || item.type),

        live: liveValue || null,
        liveEngineStatus:
          item.current_engine_status ||
          item.live_engine_status ||
          item.engine_status ||
          null,

        engineNo: item.engine_no || null,
        vinNo: item.vin_no || null,
        modelSku: item.model_sku || item.model_code || null,
        operation: item.operation_name || null,

        status: stageStatus,

        cp: item.cp ?? null,
        cpk: item.cpk ?? null,
        mean: item.mean ?? null,
        sd: item.sd ?? null,
        sampleCount: item.sample_count || 0,
        cpGroups: item.cp_groups || [],

        ok: item.ok_count || item.ok || 0,
        nok: item.nok_count || item.nok || 0,
        rejection: item.rejection_count || item.rejection || 0,
        rework: item.rework_count || item.rework || 0,

        raw: item,
      };
    });
}


function normalizeTraceabilityDashboard(payload, activeLine = "engine", selectedLine = null) {
  const liveLabel =
    payload?.line?.live_label ||
    selectedLine?.liveLabel ||
    (activeLine === "engine" ? "Engine No" : "VIN");

  return {
    ...EMPTY_LINE_DATA,

    label:
      payload?.line?.line_name ||
      selectedLine?.label ||
      (activeLine === "engine" ? "Engine Line" : "Frame Line"),

    liveLabel,

    production: {
      totalProduction: payload?.production?.totalProduction || 0,
      lastDay: payload?.production?.lastDay || payload?.production?.yesterday || 0,
      lastMonth: payload?.production?.lastMonth || 0,
      plannedToday: payload?.production?.plannedToday || 0,
      actualToday:
        payload?.production?.actualToday ??
        payload?.production?.today ??
        0,
        currentShift: payload?.production?.currentShift || 0, 
    },

    efficiency: {
      ole: payload?.efficiency?.ole || 0,
      availability: payload?.efficiency?.availability || 0,
      performance: payload?.efficiency?.performance || 0,
      quality: payload?.efficiency?.quality || 0,
      lastMonthOle: payload?.efficiency?.lastMonthOle || 0,
    },

    productionQuality: {
      ok: payload?.productionQuality?.ok || 0,
      nok: payload?.productionQuality?.nok || 0,
      rework: payload?.productionQuality?.rework || 0,
      rejection: payload?.productionQuality?.rejection || 0,
      bypass: payload?.productionQuality?.bypass || 0,
      interlock: payload?.productionQuality?.interlock || 0,
    },

    uptime: payload?.uptime || [],
    losses: payload?.losses || [],
    defects: payload?.defects || [],

    fpy: {
      value: payload?.fpy?.value || 0,
      rejectionCount: payload?.fpy?.rejectionCount || 0,
      rejectionRate: payload?.fpy?.rejectionRate || 0,
      inlineRework: payload?.fpy?.inlineRework || 0,
      offlineRework: payload?.fpy?.offlineRework || 0,
      ctqCompliance: payload?.fpy?.ctqCompliance || 0,
      bypass: payload?.fpy?.bypass || 0,
      interlock: payload?.fpy?.interlock || 0,
      bypassInterlockText: payload?.fpy?.bypassInterlockText || "0 / 0",
    },

    reworkSummary: payload?.reworkSummary || {},

    stages: normalizeStageFlowRows(payload?.stages || [], activeLine),

    stageSummary: {
      total: payload?.stages?.length || 0,
      bypass: payload?.productionQuality?.bypass || 0,
      interlock: payload?.productionQuality?.interlock || 0,
      ok: payload?.productionQuality?.ok || 0,
      nok: payload?.productionQuality?.nok || 0,
      rework: payload?.productionQuality?.rework || 0,
      rejection: payload?.productionQuality?.rejection || 0,
    },

    shift: payload?.shift || null,
    filters: payload?.filters || null,
    meta: payload?.meta || null,
    hourlyProduction: payload?.hourlyProduction || [],
  };
}

function normalizeStageType(type) {
  const normalized = normalizeStatusValue(type);

  if (normalized === "TIGHTENING") return "DC_TOOL";
  if (normalized === "DC_TOOL") return "DC_TOOL";
  if (normalized === "PART_SCAN") return "PART_SCAN";
  if (normalized === "LEAK_TEST") return "LEAK_TEST";
  if (normalized === "OIL_FILL") return "OIL_FILL";
  if (normalized === "CTQ") return "CTQ";

  return normalized || "PART_SCAN";
}



function buildUrl(path, params = {}) {
  const base = String(API_BASE_URL || "").replace(/\/$/, "");
  const url = new URL(`${base}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  return url.toString();
}


async function fetchJson(url, errorMessage) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${errorMessage} (${response.status})`);
  }

  return response.json();
}

async function fetchLinesApi() {
  const payload = await fetchJson(buildUrl("/api/lines"), "Lines API failed");

  const lineData = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.lines)
      ? payload.lines
      : Array.isArray(payload)
        ? payload
        : [];

  return lineData
    .map((line, index) => normalizeLineOption(line, index))
    .filter((line) => line.line_id);
}

async function fetchTraceabilityDashboardApi({ lineId, date, shiftNo }) {
  const payload = await fetchJson(
    buildUrl(TRACEABILITY_DASHBOARD_ENDPOINT, {
      line_id: lineId,
      date,
      ...(shiftNo ? { shift_no: shiftNo } : {}),
    }),
    "Traceability dashboard API failed",
  );

  if (payload?.success === false) {
    throw new Error(payload?.message || "Traceability dashboard API failed");
  }

  return payload;
}


function Toggle({ activeLine, setActiveLine, lineOptions = [], setSelectedLineId }) {
  const handleLineSelect = (line) => {
    setActiveLine(line);

    const selectedOption =
      lineOptions.find((item) => item.key === line) ||
      lineOptions.find((item) => getLineKeyFromLine(item.raw, line) === line);

    if (selectedOption?.line_id) {
      setSelectedLineId(selectedOption.line_id);
    }
  };

  return (
    <div className="segmented-control">
      {["engine", "frame"].map((line) => (
        <button
          key={line}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleLineSelect(line);
          }}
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
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        <Icon size={16} strokeWidth={2.2} />
      </span>
      <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
      <span className="theme-toggle-track" aria-hidden="true">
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
          fontSize: 15,
          fontWeight: 800,
          color: "var(--text-primary)",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        {title}
      </h2>
      {right}
    </div>
  );
}

function DashboardHeader({
  activeLine,
  setActiveLine,
  selectedLineId,
  setSelectedLineId,
  lineOptions,
  data,
  theme,
  onToggleTheme,
}) {
  const accent = LINE_THEME[activeLine];

  const shiftNo = data?.shift?.shift_no;
  const isLive = data?.shift?.is_live !== false; // only false explicitly turns it off
  const shiftLabel = `${isLive ? "Live" : "Shift Data"}${shiftNo ? ` · Shift ${shiftNo}` : ""}`;

  return (
    <section
      className="dashboard-header theme-card"
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderTop: `5px solid ${accent}`,
        padding: "12px 16px",
        marginBottom: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Factory size={26} color={accent} />
        <h1
          style={{
            margin: 0,
            fontSize: 20,
            fontWeight: 900,
            color: "var(--text-primary)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          Traceability Dashboard
        </h1>
        <span
          style={{
            color: accent,
            fontSize: 20,
            fontWeight: 900,
            margin: "0 2px",
          }}
        >
          |
        </span>
        <span
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: accent,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {data.label.toUpperCase()}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
 <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: isLive ? "var(--status-ok)" : "var(--text-secondary)",
          background: isLive ? "var(--status-ok-soft)" : "var(--elevated-card)",
          border: `1px solid ${isLive ? "var(--status-ok-border)" : "var(--border)"}`,
          borderRadius: 4,
          padding: "5px 12px",
        }}
      >
        ● {shiftLabel}
      </span>
        <Toggle
          activeLine={activeLine}
          setActiveLine={setActiveLine}
          selectedLineId={selectedLineId}
          setSelectedLineId={setSelectedLineId}
          lineOptions={lineOptions}
        />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </section>
  );
}

function StatPair({ label, value, color }) {
  return (
    <div
      className="stat-pair"
      style={{
        background: "var(--elevated-card)",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${color}`,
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
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.03em",
        }}
      >
        {label}
      </span>
      <strong
        style={{
          fontSize: 18,
          fontWeight: 900,
          color: "var(--text-primary)",
        }}
      >
        {value}
      </strong>
    </div>
  );
}

function KpiCard({
  label,
  subtitle,
  icon: Icon,
  accent,
  headerValue,
  headerSuffix,
  headerDecimals = 0,
  headerCaption = "Today",
  children,
  onClick,
  clickableLabel,
}) {
  return (
    <section
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={clickableLabel || label}
      className="theme-card kpi-card"
      onClick={onClick}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(e);
        }
      }}
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderTop: `4px solid ${accent}`,
        padding: "14px 16px",
        minHeight: 160,
        cursor: onClick ? "pointer" : "default",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--border)",
          paddingBottom: 10,
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              background: `${accent}22`,
              border: `1px solid ${accent}38`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: `0 0 20px ${accent}1f`,
            }}
          >
            <Icon size={22} color={accent} />
          </div>
          <div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: accent,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {label}
            </div>
           
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <strong
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: "var(--text-primary)",
              lineHeight: 1,
            }}
          >
            <AnimatedCount
              value={headerValue}
              suffix={headerSuffix}
              decimals={headerDecimals}
            />
          </strong>
         <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginTop: 3,
            }}
          >
            {headerCaption}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {children}
      </div>
    </section>
  );
}

function ProductionCard({ data, activeLine, setActiveLine }) {
  const navigate = useNavigate();
  const p = data.production;
  const accent = "var(--status-nok)";

  return (
    <KpiCard
      label="Production"
      subtitle="Live Overview"
      icon={BarChart3}
      accent={accent}
      headerValue={p.currentShift}
      headerCaption="Current Shift"
      onClick={() => navigate("/production-dashboard")}
      clickableLabel="Open production dashboard"
    >
      <StatPair label="Today" value={<AnimatedCount value={p.actualToday} />} color="var(--status-ok)" />
      <StatPair label="Last Day" value={<AnimatedCount value={p.lastDay} />} color="var(--status-ok)" />
      <StatPair label="This Month" value={<AnimatedCount value={p.totalProduction} />} color="var(--blue-accent)" />
      <StatPair label="Last Month" value={<AnimatedCount value={p.lastMonth} />} color="var(--status-bypass)" />
    </KpiCard>
  );
}

function EfficiencyCard({ data, activeLine }) {
  const e = data.efficiency;

  return (
    <KpiCard
      label="OLE"
      subtitle="Overall Line Efficiency"
      icon={TrendingUp}
      accent="var(--status-ok)"
      headerValue={e.ole}
      headerSuffix="%"
    >
      <StatPair
        label="Availability"
        value={<AnimatedCount value={e.availability} suffix="%" />}
        color="var(--blue-accent)"
      />
      <StatPair
        label="Performance"
        value={<AnimatedCount value={e.performance} suffix="%" />}
        color="var(--status-ok)"
      />
      <StatPair
        label="Quality"
        value={<AnimatedCount value={e.quality} suffix="%" />}
        color="var(--status-warning)"
      />
      <StatPair
        label="Last Month"
        value={<AnimatedCount value={e.lastMonthOle} suffix="%" />}
        color="var(--status-nok)"
      />
    </KpiCard>
  );
}

function ProductionQualityCard({ data, activeLine }) {
  const navigate = useNavigate();

  const q = data.productionQuality;
  const productionPercentage = calculateProductionPercentage(data);

  return (
    <KpiCard
      label="Quality"
      subtitle="Production Quality"
      icon={Gauge}
      accent="var(--status-bypass)"
      headerValue={productionPercentage}
      headerSuffix="%"
      headerDecimals={1}
      onClick={() => navigate("/quality-dashboard")}
      clickableLabel="Open quality dashboard"
    >
      <StatPair
        label="OK"
        value={<AnimatedCount value={q.ok} />}
        color="var(--status-ok)"
      />
      <StatPair
        label="NOK"
        value={<AnimatedCount value={q.nok} />}
        color="var(--status-nok)"
      />
      <StatPair
        label="Rework"
        value={<AnimatedCount value={q.rework} />}
        color="var(--status-warning)"
      />
      <StatPair
        label="Rejection"
        value={<AnimatedCount value={q.rejection} />}
        color="var(--status-nok)"
      />
    </KpiCard>
  );
}

function getStageNameFont(name = "") {
  const len = String(name || "").trim().length;

  if (len <= 8) return "15px";
  if (len <= 12) return "14px";
  if (len <= 16) return "13px";
  if (len <= 22) return "11.8px";
  if (len <= 30) return "10.5px";
  if (len <= 42) return "9.4px";
  return "8.4px";
}

function getStageNameLineClamp(name = "") {
  const len = String(name || "").trim().length;
  return len <= 16 ? 2 : 3;
}


function isBlankPitchLiveValue(value) {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, "");

  return (
    !normalized ||
    normalized === "NULL" ||
    normalized === "N/A" ||
    normalized === "NA" ||
    normalized === "—" ||
    normalized === "-" ||
    normalized === "BLANKPITCH" ||
    normalized === "BLANPITCH"
  );
}

function resolveKnownCardStatus(value) {
  const status = normalizeStatusValue(value);

  if (!status || status === "NO_DATA") return "NO_DATA";

  if (["OK", "PASS", "PASSED"].includes(status)) {
    return "OK";
  }

  if (["NOK", "NG", "FAIL", "FAILED", "NOT_OK", "NOTOK"].includes(status)) {
    return "NOK";
  }

  if (
    [
      "IN_PROCESS",
      "INPROGRESS",
      "IN_PROGRESS",
      "RUNNING",
      "PROCESS",
      "WIP",
    ].includes(status)
  ) {
    return "IN_PROCESS";
  }

  if (["INTERLOCK", "INTERLOCKED", "LOCKED"].includes(status)) {
    return "INTERLOCKED";
  }

  if (["BYPASS", "BYPASSED", "BYPASS_MODE"].includes(status)) {
    return "BYPASS";
  }

  return "NO_DATA";
}

function getEffectiveStageCardStatus(stage = {}, isFirstStage = false) {
  const stageStatusRaw =
    stage.status ||
    stage.stage_status ||
    stage.raw?.stage_status;

  const liveEngineStatusRaw =
    stage.liveEngineStatus ||
    stage.live_engine_status ||
    stage.raw?.live_engine_status;

  const liveValue =
    stage.live ??
    stage.live_engine ??
    stage.engineNo ??
    stage.engine_no ??
    stage.vinNo ??
    stage.vin_no ??
    stage.raw?.live_engine ??
    stage.raw?.engine_no ??
    stage.raw?.vin_no;

  const stageStatus = resolveKnownCardStatus(stageStatusRaw);
  const liveEngineStatus = resolveKnownCardStatus(liveEngineStatusRaw);

  /*
    Final priority:
    1. If live engine is null / blank / BLANKPITCH / BLANPITCH => BYPASS
    2. If stage_status is BYPASS => BYPASS
    3. Otherwise show live_engine_status color
    4. If live_engine_status is NO_DATA, fallback to stage_status
    5. Else NO_DATA
  */

if (isBlankPitchLiveValue(liveValue)) {
  return isFirstStage ? "INTERLOCKED" : "BYPASS";
}

/*
 * Physical rule:
 * If stage_status has no data, the stage is physically bypassed.
 */
if (stageStatus === "NO_DATA") {
  return isFirstStage ? "INTERLOCKED" : "BYPASS";
}

if (stageStatus === "BYPASS") {
  return "BYPASS";
}

if (liveEngineStatus !== "NO_DATA") {
  return liveEngineStatus;
}

return stageStatus;
}


// ============================================================
// LINE LAYOUT POSITION CONFIGURATION
// ============================================================

/*
 * ENGINE LINE:
 * 18% of the complete oval path always remains empty between
 * the last stage and the first stage.
 *
 * New stages will be distributed between the first and last
 * stages without filling this permanent reserved gap.
 */
const ENGINE_RESERVED_GAP_RATIO = 0.12;



/*
 * Number of points checked while finding the requested
 * starting position on the conveyor.
 */
const PATH_SAMPLE_COUNT = 720;

/**
 * Keeps a path index inside the valid circular path range.
 */
function normalizePathIndex(index, total) {
  if (!Number.isFinite(total) || total <= 0) {
    return 0;
  }

  return ((index % total) + total) % total;
}

/**
 * Finds the nearest position on the oval path for:
 *
 * ENGINE LINE:
 * First stage starts from left-bottom.
 *
 * FRAME LINE:
 * First stage starts from left-center.
 */
function findPathStartIndex(ovalPath, total, startMode) {
  if (!ovalPath?.totalLength || total <= 0) {
    return 0;
  }

  let selectedIndex = 0;
  let selectedScore = Number.POSITIVE_INFINITY;

 const targetTop =
  startMode === "fullscreen-left-bottom"
    ? FULLSCREEN_CONVEYOR_GEOMETRY.top +
      FULLSCREEN_CONVEYOR_GEOMETRY.height
    : startMode === "left-bottom"
      ? 75
      : 50;

  for (
    let sampleIndex = 0;
    sampleIndex < PATH_SAMPLE_COUNT;
    sampleIndex += 1
  ) {
    const pathIndex =
      (sampleIndex / PATH_SAMPLE_COUNT) * total;

    const point = getOvalPoint(
      ovalPath,
      pathIndex,
      total,
    );

    /*
     * Priority:
     * 1. Keep the stage on the left side.
     * 2. Keep the stage near the required vertical position.
     */
    const leftDistance = point.left;
    const verticalDistance = Math.abs(
      point.top - targetTop,
    );

    const score =
      leftDistance * 2.5 +
      verticalDistance;

    if (score < selectedScore) {
      selectedScore = score;
      selectedIndex = pathIndex;
    }
  }

  return selectedIndex;
}


function StageNode({
  stage,
  liveLabel,
  position,
  cardSize,
  onStageClick,
  isStart,
  isFullscreen,
}) {
  const effectiveStatus =
  getEffectiveStageCardStatus(stage, isStart);

  const statusConfig =
    getStageStatusConfig(effectiveStatus);

  const rawStageStatus =
    stage.status ||
    stage.stage_status ||
    stage.raw?.stage_status ||
    "NO_DATA";

  const rawStageStatusConfig =
    getStageStatusConfig(rawStageStatus);

  const rawStatus = String(
    effectiveStatus || statusConfig.label || "",
  )
    .toLowerCase()
    .replace(/[\s_-]/g, "");

  const statusClass = rawStatus.includes("nok")
    ? "status-nok"
    : rawStatus.includes("bypass")
      ? "status-bypass"
      : rawStatus.includes("process") ||
          rawStatus.includes("running") ||
          rawStatus.includes("interlock") ||
          rawStatus.includes("locked")
        ? "status-inproc"
        : rawStatus.includes("ok")
          ? "status-ok"
          : "status-nodata";

  const ledClass =
    statusClass === "status-ok"
      ? "stage-led-ok"
      : statusClass === "status-bypass"
        ? "stage-led-bypass"
        : "stage-led";

  const stageColor =
    statusConfig.color || "var(--status-ok)";

  const stageGlow =
    statusConfig.glow || "var(--status-ok-glow)";

  const stageName = String(stage.name || "");

  const dynamicNameFont =
    getStageNameFont(stageName);

  const dynamicLineClamp =
    getStageNameLineClamp(stageName);

  const handleKeyDown = (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    onStageClick(stage, isStart);   // <-- pass isStart
  }
};


  const tooltipPlacement = useMemo(() => {
  const isNearTop = position.top < 28;
  const isNearBottom = position.top > 68;
  const isNearLeft = position.left < 18;
  const isNearRight = position.left > 82;

  let top;
  let bottom;
  let left = "50%";
  let transform = "translateX(-50%)";

  if (isNearBottom) {
    bottom = "calc(100% + 12px)";
  } else {
    top = "calc(100% + 12px)";
  }

  if (isNearLeft) {
    left = 0;
    transform = "none";
  }

  if (isNearRight) {
    left = "auto";
    transform = "none";
  }

  return {
    top,
    bottom,
    left,
    right: isNearRight ? 0 : "auto",
    transform,
  };
}, [position.left, position.top]);

  return (
    <div
      className={`oval-stage-card premium-stage-card ${statusClass} position-absolute d-flex flex-column justify-content-between`}
      role="button"
      tabIndex={0}
      onClick={() => onStageClick(stage, isStart)}  
      onKeyDown={handleKeyDown}
      style={{
        left: `${position.left}%`,
        top: `${position.top}%`,
        width: `${cardSize.width}px`,
        minHeight: `${cardSize.minHeight + 14}px`,
        transform: "translate(-50%, -50%)",
        border: `2px solid ${stageColor}`,
        background: statusConfig.bg,
        borderRadius: 16,
        padding: "9px 10px 10px",
        gap: 5,
        transition:
          "transform 220ms ease, filter 220ms ease, border-color 220ms ease, box-shadow 220ms ease, background-color 250ms ease, color 250ms ease",
        zIndex: 5,
        cursor: "pointer",
        userSelect: "none",
        backdropFilter: "blur(5px)",
        boxShadow: `0 10px 24px var(--stage-shadow), 0 0 18px ${stageGlow}`,
        "--stage-color": stageColor,
        "--stage-glow": stageGlow,
      }}
    >

          {isStart && (
      <span
        className="stage-start-badge"
        title="Start of line"
        style={{
          position: "absolute",
          top: -9,
          left: -9,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 30,
          height: 30,
          borderRadius: "50%",
          background: "var(--accent-primary)",
          color: "#fff",
          fontSize: 10,
          fontWeight: 900,
          boxShadow: "0 0 0 3px var(--card-bg), 0 0 10px var(--accent-primary)",
          zIndex: 6,
        }}
      >
        Start
      </span>
    )}

      <div className="stage-content d-flex align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-1">
          <span
            className={`rounded-circle ${ledClass}`}
            style={{
              width: 10,
              height: 10,
              background: stageColor,
              boxShadow: `0 0 9px ${stageColor}, 0 0 0 4px ${stageGlow}`,
              flexShrink: 0,
            }}
          />

          <span
            className="fw-black text-nowrap"
            style={{
              fontSize: cardSize.noFont + 2,
              lineHeight: 1,
              color: "var(--stage-title)",
              letterSpacing: "-0.03em",
              fontWeight: 950,
            }}
          >
            {stage.stageNo ||
              `ST ${stage.no || "—"}`}
          </span>
        </div>
      </div>

      <strong
        className="stage-content stage-card-name"
        style={{
          WebkitLineClamp: dynamicLineClamp,
          minHeight:
            dynamicLineClamp === 3 ? 39 : 31,
          color: "var(--stage-title)",
          fontSize: dynamicNameFont,
          lineHeight: 1.12,
          fontWeight: 900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textShadow: "var(--stage-text-shadow)",
        }}
      >
        {stage.name}
      </strong>

      <div className="stage-content stage-status-strip" />

      <div
        className="stage-tooltip position-absolute text-start"
        style={{
  display: "none",

  top: tooltipPlacement.top,
  bottom: tooltipPlacement.bottom,
  left: tooltipPlacement.left,
  right: tooltipPlacement.right,
  transform: tooltipPlacement.transform,

  width: isFullscreen ? 280 : 260,
  maxWidth: "calc(100vw - 48px)",

  background: "var(--tooltip-bg)",
  borderRadius: 14,
  padding: 12,
  boxShadow: `0 20px 38px rgba(2, 6, 23, 0.38), 0 0 24px ${stageGlow}`,
  zIndex: 99999,
  border: `1px solid ${stageColor}`,
  color: "var(--tooltip-text)",
}}
      >
        <div
          style={{
            display: "grid",
            gap: 8,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <div>
            <span
              style={{
                color: "var(--tooltip-muted)",
              }}
            >
              {liveLabel || "Live Engine"}:{" "}
            </span>

            <strong
              style={{
                color: "var(--tooltip-text)",
              }}
            >
              {stage.live || ""}
            </strong>
          </div>

          <div>
            <span
              style={{
                color: "var(--tooltip-muted)",
              }}
            >
              Live Engine Status:{" "}
            </span>

            <strong
              style={{
                color: "var(--tooltip-text)",
              }}
            >
              {stage.liveEngineStatus || ""}
            </strong>
          </div>

          <div>
            <span
              style={{
                color: "var(--tooltip-muted)",
              }}
            >
              Stage Name:{" "}
            </span>

            <strong
              style={{
                color: "var(--tooltip-text)",
              }}
            >
              {stage.name || ""}
            </strong>
          </div>

<div>
  <span
    style={{
      color: "var(--tooltip-muted)",
    }}
  >
    Stage Status:{" "}
  </span>

  <strong style={{ color: statusConfig.color }}>
    {isStart
      ? statusConfig.label
      : rawStageStatusConfig.label || rawStageStatus}
  </strong>
</div>
        </div>
      </div>
    </div>
  );
}

function LineLayout({
  data,
  activeLine,
  stageLoading,
  stageError,
  onStageClick,
}) {
  const containerRef = useRef(null);

  const stages = data?.stages || [];
  const total = stages.length;

  const [layoutSize, setLayoutSize] = useState({
    width: 1400,
    height: 360,
  });


  // ADD RIGHT AFTER IT
const [isFullscreen, setIsFullscreen] = useState(false);

// Lock page scroll while fullscreen is open
useEffect(() => {
  if (!isFullscreen) return undefined;
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = previousOverflow;
  };
}, [isFullscreen]);

// Close on Escape
useEffect(() => {
  if (!isFullscreen) return undefined;
  const handleKey = (e) => {
    if (e.key === "Escape") setIsFullscreen(false);
  };
  window.addEventListener("keydown", handleKey);
  return () => window.removeEventListener("keydown", handleKey);
}, [isFullscreen]);



 useEffect(() => {
  const element = containerRef.current;

  if (!element) {
    return undefined;
  }

    const updateSize = () => {
      setLayoutSize({
        width: element.offsetWidth || 1400,
        height: element.offsetHeight || 360,
      });
    };

    updateSize();

    const observer = new ResizeObserver(
      updateSize,
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

const ovalPath = useMemo(
  () => buildOvalPath(layoutSize, isFullscreen),
  [
    layoutSize.width,
    layoutSize.height,
    isFullscreen,
  ],
);

  const cardSize = useMemo(
    () => getStageCardSize(total),
    [total],
  );

  /*
   * Detect whether the currently selected line is
   * Engine Line or Frame Line.
   */
  const isEngineLine = useMemo(() => {
    const lineIdentity = [
      activeLine,
      data?.label,
      data?.lineName,
      data?.line_name,
      data?.name,
      data?.code,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return lineIdentity.includes("engine");
  }, [
    activeLine,
    data?.label,
    data?.lineName,
    data?.line_name,
    data?.name,
    data?.code,
  ]);

  /*
   * ENGINE LINE:
   * First stage starts from left-bottom.
   * A permanent gap remains between last and first stage.
   *
   * FRAME LINE:
   * First stage starts from left-center.
   * The remaining layout behavior stays unchanged.
   */
  const stageItems = useMemo(() => {
    if (
      total === 0 ||
      !ovalPath?.totalLength
    ) {
      return [];
    }

const startMode = isEngineLine
  ? isFullscreen
    ? "fullscreen-left-bottom"
    : "left-bottom"
  : "left-center";

    const startIndex = findPathStartIndex(
      ovalPath,
      total,
      startMode,
    );

    /*
     * Frame Line uses the complete oval.
     *
     * Engine Line uses only the available portion after
     * removing the permanent reserved gap.
     */
    const usablePathRatio = isEngineLine
      ? 1 - ENGINE_RESERVED_GAP_RATIO
      : 1;

    /*
     * With one stage, no spacing calculation is required.
     *
     * For Engine Line:
     * First and last stages stay at the ends of the usable arc.
     * All newly added stages are placed between them.
     *
     * For Frame Line:
     * Existing equal spacing around the complete oval remains.
     */
    const pathStep = isEngineLine
      ? total > 1
        ? (total * usablePathRatio) /
          (total - 1)
        : 0
      : 1;

    return stages.map((stage, index) => {
      const rawPathIndex =
        startIndex + index * pathStep;

      const pathIndex = normalizePathIndex(
        rawPathIndex,
        total,
      );

      const position = getOvalPoint(
        ovalPath,
        pathIndex,
        total,
      );

      return {
        stage,
        position,
        pathIndex,
        rawPathIndex,
      };
    });
  }, [
    stages,
    total,
    ovalPath,
    isEngineLine,
  ]);

  /*
   * Create arrows only between actual stages.
   *
   * No arrow is created inside the permanent empty gap
   * between the last and first Engine Line stages.
   */
  const arrows = useMemo(() => {
    if (
      stageItems.length <= 1 ||
      !ovalPath?.totalLength
    ) {
      return [];
    }

    return stageItems
      .slice(0, -1)
      .map((currentItem, index) => {
        const nextItem =
          stageItems[index + 1];

        const middleRawIndex =
          (
            currentItem.rawPathIndex +
            nextItem.rawPathIndex
          ) / 2;

        const middlePathIndex =
          normalizePathIndex(
            middleRawIndex,
            total,
          );

        const position = getOvalPoint(
          ovalPath,
          middlePathIndex,
          total,
        );

        const distanceAtMiddle =
  (ovalPath.totalLength * middlePathIndex) / total;

const angle = getArrowAngleAtDistance(
  ovalPath,
  distanceAtMiddle,
  layoutSize,
);

        return {
          left: position.left,
          top: position.top,
          angle,
          delay: `${index * 0.12}s`,
          color:
            LINE_THEME[activeLine] ||
            "var(--accent-primary)",
        };
      });
  }, [
    stageItems,
    total,
    ovalPath,
    layoutSize,
    activeLine,
  ]);

// REPLACE the whole return with this shape
const layoutContent = (
  <>
    <div className="d-flex align-items-start justify-content-between gap-3 mb-2 flex-wrap">
      <div className="d-flex align-items-center gap-2">
        <span
          style={{
            width: 4,
            height: 28,
            borderRadius: 999,
            background: "var(--status-ok)",
            boxShadow: "0 0 12px var(--status-ok-glow)",
          }}
        />

        <div>
          <h2
            className="m-0 fw-bold"
            style={{
              fontSize: 18,
              letterSpacing: "-0.02em",
              color: "var(--text-primary)",
            }}
          >
            {data.label} Layout
          </h2>

          <div
            className="fw-bold"
            style={{
              fontSize: 10,
              color: "var(--text-muted)",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginTop: 2,
            }}
          >
            Production Line · {total} Reserved Stations · Live Status
          </div>
        </div>
      </div>

      <div
        className="d-flex flex-wrap align-items-center justify-content-end gap-2"
        style={{ maxWidth: 780 }}
      >
        {STATUS_LEGEND.map((key) => {
          const item = STATUS_CONFIG[key];

          return (
            <span
              key={key}
              className="d-inline-flex align-items-center rounded-pill fw-bold"
              style={{
                gap: 7,
                background: "var(--legend-bg)",
                border: "1px solid var(--border)",
                padding: "7px 11px",
                color: "var(--text-secondary)",
                fontSize: 12,
                boxShadow: `0 4px 12px rgba(15, 23, 42, 0.06), 0 0 10px ${item.glow}`,
              }}
            >
              <i
                className="rounded-circle"
                style={{
                  width: 9,
                  height: 9,
                  background: item.color,
                  boxShadow: `0 0 8px ${item.color}, 0 0 0 3px ${item.glow}`,
                }}
              />
              {item.label}
            </span>
          );
        })}

        {!isFullscreen && (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            title="Expand line layout"
            aria-label="Expand line layout to full screen"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderRadius: 999,
              padding: "7px 12px",
              fontSize: 12,
              fontWeight: 800,
              color: "var(--text-secondary)",
              cursor: "pointer",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <Maximize2 size={14} />
            Full Screen
          </button>
        )}
      </div>
    </div>

    <div
      ref={containerRef}
      className="premium-line-layout position-relative w-100 overflow-visible rounded-4"
      style={{
        minWidth: 0,
        height: isFullscreen ? "100%" : 360,
        flex: isFullscreen ? 1 : "unset",
        minHeight: isFullscreen ? 0 : "unset",
        marginTop: 8,
        border: "1px solid var(--border)",
        background: "var(--line-layout-bg)",
        boxShadow: "var(--line-layout-shadow)",
      }}
    >
      {/* Outer conveyor */}
      <div
        className="position-absolute rounded-pill pe-none"
        style={{
          left: "8.5%",
          right: "8.5%",
          top: "13%",
height: "68%",
          border: "12px solid var(--conveyor-outer-border)",
          background: "var(--conveyor-outer-bg)",
          boxShadow: "var(--conveyor-outer-shadow)",
          zIndex: 2,
        }}
      />

      {/* Inner conveyor */}
      <div
        className="position-absolute rounded-pill pe-none"
        style={{
          left: "10.2%",
          right: "10.2%",
          top: "18%",
height: "58%",
          border: "11px solid var(--conveyor-inner-border)",
          background: "var(--conveyor-inner-bg)",
          boxShadow: "var(--conveyor-inner-shadow)",
          zIndex: 2,
        }}
      />

      {/* Conveyor center guide */}
      <div
        className="position-absolute rounded-pill pe-none"
        style={{
          left: "21%",
          right: "21%",
          top: "32%",
height: "31%",
          border: "2px dashed var(--line-guide)",
          opacity: 0.9,
          background: "var(--line-guide-bg)",
          zIndex: 2,
        }}
      />

      {stageLoading || stageError || total === 0 ? (
        <div
          className="position-absolute text-center d-grid"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 280,
            minHeight: 96,
            placeItems: "center",
            alignContent: "center",
            gap: 6,
            color: "var(--text-secondary)",
            background: "var(--line-center-bg)",
            border: "1px solid var(--border)",
            borderRadius: 18,
            backdropFilter: "blur(8px)",
            boxShadow: "var(--line-center-shadow)",
            zIndex: 6,
            padding: "14px 18px",
            fontWeight: 800,
          }}
        >
          <strong style={{ color: "var(--text-primary)", fontSize: 16 }}>
            {stageLoading
              ? "Loading stage data..."
              : stageError || "No stage data found"}
          </strong>

          {!stageLoading && !stageError && (
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Please check selected line stage-flow data.
            </span>
          )}
        </div>
      ) : (
        <>
          {/* Direction arrows */}
          {arrows.map((arrow, index) => (
            <span
              key={`arrow-${index}`}
              className="premium-flow-arrow position-absolute pe-none"
              style={{
                left: `${arrow.left}%`,
                top: `${arrow.top}%`,
                "--angle": `${arrow.angle}deg`,
                "--arrow-delay": arrow.delay,
                "--arrow-color": arrow.color,
                zIndex: 4,
              }}
            >
              <i className="arrow-chevron arrow-chevron-1" />
              <i className="arrow-chevron arrow-chevron-2" />
            </span>
          ))}

         {/* Center line information */}
<div
  className="position-absolute text-center d-grid"
  style={{
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    width: 230,
    minHeight: 92,
    placeItems: "center",
    alignContent: "center",
    color: "var(--text-secondary)",
    zIndex: 3,
  }}
>
            <strong
              className="d-block fw-bold"
              style={{
                fontSize: 20,
                lineHeight: 1.1,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
              }}
            >
              {data.label}
            </strong>

            <span
              className="fw-bold mt-1"
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
                textTransform: "uppercase",
              }}
            >
              {total} Stations Active
            </span>
          </div>

          {/* Stage cards */}
          {/* {stageItems.map(({ stage, position }, index) => (
            <StageNode
              key={`${stage.id}-${stage.no}-${stage.name}`}
              stage={stage}
              liveLabel={data.liveLabel}
              position={position}
              cardSize={cardSize}
              onStageClick={onStageClick}
              isStart={index === 0}
              isFullscreen={isFullscreen}
            />
          ))} */}

          {stageItems.map(({ stage, position }, index) => (
  <StageNode
    key={`${stage.id}-${stage.no}-${stage.name}`}
    stage={stage}
    liveLabel={data.liveLabel}
    position={position}
    cardSize={cardSize}
    onStageClick={onStageClick}
    isStart={index === 0}
    isFullscreen={isFullscreen}
  />
))}
        </>
      )}
    </div>
  </>
);

if (isFullscreen) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Line layout full screen"
      onClick={() => setIsFullscreen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <section
        className="theme-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-card)",
         padding: "54px 20px 20px",
          background: "var(--card-bg)",
          width: "100%",
          height: "100%",
          maxWidth: 1700,
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          aria-label="Close full screen"
          style={{
            position: "absolute",
            top: 10,
right: 10,
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "1px solid var(--border)",
            background: "var(--elevated-card)",
            color: "var(--text-secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 10010,
          }}
        >
          <X size={16} />
        </button>

        {layoutContent}
      </section>
    </div>
  );
}

return (
  <section
    className="theme-card card rounded-4 mb-2 overflow-visible"
    style={{
      border: "1px solid var(--border)",
      boxShadow: "var(--shadow-card)",
      padding: "12px 14px 14px",
      position: "relative",
      zIndex: 5,
      background: "var(--card-bg)",
    }}
  >
    {layoutContent}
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
      className="theme-card"
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        minHeight: 275,
      }}
    >
      <SectionHead title="Uptime vs Down Time" />

      <div
        style={{ position: "relative", width: "100%", flex: 1, minHeight: 180 }}
      >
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
                border: "1px solid var(--border)",
                borderRadius: 8,
                color: "var(--tooltip-text)",
              }}
              itemStyle={{ color: "var(--tooltip-text)" }}
              labelStyle={{ color: "var(--tooltip-muted)" }}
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
            boxShadow: "var(--inner-orb-shadow)",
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
  <g style={{ cursor: "pointer" }}>
      <rect
        x={x}
        y={trackY}
        width={width}
        height={actualHeight}
        rx={4}
        ry={4}
        fill={payload.trackFill}
      />
      {fillHeight > 0.4 && (
        <rect
          x={x}
          y={fillY}
          width={width}
          height={fillHeight}
          rx={4}
          ry={4}
          fill={fill}
        />
      )}
    </g>
  );
}

function ParetoChart({
  data,
  onItemClick,
}) {
  const [mode, setMode] = useState("losses");
  const [animationProgress, setAnimationProgress] = useState(0);
  const pauseRef = useRef(false);

  const source = useMemo(() => {
  const rows =
    mode === "losses"
      ? data.losses || []
      : data.defects || [];

  return rows
    .map((item) => ({
      ...item,

      type:
        mode === "losses"
          ? "Loss"
          : "Defect",

      id:
        mode === "losses"
          ? item.loss_id ||
            item.id ||
            null
          : item.defect_id ||
            item.id ||
            null,

      code:
        mode === "losses"
          ? item.loss_code ||
            item.code ||
            null
          : item.defect_code ||
            item.code ||
            null,

      name:
        item.name ||
        item.description ||
        item.defect_name ||
        item.loss_name ||
        item.code ||
        "Unknown",

      category:
        item.category || null,

      value: Number(
        item.value ||
        item.count ||
        item.total ||
        0
      ),

      details: Array.isArray(item.details)
        ? item.details
        : [],
    }))
    .filter((item) => item.value > 0);
}, [
  mode,
  data.losses,
  data.defects,
]);

  const chartTheme =
    mode === "losses"
      ? {
          bar: "var(--accent-primary)",
          track: "var(--accent-soft)",
          line: "var(--status-nok)",
          hover: "var(--chart-hover)",
        }
      : {
          bar: "var(--status-warning)",
          track: "var(--status-warning-soft)",
          line: "var(--status-nok)",
          hover: "var(--chart-hover)",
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
        value: Number((actualValue * renderProgress).toFixed(2)),
        actualValue,
        cumulative: Number((actualCumulative * lineProgress).toFixed(1)),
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
      className="theme-card"
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        padding: "14px 16px",
        minHeight: 275,
      }}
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
              ["losses", "var(--accent-primary)"],
              ["defects", "var(--status-warning)"],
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

      <ResponsiveContainer width="100%" height={198}>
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
              fill: "var(--text-secondary)",
              fontWeight: 700,
            }}
            axisLine={{ stroke: "var(--chart-axis)" }}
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

              if (name === "Count") {
                return [row?.actualValue ?? value, "Count"];
              }

              if (name === "Cumulative") {
                return [`${row?.actualCumulative ?? value}%`, "Cumulative"];
              }

              return [value, name];
            }}
            contentStyle={{
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--tooltip-surface)",
              color: "var(--text-primary)",
              fontSize: 12,
              boxShadow: "var(--shadow-card)",
            }}
          />

          <Bar
  yAxisId="left"
  dataKey="value"
  name="Count"
  fill={chartTheme.bar}
  radius={[4, 4, 0, 0]}
  isAnimationActive={false}
  shape={<ParetoAnimatedBarShape />}
  style={{
    cursor: "pointer",
  }}
  onClick={(entry) => {
    const row =
      entry?.payload ||
      entry;

    if (
      !row ||
      !onItemClick ||
      Number(row.actualValue || 0) <= 0
    ) {
      return;
    }

    onItemClick({
      id: row.id || null,
      type: row.type,
      code: row.code || null,
      name: row.name || "Unknown",
      category: row.category || null,

      count: Number(
        row.actualValue ||
        row.value ||
        0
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


function ParetoDrilldownModal({
  item,
  liveLabel,
  onClose,
}) {
  if (!item) {
    return null;
  }

  const details = Array.isArray(item.details)
    ? item.details
    : [];

  const unitLabel =
    liveLabel || "Engine / VIN";

  return (
    <div
      role="presentation"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 12000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: "rgba(2, 6, 23, 0.76)",
        backdropFilter: "blur(5px)",
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${item.type} drill-down details`}
        className="theme-card"
        onClick={(event) =>
          event.stopPropagation()
        }
        style={{
          width: "min(1100px, 96vw)",
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          background: "var(--card-bg)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          boxShadow:
            "0 28px 80px rgba(0,0,0,0.45)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 18px",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            borderBottom:
              "1px solid var(--border)",
          }}
        >
          <div>
            <div
              style={{
                color:
                  item.type === "Defect"
                    ? "var(--status-warning)"
                    : "var(--accent-primary)",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: 5,
              }}
            >
              {item.type} Drill-Down
            </div>

            <h2
              style={{
                margin: 0,
                color: "var(--text-primary)",
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              {item.code
                ? `${item.code} - ${item.name}`
                : item.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drill-down"
            title="Close"
            style={{
              width: 34,
              height: 34,
              flexShrink: 0,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              border:
                "1px solid var(--border)",
              background:
                "var(--elevated-card)",
              color:
                "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap: 10,
            padding: "14px 18px",
            borderBottom:
              "1px solid var(--border)",
          }}
        >
          {[
            {
              label: "Category",
              value: item.category || "-",
            },
            {
              label: "Total Count",
              value: item.count || 0,
            },
            {
              label: "Rework Records",
              value: details.length,
            },
          ].map((summary) => (
            <div
              key={summary.label}
              style={{
                padding: "10px 12px",
                background:
                  "var(--elevated-card)",
                border:
                  "1px solid var(--border)",
                borderLeft:
                  "4px solid var(--status-warning)",
                borderRadius: 6,
              }}
            >
              <span
                style={{
                  display: "block",
                  marginBottom: 5,
                  color:
                    "var(--text-muted)",
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                {summary.label}
              </span>

              <strong
                style={{
                  color:
                    "var(--text-primary)",
                  fontSize: 18,
                  fontWeight: 900,
                }}
              >
                {summary.value}
              </strong>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: 18,
            overflowY: "auto",
            display: "grid",
            gap: 10,
          }}
        >
          {details.length > 0 ? (
            details.map((detail, index) => {
              const unitNo =
                detail.engine_no ||
                detail.vin_no ||
                detail.unit_no ||
                "-";

              const stageText = [
                detail.stage_code,
                detail.stage_name,
              ]
                .filter(Boolean)
                .join(" - ");

              const modelText = [
                detail.engine_sku ||
                  detail.model_code,
                detail.engine_model ||
                  detail.model_name,
              ]
                .filter(Boolean)
                .join(" - ");

              const reworkStatus =
                detail.rework_status ||
                detail.status ||
                "-";

              return (
                <article
                  key={
                    detail.rework_id ||
                    `${unitNo}-${detail.stage_code}-${index}`
                  }
                  style={{
                    padding: 13,
                    background:
                      "var(--elevated-card)",
                    border:
                      "1px solid var(--border)",
                    borderLeft:
                      "4px solid var(--status-nok)",
                    borderRadius: 7,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems:
                        "flex-start",
                      justifyContent:
                        "space-between",
                      gap: 12,
                      paddingBottom: 10,
                      marginBottom: 10,
                      borderBottom:
                        "1px solid var(--border)",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: "block",
                          color:
                            "var(--text-muted)",
                          fontSize: 11,
                          fontWeight: 800,
                          textTransform:
                            "uppercase",
                          marginBottom: 4,
                        }}
                      >
                        {unitLabel}
                      </span>

                      <strong
                        style={{
                          color:
                            "var(--text-primary)",
                          fontSize: 16,
                          fontWeight: 900,
                        }}
                      >
                        {unitNo}
                      </strong>
                    </div>

                    <span
                      style={{
                        padding: "5px 9px",
                        borderRadius: 5,
                        color:
                          "var(--status-warning)",
                        background:
                          "var(--status-warning-soft)",
                        border:
                          "1px solid var(--status-warning-border)",
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {detail.rework_type ||
                        "REWORK"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(4, minmax(0, 1fr))",
                      gap: 9,
                    }}
                  >
                    {[
                      {
                        label: "Stage",
                        value:
                          stageText || "-",
                      },
                      {
                        label: "Model",
                        value:
                          modelText || "-",
                      },
                      {
                        label:
                          "Rework Status",
                        value: reworkStatus,
                      },
                      {
                        label:
                          "Rework Date/Time",
                        value:
                          detail.rework_datetime
                            ? new Date(
                                detail.rework_datetime
                              ).toLocaleString(
                                "en-IN"
                              )
                            : "-",
                      },
                    ].map((field) => (
                      <div
                        key={field.label}
                        style={{
                          padding:
                            "9px 10px",
                          background:
                            "var(--card-bg)",
                          border:
                            "1px solid var(--border)",
                          borderRadius: 5,
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            marginBottom: 4,
                            color:
                              "var(--text-muted)",
                            fontSize: 10,
                            fontWeight: 800,
                            letterSpacing:
                              "0.04em",
                            textTransform:
                              "uppercase",
                          }}
                        >
                          {field.label}
                        </span>

                        <strong
                          style={{
                            color:
                              "var(--text-primary)",
                            fontSize: 12,
                            fontWeight: 800,
                            overflowWrap:
                              "anywhere",
                          }}
                        >
                          {field.value}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 9,
                      padding: "9px 10px",
                      background:
                        "var(--card-bg)",
                      border:
                        "1px solid var(--border)",
                      borderRadius: 5,
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        marginBottom: 4,
                        color:
                          "var(--text-muted)",
                        fontSize: 10,
                        fontWeight: 800,
                        textTransform:
                          "uppercase",
                      }}
                    >
                      Remarks
                    </span>

                    <strong
                      style={{
                        color:
                          "var(--text-primary)",
                        fontSize: 12,
                        fontWeight: 700,
                        overflowWrap:
                          "anywhere",
                      }}
                    >
                      {detail.remarks || "-"}
                    </strong>
                  </div>
                </article>
              );
            })
          ) : (
            <div
              style={{
                minHeight: 140,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-muted)",
                fontSize: 14,
                fontWeight: 700,
                textAlign: "center",
              }}
            >
              No detailed rework records were
              returned for this{" "}
              {String(
                item.type || "item"
              ).toLowerCase()}.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}



function FPYCard({ data }) {
  const f = data.fpy;
  const q = data.productionQuality;
  const reworkTotal = data.reworkSummary?.total ?? (f.inlineRework + f.offlineRework);

  const rows = [
    {
      label: "First Pass Yield",
      value: <AnimatedCount value={f.value} suffix="%" decimals={1} />,
      color: "var(--status-ok)",
    },
    {
      label: "CTQ Compliance",
      value: <AnimatedCount value={f.ctqCompliance} suffix="%" decimals={1} />,
      color: "var(--status-ok)",
    },
    {
      label: "Rejection Rate",
      value: <AnimatedCount value={f.rejectionRate} suffix="%" decimals={2} />,
      color: "var(--status-nok)",
    },
    {
      label: "Rework Count",
      value: <AnimatedCount value={reworkTotal} />,
      color: "var(--status-warning)",
    },
    {
      label: "Inline Rework",
      value: <AnimatedCount value={f.inlineRework} />,
      color: "var(--blue-accent)",
    },
    {
      label: "Offline Rework",
      value: <AnimatedCount value={f.offlineRework} />,
      color: "var(--status-bypass)",
    },
    {
      label: "Bypass / Interlock",
      value: (
        <>
          <AnimatedCount value={q.bypass} /> / <AnimatedCount value={q.interlock} />
        </>
      ),
      color: "var(--text-primary)",
    },
  ];

  return (
    <section
      className="theme-card"
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--border)",
        padding: "14px 16px",
        minHeight: 275,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <SectionHead
        title="FPY & Quality Control"
        right={
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "var(--text-secondary)",
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              padding: "4px 10px",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <ShieldCheck size={14} /> CTQ
          </span>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          flex: 1,
        }}
      >
        {rows.map(({ label, value, color }) => (
          <div
            key={label}
            className="fpy-row"
            style={{
              background: "var(--elevated-card)",
              border: "1px solid var(--border)",
              borderLeft: `4px solid ${color}`,
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.03em",
              }}
            >
              {label}
            </span>
            <strong
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: "var(--text-primary)",
                letterSpacing: "-0.02em",
              }}
            >
              {value}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function OperateXWhiteDashboard() {
  const navigate = useNavigate();
  const [activeLine, setActiveLine] = useState("engine");
  const [selectedLineId, setSelectedLineId] = useState(null);
  const containerRef = useRef(null);

  const [selectedDate, setSelectedDate] = useState(() =>
  new Date().toLocaleDateString("en-CA"),
);

const [selectedShiftNo, setSelectedShiftNo] = useState(null);

const [
  selectedParetoItem,
  setSelectedParetoItem,
] = useState(null);



  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";

    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : "dark";
  });


  const linesQuery = useQuery({
  queryKey: ["traceability-lines"],
  queryFn: fetchLinesApi,
  staleTime: 5 * 60 * 1000,
});

const lineOptions = useMemo(() => {
  return linesQuery.data || [];
}, [linesQuery.data]);

useEffect(() => {
  if (!lineOptions.length || selectedLineId) return;

  const defaultLine =
    lineOptions.find((line) => line.key === "engine") || lineOptions[0];

  setActiveLine(defaultLine.key);
  setSelectedLineId(defaultLine.line_id);
}, [lineOptions, selectedLineId]);


useEffect(() => {
  setSelectedParetoItem(null);
}, [
  selectedLineId,
  selectedShiftNo,
  selectedDate,
]);

const dashboardQuery = useQuery({
  queryKey: [
    "traceability-dashboard",
    selectedLineId,
    selectedDate,
    selectedShiftNo,
  ],
  queryFn: () =>
    fetchTraceabilityDashboardApi({
      lineId: selectedLineId,
      date: selectedDate,
      shiftNo: selectedShiftNo,
    }),
  enabled: Boolean(selectedLineId),
  refetchInterval: DASHBOARD_REFRESH_MS,
});



  const selectedLine = useMemo(
    () => lineOptions.find((line) => String(line.line_id) === String(selectedLineId)),
    [lineOptions, selectedLineId],
  );


const data = useMemo(() => {
  return normalizeTraceabilityDashboard(
    dashboardQuery.data,
    activeLine,
    selectedLine,
  );
}, [dashboardQuery.data, activeLine, selectedLine]);

const stageLoading = linesQuery.isLoading || dashboardQuery.isLoading;

const stageError =
  linesQuery.isError
    ? "No line data found"
    : dashboardQuery.isError
      ? "No dashboard data found"
      : "";

// const handleStageClick = (stage) => {
//   const raw = stage.raw || stage;
//   if (!raw) return;

//   const stageType = String(raw.stage_type || raw.type || "").toUpperCase();

//   const params = new URLSearchParams();
//   if (raw.route_step_id) params.set("route_step_id", raw.route_step_id);
//   if (raw.line_id) params.set("line_id", raw.line_id);
//   if (raw.stage_no) params.set("stage_no", raw.stage_no);
//   if (raw.stage_name) params.set("stage_name", raw.stage_name);
//   params.set("line_type", activeLine); // "engine" or "frame"

//   const stageId = raw.stage_id || stage.stage_id || stage.id || stage.no;
//   if (!stageId) return;

//   if (stageType === "SAP_OFFLINE") return;

//   if (stageType === "PART_SCAN") {
//     navigate(`/part-scan-stage/${stageId}?${params.toString()}`);
//     return;
//   }

//   // NEW — first-stage scan stations
//   if (stageType === "ENGINE_SCAN" || stageType === "VIN_SCAN") {
//     navigate(`/first-stage-scan/${stageId}?${params.toString()}`);
//     return;
//   }

//   navigate(`/stage-dashboard/${stageId}?${params.toString()}`);
// };
 



const handleStageClick = (stage, isFirstStage = false) => {
  const raw = stage.raw || stage;
  if (!raw) return;

  const stageType = String(raw.stage_type || raw.type || "").toUpperCase();

  const params = new URLSearchParams();
  if (raw.route_step_id) params.set("route_step_id", raw.route_step_id);
  if (raw.line_id) params.set("line_id", raw.line_id);
  if (raw.stage_no) params.set("stage_no", raw.stage_no);
  if (raw.stage_name) params.set("stage_name", raw.stage_name);
  params.set("line_type", activeLine); // "engine" or "frame"

  const stageId = raw.stage_id || stage.stage_id || stage.id || stage.no;
  if (!stageId) return;

  if (stageType === "SAP_OFFLINE") return;

  // First stage of the line — always the scan dashboard,
  // regardless of what stage_type it's tagged with.
  if (isFirstStage) {
    navigate(`/first-stage-scan/${stageId}?${params.toString()}`);
    return;
  }

  if (stageType === "PART_SCAN") {
    navigate(`/part-scan-stage/${stageId}?${params.toString()}`);
    return;
  }

  navigate(`/stage-dashboard/${stageId}?${params.toString()}`);
};



useEffect(() => {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.documentElement.setAttribute("data-operatex-theme", theme);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <main
      className="operatex-dashboard"
      data-theme={theme}
      style={{
        minHeight: "100vh",
        background: "var(--main-bg)",
        padding: "10px 14px 40px 14px",
        fontFamily: "Montserrat, Inter, Poppins, Arial, sans-serif",
      }}
    >
      <style>{`
        * { box-sizing: border-box; }

        .operatex-dashboard {
          --main-bg: #0B1220;
          --secondary-bg: #111827;
          --card-bg: #172033;
          --elevated-card: #1E293B;
          --border: rgba(255,255,255,0.08);

          --text-primary: #F8FAFC;
          --text-secondary: #94A3B8;
          --text-muted: #64748B;

          --accent-primary: #00B8D9;
          --accent-hover: #38DDF8;
          --accent-soft: rgba(0,184,217,0.12);
          --blue-accent: #3B82F6;

         --status-ok: #10B981;        /* Green */
--status-warning: #F59E0B;   /* Orange */
--status-nok: #EF4444;       /* Red */
--status-bypass: #3B82F6;    /* Blue */
          --status-idle: #64748B;

          --status-ok-soft: rgba(16,185,129,0.12);
          --status-warning-soft: rgba(245,158,11,0.12);
          --status-nok-soft: rgba(239,68,68,0.12);
          --status-bypass-soft: rgba(139,92,246,0.12);

          --status-ok-border: rgba(16,185,129,0.34);
          --status-warning-border: rgba(245,158,11,0.34);
          --status-nok-border: rgba(239,68,68,0.34);
          --status-bypass-border: rgba(139,92,246,0.38);

          --status-ok-glow: rgba(16,185,129,0.20);
          --status-warning-glow: rgba(245,158,11,0.20);
          --status-nok-glow: rgba(239,68,68,0.19);
          --status-bypass-glow: rgba(139,92,246,0.20);

          --status-ok-bg: linear-gradient(180deg, rgba(16,185,129,0.28), rgba(16,185,129,0.11));
          --status-warning-bg: linear-gradient(180deg, rgba(245,158,11,0.29), rgba(245,158,11,0.11));
          --status-nok-bg: linear-gradient(180deg, rgba(239,68,68,0.28), rgba(239,68,68,0.10));
          --status-bypass-bg: linear-gradient(180deg, rgba(139,92,246,0.28), rgba(139,92,246,0.10));

          --control-bg: #0B1220;
          --legend-bg: linear-gradient(180deg, #1E293B, #172033);
          --shadow-card: 0 10px 28px rgba(0,0,0,0.24);
          --shadow-card-hover: 0 16px 38px rgba(0,0,0,0.30);

          --chart-grid: rgba(148,163,184,0.16);
          --chart-axis: rgba(148,163,184,0.34);
          --chart-track: #273449;
          --chart-hover: rgba(0,184,217,0.07);

          --tooltip-surface: #111827;
          --tooltip-bg: linear-gradient(180deg, #0B1220 0%, #111827 100%);
          --tooltip-text: #F8FAFC;
          --tooltip-muted: #CBD5E1;

          --stage-title: #F8FAFC;
          --stage-text-shadow: 0 1px 0 rgba(0,0,0,0.24);
          --stage-shadow: rgba(0,0,0,0.28);

          --line-layout-bg: linear-gradient(180deg, #111827 0%, #0F172A 48%, #0B1220 100%);
          --line-layout-shadow: inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -18px 45px rgba(0,0,0,0.16);
          --line-grid-one: rgba(56,221,248,0.08);
          --line-grid-two: rgba(148,163,184,0.07);
          --flow-line: #38DDF8;
          --flow-glow: rgba(56,221,248,0.25);

          --conveyor-outer-border: #263449;
          --conveyor-outer-bg: linear-gradient(180deg, #263449 0%, #1A2537 100%);
          --conveyor-outer-shadow: inset 0 0 0 2px rgba(255,255,255,0.04), 0 16px 32px rgba(0,0,0,0.28);

          --conveyor-inner-border: #334155;
          --conveyor-inner-bg: linear-gradient(180deg, rgba(30,41,59,0.98), rgba(17,24,39,0.96));
          --conveyor-inner-shadow: inset 0 0 0 1px rgba(148,163,184,0.16), inset 0 0 22px rgba(0,0,0,0.18);

          --line-guide: rgba(56,221,248,0.26);
          --line-guide-bg: linear-gradient(180deg, rgba(0,184,217,0.045), rgba(0,184,217,0.015));

          --line-center-bg: rgba(17,24,39,0.88);
          --line-center-shadow: 0 12px 28px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.04);
          --inner-orb-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 12px 28px rgba(0,0,0,0.20);

          min-height: 100vh;
          background: var(--main-bg);
          color: var(--text-primary);
          color-scheme: dark;
          transition:
            background-color 250ms ease,
            color 250ms ease,
            border-color 250ms ease,
            box-shadow 250ms ease;
        }

        .operatex-dashboard[data-theme="light"] {
          --main-bg: #F8FAFC;
          --secondary-bg: #F1F5F9;
          --card-bg: #FFFFFF;
          --elevated-card: #F8FAFC;
          --border: rgba(15,23,42,0.10);

          --text-primary: #0F172A;
          --text-secondary: #475569;
          --text-muted: #64748B;

          --accent-primary: #0284C7;
          --accent-hover: #0369A1;
          --accent-soft: #E0F2FE;
          --blue-accent: #2563EB;

          --status-ok: #059669;
          --status-warning: #D97706;
          --status-nok: #DC2626;
          --status-bypass: #7C3AED;
          --status-idle: #64748B;

          --status-ok-soft: #ECFDF5;
          --status-warning-soft: #FFF7ED;
          --status-nok-soft: #FEF2F2;
          --status-bypass-soft: #F5F3FF;

          --status-ok-border: rgba(5,150,105,0.28);
          --status-warning-border: rgba(217,119,6,0.28);
          --status-nok-border: rgba(220,38,38,0.27);
          --status-bypass-border: rgba(124,58,237,0.28);

          --status-ok-glow: rgba(5,150,105,0.15);
          --status-warning-glow: rgba(217,119,6,0.15);
          --status-nok-glow: rgba(220,38,38,0.14);
          --status-bypass-glow: rgba(124,58,237,0.15);

          --status-ok-bg: linear-gradient(180deg, #D1FAE5 0%, #ECFDF5 100%);
          --status-warning-bg: linear-gradient(180deg, #FFEDD5 0%, #FFF7ED 100%);
          --status-nok-bg: linear-gradient(180deg, #FEE2E2 0%, #FEF2F2 100%);
          --status-bypass-bg: linear-gradient(180deg, #EDE9FE 0%, #F5F3FF 100%);

          --control-bg: #E2E8F0;
          --legend-bg: linear-gradient(180deg, #FFFFFF, #F8FAFC);
          --shadow-card: 0 8px 24px rgba(15,23,42,0.07);
          --shadow-card-hover: 0 14px 32px rgba(15,23,42,0.11);

          --chart-grid: rgba(100,116,139,0.16);
          --chart-axis: rgba(100,116,139,0.30);
          --chart-track: #E2E8F0;
          --chart-hover: #F0F9FF;

          --tooltip-surface: #FFFFFF;
          --tooltip-bg: linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%);
--tooltip-text: #0F172A;
--tooltip-muted: #64748B;

          --stage-title: #0F172A;
          --stage-text-shadow: 0 1px 0 rgba(255,255,255,0.55);
          --stage-shadow: rgba(15,23,42,0.10);

          --line-layout-bg: linear-gradient(180deg, #F8FBFF 0%, #EEF4FB 48%, #E8EEF6 100%);
          --line-layout-shadow: inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -18px 45px rgba(148,163,184,0.12);
          --line-grid-one: rgba(37,99,235,0.09);
          --line-grid-two: rgba(148,163,184,0.13);
          --flow-line: #2563EB;
          --flow-glow: rgba(37,99,235,0.18);

          --conveyor-outer-border: #CBD5E1;
          --conveyor-outer-bg: linear-gradient(180deg, #E2E8F0 0%, #CBD5E1 100%);
          --conveyor-outer-shadow: inset 0 0 0 2px rgba(255,255,255,0.68), 0 14px 28px rgba(15,23,42,0.10);

          --conveyor-inner-border: #E2E8F0;
          --conveyor-inner-bg: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(241,245,249,0.92));
          --conveyor-inner-shadow: inset 0 0 0 1px rgba(148,163,184,0.18), inset 0 0 22px rgba(148,163,184,0.12);

          --line-guide: rgba(37,99,235,0.24);
          --line-guide-bg: linear-gradient(180deg, rgba(37,99,235,0.045), rgba(37,99,235,0.015));

          --line-center-bg: rgba(255,255,255,0.78);
          --line-center-shadow: 0 12px 28px rgba(15,23,42,0.10), inset 0 1px 0 rgba(255,255,255,0.95);
          --inner-orb-shadow: inset 0 1px 0 rgba(255,255,255,0.95), 0 10px 22px rgba(15,23,42,0.08);

          color-scheme: light;
        }

        
        .theme-card,
        .stat-pair,
        .fpy-row,
        .premium-line-layout,
        .premium-stage-card,
        .segmented-control,
        .theme-toggle-button {
          transition:
            background-color 250ms ease,
            color 250ms ease,
            border-color 250ms ease,
            box-shadow 250ms ease,
            filter 250ms ease;
        }

        .theme-card {
          border-radius: 10px;
        }

        .theme-card:hover {
          box-shadow: var(--shadow-card-hover) !important;
        }

        .kpi-card:hover {
          transform: translateY(-2px);
        }

        .segmented-control {
          display: inline-flex;
          background: var(--control-bg);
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
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          transition:
            background-color 180ms ease,
            color 180ms ease,
            box-shadow 180ms ease;
        }

        .segmented-control-button:hover {
          color: var(--text-primary) !important;
        }

        .theme-toggle-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--border);
          background: var(--elevated-card);
          color: var(--text-primary);
          border-radius: 999px;
          padding: 5px 8px 5px 10px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          box-shadow: var(--shadow-card);
          white-space: nowrap;
        }

        .theme-toggle-button:hover {
          border-color: var(--accent-primary);
          color: var(--accent-hover);
        }

        .theme-toggle-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-primary);
        }

        .theme-toggle-track {
          position: relative;
          width: 34px;
          height: 18px;
          border-radius: 999px;
          background: var(--control-bg);
          border: 1px solid var(--border);
          display: inline-flex;
          align-items: center;
          padding: 2px;
        }

        .theme-toggle-thumb {
          width: 12px;
          height: 12px;
          border-radius: 999px;
          background: var(--accent-primary);
          box-shadow: 0 0 10px var(--accent-soft);
          transform: translateX(14px);
          transition:
            transform 220ms ease,
            background-color 220ms ease,
            box-shadow 220ms ease;
        }

        .operatex-dashboard[data-theme="light"] .theme-toggle-thumb {
          transform: translateX(0);
        }

        .premium-line-layout {
          position: relative;
          isolation: isolate;
        }

        .premium-line-layout::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 24px;
          pointer-events: none;
          background:
            radial-gradient(circle at 18% 22%, var(--accent-soft), transparent 26%),
            radial-gradient(circle at 82% 76%, var(--status-ok-soft), transparent 26%),
            linear-gradient(var(--line-grid-two) 1px, transparent 1px),
            linear-gradient(90deg, var(--line-grid-two) 1px, transparent 1px);
          background-size: auto, auto, 36px 36px, 36px 36px;
          opacity: 0.82;
          z-index: 0;
        }

        .premium-stage-card {
          overflow: visible;
        }

        .premium-stage-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 16px;
          background: linear-gradient(
            180deg,
            rgba(255,255,255,0.14) 0%,
            rgba(255,255,255,0.05) 45%,
            rgba(255,255,255,0.01) 100%
          );
          pointer-events: none;
          z-index: 1;
        }

        .operatex-dashboard[data-theme="light"] .premium-stage-card::before {
          background: linear-gradient(
            180deg,
            rgba(255,255,255,0.52) 0%,
            rgba(255,255,255,0.16) 45%,
            rgba(255,255,255,0.04) 100%
          );
        }

        .premium-stage-card::after {
          display: none !important;
          content: none !important;
        }

        .stage-card-name {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
          overflow-wrap: anywhere;
          text-align: center;
        }

                .stage-status-strip {
          height: 4px;
          width: 100%;
          border-radius: 999px;
          margin-top: 3px;
          background: var(--stage-color);
          box-shadow: 0 0 8px var(--stage-color);
          opacity: 0.92;
        }
        .premium-stage-card.status-inproc {
          animation: activeStagePulse 2.5s ease-in-out infinite;
        }
        .premium-stage-card.status-bypass {
          box-shadow: 0 8px 20px rgba(0,0,0,0.14), 0 0 0 1px var(--status-bypass-border);
        }
        .premium-stage-card:hover {
          transform: translate(-50%, -50%) translateY(-6px) scale(1.035) !important;
          z-index: 9999 !important;
          border-color: var(--stage-color) !important;
          filter: brightness(1.025);
          box-shadow: 0 15px 30px rgba(0,0,0,0.24), 0 0 18px var(--stage-color);
        }
        .premium-stage-card:hover .stage-tooltip { display: grid !important; gap: 7px; }
        .stage-tooltip { pointer-events: none; }
        .tooltip-box {
          font-style: normal;
          background: rgba(255,255,255,0.08);
          border-radius: 8px;
          padding: 6px 7px;
          font-size: 11px;
          font-weight: 750;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .stage-content { position: relative; z-index: 2; }

        .stage-start-badge {
  animation: startBadgePulse 2.4s ease-in-out infinite;
}
@keyframes startBadgePulse {
  0%, 100% { box-shadow: 0 0 0 3px var(--card-bg), 0 0 10px var(--accent-primary); }
  50%      { box-shadow: 0 0 0 3px var(--card-bg), 0 0 16px var(--accent-primary); }
}

        .stage-led { animation: ledPulse 1.5s ease-in-out infinite; }
        .stage-led-ok, .stage-led-bypass { animation: none; }
        .premium-flow-arrow {
          width: 24px;
  height: 18px;
          transform: translate(-50%, -50%) rotate(var(--angle, 0deg));
          animation: premiumArrowTravel 2.2s ease-in-out infinite;
          animation-delay: var(--arrow-delay, 0s);
          filter: drop-shadow(0 0 5px var(--flow-glow));
        }
        .arrow-chevron {
          position: absolute;
          top: 50%;
          width: 13px;
          height: 13px;
          border-top: 4px solid var(--flow-line);
          border-right: 4px solid var(--flow-line);
          transform: translateY(-50%) rotate(45deg);
          border-radius: 1px;
          opacity: 0.92;
        }
        .arrow-chevron::after { display: none; }
        .arrow-chevron-1 { left: 4px; opacity: 0.55; }
.arrow-chevron-2 { left: 12px; opacity: 1; }
        @keyframes premiumArrowTravel {
          0%   { transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateX(-7px); opacity: 0.55; }
          25%  { opacity: 0.92; }
          75%  { opacity: 0.92; }
          100% { transform: translate(-50%, -50%) rotate(var(--angle, 0deg)) translateX(10px); opacity: 0.55; }
        }
        @keyframes activeStagePulse {
          0%, 100% { box-shadow: 0 8px 20px rgba(0,0,0,0.16), 0 0 0 1px var(--status-warning-border), 0 0 8px var(--status-warning-glow); }
          50% { box-shadow: 0 10px 24px rgba(0,0,0,0.19), 0 0 0 1px var(--status-warning), 0 0 16px var(--status-warning-glow); }
        }
        @keyframes ledPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.62; transform: scale(0.88); }
        }
        .recharts-wrapper text {
          font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
        }
        .recharts-default-tooltip {
          background: var(--tooltip-surface) !important;
          border-color: var(--border) !important;
          color: var(--text-primary) !important;
        }

        @media (max-width: 1100px) {
          .dashboard-header { align-items: flex-start !important; }
          .dashboard-header > div:last-child { width: 100%; justify-content: flex-end; }
        }
        @media (max-width: 900px) {
          .top-grid { grid-template-columns: 1fr !important; }
          .bottom-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 620px) {
          .dashboard-header > div:first-child { flex-wrap: wrap; }
          .dashboard-header > div:last-child { justify-content: flex-start; flex-wrap: wrap; }
          .theme-toggle-button > span:nth-child(2) { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .operatex-dashboard *,
          .operatex-dashboard *::before,
          .operatex-dashboard *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <DashboardHeader
        activeLine={activeLine}
        setActiveLine={setActiveLine}
        selectedLineId={selectedLineId}
        setSelectedLineId={setSelectedLineId}
        lineOptions={lineOptions}
        data={data}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div
        className="top-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <ProductionCard
          data={data}
          activeLine={activeLine}
          setActiveLine={setActiveLine}
        />
        <EfficiencyCard data={data} activeLine={activeLine} />
        <ProductionQualityCard data={data} activeLine={activeLine} />
      </div>

      <LineLayout
        data={data}
        activeLine={activeLine}
        stageLoading={stageLoading}
        stageError={stageError}
        onStageClick={handleStageClick}
      />

     <div
  className="bottom-grid"
  style={{
    display: "grid",
    gridTemplateColumns: "3fr 5fr 4fr",
    gap: 10,
  }}
>
  <UptimeDonut data={data} />

  <ParetoChart
    data={data}
    onItemClick={setSelectedParetoItem}
  />

  <FPYCard data={data} />
</div>

<ParetoDrilldownModal
  item={selectedParetoItem}
  liveLabel={data.liveLabel}
  onClose={() =>
    setSelectedParetoItem(null)
  }
/>
    </main>
  );
}
