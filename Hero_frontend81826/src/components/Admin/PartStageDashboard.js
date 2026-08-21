// import React, { useEffect, useMemo, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import "bootstrap/dist/css/bootstrap.min.css";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import API_BASE_URL from "../../config";
// import { Activity, ArrowLeft, BarChart3, Filter, Gauge, Moon, RotateCcw, Sun } from "lucide-react";

// const PART_SCAN_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/part-scan`;
// const PART_SCAN_RESULTS_FILTER_API = `${API_BASE_URL}/api/part-scan-results/filter`;
// const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

// const fetchApiJson = async (url, fallbackMessage) => {
//   const response = await fetch(url);
//   const result = await response.json();

//   if (!response.ok || result?.success === false) {
//     throw new Error(result?.message || fallbackMessage);
//   }

//   return result;
// };

// const brand = {
//   dark: "#07111D",
//   navy: "#0e2135",
//   slate: "#39444D",
//   gray: "#7a8aa0",
//   light: "#eaf0f6",
//   gold: "#f59e0b",
//   red: "#f97316",
//   white: "#ffffff",
//   green: "#22c55e",
//   danger: "#ef4444",
//   amber: "#f59e0b",
//   blue: "#1ec7f1",
//   bypass: "#7c3aed",
// };

// const todayInput = () => {
//   const d = new Date();
//   const yyyy = d.getFullYear();
//   const mm = String(d.getMonth() + 1).padStart(2, "0");
//   const dd = String(d.getDate()).padStart(2, "0");
//   return `${yyyy}-${mm}-${dd}`;
// };

// const daysAgoInput = (days) => {
//   const d = new Date();
//   d.setDate(d.getDate() - days);
//   return dateInputFromDate(d);
// };

// const dateInputFromDate = (date) => {
//   if (!(date instanceof Date) || Number.isNaN(date.getTime())) return todayInput();
//   const yyyy = date.getFullYear();
//   const mm = String(date.getMonth() + 1).padStart(2, "0");
//   const dd = String(date.getDate()).padStart(2, "0");
//   return `${yyyy}-${mm}-${dd}`;
// };

// const getStartDateTime = (date) => {
//   if (!date) return "";
//   return `${date} 00:00:00`;
// };

// const getEndDateTime = (date) => {
//   if (!date) return "";
//   return `${date} 23:59:59.999`;
// };

// const formatTime = (date) => {
//   if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--:--";
//   return date.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });
// };

// const formatDateTime = (value) => {
//   if (!value) return "-";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return "-";

//   return d.toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//   });
// };

// const displayValue = (value, fallback = "-") => {
//   if (value === null || value === undefined || value === "") return fallback;
//   return value;
// };

// const normalizeStageNo = (value) => {
//   if (value === null || value === undefined || value === "") return "";
//   return String(value).replace(/^ST-/i, "").trim();
// };

// const toStageLabel = (value) => {
//   const raw = normalizeStageNo(value);
//   return raw ? `ST-${raw}` : "ST-NA";
// };

// const normalizeResult = (value) => {
//   const result = String(value || "").trim().toUpperCase();

//   if (["OK", "PASS", "PASSED", "COMPLETE", "COMPLETED"].includes(result)) return "OK";
//   if (["NOK", "NOT OK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(result)) return "NOK";
//   if (["RUNNING", "INPROCESS", "IN PROCESS", "IN-PROCESS", "PROCESSING"].includes(result)) return "IN PROCESS";
//   if (["BYPASS", "BYPASSED"].includes(result)) return "BYPASS";
//   if (!result) return "-";

//   return result;
// };

// const normalizeLineStatus = (value) => {
//   const status = String(value || "").trim().toUpperCase();
//   if (!status) return "-";
//   return status;
// };

// const safeArray = (value) => {
//   return Array.isArray(value) ? value : [];
// };


// const firstValue = (...values) =>
//   values.find((value) => value !== undefined && value !== null && value !== "");


// const safeJson = (value) => {
//   if (!value) return null;
//   if (typeof value === "object") return value;

//   try {
//     return JSON.parse(value);
//   } catch {
//     return null;
//   }
// };

// const normalizeStageFlowResponse = (payload) => {
//   if (Array.isArray(payload)) return payload;
//   if (Array.isArray(payload?.data)) return payload.data;
//   if (Array.isArray(payload?.data?.data)) return payload.data.data;
//   if (Array.isArray(payload?.stages)) return payload.stages;
//   if (Array.isArray(payload?.data?.stages)) return payload.data.stages;
//   if (payload && typeof payload === "object" && payload.stage_id) return [payload];
//   return [];
// };

// const findSelectedStage = ({ stages, stageId, routeStepId, lineId, stageNo }) => {
//   if (!stages.length) return null;

//   const selectedStageNo = normalizeStageNo(stageNo || stageId);

//   const byRouteStep = routeStepId
//     ? stages.find((stage) => String(stage.route_step_id || "") === String(routeStepId))
//     : null;
//   if (byRouteStep) return byRouteStep;

//   const byStageId = stageId
//     ? stages.find((stage) => String(stage.stage_id || "") === String(stageId))
//     : null;
//   if (byStageId) return byStageId;

//   const byStageNo = selectedStageNo
//     ? stages.find((stage) => normalizeStageNo(stage.stage_no) === selectedStageNo)
//     : null;
//   if (byStageNo) return byStageNo;

//   const byLine = lineId
//     ? stages.find((stage) => String(stage.line_id || "") === String(lineId))
//     : null;
//   if (byLine) return byLine;

//   return stages[0];
// };

// const getStatusStyle = (status) => {
//   const value = String(status || "").toUpperCase();

//   if (["OK", "PASS", "RUNNING", "AUTO", "CONNECTED", "COMPLETED"].includes(value)) {
//     return {
//       bg: "rgba(33,195,107,0.12)",
//       color: "#087b3d",
//       border: "rgba(33,195,107,0.42)",
//     };
//   }

//   if (["NOK", "FAIL", "ALARM", "NOT OK", "DISCONNECTED"].includes(value)) {
//     return {
//       bg: "rgba(229,57,53,0.12)",
//       color: "#b3201d",
//       border: "rgba(229,57,53,0.42)",
//     };
//   }

//   if (["BYPASS", "WARNING", "MANUAL", "IN PROCESS", "INTERLOCK"].includes(value)) {
//     return {
//       bg: "rgba(247,183,49,0.16)",
//       color: "#9a5c00",
//       border: "rgba(247,183,49,0.48)",
//     };
//   }

//   return {
//     bg: "rgba(93,93,93,0.10)",
//     color: brand.slate,
//     border: "rgba(93,93,93,0.22)",
//   };
// };

// const StatusPill = ({ status, compact = false }) => {
//   const style = getStatusStyle(status);

//   return (
//     <span
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         justifyContent: "center",
//         minWidth: compact ? 72 : 94,
//         padding: compact ? "5px 9px" : "6px 12px",
//         borderRadius: 999,
//         fontSize: compact ? 11 : 12,
//         fontWeight: 500,
//         background: style.bg,
//         color: style.color,
//         border: `1px solid ${style.border}`,
//         letterSpacing: "0.04em",
//         whiteSpace: "nowrap",
//       }}
//     >
//       {displayValue(status)}
//     </span>
//   );
// };

// const SectionCard = ({ children, className = "", style = {} }) => (
//   <div
//     className={`stage-section-card ${className}`}
//     style={{
//       background: "var(--stage-card-bg)",
//       borderRadius: 8,
//       border: "1px solid var(--stage-border)",
//       borderTop: "4px solid var(--stage-accent)",
//       boxShadow: "var(--stage-card-shadow)",
//       color: "var(--stage-text)",
//       position: "relative",
//       overflow: "hidden",
//       ...style,
//     }}
//   >
//     {children}
//   </div>
// );

// const SectionTitle = ({ title, subtitle, right, icon: Icon = BarChart3 }) => (
//   <div className="stage-section-title d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
//     <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
//       {Icon && (
//         <span className="stage-section-icon">
//           <Icon size={18} strokeWidth={2.2} />
//         </span>
//       )}
//       <div style={{ minWidth: 0 }}>
//         <div
//           style={{
//             fontSize: 17,
//             fontWeight: 500,
//             color: "var(--stage-text)",
//             letterSpacing: "0.035em",
//             textTransform: "uppercase",
//             lineHeight: 1.15,
//           }}
//         >
//           {title}
//         </div>

//         {subtitle && (
//           <div
//             style={{
//               fontSize: 12,
//               fontWeight: 400,
//               color: "var(--stage-muted)",
//               marginTop: 3,
//               lineHeight: 1.35,
//             }}
//           >
//             {subtitle}
//           </div>
//         )}
//       </div>
//     </div>

//     {right}
//   </div>
// );

// const MetricCard = ({ title, value, unit, subtitle, accent = brand.gold, dark = false }) => (
//   <div
//     className="stage-kpi-card"
//     style={{
//       "--kpi-accent": accent,
//     }}
//   >
//     <div className="stage-kpi-label">{title}</div>
//     <div>
//       <span className="stage-kpi-value">{displayValue(value)}</span>
//       {unit && <span className="stage-kpi-unit">{unit}</span>}
//     </div>
//     {subtitle && <div className="stage-kpi-subtitle">{subtitle}</div>}
//   </div>
// );

// const InfoTile = ({ label, value, status }) => (
//   <div className="stage-info-card">
//     <div className="stage-info-label">{label}</div>
//     <div className={`stage-info-value ${label === "Live Engine" ? "accent" : ""}`}>
//       {displayValue(value)}
//     </div>
//     {status && (
//       <div className="mt-2">
//         <StatusPill status={status} compact />
//       </div>
//     )}
//   </div>
// );

// const flattenPartScans = (parts) => {
//   return safeArray(parts).flatMap((part) =>
//     safeArray(part?.scans).map((scan) => ({
//       partNo: part?.part_no || "-",
//       requiredQty: Number(part?.required_qty || 0),
//       scannedQty: Number(part?.scanned_qty || 0),
//       barcode: scan?.barcode || "-",
//       result: normalizeResult(scan?.result),
//       regex: scan?.regex || "-",
//       timestamp: scan?.timestamp || null,
//     }))
//   );
// };

// const getPartProgress = (parts) => {
//   const totalRequired = safeArray(parts).reduce((sum, part) => sum + Number(part?.required_qty || 0), 0);
//   const totalScanned = safeArray(parts).reduce((sum, part) => sum + Number(part?.scanned_qty || 0), 0);

//   const percent = totalRequired > 0 ? Math.min(100, (totalScanned / totalRequired) * 100) : 0;

//   return {
//     totalRequired,
//     totalScanned,
//     percent,
//   };
// };


// const getPartDisplayName = (part) => {
//   return (
//     part?.part_no ||
//     part?.part_code ||
//     part?.part_number ||
//     part?.part_name ||
//     part?.name ||
//     part?.part_master?.part_no ||
//     part?.part_master?.part_code ||
//     part?.part_master?.part_number ||
//     part?.part_master?.part_name ||
//     part?.part_master?.name ||
//     "-"
//   );
// };

// const formatPartsBeingScanned = (parts) => {
//   const list = safeArray(parts);

//   if (!list.length) return "No parts configured";

//   return list
//     .map((part) => {
//       const partNo = getPartDisplayName(part);

//       const scannedQty = Number(
//         part?.scanned_qty ??
//           part?.scannedQty ??
//           0
//       );

//       const requiredQty = Number(
//         part?.qty_required ??
//           part?.required_qty ??
//           part?.requiredQty ??
//           0
//       );

//       if (requiredQty > 0) {
//         return `${partNo} (${scannedQty}/${requiredQty})`;
//       }

//       return partNo;
//     })
//     .join(", ");
// };

// const getPartsFromCandidate = (candidate) => {
//   if (!candidate) return [];
//   const parsed = safeJson(candidate) || candidate;

//   if (Array.isArray(parsed)) return parsed;
//   if (Array.isArray(parsed?.parts)) return parsed.parts;
//   if (Array.isArray(parsed?.payload?.parts)) return parsed.payload.parts;
//   if (Array.isArray(parsed?.current_parts)) return parsed.current_parts;
//   if (Array.isArray(parsed?.part_requirements)) return parsed.part_requirements;

//   return [];
// };

// const buildPartScanRows = (stage) => {
//   const records = safeArray(stage?.part_scan_records);

//   return records
//     .map((record, index) => {
//       const payload = safeJson(record?.payload) || {};
//       const parts = safeArray(payload?.parts);
//       const scans = flattenPartScans(parts);
//       const progress = getPartProgress(parts);

//       const eventTsValue =
//         record?.event_ts ||
//         record?.created_at ||
//         payload?.completed_at ||
//         record?.completed_at;

//       const eventDate = eventTsValue ? new Date(eventTsValue) : new Date();
//       const completedAt = payload?.completed_at || record?.event_ts || record?.created_at;

//       const payloadResult = payload?.result || record?.result;
//       const normalizedResult = normalizeResult(payloadResult);

//       const engineNo =
//         record?.vin_no ||
//         payload?.vin ||
//         record?.barcode_value ||
//         stage?.engine_no ||
//         "-";

//       return {
//         id: record?.scan_id || `${engineNo}-${index}`,
//         scanId: record?.scan_id || "-",
//         engineNo,
//         barcodeValue: record?.barcode_value || payload?.barcode_value || "-",
//         stageNo: toStageLabel(record?.stage_no || stage?.stage_no || payload?.stage_no),
//         stageName:
//           record?.stage_name ||
//           record?.stage_code ||
//           payload?.stage_name ||
//           payload?.stage_code ||
//           stage?.stage_name ||
//           "-",
//         model:
//           record?.model_name ||
//           record?.model_code ||
//           record?.model_sku ||
//           stage?.model_name ||
//           stage?.model_code ||
//           stage?.model_sku ||
//           "-",
//         operation: record?.operation_name || stage?.operation_name || "-",
//         routeStepId: record?.route_step_id || payload?.route_step_id || stage?.route_step_id || "-",
//         result: normalizedResult,
//         rawResult: payloadResult || "-",
//         lineStatus: normalizeLineStatus(record?.line_status),
//         stageStatus: normalizeLineStatus(record?.line_status),
//         reason: record?.reason || "-",
//         shiftNo:
//   record?.shift_no ??
//   record?.shiftNo ??
//   "-",

// shiftName:
//   record?.shift_name ||
//   record?.shiftName ||
//   (record?.shift_no
//     ? `Shift ${record.shift_no}`
//     : "-"),
//         eventDate: dateInputFromDate(eventDate),
//         eventTime: formatTime(eventDate),
//         eventTs: eventDate.getTime(),
//         eventDateTime: formatDateTime(eventTsValue),
//         completedAt,
//         completedAtDisplay: formatDateTime(completedAt),
//         parts,
//         scans,
//         progress,
//         wrongAttempts: safeArray(payload?.wrong_attempts),
//         partSummary: parts.length
//           ? parts
//               .map(
//                 (part) =>
//                   `${displayValue(part?.part_no)}: ${Number(part?.scanned_qty || 0)}/${Number(
//                     part?.required_qty || 0
//                   )}`
//               )
//               .join(", ")
//           : "-",
//         barcodeSummary: scans.length ? scans.map((scan) => scan.barcode).join(", ") : "-",
//       };
//     })
//     .sort((a, b) => b.eventTs - a.eventTs);
// };

// const buildHourlyPartScanData = (records) => {
//   const groups = {};

//   records.forEach((record) => {
//     const hour = String(record.eventTime || "").slice(0, 2);
//     if (!hour || hour === "--") return;

//     const nextHour = String(Number(hour) + 1).padStart(2, "0");
//     const label = `${hour}-${nextHour}`;

//     if (!groups[label]) {
//       groups[label] = {
//         hour: label,
//         actual: 0,
//         ok: 0,
//         nok: 0,
//       };
//     }

//     groups[label].actual += 1;

//     if (record.result === "OK") groups[label].ok += 1;
//     if (record.result === "NOK") groups[label].nok += 1;
//   });

//   return Object.values(groups).sort((a, b) => String(a.hour).localeCompare(String(b.hour)));
// };

// const ProgressBar = ({ value, height = 12 }) => {
//   const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

//   return (
//     <div
//       style={{
//         height,
//         borderRadius: 999,
//         background: "rgba(7,17,29,0.08)",
//         overflow: "hidden",
//       }}
//     >
//       <div
//         style={{
//           width: `${safeValue}%`,
//           height: "100%",
//           borderRadius: 999,
//           background:
//             safeValue >= 100
//               ? `linear-gradient(90deg, ${brand.green}, ${brand.gold})`
//               : `linear-gradient(90deg, ${brand.amber}, ${brand.red})`,
//           transition: "width 0.3s ease",
//         }}
//       />
//     </div>
//   );
// };


// const GaugeCard = ({ title, value, accent = brand.gold }) => {
//   const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

//   return (
//     <div
//       style={{
//         borderRadius: 20,
//         padding: "16px 14px",
//         background: "linear-gradient(180deg, #ffffff 0%, #fbfaf7 100%)",
//         border: "1px solid rgba(7,17,29,0.07)",
//         boxShadow: "0 12px 28px rgba(7,17,29,0.06)",
//         minHeight: 162,
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         justifyContent: "center",
//       }}
//     >
//       <div
//         style={{
//           width: 98,
//           height: 98,
//           borderRadius: "50%",
//           background: `conic-gradient(${accent} ${safeValue * 3.6}deg, rgba(7,17,29,0.09) 0deg)`,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           boxShadow: `0 12px 28px ${accent}30`,
//         }}
//       >
//         <div
//           style={{
//             width: 70,
//             height: 70,
//             borderRadius: "50%",
//             background: "#ffffff",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             flexDirection: "column",
//             border: "1px solid rgba(7,17,29,0.05)",
//           }}
//         >
//           <div style={{ fontSize: 21, fontWeight: 900, color: brand.dark, lineHeight: 1 }}>
//             {safeValue}%
//           </div>
//         </div>
//       </div>

//       <div
//         style={{
//           marginTop: 12,
//           fontSize: 12,
//           fontWeight: 800,
//           color: brand.slate,
//           textTransform: "uppercase",
//           letterSpacing: 0.6,
//           textAlign: "center",
//         }}
//       >
//         {title}
//       </div>
//     </div>
//   );
// };

// const GaugePanel = ({ metrics }) => (
//   <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
//     <SectionTitle
//       title="Line Performance Gauges"
//       subtitle="Static values for now. Replace with API values later."
//       right={<StatusPill status={`${metrics.oee}% OEE`} />}
//     />

//     <div className="row g-3">
//       <div className="col-6">
//         <GaugeCard title="Availability" value={metrics.availability} accent={brand.blue} />
//       </div>
//       <div className="col-6">
//         <GaugeCard title="Quality" value={metrics.quality} accent={brand.green} />
//       </div>
//       <div className="col-6">
//         <GaugeCard title="OEE" value={metrics.oee} accent={brand.gold} />
//       </div>
//       <div className="col-6">
//         <GaugeCard title="Performance" value={metrics.performance} accent={brand.red} />
//       </div>
//     </div>
//   </SectionCard>
// );

// const PartProgressCard = ({ title, row, currentEngine }) => {
//   const parts = safeArray(row?.parts);
//   const progress = row?.progress || { totalRequired: 0, totalScanned: 0, percent: 0 };

//   return (
//     <SectionCard style={{ padding: 18, minHeight: 350 }}>
//       <SectionTitle
//         title={title}
//         subtitle={
//           row
//             ? `Engine ${row.engineNo} | Required ${progress.totalRequired} | Scanned ${progress.totalScanned}`
//             : `Engine ${displayValue(currentEngine)} has no completed part scan yet.`
//         }
//         right={row ? <StatusPill status={row.result} /> : <StatusPill status="IN PROCESS" />}
//       />

//       {row ? (
//         <>
//           <div className="mb-3">
//             <div className="d-flex justify-content-between mb-2">
//               <span style={{ fontSize: 12, fontWeight: 700, color: brand.gray }}>Part completion</span>
//               <span style={{ fontSize: 12, fontWeight: 800, color: brand.dark }}>
//                 {progress.percent.toFixed(0)}%
//               </span>
//             </div>
//             <ProgressBar value={progress.percent} height={14} />
//           </div>

//           <div className="d-flex flex-column gap-2">
//             {parts.length === 0 ? (
//               <div
//                 style={{
//                   padding: 15,
//                   borderRadius: 16,
//                   background: "rgba(7,17,29,0.04)",
//                   color: brand.gray,
//                   fontSize: 13,
//                   fontWeight: 600,
//                   textAlign: "center",
//                 }}
//               >
//                 No part payload found for this engine.
//               </div>
//             ) : (
//               parts.map((part, index) => {
//                 const requiredQty = Number(part?.required_qty || 0);
//                 const scannedQty = Number(part?.scanned_qty || 0);
//                 const percent = requiredQty > 0 ? Math.min(100, (scannedQty / requiredQty) * 100) : 0;
//                 const scans = safeArray(part?.scans);

//                 return (
//                   <div
//                     key={`${part?.part_no}-${index}`}
//                     style={{
//                       borderRadius: 17,
//                       padding: "13px 14px",
//                       border: "1px solid rgba(7,17,29,0.08)",
//                       background: percent >= 100 ? "rgba(33,195,107,0.07)" : "rgba(247,183,49,0.10)",
//                     }}
//                   >
//                     <div className="d-flex justify-content-between align-items-start gap-2">
//                       <div>
//                         <div style={{ fontSize: 15, fontWeight: 800, color: brand.dark }}>
//                           Part {displayValue(part?.part_no)}
//                         </div>
//                         <div className="industrial-legend-item">
//                           Scanned {scannedQty} / Required {requiredQty}
//                         </div>
//                       </div>

//                       <StatusPill status={percent >= 100 ? "OK" : "IN PROCESS"} compact />
//                     </div>

//                     <div className="mt-2">
//                       <ProgressBar value={percent} height={9} />
//                     </div>

//                     <div className="mt-2 d-flex flex-column gap-1">
//                       {scans.length === 0 ? (
//                         <div className="industrial-legend-item">
//                           Barcode not scanned yet
//                         </div>
//                       ) : (
//                         scans.map((scan, scanIndex) => (
//                           <div
//                             key={`${scan?.barcode}-${scanIndex}`}
//                             className="d-flex justify-content-between gap-2 flex-wrap"
//                             style={{
//                               fontSize: 12,
//                               fontWeight: 600,
//                               color: brand.slate,
//                             }}
//                           >
//                             <span>{displayValue(scan?.barcode)}</span>
//                             <StatusPill status={normalizeResult(scan?.result)} compact />
//                           </div>
//                         ))
//                       )}
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </>
//       ) : (
//         <div
//           style={{
//             borderRadius: 18,
//             padding: 22,
//             background: "rgba(247,183,49,0.10)",
//             border: "1px solid rgba(247,183,49,0.28)",
//             color: "#9a5c00",
//             fontSize: 14,
//             fontWeight: 700,
//             lineHeight: 1.6,
//           }}
//         >
//           Current engine is still in process. Once the parts are scanned and saved in
//           <strong> t_part_scan</strong>, this section will show L/R part progress, scanned
//           barcodes, pass/fail result, and completion time.
//         </div>
//       )}
//     </SectionCard>
//   );
// };


// function getShiftRows(payload) {
//   const rows = Array.isArray(payload)
//     ? payload
//     : payload?.data || payload?.shifts || payload?.rows || [];

//   return Array.isArray(rows) ? rows : [];
// }



// const buildShiftHourBuckets = (shift) => {
//   if (!shift?.shift_start_time || !shift?.shift_end_time) {
//     return [];
//   }

//   const toMinutes = (timeValue) => {
//     const [hours = 0, minutes = 0] = String(timeValue)
//       .split(":")
//       .map(Number);

//     return hours * 60 + minutes;
//   };

//   const formatMinutes = (totalMinutes) => {
//     const normalized =
//       ((totalMinutes % 1440) + 1440) % 1440;

//     const hours = Math.floor(normalized / 60);
//     const minutes = normalized % 60;

//   return minutes === 0
//   ? String(hours).padStart(2, "0")
//   : `${String(hours).padStart(2, "0")}:${String(
//       minutes
//     ).padStart(2, "0")}`;
//   };

//   const startMinutes = toMinutes(
//     shift.shift_start_time
//   );

//   let endMinutes = toMinutes(
//     shift.shift_end_time
//   );

//   if (
//     shift.is_overnight ||
//     endMinutes <= startMinutes
//   ) {
//     endMinutes += 24 * 60;
//   }

//   const buckets = [];

//   for (
//     let bucketStart = startMinutes;
//     bucketStart < endMinutes;
//     bucketStart += 60
//   ) {
//     const bucketEnd = Math.min(
//       bucketStart + 60,
//       endMinutes
//     );

//     buckets.push({
//       hour: `${formatMinutes(
//         bucketStart
//       )}-${formatMinutes(bucketEnd)}`,
//       actual: 0,
//       ok: 0,
//       nok: 0,
//     });
//   }

//   return buckets;
// };

// const HourlyPartScanChart = ({
//   data,
//   isLoading = false,
//   error = "",
//   selectedShift,
//   setSelectedShift,
//   shiftsApiData,
//   currentShiftNo,
// }) => {
//   const [hoverIndex, setHoverIndex] = useState(null);

//   const shiftRows = getShiftRows(shiftsApiData);

// const selectedShiftDetails = useMemo(() => {
//   return shiftRows.find((shift) => {
//     const shiftNo = Number(
//       firstValue(
//         shift.shift_no,
//         shift.shiftNo,
//         shift.no
//       )
//     );

//     return shiftNo === Number(selectedShift);
//   });
// }, [shiftRows, selectedShift]);

// const chartData = useMemo(() => {
//   const apiRows = safeArray(data);

//   if (apiRows.length > 0) {
//     return apiRows;
//   }

//   return buildShiftHourBuckets(
//     selectedShiftDetails
//   );
// }, [data, selectedShiftDetails]);


//   const max = Math.max(
//     ...chartData.flatMap((x) => [x.actual, x.ok, x.nok]).map(Number),
//     1
//   );

//   const hovered = hoverIndex !== null ? chartData[hoverIndex] : null;

//   const chartWidth = 760;
// const chartLeft = 45;
// const chartRight = 45;

// const usableWidth =
//   chartWidth - chartLeft - chartRight;

// const groupWidth =
//   chartData.length > 0
//     ? usableWidth / chartData.length
//     : usableWidth;

//   return (
//     <SectionCard
//       className="industrial-chart-card"
//       style={{ padding: 12, height: 375, minHeight: 375 }}
//     >
//       <SectionTitle
//         title="Hourly Part Scan Output"
//         subtitle="Hourly completed engines from part scan records."
//         icon={BarChart3}
//         right={
//           <select
//             value={selectedShift || ""}
//             onChange={(e) =>
//               setSelectedShift(e.target.value ? Number(e.target.value) : null)
//             }
//             style={{
//               minWidth: 170,
//               height: 34,
//               borderRadius: 6,
//               padding: "0 10px",
//               fontSize: 12,
//               fontWeight: 700,
//               letterSpacing: "0.02em",
//               color: "var(--stage-text)",
//               background: "var(--stage-elevated)",
//               border: "1px solid var(--stage-border)",
//               outline: "none",
//               cursor: "pointer",
//             }}
//           >
//             {shiftRows.length ? (
//               shiftRows.map((shift) => {
//                 const shiftNo = Number(
//                   firstValue(shift.shift_no, shift.shiftNo, shift.no)
//                 );

//                 const shiftName =
//                   shift.shift_name || shift.shiftName || `Shift ${shiftNo}`;

//                 const isCurrentShift = Number(currentShiftNo) === shiftNo;

//                 return (
//                   <option key={shiftNo} value={shiftNo}>
//                     {isCurrentShift
//                       ? `${shiftName} (Current Shift)`
//                       : shiftName}
//                   </option>
//                 );
//               })
//             ) : (
//               <option value="" disabled>
//                 No shifts found
//               </option>
//             )}
//           </select>
//         }
//       />

//       <div style={{ position: "relative" }} onMouseLeave={() => setHoverIndex(null)}>
//         {hovered && (
//           <div
//             style={{
//               position: "absolute",
//               right: 14,
//               top: 8,
//               zIndex: 5,
//               background: "rgba(7,17,29,0.94)",
//               color: "#ffffff",
//               borderRadius: 14,
//               padding: "10px 12px",
//               minWidth: 190,
//               boxShadow: "0 16px 30px rgba(7,17,29,0.2)",
//             }}
//           >
//             <div style={{ fontSize: 13, fontWeight: 800 }}>{hovered.hour}</div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: "rgba(255,255,255,0.75)",
//                 marginTop: 4,
//               }}
//             >
//               Actual: {hovered.actual}
//             </div>

//             <div
//               style={{
//                 fontSize: 12,
//                 fontWeight: 600,
//                 color: "rgba(255,255,255,0.75)",
//               }}
//             >
//               OK: {hovered.ok} | NOK: {hovered.nok}
//             </div>
//           </div>
//         )}

//         <svg viewBox="0 0 760 250" className="industrial-svg-chart">
//           {[0, 1, 2, 3, 4].map((n) => (
//             <line
//               key={n}
//               x1={chartLeft}
//               y1={30 + n * 42}
//               x2={chartWidth - chartRight}
//               y2={30 + n * 42}
//               stroke="var(--stage-grid)"
//             />
//           ))}

//           {isLoading ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               style={{ fontSize: 14, fontWeight: 700, fill: brand.gray }}
//             >
//               Loading hourly production...
//             </text>
//           ) : error ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               style={{ fontSize: 14, fontWeight: 700, fill: brand.danger }}
//             >
//               {error}
//             </text>
//           ) : chartData.length === 0 ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               style={{ fontSize: 14, fontWeight: 700, fill: brand.gray }}
//             >
//               No hourly production data available
//             </text>
//           ) : (
//             chartData.map((item, index) => {
//               const groupX =
//   chartLeft +
//   index * groupWidth +
//   groupWidth / 2;
//               const baseY = 198;

//               const bars = [
//                 { key: "actual", color: brand.gold },
//                 { key: "ok", color: brand.green },
//                 { key: "nok", color: brand.danger },
//               ];

//               return (
//                 <g
//                   key={`${item.hour}-${index}`}
//                   onMouseEnter={() => setHoverIndex(index)}
//                 >
//                   <rect
//   x={groupX - groupWidth / 2}
//   y="22"
//   width={groupWidth}
//   height="186"
//   fill="transparent"
// />

//                   {bars.map((bar, i) => {
//                     const value = Number(item[bar.key] || 0);
//                     const h = (value / max) * 145;

//                     return (
//                       <rect
//                         key={bar.key}
//                        x={groupX - 21 + i * 18}
//                         y={baseY - h}
//                         width="12"
//                         height={h}
//                         rx="6"
//                         fill={bar.color}
//                       />
//                     );
//                   })}

//                   <text
//                     x={groupX}
//                     y="226"
//                     textAnchor="middle"
//                     className="industrial-axis-label"
//                   >
//                     {item.hour}
//                   </text>
//                 </g>
//               );
//             })
//           )}
//         </svg>
//       </div>

//       <div className="d-flex flex-wrap justify-content-center gap-3">
//         {[
//           ["Actual", brand.gold],
//           ["OK", brand.green],
//           ["NOK", brand.danger],
//         ].map(([label, color]) => (
//           <div key={label} className="industrial-legend-item">
//             <span
//               style={{
//                 display: "inline-block",
//                 width: 10,
//                 height: 10,
//                 borderRadius: 3,
//                 background: color,
//                 marginRight: 6,
//               }}
//             />
//             {label}
//           </div>
//         ))}
//       </div>
//     </SectionCard>
//   );
// };

// const ScanDetailsCard = ({ row }) => (
//   <SectionCard
//     style={{
//       padding: 18,
//       background: `linear-gradient(135deg, ${brand.dark} 0%, #121f2d 58%, ${brand.gold} 180%)`,
//       color: "#ffffff",
//       border: "1px solid rgba(255,255,255,0.10)",
//       minHeight: 330,
//       overflow: "hidden",
//       position: "relative",
//     }}
//   >
//     <div
//       style={{
//         position: "absolute",
//         width: 190,
//         height: 190,
//         borderRadius: "50%",
//         right: -70,
//         top: -70,
//         background: "radial-gradient(circle, rgba(219,153,65,0.28), transparent 70%)",
//         pointerEvents: "none",
//       }}
//     />

//     <div style={{ position: "relative", zIndex: 2 }}>
//       <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>
//         Latest Completed Part Scan
//       </div>

//       <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.64)", marginBottom: 16 }}>
//         Last saved engine scan from part scan table.
//       </div>

//       {row ? (
//         <>
//           <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.1 }}>
//             {row.engineNo}
//           </div>

//           <div className="mt-2">
//             <StatusPill status={row.result} />
//           </div>

//           <div className="row g-2 mt-3">
//             {[
//               ["Barcode Value", row.barcodeValue],
//               ["Stage Status", row.stageStatus || row.lineStatus],
//               ["Shift", row.shiftNo],
//               ["Completed At", row.completedAtDisplay],
//               ["Parts", row.partSummary],
//               ["Wrong Attempts", row.wrongAttempts.length],
//             ].map(([label, value]) => (
//               <div className="col-12" key={label}>
//                 <div
//                   style={{
//                     padding: "10px 12px",
//                     borderRadius: 14,
//                     background: "rgba(255,255,255,0.08)",
//                     border: "1px solid rgba(255,255,255,0.10)",
//                   }}
//                 >
//                   <div
//                     style={{
//                       fontSize: 11,
//                       fontWeight: 600,
//                       color: "rgba(255,255,255,0.56)",
//                       textTransform: "uppercase",
//                       letterSpacing: 0.5,
//                     }}
//                   >
//                     {label}
//                   </div>
//                   <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff", marginTop: 3 }}>
//                     {displayValue(value)}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </>
//       ) : (
//         <div
//           style={{
//             padding: 18,
//             borderRadius: 16,
//             background: "rgba(255,255,255,0.08)",
//             border: "1px solid rgba(255,255,255,0.10)",
//             color: "rgba(255,255,255,0.78)",
//             fontWeight: 600,
//           }}
//         >
//           No completed part scan record found for this stage.
//         </div>
//       )}
//     </div>
//   </SectionCard>
// );

// const PartScanRecordsTable = ({
//   records,
//   tableFilters,
//   onTableFilterChange,
//   resultOptions,
//   stageStatusOptions,
//   shiftsApiData,
// }) => {
//   const shiftRows = getShiftRows(shiftsApiData);

//   return (
//   <SectionCard style={{ overflow: "hidden" }}>
//     <div className="stage-table-titlebar d-flex justify-content-between align-items-center flex-wrap gap-2">
//       <div>
//         <div className="stage-table-title">All Part Scan Records on This Stage</div>
//         <div className="stage-table-subtitle">
//           Engine, scanned barcodes, part quantity, stage status, shift and final result.
//         </div>
//       </div>

//       <div className="stage-table-count">
//         Records: {records.length}
//       </div>
//     </div>

//     <div className="stage-filter-panel" style={{ padding: 12, borderBottom: "1px solid var(--stage-border)" }}>
//      <div className="row g-3 align-items-end">
//   <div className="col-xl-5 col-lg-12 col-md-12">
//     <label className="stage-filter-label">
//       Table Search
//     </label>

//     <input
//       type="text"
//       className="stage-input"
//       placeholder="Search engine no, barcode, model, part no..."
//       value={tableFilters.search}
//       onChange={(event) =>
//         onTableFilterChange(
//           "search",
//           event.target.value
//         )
//       }
//     />
//   </div>

//   <div className="col-xl-2 col-lg-4 col-md-6">
//     <label className="stage-filter-label">
//       Result
//     </label>

//     <select
//       className="stage-input"
//       value={tableFilters.result}
//       onChange={(event) =>
//         onTableFilterChange(
//           "result",
//           event.target.value
//         )
//       }
//     >
//       {resultOptions.map((result) => (
//         <option key={result} value={result}>
//           {result}
//         </option>
//       ))}
//     </select>
//   </div>

//   <div className="col-xl-3 col-lg-4 col-md-6">
//     <label className="stage-filter-label">
//       Stage Status
//     </label>

//     <select
//       className="stage-input"
//       value={tableFilters.stageStatus}
//       onChange={(event) =>
//         onTableFilterChange(
//           "stageStatus",
//           event.target.value
//         )
//       }
//     >
//       {stageStatusOptions.map((status) => (
//         <option key={status} value={status}>
//           {status}
//         </option>
//       ))}
//     </select>
//   </div>

//   <div className="col-xl-2 col-lg-4 col-md-6">
//     <label className="stage-filter-label">
//       Shift
//     </label>

//     <select
//       className="stage-input"
//       value={tableFilters.shift}
//       onChange={(event) =>
//         onTableFilterChange(
//           "shift",
//           event.target.value
//         )
//       }
//     >
//       <option value="All">
//         Whole Day - All Shifts
//       </option>

//       {shiftRows.map((shift) => {
//         const shiftNo = Number(
//           firstValue(
//             shift.shift_no,
//             shift.shiftNo,
//             shift.no
//           )
//         );

//         const shiftName =
//           shift.shift_name ||
//           shift.shiftName ||
//           `Shift ${shiftNo}`;

//         return (
//           <option
//             key={shift.shift_id || shiftNo}
//             value={String(shiftNo)}
//           >
//             {shiftName}
//           </option>
//         );
//       })}
//     </select>
//   </div>
// </div>
//     </div>

//     <div className="table-responsive custom-scroll" style={{ maxHeight: 520 }}>
//       <table className="table stage-table mb-0">
//         <thead>
//           <tr>
//             <th>#</th>
//             <th>ENGINE NO</th>
//             <th>STAGE</th>
//             <th>MODEL</th>
            
//             <th>BARCODE VALUE</th>
//             <th>PART STATUS</th>
//             <th>SCANNED BARCODES</th>
//             <th>STAGE STATUS</th>
//             <th>SHIFT</th>
//             <th>COMPLETED AT</th>
//             <th>RESULT</th>
//           </tr>
//         </thead>

//         <tbody>
//           {records.length === 0 ? (
//             <tr>
//              <td
//   colSpan="11"
//   style={{
//     textAlign: "center",
//     padding: 24,
//     fontWeight: 600,
//     color: brand.gray,
//   }}
// >
//   No part scan records found for selected filters.
// </td>
//             </tr>
//           ) : (
//             records.map((row, index) => (
//               <tr key={`${row.id}-${row.engineNo}-${index}`}>
//   <td>{index + 1}</td>

//   <td
//     style={{
//       fontWeight: 500,
//       color: "var(--stage-accent)",
//     }}
//   >
//     {row.engineNo}
//   </td>

//   <td>{row.stageNo}</td>
//   <td>{row.model}</td>

//   <td style={{ fontWeight: 500 }}>
//     {row.barcodeValue}
//   </td>

//   <td>{row.partSummary}</td>

//   <td
//     style={{
//       maxWidth: 300,
//       whiteSpace: "normal",
//       lineHeight: 1.5,
//     }}
//   >
//     {row.barcodeSummary}
//   </td>

//   <td>
//     <StatusPill
//       status={row.stageStatus || row.lineStatus}
//       compact
//     />
//   </td>

//   <td>
//     {row.shiftName !== "-"
//       ? row.shiftName
//       : `Shift ${row.shiftNo}`}
//   </td>

//   <td>{row.completedAtDisplay}</td>

//   <td>
//     <StatusPill status={row.result} compact />
//   </td>
// </tr>
//             ))
//           )}
//         </tbody>
//       </table>
//     </div>
//   </SectionCard>
//   );
// };


// const ModelWiseProductionCard = ({
//   data = [],
//   selectedShift,
//   setSelectedShift,
//   shiftsApiData,
//   currentShiftNo,
//   isLoading = false,
//   error = "",
// }) => {
//   const [hoverIndex, setHoverIndex] = useState(null);
//   const shiftRows = getShiftRows(shiftsApiData);

//   const paretoData = useMemo(() => {
//     const rows = safeArray(data).sort((a, b) => Number(b.total || 0) - Number(a.total || 0));
//     const grandTotal = rows.reduce((sum, item) => sum + Number(item.total || 0), 0);
//     let runningTotal = 0;

//     return rows.map((item) => {
//       runningTotal += Number(item.total || 0);
//       return {
//         ...item,
//         cumulativePercent: grandTotal ? (runningTotal / grandTotal) * 100 : 0,
//       };
//     });
//   }, [data]);

//   const width = 760;
//   const height = 250;
//   const left = 58;
//   const right = 52;
//   const top = 30;
//   const bottom = 42;
//   const chartW = width - left - right;
//   const chartH = height - top - bottom;
//   const maxBarValue = Math.max(
//     ...paretoData.flatMap((x) => [Number(x.ok || 0), Number(x.nok || 0), Number(x.total || 0)]),
//     1
//   );
//   const slotW = chartW / Math.max(paretoData.length, 1);
//   const barGap = 6;
//   const barW = paretoData.length ? Math.max(10, Math.min(24, (slotW - 22) / 2)) : 18;
//   const hovered = hoverIndex !== null ? paretoData[hoverIndex] : null;

//   const xForIndex = (index) => left + index * slotW + slotW / 2;
//   const yForCount = (value) => top + chartH - (Number(value || 0) / maxBarValue) * chartH;
//   const yForPercent = (value) => top + chartH - (Math.max(0, Math.min(100, Number(value || 0))) / 100) * chartH;

//   const linePoints = paretoData
//     .map((item, index) => `${xForIndex(index)},${yForPercent(item.cumulativePercent)}`)
//     .join(" ");

//   return (
//     <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
//       <SectionTitle
//   title="Model-wise Production Pareto"
//   subtitle="Model-wise part scan production ranked by total quantity."
//   icon={Gauge}
//   right={
//     <select
//       value={selectedShift || ""}
//       onChange={(e) =>
//         setSelectedShift(e.target.value ? Number(e.target.value) : null)
//       }
//       style={{
//         minWidth: 170,
//         height: 34,
//         borderRadius: 6,
//         padding: "0 10px",
//         fontSize: 12,
//         fontWeight: 700,
//         letterSpacing: "0.02em",
//         color: "var(--stage-text)",
//         background: "var(--stage-elevated)",
//         border: "1px solid var(--stage-border)",
//         outline: "none",
//         cursor: "pointer",
//       }}
//     >
//       {shiftRows.length ? (
//         shiftRows.map((shift) => {
//           const shiftNo = Number(
//             firstValue(shift.shift_no, shift.shiftNo, shift.no)
//           );

//           const shiftName =
//             shift.shift_name || shift.shiftName || `Shift ${shiftNo}`;

//           const isCurrentShift = Number(currentShiftNo) === shiftNo;

//           return (
//             <option key={shiftNo} value={shiftNo}>
//               {isCurrentShift ? `${shiftName} (Current Shift)` : shiftName}
//             </option>
//           );
//         })
//       ) : (
//         <option value="" disabled>
//           No shifts found
//         </option>
//       )}
//     </select>
//   }
// />

//       <div className="industrial-chart-body" onMouseLeave={() => setHoverIndex(null)}>
//         {hovered && (
//           <div className="industrial-tooltip">
//             <div className="industrial-tooltip-title">{hovered.model}</div>
//             <div className="industrial-tooltip-row">Total: <strong>{hovered.total}</strong></div>
//             <div className="industrial-tooltip-row">OK: <strong>{hovered.ok}</strong> | NOK: <strong>{hovered.nok}</strong></div>
//             <div className="industrial-tooltip-row">Cumulative: <strong>{hovered.cumulativePercent.toFixed(1)}%</strong></div>
//           </div>
//         )}

//         <svg viewBox={`0 0 ${width} ${height}`} className="industrial-svg-chart">
//           {[0, 1, 2, 3, 4].map((n) => {
//             const y = top + n * (chartH / 4);
//             return (
//               <g key={n}>
//                 <line x1={left} y1={y} x2={width - right} y2={y} stroke="var(--stage-grid)" />
//                 <text x={width - right + 8} y={y + 4} className="industrial-axis-label">
//                   {100 - n * 25}%
//                 </text>
//               </g>
//             );
//           })}

//           {isLoading ? (
//             <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
//               Loading model-wise production...
//             </text>
//           ) : error ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               style={{ fontSize: 14, fontWeight: 700, fill: brand.danger }}
//             >
//               {error}
//             </text>
//           ) : paretoData.length === 0 ? (
//             <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
//               No model production data found
//             </text>
//           ) : (
//             <>
//               {paretoData.map((item, index) => {
//                 const centerX = xForIndex(index);
//                 const okValue = Number(item.ok || 0);
//                 const nokValue = Number(item.nok || 0);
//                 const okH = (okValue / maxBarValue) * chartH;
//                 const nokH = (nokValue / maxBarValue) * chartH;
//                 const okY = top + chartH - okH;
//                 const nokY = top + chartH - nokH;
//                 const okX = centerX - barW - barGap / 2;
//                 const nokX = centerX + barGap / 2;
//                 const totalLabelY = Math.max(17, Math.min(okY, nokY) - 18);
//                 const okLabelY = okH > 24 ? okY + 16 : okY - 6;
//                 const nokLabelY = nokH > 24 ? nokY + 16 : nokY - 6;

//                 return (
//                   <g key={`${item.model}-${index}`} onMouseEnter={() => setHoverIndex(index)}>
//                     <rect x={centerX - barW - 14} y={top} width={barW * 2 + 28} height={chartH} fill="transparent" />
//                     <rect x={okX} y={okY} width={barW} height={okH} rx="5" fill={brand.green} opacity={hoverIndex === index ? 1 : 0.92} />
//                     <rect x={nokX} y={nokY} width={barW} height={nokH} rx="5" fill={brand.danger} opacity={hoverIndex === index ? 1 : 0.92} />
//                     <text x={centerX} y={totalLabelY} textAnchor="middle" className="industrial-value-label">T: {item.total}</text>
//                     {okValue > 0 && (
//                       <text x={okX + barW / 2} y={okLabelY} textAnchor="middle" className="industrial-axis-label" style={{ fill: okH > 24 ? "#ffffff" : brand.green }}>
//                         {okValue}
//                       </text>
//                     )}
//                     {nokValue > 0 && (
//                       <text x={nokX + barW / 2} y={nokLabelY} textAnchor="middle" className="industrial-axis-label" style={{ fill: nokH > 24 ? "#ffffff" : brand.danger }}>
//                         {nokValue}
//                       </text>
//                     )}
//                     <text x={centerX} y="226" textAnchor="middle" className="industrial-axis-label">
//                       {String(item.model).length > 9 ? `${String(item.model).slice(0, 9)}…` : item.model}
//                     </text>
//                   </g>
//                 );
//               })}

//               <polyline fill="none" stroke={brand.gold} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={linePoints} />

//               {paretoData.map((item, index) => {
//                 const x = xForIndex(index);
//                 const y = yForPercent(item.cumulativePercent);
//                 return (
//                   <g key={`${item.model}-line-${index}`} onMouseEnter={() => setHoverIndex(index)}>
//                     <circle cx={x} cy={y} r={hoverIndex === index ? 6 : 4.5} fill="var(--stage-card-bg)" stroke={brand.gold} strokeWidth="3" />
//                     {(hoverIndex === index || index === paretoData.length - 1) && (
//                       <text x={x} y={Math.max(16, y - 10)} textAnchor="middle" className="industrial-pareto-label">
//                         {item.cumulativePercent.toFixed(0)}%
//                       </text>
//                     )}
//                   </g>
//                 );
//               })}
//             </>
//           )}
//         </svg>
//       </div>

//       <div className="industrial-chart-legend">
//         {[
//           ["OK", brand.green],
//           ["NOK", brand.danger],
//           ["Cumulative %", brand.gold],
//         ].map(([label, color]) => (
//           <div key={label} className="industrial-legend-item">
//             <span style={{ background: color }} />
//             {label}
//           </div>
//         ))}
//       </div>
//     </SectionCard>
//   );
// };


// const PartScanStageDashboard = () => {
//   const navigate = useNavigate();
//   const { stageId } = useParams();
//   const [searchParams] = useSearchParams();

//   const routeStepId = searchParams.get("route_step_id");
//   const lineId = searchParams.get("line_id");
//   const stageFromQuery = searchParams.get("stage_no");
//   const stageNameFromQuery = searchParams.get("stage_name");

//   const [currentTime, setCurrentTime] = useState("");
//   const [theme, setTheme] = useState("dark");
//   const today = new Date().toISOString().split("T")[0];

//   // Global dashboard shift
//   const [selectedShift, setSelectedShift] = useState(null);

//   // Independent chart shifts
//   const [hourlySelectedShift, setHourlySelectedShift] = useState(null);
//   const [modelWiseSelectedShift, setModelWiseSelectedShift] = useState(null);

//   const [currentShiftNo, setCurrentShiftNo] = useState(null);

//   const defaultDashboardFilters = useMemo(
//     () => ({
//       model: "All",
//       fromDate: today,
//       fromTime: "",
//       toTime: "",
//       shift: "All",
//     }),
//     [today]
//   );

//   const [filters, setFilters] = useState(defaultDashboardFilters);
//   const [filterInputs, setFilterInputs] = useState(defaultDashboardFilters);

//   const [tableFilters, setTableFilters] = useState({
//   search: "",
//   result: "All",
//   stageStatus: "All",
//   shift: "All",
// });

//   useEffect(() => {
//     const tick = () => {
//       setCurrentTime(
//         new Date().toLocaleTimeString("en-IN", {
//           hour: "2-digit",
//           minute: "2-digit",
//           second: "2-digit",
//         })
//       );
//     };

//     tick();
//     const timer = setInterval(tick, 1000);
//     return () => clearInterval(timer);
//   }, []);

//   const selectedStageId = useMemo(
//     () =>
//       stageId && String(stageId).includes("-")
//         ? stageId
//         : searchParams.get("stage_id"),
//     [stageId, searchParams]
//   );

//   const shiftsQuery = useQuery({
//     queryKey: ["part-scan-shifts"],
//     queryFn: () => fetchApiJson(SHIFTS_API, "Failed to fetch shifts"),
//     staleTime: 5 * 60 * 1000,
//     refetchOnWindowFocus: false,
//   });

//   const shiftsApiData = shiftsQuery.data || null;

//   const shiftRows = useMemo(
//     () => getShiftRows(shiftsApiData),
//     [shiftsApiData]
//   );

// const dashboardQuery = useQuery({
//   queryKey: [
//     "part-scan-dashboard",
//     selectedStageId,
//     routeStepId,
//     filters.fromDate,
//     filters.model,
//     selectedShift,
//   ],

//   enabled: Boolean(selectedStageId),

//   queryFn: async () => {
//     const params = new URLSearchParams();

//     params.set("stage_id", selectedStageId);
//     params.set("date", filters.fromDate || today);

//     if (routeStepId) {
//       params.set("route_step_id", routeStepId);
//     }

//     if (selectedShift) {
//       params.set(
//         "shift_no",
//         String(selectedShift)
//       );
//     }

//     if (
//       filters.model &&
//       filters.model !== "All"
//     ) {
//       params.set(
//         "model_id",
//         String(filters.model)
//       );
//     }

//     return fetchApiJson(
//       `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
//       "Failed to fetch part scan dashboard"
//     );
//   },

//   refetchInterval: 15000,
//   refetchOnWindowFocus: false,
// });

//   const dashboardData = dashboardQuery.data || null;
//   const isLoading = dashboardQuery.isLoading;
//   const apiError = !selectedStageId
//     ? "stage_id is missing from the URL"
//     : dashboardQuery.error?.message || "";

// useEffect(() => {
//   const apiShiftNo =
//     dashboardData?.shift?.shift_no ||
//     dashboardData?.filters?.shift_no ||
//     null;

//   if (!apiShiftNo) return;

//   const normalizedShiftNo = Number(apiShiftNo);

//   setCurrentShiftNo((previous) =>
//     previous ?? normalizedShiftNo
//   );

//   setSelectedShift((previous) =>
//     previous ?? normalizedShiftNo
//   );

//   setHourlySelectedShift((previous) =>
//     previous ?? normalizedShiftNo
//   );

//   setModelWiseSelectedShift((previous) =>
//     previous ?? normalizedShiftNo
//   );

//   setTableFilters((previous) => ({
//     ...previous,
//     shift:
//       previous.shift === "All"
//         ? String(normalizedShiftNo)
//         : previous.shift,
//   }));
// }, [dashboardData]);

//   const selectedStage = useMemo(() => {
//     if (!dashboardData) return null;

//     const stage = dashboardData.stage || {};
//     const live = dashboardData.live_engine || {};
//     const progress = dashboardData.current_engine_part_progress || {};

//     return {
//       ...stage,
//       engine_no: live.engine_no,
//       engine_updated_at: live.engine_updated_at,
//       model_id: live.model_id,
//       model_code: live.model_code,
//       model_name: live.model_name,
//       model_sku: live.model_sku,
//       operation_name: stage.operation_name,
//       current_engine_status: live.result,
//       part_scan_status: live.result,
//       current_part_scan_line_status: live.line_status,
//       part_scan_line_status: live.line_status,
//       part_scan_completed: Boolean(live.completed),
//       has_current_part_scan: Boolean(live.completed),
//       required_parts: safeArray(progress.parts).map((part) => ({
//         ...part,
//         required_qty: part.qty_required,
//       })),
//       current_part_scan_payload: {
//         parts: safeArray(progress.parts).map((part) => ({
//           ...part,
//           required_qty: part.qty_required,
//         })),
//       },
//     };
//   }, [dashboardData]);

//   const selectedStageName =
//     selectedStage?.stage_name || stageNameFromQuery || "";

// const partScanResultsQuery = useQuery({
//   queryKey: [
//     "part-scan-stage-results",
//     selectedStageName,
//     filters.fromDate,
//     filters.model,
//   ],

//   enabled: Boolean(selectedStageName),

//   queryFn: async () => {
//     const params = new URLSearchParams();

//     params.set(
//       "stage_name",
//       selectedStageName
//     );

//     params.set(
//       "date",
//       filters.fromDate || today
//     );

//     if (
//       filters.model &&
//       filters.model !== "All"
//     ) {
//       params.set(
//         "model_id",
//         String(filters.model)
//       );
//     }

//     const result = await fetchApiJson(
//       `${PART_SCAN_RESULTS_FILTER_API}?${params.toString()}`,
//       "Failed to fetch part scan result records"
//     );

//     return Array.isArray(result)
//       ? result
//       : safeArray(result?.data);
//   },

//   refetchInterval: 20000,
//   refetchOnWindowFocus: false,
// });

//   const partScanStageResults = partScanResultsQuery.data || [];

//   const hourlyQuery = useQuery({
//     queryKey: [
//       "part-scan-hourly",
//       selectedStageId,
//       routeStepId,
//       filters.fromDate,
//       filters.model,
//       hourlySelectedShift,
//     ],
//     enabled: Boolean(selectedStageId && hourlySelectedShift),
//     queryFn: async () => {
//       const params = new URLSearchParams();
//       params.set("stage_id", selectedStageId);
//       params.set("date", filters.fromDate || today);
//       params.set("shift_no", String(hourlySelectedShift));

//       if (routeStepId) params.set("route_step_id", routeStepId);

//       if (filters.model && filters.model !== "All") {
//         params.set("model_id", String(filters.model));
//       }

//       const result = await fetchApiJson(
//         `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
//         "Failed to fetch hourly production"
//       );

//       return safeArray(result?.hourly).map((item) => ({
//         hour: item.hour,
//         actual: Number(item.actual || 0),
//         ok: Number(item.ok || 0),
//         nok: Number(item.nok || 0),
//       }));
//     },
//     refetchInterval: 15000,
//     refetchOnWindowFocus: false,
//   });

//   const modelWiseQuery = useQuery({
//     queryKey: [
//       "part-scan-model-wise",
//       selectedStageId,
//       routeStepId,
//       filters.fromDate,
//       filters.model,
//       modelWiseSelectedShift,
//     ],
//     enabled: Boolean(selectedStageId && modelWiseSelectedShift),
//     queryFn: async () => {
//       const params = new URLSearchParams();
//       params.set("stage_id", selectedStageId);
//       params.set("date", filters.fromDate || today);
//       params.set("shift_no", String(modelWiseSelectedShift));

//       if (routeStepId) params.set("route_step_id", routeStepId);

//       if (filters.model && filters.model !== "All") {
//         params.set("model_id", String(filters.model));
//       }

//       const result = await fetchApiJson(
//         `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
//         "Failed to fetch model-wise production"
//       );

//       return safeArray(result?.model_wise).map((item) => ({
//         model:
//           item.model ||
//           item.model_name ||
//           item.model_code ||
//           "UNKNOWN",
//         total: Number(item.total || 0),
//         ok: Number(item.ok || 0),
//         nok: Number(item.nok || 0),
//       }));
//     },
//     refetchInterval: 15000,
//     refetchOnWindowFocus: false,
//   });

//   const partScanRows = useMemo(() => {
//     const shouldUseFilterApi = Boolean(selectedStage?.stage_name || stageNameFromQuery);

//     if (shouldUseFilterApi) {
//       return buildPartScanRows({
//         ...(selectedStage || {}),
//         part_scan_records: partScanStageResults,
//       });
//     }

//     return buildPartScanRows(selectedStage);
//   }, [partScanStageResults, selectedStage, stageNameFromQuery]);

// const filteredRecords = useMemo(() => {
//   return partScanRows.filter((row) => {
//     const matchModel =
//       filters.model === "All" ||
//       String(row.model || "").trim() === String(filters.model || "").trim();

//  const matchDate =
//   !filters.fromDate || row.eventDate === filters.fromDate;

//     const matchTime =
//       (!filters.fromTime || row.eventTime >= filters.fromTime) &&
//       (!filters.toTime || row.eventTime <= filters.toTime);

//     const rowShiftNo = Number(
//   firstValue(
//     row.rawShiftNo,
//     row.shiftNo
//   )
// );

// const matchShift =
//   !selectedShift ||
//   rowShiftNo === Number(selectedShift);

//     return matchModel && matchDate && matchTime && matchShift;
//   });
// }, [
//   partScanRows,
//   filters,
//   selectedShift,
// ]);

// const tableRecords = useMemo(() => {
//   const search = String(
//     tableFilters.search || ""
//   )
//     .trim()
//     .toUpperCase();

//   return partScanRows.filter((row) => {
//     const matchModel =
//       filters.model === "All" ||
//       String(row.model || "").trim() ===
//         String(filters.model || "").trim();

//     const matchDate =
//       !filters.fromDate ||
//       row.eventDate === filters.fromDate;

//     const matchTime =
//       (!filters.fromTime ||
//         row.eventTime >= filters.fromTime) &&
//       (!filters.toTime ||
//         row.eventTime <= filters.toTime);

//     const matchShift =
//       tableFilters.shift === "All" ||
//       Number(row.shiftNo) ===
//         Number(tableFilters.shift);

//     const stageStatus =
//       row.stageStatus ||
//       row.lineStatus ||
//       "-";

//     const matchResult =
//       tableFilters.result === "All" ||
//       row.result === tableFilters.result;

//     const matchStageStatus =
//       tableFilters.stageStatus === "All" ||
//       stageStatus === tableFilters.stageStatus;

//     const searchableText = [
//       row.engineNo,
//       row.barcodeValue,
//       row.barcodeSummary,
//       row.partSummary,
//       row.model,
//       row.stageNo,
//       row.stageName,
//       row.shiftName,
//     ]
//       .join(" ")
//       .toUpperCase();

//     const matchSearch =
//       !search ||
//       searchableText.includes(search);

//     return (
//       matchModel &&
//       matchDate &&
//       matchTime &&
//       matchShift &&
//       matchResult &&
//       matchStageStatus &&
//       matchSearch
//     );
//   });
// }, [
//   partScanRows,
//   filters,
//   tableFilters,
// ]);

// const modelOptions = useMemo(() => {
//   const models = Array.from(
//     new Set(
//       partScanRows
//         .map((row) => row.model)
//         .filter((model) => model && model !== "-")
//     )
//   );

//   return ["All", ...models];
// }, [partScanRows]);

//   const shiftOptions = useMemo(() => {
//     const shifts = Array.from(
//       new Set(partScanRows.map((row) => String(row.shiftNo || "-")).filter((shift) => shift && shift !== "-"))
//     );
//     return ["All", ...shifts];
//   }, [partScanRows]);

//   const resultOptions = useMemo(() => {
//     const results = Array.from(new Set(filteredRecords.map((row) => row.result).filter(Boolean)));
//     return ["All", ...results];
//   }, [filteredRecords]);

//   const stageStatusOptions = useMemo(() => {
//     const statuses = Array.from(
//       new Set(filteredRecords.map((row) => row.stageStatus || row.lineStatus).filter(Boolean))
//     );
//     return ["All", ...statuses];
//   }, [filteredRecords]);

//   const currentEngineRow = useMemo(() => {
//     const progress = dashboardData?.current_engine_part_progress;
//     const live = dashboardData?.live_engine;

//     if (!progress || !live?.engine_no) return null;

//     return {
//       engineNo: live.engine_no,
//       result: normalizeResult(progress.result || live.result),
//       parts: safeArray(progress.parts).map((part) => ({
//         ...part,
//         required_qty: part.qty_required,
//       })),
//       progress: {
//         totalRequired: Number(progress.total_required_quantity || 0),
//         totalScanned: Number(progress.total_scanned_quantity || 0),
//         percent: Number(progress.completion_percent || 0),
//       },
//     };
//   }, [dashboardData]);

//   const latestDashboardScan = dashboardData?.latest_completed_scan || null;

//   const latestRow = useMemo(() => {
//     if (!latestDashboardScan) return filteredRecords[0] || partScanRows[0] || null;

//     const payload = latestDashboardScan.payload || {};
//     const parts = safeArray(latestDashboardScan.parts || payload.parts);
//     const scans = flattenPartScans(parts);

//     return {
//       id: latestDashboardScan.scan_id,
//       scanId: latestDashboardScan.scan_id,
//       engineNo: latestDashboardScan.engine_no,
//       barcodeValue: latestDashboardScan.barcode_value,
//       stageNo: toStageLabel(selectedStage?.stage_no),
//       stageName: selectedStage?.stage_name || "-",
//       model:
//         latestDashboardScan.model_name ||
//         latestDashboardScan.model_code ||
//         "-",
//       result: normalizeResult(latestDashboardScan.result),
//       lineStatus: latestDashboardScan.line_status,
//       stageStatus: latestDashboardScan.line_status,
//       shiftNo: latestDashboardScan.shift_no,
//       completedAt: latestDashboardScan.completed_at,
//       completedAtDisplay: formatDateTime(latestDashboardScan.completed_at),
//       parts,
//       scans,
//       progress: getPartProgress(parts),
//       wrongAttempts: safeArray(latestDashboardScan.wrong_attempts),
//       partSummary: parts.length
//         ? parts
//             .map(
//               (part) =>
//                 `${displayValue(part?.part_no)}: ${Number(
//                   part?.scanned_qty || 0
//                 )}/${Number(part?.required_qty ?? part?.qty_required ?? 0)}`
//             )
//             .join(", ")
//         : "-",
//       barcodeSummary: scans.length
//         ? scans.map((scan) => scan.barcode).join(", ")
//         : "-",
//     };
//   }, [latestDashboardScan, filteredRecords, partScanRows, selectedStage]);

//   const summary = useMemo(() => {
//   const kpis = dashboardData?.kpis || {};

//   return {
//     total: Number(kpis.total_production || 0),
//     completedCount: Number(kpis.total_production || 0),
//     okCount: Number(kpis.ok || 0),
//     nokCount: Number(kpis.nok || 0),
//     wrongAttempts: Number(latestDashboardScan?.wrong_attempts_count || 0),
//     engineCount: Number(kpis.total_production || 0),
//     okPercent: Number(kpis.quality_percent || 0),
//     completionPercent: Number(kpis.current_engine_completion_percent || 0),
//     oeePercent: Number(dashboardData?.gauges?.first_pass_yield || 0),
//     reworkCount: Number(kpis.total_rework || 0),
//     inlineRework: Number(kpis.inline_rework || 0),
//     offlineRework: Number(kpis.offline_rework || 0),
//   };
// }, [dashboardData, latestDashboardScan]);

//   const currentEnginePartsText = useMemo(() => {
//     const parts = dashboardData?.current_engine_part_progress?.parts;
//     return formatPartsBeingScanned(parts);
//   }, [dashboardData]);

//   const stageInfo = {
//     stageNo: selectedStage?.stage_no
//       ? toStageLabel(selectedStage.stage_no)
//       : toStageLabel(stageFromQuery || stageId),
//     stageName: selectedStage?.stage_name || stageNameFromQuery || "Part Scan Stage",
//     stageType: selectedStage?.stage_type || "PART_SCAN",
//     lineName: selectedStage?.line_name || "ENGINE ASSEMBLY LINE 1",
//     operation: selectedStage?.operation_name || latestRow?.operation || "-",
//     engineNo: selectedStage?.engine_no || latestRow?.engineNo || "-",
//     model:
//       selectedStage?.model_name ||
//       selectedStage?.model_code ||
//       selectedStage?.model_sku ||
//       latestRow?.model ||
//       "-",
//     routeStepId: selectedStage?.route_step_id || routeStepId || "-",
//     status: normalizeResult(
//       selectedStage?.current_engine_status || selectedStage?.part_scan_status || "IN PROCESS"
//     ),
//     stageStatus:
//       selectedStage?.current_part_scan_line_status ||
//       selectedStage?.part_scan_line_status ||
//       latestRow?.stageStatus ||
//       latestRow?.lineStatus ||
//       "-",
//     partsBeingScanned: currentEnginePartsText,
//   };

//   const hourlyData = hourlyQuery.data || [];
//   const modelWiseProduction = modelWiseQuery.data || [];

//   const gaugeMetrics = {
//     availability: Number(dashboardData?.gauges?.completion || 0),
//     quality: Number(dashboardData?.gauges?.quality || 0),
//     oee: Number(dashboardData?.gauges?.first_pass_yield || 0),
//     performance: Number(dashboardData?.gauges?.completion || 0),
//   };

//   const updateFilter = (name, value) => {
//     setFilterInputs((prev) => ({ ...prev, [name]: value }));
//   };

//   const applyDashboardFilters = () => {
//     setFilters({ ...filterInputs });
//   };

//   const resetDashboardFilters = () => {
//     setFilterInputs(defaultDashboardFilters);
//     setFilters(defaultDashboardFilters);
//   };

//   const updateTableFilter = (name, value) => {
//     setTableFilters((prev) => ({ ...prev, [name]: value }));
//   };

//   return (
//     <div
//       className="stage-dashboard-root"
//       data-theme={theme}
//       style={{
//         minHeight: "100vh",
//         background: "var(--stage-page-bg)",
//         fontFamily: "Montserrat, Inter, Arial, sans-serif",
//         color: "var(--stage-text)",
//         padding: "8px 0 24px",
//         fontWeight: 400,
//         overflowX: "hidden",
//       }}
//     >
//       <style>
//         {`
//           @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap');

//           @keyframes fadeUp {
//             from { opacity: 0; transform: translateY(14px); }
//             to { opacity: 1; transform: translateY(0); }
//           }

//           @keyframes livePulse {
//             0% { box-shadow: 0 0 0 0 rgba(34,197,94,0.36); }
//             70% { box-shadow: 0 0 0 10px rgba(34,197,94,0); }
//             100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
//           }

//           @keyframes industrialSweep {
//             0% { transform: translateX(-120%); opacity: 0; }
//             20% { opacity: 0.55; }
//             100% { transform: translateX(120%); opacity: 0; }
//           }

//           .stage-dashboard-root[data-theme="dark"] {
//             --stage-page-bg: radial-gradient(circle at top left, rgba(30,199,241,0.10), transparent 30%), linear-gradient(135deg, #06111d 0%, #081827 52%, #07111d 100%);
//             --stage-card-bg: rgba(14, 33, 53, 0.94);
//             --stage-elevated: rgba(13, 33, 52, 0.92);
//             --stage-border: rgba(77, 125, 171, 0.34);
//             --stage-border-soft: rgba(77, 125, 171, 0.20);
//             --stage-text: #ecf7ff;
//             --stage-soft-text: #b8cbe0;
//             --stage-muted: #8ba5bc;
//             --stage-accent: #1ec7f1;
//             --stage-accent-soft: rgba(30,199,241,0.13);
//             --stage-accent-border: rgba(30,199,241,0.33);
//             --stage-card-shadow: 0 16px 34px rgba(0,0,0,0.22);
//             --stage-grid: rgba(173,199,224,0.13);
//             --stage-input-bg: rgba(8, 24, 39, 0.95);
//             --stage-filter-bg: rgba(8, 24, 39, 0.70);
//             --stage-table-head-bg: #081827;
//             --stage-table-row-hover: rgba(30,199,241,0.06);
//           }

//           .stage-dashboard-root[data-theme="light"] {
//             --stage-page-bg: linear-gradient(135deg, #f5f8fb 0%, #ffffff 52%, #edf4fa 100%);
//             --stage-card-bg: #ffffff;
//             --stage-elevated: #f6f9fc;
//             --stage-border: rgba(7,17,29,0.10);
//             --stage-border-soft: rgba(7,17,29,0.07);
//             --stage-text: #07111d;
//             --stage-soft-text: #39444d;
//             --stage-muted: #64748b;
//             --stage-accent: #0ea5e9;
//             --stage-accent-soft: rgba(14,165,233,0.10);
//             --stage-accent-border: rgba(14,165,233,0.25);
//             --stage-card-shadow: 0 14px 34px rgba(7,17,29,0.07);
//             --stage-grid: rgba(7,17,29,0.08);
//             --stage-input-bg: #ffffff;
//             --stage-filter-bg: #f6f9fc;
//             --stage-table-head-bg: #07111D;
//             --stage-table-row-hover: rgba(14,165,233,0.055);
//           }

//           .stage-dashboard-root * { box-sizing: border-box; }
//           .stage-dashboard-root .container-fluid { padding-left: 8px !important; padding-right: 8px !important; max-width: 100% !important; }
//           .stage-enter { animation: fadeUp 0.45s ease both; }
//           .stage-dashboard-root .mt-4 { margin-top: 12px !important; }
//           .stage-dashboard-root .g-3 { --bs-gutter-x: 10px; --bs-gutter-y: 10px; }
//           .stage-dashboard-root, .stage-dashboard-root * { font-family: 'Montserrat', 'Inter', Arial, sans-serif !important; }

//           .stage-hero {
//             background: linear-gradient(135deg, #07111d 0%, #0b2035 58%, rgba(30,199,241,0.44) 180%) !important;
//             border-radius: 8px !important;
//             box-shadow: var(--stage-card-shadow) !important;
//             border: 1px solid var(--stage-border) !important;
//             overflow: hidden;
//             position: relative;
//           }

//           .stage-hero::after {
//             content: "";
//             position: absolute;
//             top: 0;
//             bottom: 0;
//             width: 36%;
//             background: linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent);
//             animation: industrialSweep 5.5s ease-in-out infinite;
//             pointer-events: none;
//           }

//           .stage-square-button,
//           .stage-theme-button,
//           .stage-apply-button,
//           .stage-reset-button {
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             gap: 7px;
//             min-height: 38px;
//             border-radius: 6px;
//             border: 1px solid var(--stage-border);
//             background: var(--stage-elevated);
//             color: var(--stage-text);
//             font-size: 13px;
//             font-weight: 500;
//             cursor: pointer;
//             transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
//           }

//           .stage-square-button { width: 38px; min-width: 38px; padding: 0; color: #ffffff; background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.14); }
//           .stage-theme-button { padding: 0 12px; color: #ffffff; background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.14); }
//           .stage-apply-button { padding: 0 13px; background: #1ec7f1; color: #07111d; border-color: rgba(30,199,241,0.75); }
//           .stage-reset-button { padding: 0 13px; color: var(--stage-soft-text); }
//           .stage-square-button:hover, .stage-theme-button:hover, .stage-apply-button:hover, .stage-reset-button:hover { transform: translateY(-1px); }

//           .stage-mini-icon,
//           .stage-section-icon {
//             width: 30px;
//             height: 30px;
//             border-radius: 6px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             color: var(--stage-accent);
//             background: var(--stage-accent-soft);
//             border: 1px solid var(--stage-accent-border);
//           }

//           .stage-title-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
//           .stage-page-heading { margin: 0; font-size: 18px; font-weight: 500; color: #ffffff; line-height: 1; }
//           .stage-line-name { font-size: 14px; font-weight: 500; color: #8deaff; line-height: 1; }
//           .stage-no-chip { border-radius: 6px; padding: 5px 8px; background: rgba(30,199,241,0.14); border: 1px solid rgba(30,199,241,0.35); color: #dff8ff; font-size: 13px; font-weight: 500; line-height: 1; }
//           .stage-subtitle-name { color: rgba(255,255,255,0.76); font-size: 13px; font-weight: 400; }
//           .stage-live-badge, .stage-time-badge { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; border-radius: 6px; padding: 0 11px; font-size: 12px; font-weight: 500; color: #ffffff; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); }
//           .stage-live-badge::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; animation: livePulse 1.6s infinite; }
//           .stage-live-badge.is-error::before { background: #ef4444; }

//           .stage-info-strip, .stage-kpi-strip { display: grid; gap: 8px; width: 100%; align-items: stretch; }
//           .stage-info-strip { grid-template-columns: repeat(6, minmax(0, 1fr)); }
//           .stage-kpi-strip { grid-template-columns: repeat(5, minmax(0, 1fr)); }

//           .stage-info-card {
//             min-height: 86px;
//             height: auto;
//             background: rgba(255,255,255,0.08);
//             border: 1px solid rgba(255,255,255,0.13);
//             border-radius: 8px;
//             padding: 12px 13px;
//             display: flex;
//             flex-direction: column;
//             justify-content: flex-start;
//             overflow: visible;
//           }

//           .stage-info-label, .stage-kpi-label { font-size: 13px; font-weight: 500; color: var(--stage-muted); letter-spacing: 0.055em; text-transform: uppercase; line-height: 1.15; margin-bottom: 8px; }
//           .stage-info-value { font-size: 17px; font-weight: 500; color: #ffffff; line-height: 1.25; white-space: normal; overflow: visible; text-overflow: unset; word-break: break-word; overflow-wrap: anywhere; }
//           .stage-info-value.accent { color: #8deaff; font-weight: 600; }

//           .stage-kpi-card { min-height: 96px; height: 96px; background: var(--stage-elevated); border: 1px solid var(--stage-border); border-radius: 8px; padding: 12px 12px 10px 17px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; position: relative; box-shadow: var(--stage-card-shadow); }
//           .stage-kpi-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--kpi-accent); }
//           .stage-kpi-label { color: var(--kpi-accent); margin-bottom: 8px; }
//           .stage-kpi-value { font-size: 34px; font-weight: 500; color: var(--stage-text); line-height: 0.95; letter-spacing: -0.025em; }
//           .stage-kpi-unit { font-size: 16px; font-weight: 400; color: var(--stage-muted); margin-left: 4px; }
//           .stage-kpi-subtitle { margin-top: 7px; font-size: 11px; font-weight: 400; color: var(--stage-muted); line-height: 1.15; text-transform: uppercase; letter-spacing: 0.035em; }

//           .stage-input { width: 100%; border: 1px solid var(--stage-border); background: var(--stage-input-bg); border-radius: 6px; padding: 8px 10px; font-size: 13px; font-weight: 400; outline: none; color: var(--stage-text); min-height: 38px; }
//           .stage-input:focus { border-color: var(--stage-accent); box-shadow: 0 0 0 3px var(--stage-accent-soft); }
//           .stage-input option { background: var(--stage-card-bg); color: var(--stage-text); }
//           .stage-filter-label { display: block; font-size: 12px; font-weight: 500; color: var(--stage-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
//           .stage-filter-panel { background: var(--stage-filter-bg) !important; border-color: var(--stage-border) !important; }

//           .industrial-chart-card { overflow: hidden; }
//           .industrial-chart-body { position: relative; min-height: 250px; }
//           .industrial-svg-chart { width: 100%; height: 250px; display: block; }
//           .industrial-tooltip { position: absolute; right: 12px; top: 8px; z-index: 6; background: rgba(7,17,29,0.96); color: #fff; border-radius: 8px; padding: 10px 12px; min-width: 195px; box-shadow: 0 16px 30px rgba(7,17,29,0.25); border: 1px solid rgba(245,158,11,0.28); border-top: 3px solid #f59e0b; }
//           .industrial-tooltip-title { font-size: 14px; font-weight: 500; text-transform: uppercase; }
//           .industrial-tooltip-row { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.78); margin-top: 4px; }
//           .industrial-tooltip-row strong { font-weight: 500; color: #fff; }
//           .industrial-axis-label { font-size: 11px; font-weight: 400; fill: var(--stage-muted); }
//           .industrial-value-label { font-size: 12px; font-weight: 500; fill: var(--stage-text); }
//           .industrial-pareto-label { font-size: 11px; font-weight: 500; fill: #ef4444; }
//           .industrial-chart-message { font-size: 14px; font-weight: 400; fill: var(--stage-muted); }
//           .industrial-chart-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 4px; }
//           .industrial-legend-item { font-size: 12px; font-weight: 400; color: var(--stage-soft-text); line-height: 1; }
//           .industrial-legend-item span { display: inline-block; width: 12px; height: 12px; margin-right: 5px; vertical-align: -2px; border-radius: 3px; }

//           .stage-table-titlebar { padding: 14px 16px; background: linear-gradient(135deg, #07111d, #0e2135); color: #fff; border-bottom: 1px solid var(--stage-border); }
//           .stage-table-title { font-size: 17px; font-weight: 500; color: #fff; letter-spacing: 0.035em; }
//           .stage-table-subtitle { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.62); margin-top: 3px; }
//           .stage-table-count { font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.72); }

//           .stage-table thead th { position: sticky; top: 0; z-index: 3; background: var(--stage-table-head-bg) !important; color: #ffffff !important; font-size: 12px; font-weight: 500; letter-spacing: 0.055em; padding: 13px 12px !important; white-space: nowrap; border-color: rgba(255,255,255,0.08) !important; }
//           .stage-table tbody td { padding: 12px 12px !important; font-size: 13px; font-weight: 400; color: var(--stage-soft-text) !important; border-color: var(--stage-border-soft) !important; white-space: nowrap; vertical-align: middle; background: var(--stage-card-bg) !important; }
//           .stage-table tbody tr:hover td { background: var(--stage-table-row-hover) !important; }
//           .stage-table tbody td:nth-child(2), .stage-table tbody td:nth-child(6) { color: var(--stage-accent) !important; font-weight: 500 !important; }

//           .custom-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
//           .custom-scroll::-webkit-scrollbar-track { background: rgba(7,17,29,0.18); }
//           .custom-scroll::-webkit-scrollbar-thumb { background: rgba(173,199,224,0.55); border-radius: 999px; }

//           @media (max-width: 1500px) {
//             .stage-info-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
//             .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
//           }

//           @media (max-width: 900px) {
//             .stage-info-strip, .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
//           }

//           @media (max-width: 520px) {
//             .stage-info-strip, .stage-kpi-strip { grid-template-columns: 1fr; }
//           }

//           .stage-dashboard-root[data-theme="light"] .stage-topbar,
// .stage-dashboard-root[data-theme="light"] .stage-table-titlebar {
//   background: var(--stage-card-bg) !important;
//   color: var(--stage-text) !important;
//   border: 1px solid var(--stage-border) !important;
//   box-shadow: var(--stage-card-shadow) !important;
// }

// .stage-dashboard-root[data-theme="light"] .stage-page-heading,
// .stage-dashboard-root[data-theme="light"] .stage-line-name,
// .stage-dashboard-root[data-theme="light"] .stage-subtitle-name,
// .stage-dashboard-root[data-theme="light"] .stage-table-title {
//   color: var(--stage-text) !important;
// }

// .stage-dashboard-root[data-theme="light"] .stage-title-line span,
// .stage-dashboard-root[data-theme="light"] .stage-table-titlebar span {
//   color: var(--stage-muted) !important;
// }
//         `}
//       </style>

//       <div className="container-fluid">
//         <div className="stage-enter stage-hero">
//           <div
//             style={{
//               position: "absolute",
//               width: 280,
//               height: 280,
//               borderRadius: "50%",
//               right: -90,
//               top: -105,
//               background: "radial-gradient(circle, rgba(219,153,65,0.34), transparent 68%)",
//             }}
//           />

//           <div
//             className="d-flex justify-content-between align-items-center flex-wrap gap-2"
//             style={{
//               padding: "10px 14px",
//               borderBottom: "1px solid rgba(255,255,255,0.09)",
//               position: "relative",
//               zIndex: 2,
//             }}
//           >
//             <div className="d-flex align-items-center flex-wrap gap-2" style={{ minWidth: 0 }}>
//               <button type="button" className="stage-square-button" onClick={() => navigate(-1)}>
//                 <ArrowLeft size={17} strokeWidth={2.2} />
//               </button>
//               <span className="stage-mini-icon">
//                 <Gauge size={17} strokeWidth={2.2} />
//               </span>
//               <div style={{ minWidth: 0 }}>
//                 <div className="stage-title-line">
//                   <h1 className="stage-page-heading">Part Scan Stage Dashboard</h1>
//                   <span style={{ color: "#8deaff", fontWeight: 500 }}>|</span>
//                   <span className="stage-line-name">{stageInfo.lineName}</span>
//                   <span className="stage-no-chip">{stageInfo.stageNo}</span>
//                   <span className="stage-subtitle-name">{stageInfo.stageName}</span>
//                 </div>
//               </div>
//             </div>

//            <div className="d-flex align-items-center flex-wrap gap-2">


//   <select
//     value={selectedShift ?? ""}
//     onChange={(event) => {
//       const value = event.target.value;
//       const nextShift = value ? Number(value) : null;

//       // Main shift updates the complete dashboard and resets
//       // both chart-level shift filters to the same shift.
//       setSelectedShift(nextShift);
//       setHourlySelectedShift(nextShift);
//       setModelWiseSelectedShift(nextShift);
//     }}
//     disabled={!shiftRows.length || isLoading}
//     aria-label="Select dashboard shift"
//     title="Filter complete dashboard by shift"
//     style={{
//       minWidth: 180,
//       height: 38,
//       borderRadius: 6,
//       padding: "0 34px 0 12px",
//       fontSize: 12,
//       fontWeight: 600,
//       letterSpacing: "0.03em",
//       color: "#ffffff",
//       background: "rgba(255,255,255,0.08)",
//       border: "1px solid rgba(255,255,255,0.16)",
//       outline: "none",
//       cursor:
//         !shiftRows.length || isLoading
//           ? "not-allowed"
//           : "pointer",
//     }}
//   >
//     {!shiftRows.length && (
//       <option value="">
//         No shifts found
//       </option>
//     )}

//     {shiftRows.map((shift) => {
//       const shiftNo = Number(
//         firstValue(
//           shift.shift_no,
//           shift.shiftNo,
//           shift.no
//         )
//       );

//       const shiftName =
//         shift.shift_name ||
//         shift.shiftName ||
//         `Shift ${shiftNo}`;

//       const isCurrent =
//         Number(currentShiftNo) === shiftNo;

//       return (
//         <option
//           key={shiftNo}
//           value={shiftNo}
//           style={{
//             color: "#07111d",
//             background: "#ffffff",
//           }}
//         >
//           {isCurrent
//             ? `${shiftName} (Current)`
//             : shiftName}
//         </option>
//       );
//     })}
//   </select>

//   <span className="stage-time-badge">
//     {currentTime}
//   </span>
//               <button type="button" className="stage-theme-button" onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}>
//                 {theme === "dark" ? <Moon size={14} strokeWidth={2.1} /> : <Sun size={14} strokeWidth={2.1} />}
//                 {theme === "dark" ? "Dark Mode" : "Light Mode"}
//               </button>
//             </div>
//           </div>

//           <div style={{ padding: "12px 14px 14px", position: "relative", zIndex: 2 }}>
//             <div className="stage-info-strip">
//               <InfoTile label="Live Engine" value={stageInfo.engineNo} status={stageInfo.status} />
//               <InfoTile label="Operation" value={stageInfo.operation} />
//               <InfoTile label="Model" value={stageInfo.model} />
              
//               <InfoTile label="Stage Status" value={stageInfo.stageStatus} />
//               <InfoTile label="Parts Being Scanned" value={stageInfo.partsBeingScanned} />
//             </div>
//           </div>
//         </div>

//         {apiError && (
//           <div
//             className="stage-enter mt-3"
//             style={{
//               borderRadius: 16,
//               padding: "11px 14px",
//               background: "rgba(229,57,53,0.09)",
//               color: "#b3201d",
//               border: "1px solid rgba(229,57,53,0.20)",
//               fontSize: 13,
//               fontWeight: 500,
//             }}
//           >
//             API data not loaded yet: {apiError}
//           </div>
//         )}

//  <div className="stage-enter mt-4">
//   <div className="stage-kpi-strip">

//     <MetricCard
//       title="Total Production"
//       value={summary.total}
//       subtitle="Total completed engines"
//       accent={brand.gold}
//       dark
//     />

//     <MetricCard
//       title="Ok"
//       value={summary.okCount}
//       subtitle="OK scan records"
//       accent={brand.green}
//       dark
//     />
//     <MetricCard
//       title="Not OK"
//       value={summary.nokCount}
//       subtitle="Failed part scan records"
//       accent={brand.danger}
//       dark
//     />
//     <MetricCard
//       title="Wrong Attempts"
//       value={summary.wrongAttempts}
//       subtitle="From payload.wrong_attempts"
//       accent={brand.red}
//       dark
//     />
//   <MetricCard
//   title="Rework (Inline/Offline)"
//   value={
//     <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
//       <span>
//         {summary.inlineRework}
//         <span
//           style={{
//             fontSize: 11,
//             fontWeight: 600,
//             color: brand.gray,
//             marginLeft: 4,
//             textTransform: "uppercase",
//             letterSpacing: "0.04em",
//           }}
//         >
//           IN
//         </span>
//       </span>
//       <span>
//         {summary.offlineRework}
//         <span
//           style={{
//             fontSize: 11,
//             fontWeight: 600,
//             color: brand.gray,
//             marginLeft: 4,
//             textTransform: "uppercase",
//             letterSpacing: "0.04em",
//           }}
//         >
//           OFF
//         </span>
//       </span>
//     </div>
//   }
//   subtitle="Inline / Offline rework records"
//   accent={brand.blue}
//   dark
// />

//   </div>
// </div>
//      <div className="row g-3 mt-1 align-items-stretch">
//   <div className="col-12 col-xl-6 stage-enter">
// <HourlyPartScanChart
//   data={hourlyData}
//   isLoading={hourlyQuery.isLoading || hourlyQuery.isFetching}
//   error={hourlyQuery.error?.message || ""}
//   selectedShift={hourlySelectedShift}
//   setSelectedShift={setHourlySelectedShift}
//   shiftsApiData={shiftsApiData}
//   currentShiftNo={currentShiftNo}
// />
//   </div>

//   <div className="col-12 col-xl-6 stage-enter">
// <ModelWiseProductionCard
//   data={modelWiseProduction}
//   selectedShift={modelWiseSelectedShift}
//   setSelectedShift={setModelWiseSelectedShift}
//   shiftsApiData={shiftsApiData}
//   currentShiftNo={currentShiftNo}
//   isLoading={modelWiseQuery.isLoading || modelWiseQuery.isFetching}
//   error={modelWiseQuery.error?.message || ""}
// />
//   </div>
// </div>

//         <div className="stage-enter mt-4">
//           <PartScanRecordsTable
//             records={tableRecords}
//             tableFilters={tableFilters}
//             onTableFilterChange={updateTableFilter}
//             resultOptions={resultOptions}
//             stageStatusOptions={stageStatusOptions}
//             shiftsApiData={shiftsApiData}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PartScanStageDashboard;



import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import API_BASE_URL from "../../config";
import { Activity, ArrowLeft, BarChart3, Filter, Gauge, Moon, RotateCcw, Sun } from "lucide-react";

const PART_SCAN_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/part-scan`;
const PART_SCAN_RESULTS_FILTER_API = `${API_BASE_URL}/api/part-scan-results/filter`;
const SHIFTS_API = `${API_BASE_URL}/api/shifts`;

const fetchApiJson = async (url, fallbackMessage) => {
  const response = await fetch(url);
  const result = await response.json();

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || fallbackMessage);
  }

  return result;
};

const brand = {
  dark: "#07111D",
  navy: "#0e2135",
  slate: "#39444D",
  gray: "#7a8aa0",
  light: "#eaf0f6",
  gold: "#f59e0b",
  red: "#f97316",
  white: "#ffffff",
  green: "#22c55e",
  danger: "#ef4444",
  amber: "#f59e0b",
  blue: "#1ec7f1",
  bypass: "#7c3aed",
};

const todayInput = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const daysAgoInput = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dateInputFromDate(d);
};

const dateInputFromDate = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return todayInput();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getStartDateTime = (date) => {
  if (!date) return "";
  return `${date} 00:00:00`;
};

const getEndDateTime = (date) => {
  if (!date) return "";
  return `${date} 23:59:59.999`;
};

const formatTime = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";

  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const displayValue = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
};

const normalizeStageNo = (value) => {
  if (value === null || value === undefined || value === "") return "";
  return String(value).replace(/^ST-/i, "").trim();
};

const toStageLabel = (value) => {
  const raw = normalizeStageNo(value);
  return raw ? `ST-${raw}` : "ST-NA";
};

const normalizeResult = (value) => {
  const result = String(value || "").trim().toUpperCase();

  if (["OK", "PASS", "PASSED", "COMPLETE", "COMPLETED"].includes(result)) return "OK";
  if (["NOK", "NOT OK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(result)) return "NOK";
  if (["RUNNING", "INPROCESS", "IN PROCESS", "IN-PROCESS", "PROCESSING"].includes(result)) return "IN PROCESS";
  if (["BYPASS", "BYPASSED"].includes(result)) return "BYPASS";
  if (!result) return "-";

  return result;
};

const normalizeLineStatus = (value) => {
  const status = String(value || "").trim().toUpperCase();
  if (!status) return "-";
  return status;
};




const safeArray = (value) => {
  return Array.isArray(value) ? value : [];
};



const getScannedQty = (part) => {
  const savedQty = Number(
    part?.scanned_qty ??
    part?.scannedQty ??
    0
  );

  const scansCount = safeArray(
    part?.scans
  ).length;

  return Math.max(
    savedQty,
    scansCount
  );
};


const getRequiredQty = (part) => {
  const candidates = [
    part?.required_qty,
    part?.qty_required,
    part?.requiredQty,
    part?.qtyRequired,
    part?.quantity_required,
  ];

  for (const value of candidates) {
    const qty = Number(value);

    if (Number.isFinite(qty) && qty > 0) {
      return qty;
    }
  }

  // Fallback only when required quantity is missing.
  // Never show something like 1/0 when a scan exists.
  return getScannedQty(part);
};

const firstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== "");


const safeJson = (value) => {
  if (!value) return null;
  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const normalizeStageFlowResponse = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.stages)) return payload.stages;
  if (Array.isArray(payload?.data?.stages)) return payload.data.stages;
  if (payload && typeof payload === "object" && payload.stage_id) return [payload];
  return [];
};

const findSelectedStage = ({ stages, stageId, routeStepId, lineId, stageNo }) => {
  if (!stages.length) return null;

  const selectedStageNo = normalizeStageNo(stageNo || stageId);

  const byRouteStep = routeStepId
    ? stages.find((stage) => String(stage.route_step_id || "") === String(routeStepId))
    : null;
  if (byRouteStep) return byRouteStep;

  const byStageId = stageId
    ? stages.find((stage) => String(stage.stage_id || "") === String(stageId))
    : null;
  if (byStageId) return byStageId;

  const byStageNo = selectedStageNo
    ? stages.find((stage) => normalizeStageNo(stage.stage_no) === selectedStageNo)
    : null;
  if (byStageNo) return byStageNo;

  const byLine = lineId
    ? stages.find((stage) => String(stage.line_id || "") === String(lineId))
    : null;
  if (byLine) return byLine;

  return stages[0];
};

const getStatusStyle = (status) => {
  const value = String(status || "").toUpperCase();

  if (["OK", "PASS", "RUNNING", "AUTO", "CONNECTED", "COMPLETED"].includes(value)) {
    return {
      bg: "rgba(33,195,107,0.12)",
      color: "#087b3d",
      border: "rgba(33,195,107,0.42)",
    };
  }

  if (["NOK", "FAIL", "ALARM", "NOT OK", "DISCONNECTED"].includes(value)) {
    return {
      bg: "rgba(229,57,53,0.12)",
      color: "#b3201d",
      border: "rgba(229,57,53,0.42)",
    };
  }

if (["BYPASS", "WARNING", "MANUAL", "IN PROCESS", "INTERLOCK", "INTERLOCKED"].includes(value)) {
  return {
    bg: "rgba(247,183,49,0.16)",
    color: "#9a5c00",
    border: "rgba(247,183,49,0.48)",
  };
}

if (["UNCONFIGURED"].includes(value)) {
  return {
    bg: "rgba(93,93,93,0.10)",
    color: brand.slate,
    border: "rgba(93,93,93,0.22)",
  };
}

  return {
    bg: "rgba(93,93,93,0.10)",
    color: brand.slate,
    border: "rgba(93,93,93,0.22)",
  };
};

const StatusPill = ({ status, compact = false }) => {
  const style = getStatusStyle(status);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: compact ? 72 : 94,
        padding: compact ? "5px 9px" : "6px 12px",
        borderRadius: 999,
        fontSize: compact ? 11 : 12,
        fontWeight: 500,
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}
    >
      {displayValue(status)}
    </span>
  );
};

const SectionCard = ({ children, className = "", style = {} }) => (
  <div
    className={`stage-section-card ${className}`}
    style={{
      background: "var(--stage-card-bg)",
      borderRadius: 8,
      border: "1px solid var(--stage-border)",
      borderTop: "4px solid var(--stage-accent)",
      boxShadow: "var(--stage-card-shadow)",
      color: "var(--stage-text)",
      position: "relative",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

const SectionTitle = ({ title, subtitle, right, icon: Icon = BarChart3 }) => (
  <div className="stage-section-title d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
    <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
      {Icon && (
        <span className="stage-section-icon">
          <Icon size={18} strokeWidth={2.2} />
        </span>
      )}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 17,
            fontWeight: 500,
            color: "var(--stage-text)",
            letterSpacing: "0.035em",
            textTransform: "uppercase",
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>

        {subtitle && (
          <div
            style={{
              fontSize: 12,
              fontWeight: 400,
              color: "var(--stage-muted)",
              marginTop: 3,
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>

    {right}
  </div>
);

const MetricCard = ({ title, value, unit, subtitle, accent = brand.gold, dark = false }) => (
  <div
    className="stage-kpi-card"
    style={{
      "--kpi-accent": accent,
    }}
  >
    <div className="stage-kpi-label">{title}</div>
    <div>
      <span className="stage-kpi-value">{displayValue(value)}</span>
      {unit && <span className="stage-kpi-unit">{unit}</span>}
    </div>
    {subtitle && <div className="stage-kpi-subtitle">{subtitle}</div>}
  </div>
);

const InfoTile = ({ label, value, status }) => (
  <div className="stage-info-card">
    <div className="stage-info-label">{label}</div>
    <div className={`stage-info-value ${label === "Live Engine" ? "accent" : ""}`}>
      {displayValue(value)}
    </div>
    {status && (
      <div className="mt-2">
        <StatusPill status={status} compact />
      </div>
    )}
  </div>
);

const flattenPartScans = (parts) => {
  return safeArray(parts).flatMap((part) =>
    safeArray(part?.scans).map((scan) => ({
      partNo: part?.part_no || "-",
      requiredQty: Number(part?.required_qty || 0),
      scannedQty: Number(part?.scanned_qty || 0),
      barcode: scan?.barcode || "-",
      result: normalizeResult(scan?.result),
      regex: scan?.regex || "-",
      timestamp: scan?.timestamp || null,
    }))
  );
};

const getPartProgress = (parts) => {
  const totalRequired = safeArray(parts).reduce(
    (sum, part) => sum + getRequiredQty(part),
    0
  );

  const totalScanned = safeArray(parts).reduce(
    (sum, part) => sum + getScannedQty(part),
    0
  );

  const percent = totalRequired > 0 ? Math.min(100, (totalScanned / totalRequired) * 100) : 0;

  return {
    totalRequired,
    totalScanned,
    percent,
  };
};


const getPartDisplayName = (part) => {
  return (
    part?.part_no ||
    part?.part_code ||
    part?.part_number ||
    part?.part_name ||
    part?.name ||
    part?.part_master?.part_no ||
    part?.part_master?.part_code ||
    part?.part_master?.part_number ||
    part?.part_master?.part_name ||
    part?.part_master?.name ||
    "-"
  );
};

const formatPartsBeingScanned = (parts) => {
  const list = safeArray(parts);

  if (!list.length) return "No parts configured";

  return list
    .map((part) => {
      const partNo = getPartDisplayName(part);

     const scannedQty = getScannedQty(part);

     const requiredQty = getRequiredQty(part);

      if (requiredQty > 0) {
        return `${partNo} (${scannedQty}/${requiredQty})`;
      }

      return partNo;
    })
    .join(", ");
};

const getPartsFromCandidate = (candidate) => {
  if (!candidate) return [];
  const parsed = safeJson(candidate) || candidate;

  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed?.parts)) return parsed.parts;
  if (Array.isArray(parsed?.payload?.parts)) return parsed.payload.parts;
  if (Array.isArray(parsed?.current_parts)) return parsed.current_parts;
  if (Array.isArray(parsed?.part_requirements)) return parsed.part_requirements;

  return [];
};

const buildPartScanRows = (stage) => {
  const records = safeArray(stage?.part_scan_records);

  return records
    .map((record, index) => {
      const payload = safeJson(record?.payload) || {};
      const isRework =
  payload?.is_rework === true ||
  payload?.rework?.is_rework === true;
      const parts = safeArray(payload?.parts);
      const scans = flattenPartScans(parts);
      const progress = getPartProgress(parts);

      const eventTsValue =
        record?.event_ts ||
        record?.created_at ||
        payload?.completed_at ||
        record?.completed_at;

      const eventDate = eventTsValue ? new Date(eventTsValue) : new Date();
      const completedAt = payload?.completed_at || record?.event_ts || record?.created_at;

      const payloadResult = payload?.result || record?.result;
      const normalizedResult = normalizeResult(payloadResult);

      const rawReworkValue =
  record?.is_rework ??
  payload?.is_rework ??
  payload?.rework?.is_rework ??
  false;



      const engineNo =
        record?.vin_no ||
        payload?.vin ||
        record?.barcode_value ||
        stage?.engine_no ||
        "-";

      return {
        id: record?.scan_id || `${engineNo}-${index}`,
        scanId: record?.scan_id || "-",
        engineNo,
        barcodeValue: record?.barcode_value || payload?.barcode_value || "-",
        stageNo: toStageLabel(record?.stage_no || stage?.stage_no || payload?.stage_no),
        stageName:
          record?.stage_name ||
          record?.stage_code ||
          payload?.stage_name ||
          payload?.stage_code ||
          stage?.stage_name ||
          "-",
        model:
          record?.model_name ||
          record?.model_code ||
          record?.model_sku ||
          stage?.model_name ||
          stage?.model_code ||
          stage?.model_sku ||
          "-",
        operation: record?.operation_name || stage?.operation_name || "-",
        routeStepId: record?.route_step_id || payload?.route_step_id || stage?.route_step_id || "-",
        result: normalizedResult,
        rawResult: payloadResult || "-",
       rework: isRework ? "YES" : "NO",
        lineStatus: normalizeLineStatus(record?.line_status),
        stageStatus: normalizeLineStatus(record?.line_status),
        reason: record?.reason || "-",
        shiftNo:
  record?.shift_no ??
  record?.shiftNo ??
  "-",

shiftName:
  record?.shift_name ||
  record?.shiftName ||
  (record?.shift_no
    ? `Shift ${record.shift_no}`
    : "-"),
        eventDate: dateInputFromDate(eventDate),
        eventTime: formatTime(eventDate),
        eventTs: eventDate.getTime(),
        eventDateTime: formatDateTime(eventTsValue),
        completedAt,
        completedAtDisplay: formatDateTime(completedAt),
        parts,
        scans,
        progress,
        wrongAttempts: safeArray(payload?.wrong_attempts),
        partSummary: parts.length
  ? parts
      .map((part) => {
        const scannedQty =
          getScannedQty(part);

       const requiredQty = getRequiredQty(part);

        return `${displayValue(
          part?.part_no
        )}: ${scannedQty}/${requiredQty}`;
      })
      .join(", ")
  : "-",
        barcodeSummary: scans.length ? scans.map((scan) => scan.barcode).join(", ") : "-",
      };
    })
    .sort((a, b) => b.eventTs - a.eventTs);
};

const buildHourlyPartScanData = (records) => {
  const groups = {};

  records.forEach((record) => {
    const hour = String(record.eventTime || "").slice(0, 2);
    if (!hour || hour === "--") return;

    const nextHour = String(Number(hour) + 1).padStart(2, "0");
    const label = `${hour}-${nextHour}`;

    if (!groups[label]) {
      groups[label] = {
        hour: label,
        actual: 0,
        ok: 0,
        nok: 0,
      };
    }

    groups[label].actual += 1;

    if (record.result === "OK") groups[label].ok += 1;
    if (record.result === "NOK") groups[label].nok += 1;
  });

  return Object.values(groups).sort((a, b) => String(a.hour).localeCompare(String(b.hour)));
};

const ProgressBar = ({ value, height = 12 }) => {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      style={{
        height,
        borderRadius: 999,
        background: "rgba(7,17,29,0.08)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${safeValue}%`,
          height: "100%",
          borderRadius: 999,
          background:
            safeValue >= 100
              ? `linear-gradient(90deg, ${brand.green}, ${brand.gold})`
              : `linear-gradient(90deg, ${brand.amber}, ${brand.red})`,
          transition: "width 0.3s ease",
        }}
      />
    </div>
  );
};


const GaugeCard = ({ title, value, accent = brand.gold }) => {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      style={{
        borderRadius: 20,
        padding: "16px 14px",
        background: "linear-gradient(180deg, #ffffff 0%, #fbfaf7 100%)",
        border: "1px solid rgba(7,17,29,0.07)",
        boxShadow: "0 12px 28px rgba(7,17,29,0.06)",
        minHeight: 162,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 98,
          height: 98,
          borderRadius: "50%",
          background: `conic-gradient(${accent} ${safeValue * 3.6}deg, rgba(7,17,29,0.09) 0deg)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 12px 28px ${accent}30`,
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: "50%",
            background: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            border: "1px solid rgba(7,17,29,0.05)",
          }}
        >
          <div style={{ fontSize: 21, fontWeight: 900, color: brand.dark, lineHeight: 1 }}>
            {safeValue}%
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          fontSize: 12,
          fontWeight: 800,
          color: brand.slate,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          textAlign: "center",
        }}
      >
        {title}
      </div>
    </div>
  );
};

const GaugePanel = ({ metrics }) => (
  <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
    <SectionTitle
      title="Line Performance Gauges"
      subtitle="Static values for now. Replace with API values later."
      right={<StatusPill status={`${metrics.oee}% OEE`} />}
    />

    <div className="row g-3">
      <div className="col-6">
        <GaugeCard title="Availability" value={metrics.availability} accent={brand.blue} />
      </div>
      <div className="col-6">
        <GaugeCard title="Quality" value={metrics.quality} accent={brand.green} />
      </div>
      <div className="col-6">
        <GaugeCard title="OEE" value={metrics.oee} accent={brand.gold} />
      </div>
      <div className="col-6">
        <GaugeCard title="Performance" value={metrics.performance} accent={brand.red} />
      </div>
    </div>
  </SectionCard>
);

const PartProgressCard = ({ title, row, currentEngine }) => {
  const parts = safeArray(row?.parts);
  const progress = row?.progress || { totalRequired: 0, totalScanned: 0, percent: 0 };

  return (
    <SectionCard style={{ padding: 18, minHeight: 350 }}>
      <SectionTitle
        title={title}
        subtitle={
          row
            ? `Engine ${row.engineNo} | Required ${progress.totalRequired} | Scanned ${progress.totalScanned}`
            : `Engine ${displayValue(currentEngine)} has no completed part scan yet.`
        }
        right={row ? <StatusPill status={row.result} /> : <StatusPill status="IN PROCESS" />}
      />

      {row ? (
        <>
          <div className="mb-3">
            <div className="d-flex justify-content-between mb-2">
              <span style={{ fontSize: 12, fontWeight: 700, color: brand.gray }}>Part completion</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: brand.dark }}>
                {progress.percent.toFixed(0)}%
              </span>
            </div>
            <ProgressBar value={progress.percent} height={14} />
          </div>

          <div className="d-flex flex-column gap-2">
            {parts.length === 0 ? (
              <div
                style={{
                  padding: 15,
                  borderRadius: 16,
                  background: "rgba(7,17,29,0.04)",
                  color: brand.gray,
                  fontSize: 13,
                  fontWeight: 600,
                  textAlign: "center",
                }}
              >
                No part payload found for this engine.
              </div>
            ) : (
              parts.map((part, index) => {
                const requiredQty = getRequiredQty(part);
const scannedQty = getScannedQty(part);
                const percent = requiredQty > 0 ? Math.min(100, (scannedQty / requiredQty) * 100) : 0;
                const scans = safeArray(part?.scans);

                return (
                  <div
                    key={`${part?.part_no}-${index}`}
                    style={{
                      borderRadius: 17,
                      padding: "13px 14px",
                      border: "1px solid rgba(7,17,29,0.08)",
                      background: percent >= 100 ? "rgba(33,195,107,0.07)" : "rgba(247,183,49,0.10)",
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: brand.dark }}>
                          Part {displayValue(part?.part_no)}
                        </div>
                        <div className="industrial-legend-item">
                          Scanned {scannedQty} / Required {requiredQty}
                        </div>
                      </div>

                      <StatusPill status={percent >= 100 ? "OK" : "IN PROCESS"} compact />
                    </div>

                    <div className="mt-2">
                      <ProgressBar value={percent} height={9} />
                    </div>

                    <div className="mt-2 d-flex flex-column gap-1">
                      {scans.length === 0 ? (
                        <div className="industrial-legend-item">
                          Barcode not scanned yet
                        </div>
                      ) : (
                        scans.map((scan, scanIndex) => (
                          <div
                            key={`${scan?.barcode}-${scanIndex}`}
                            className="d-flex justify-content-between gap-2 flex-wrap"
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: brand.slate,
                            }}
                          >
                            <span>{displayValue(scan?.barcode)}</span>
                            <StatusPill status={normalizeResult(scan?.result)} compact />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div
          style={{
            borderRadius: 18,
            padding: 22,
            background: "rgba(247,183,49,0.10)",
            border: "1px solid rgba(247,183,49,0.28)",
            color: "#9a5c00",
            fontSize: 14,
            fontWeight: 700,
            lineHeight: 1.6,
          }}
        >
          Current engine is still in process. Once the parts are scanned and saved in
          <strong> t_part_scan</strong>, this section will show L/R part progress, scanned
          barcodes, pass/fail result, and completion time.
        </div>
      )}
    </SectionCard>
  );
};


function getShiftRows(payload) {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data || payload?.shifts || payload?.rows || [];

  return Array.isArray(rows) ? rows : [];
}



const buildShiftHourBuckets = (shift) => {
  if (!shift?.shift_start_time || !shift?.shift_end_time) {
    return [];
  }

  const toMinutes = (timeValue) => {
    const [hours = 0, minutes = 0] = String(timeValue)
      .split(":")
      .map(Number);

    return hours * 60 + minutes;
  };

  const startMinutes = toMinutes(shift.shift_start_time);
  const endMinutes = toMinutes(shift.shift_end_time);

  const startHour = Math.floor(startMinutes / 60);
  const rawEndHour = Math.ceil(endMinutes / 60);

  // Handles overnight shifts (e.g. 22:00 - 06:00) by wrapping past midnight.
  const totalHours = ((rawEndHour - startHour + 24) % 24) || 24;

  const buckets = [];

  for (let i = 0; i < totalHours; i++) {
    const bucketStart = (startHour + i) % 24;
    const bucketEnd = (bucketStart + 1) % 24;
    const label = `${String(bucketStart).padStart(2, "0")}-${String(bucketEnd).padStart(2, "0")}`;

    buckets.push({
      hour: label,
      actual: 0,
      ok: 0,
      nok: 0,
    });
  }

  return buckets;
};

const HourlyPartScanChart = ({
  data,
  isLoading = false,
  error = "",
  selectedShift,
  setSelectedShift,
  shiftsApiData,
  currentShiftNo,
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const shiftRows = getShiftRows(shiftsApiData);

const selectedShiftDetails = useMemo(() => {
  return shiftRows.find((shift) => {
    const shiftNo = Number(
      firstValue(
        shift.shift_no,
        shift.shiftNo,
        shift.no
      )
    );

    return shiftNo === Number(selectedShift);
  });
}, [shiftRows, selectedShift]);

// const chartData = useMemo(() => {
//   const apiRows = safeArray(data);

//   if (apiRows.length > 0) {
//     return apiRows;
//   }

//   return buildShiftHourBuckets(
//     selectedShiftDetails
//   );
// }, [data, selectedShiftDetails]);

const chartData = useMemo(() => {
  const buckets = buildShiftHourBuckets(selectedShiftDetails);
  const apiRows = safeArray(data);

  if (!buckets.length) {
    return apiRows;
  }

  const apiHourlyMap = new Map(apiRows.map((item) => [item.hour, item]));

  return buckets.map((bucket) => {
    const apiItem = apiHourlyMap.get(bucket.hour);

    return {
      hour: bucket.hour,
      actual: Number(apiItem?.actual ?? apiItem?.total ?? 0),
      ok: Number(apiItem?.ok || 0),
      nok: Number(apiItem?.nok || 0),
    };
  });
}, [data, selectedShiftDetails]);

  const max = Math.max(
    ...chartData.flatMap((x) => [x.actual, x.ok, x.nok]).map(Number),
    1
  );

  const hovered = hoverIndex !== null ? chartData[hoverIndex] : null;

  const chartWidth = 760;
const chartLeft = 45;
const chartRight = 45;

const usableWidth =
  chartWidth - chartLeft - chartRight;

const groupWidth =
  chartData.length > 0
    ? usableWidth / chartData.length
    : usableWidth;

  return (
    <SectionCard
      className="industrial-chart-card"
      style={{ padding: 12, height: 375, minHeight: 375 }}
    >
      <SectionTitle
        title="Hourly Part Scan Output"
        subtitle="Hourly completed engines from part scan records."
        icon={BarChart3}
        right={
          <select
            value={selectedShift || ""}
            onChange={(e) =>
              setSelectedShift(e.target.value ? Number(e.target.value) : null)
            }
            style={{
              minWidth: 170,
              height: 34,
              borderRadius: 6,
              padding: "0 10px",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: "var(--stage-text)",
              background: "var(--stage-elevated)",
              border: "1px solid var(--stage-border)",
              outline: "none",
              cursor: "pointer",
            }}
          >
            {shiftRows.length ? (
              shiftRows.map((shift) => {
                const shiftNo = Number(
                  firstValue(shift.shift_no, shift.shiftNo, shift.no)
                );

                const shiftName =
                  shift.shift_name || shift.shiftName || `Shift ${shiftNo}`;

                const isCurrentShift = Number(currentShiftNo) === shiftNo;

                return (
                  <option key={shiftNo} value={shiftNo}>
                    {isCurrentShift
                      ? `${shiftName} (Current Shift)`
                      : shiftName}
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

      <div style={{ position: "relative" }} onMouseLeave={() => setHoverIndex(null)}>
        {hovered && (
          <div
            style={{
              position: "absolute",
              right: 14,
              top: 8,
              zIndex: 5,
              background: "rgba(7,17,29,0.94)",
              color: "#ffffff",
              borderRadius: 14,
              padding: "10px 12px",
              minWidth: 190,
              boxShadow: "0 16px 30px rgba(7,17,29,0.2)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800 }}>{hovered.hour}</div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(255,255,255,0.75)",
                marginTop: 4,
              }}
            >
              Actual: {hovered.actual}
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(255,255,255,0.75)",
              }}
            >
              OK: {hovered.ok} | NOK: {hovered.nok}
            </div>
          </div>
        )}

        <svg viewBox="0 0 760 250" className="industrial-svg-chart">
          {[0, 1, 2, 3, 4].map((n) => (
            <line
              key={n}
              x1={chartLeft}
              y1={30 + n * 42}
              x2={chartWidth - chartRight}
              y2={30 + n * 42}
              stroke="var(--stage-grid)"
            />
          ))}

          {isLoading ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              style={{ fontSize: 14, fontWeight: 700, fill: brand.gray }}
            >
              Loading hourly production...
            </text>
          ) : error ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              style={{ fontSize: 14, fontWeight: 700, fill: brand.danger }}
            >
              {error}
            </text>
          ) : chartData.length === 0 ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              style={{ fontSize: 14, fontWeight: 700, fill: brand.gray }}
            >
              No hourly production data available
            </text>
          ) : (
            chartData.map((item, index) => {
              const groupX =
  chartLeft +
  index * groupWidth +
  groupWidth / 2;
              const baseY = 198;

              const bars = [
                { key: "actual", color: brand.gold },
                { key: "ok", color: brand.green },
                { key: "nok", color: brand.danger },
              ];

              return (
                <g
                  key={`${item.hour}-${index}`}
                  onMouseEnter={() => setHoverIndex(index)}
                >
                  <rect
  x={groupX - groupWidth / 2}
  y="22"
  width={groupWidth}
  height="186"
  fill="transparent"
/>

                  {bars.map((bar, i) => {
                    const value = Number(item[bar.key] || 0);
                    const h = (value / max) * 145;

                    return (
                      <rect
                        key={bar.key}
                       x={groupX - 21 + i * 18}
                        y={baseY - h}
                        width="12"
                        height={h}
                        rx="6"
                        fill={bar.color}
                      />
                    );
                  })}

                  <text
                    x={groupX}
                    y="226"
                    textAnchor="middle"
                    className="industrial-axis-label"
                  >
                    {item.hour}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-3">
        {[
          ["Actual", brand.gold],
          ["OK", brand.green],
          ["NOK", brand.danger],
        ].map(([label, color]) => (
          <div key={label} className="industrial-legend-item">
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 3,
                background: color,
                marginRight: 6,
              }}
            />
            {label}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

const ScanDetailsCard = ({ row }) => (
  <SectionCard
    style={{
      padding: 18,
      background: `linear-gradient(135deg, ${brand.dark} 0%, #121f2d 58%, ${brand.gold} 180%)`,
      color: "#ffffff",
      border: "1px solid rgba(255,255,255,0.10)",
      minHeight: 330,
      overflow: "hidden",
      position: "relative",
    }}
  >
    <div
      style={{
        position: "absolute",
        width: 190,
        height: 190,
        borderRadius: "50%",
        right: -70,
        top: -70,
        background: "radial-gradient(circle, rgba(219,153,65,0.28), transparent 70%)",
        pointerEvents: "none",
      }}
    />

    <div style={{ position: "relative", zIndex: 2 }}>
      <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>
        Latest Completed Part Scan
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.64)", marginBottom: 16 }}>
        Last saved engine scan from part scan table.
      </div>

      {row ? (
        <>
          <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.1 }}>
            {row.engineNo}
          </div>

          <div className="mt-2">
            <StatusPill status={row.result} />
          </div>

          <div className="row g-2 mt-3">
            {[
              ["Barcode Value", row.barcodeValue],
              ["Stage Status", row.stageStatus || row.lineStatus],
              ["Shift", row.shiftNo],
              ["Completed At", row.completedAtDisplay],
              ["Parts", row.partSummary],
              ["Wrong Attempts", row.wrongAttempts.length],
            ].map(([label, value]) => (
              <div className="col-12" key={label}>
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.10)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.56)",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff", marginTop: 3 }}>
                    {displayValue(value)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div
          style={{
            padding: 18,
            borderRadius: 16,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.10)",
            color: "rgba(255,255,255,0.78)",
            fontWeight: 600,
          }}
        >
          No completed part scan record found for this stage.
        </div>
      )}
    </div>
  </SectionCard>
);

const PartScanRecordsTable = ({
  records,
  tableFilters,
  onTableFilterChange,
  resultOptions,
  stageStatusOptions,
  shiftsApiData,
}) => {
  const shiftRows = getShiftRows(shiftsApiData);

  return (
  <SectionCard style={{ overflow: "hidden" }}>
    <div className="stage-table-titlebar d-flex justify-content-between align-items-center flex-wrap gap-2">
      <div>
        <div className="stage-table-title">All Part Scan Records on This Stage</div>
        <div className="stage-table-subtitle">
          Engine, scanned barcodes, part quantity, stage status, shift and final result.
        </div>
      </div>

      <div className="stage-table-count">
        Records: {records.length}
      </div>
    </div>

    <div className="stage-filter-panel" style={{ padding: 12, borderBottom: "1px solid var(--stage-border)" }}>
     <div className="row g-3 align-items-end">
  <div className="col-xl-5 col-lg-12 col-md-12">
    <label className="stage-filter-label">
      Table Search
    </label>

    <input
      type="text"
      className="stage-input"
      placeholder="Search engine no, barcode, model, part no..."
      value={tableFilters.search}
      onChange={(event) =>
        onTableFilterChange(
          "search",
          event.target.value
        )
      }
    />
  </div>

  <div className="col-xl-2 col-lg-4 col-md-6">
    <label className="stage-filter-label">
      Result
    </label>

    <select
      className="stage-input"
      value={tableFilters.result}
      onChange={(event) =>
        onTableFilterChange(
          "result",
          event.target.value
        )
      }
    >
      {resultOptions.map((result) => (
        <option key={result} value={result}>
          {result}
        </option>
      ))}
    </select>
  </div>

  <div className="col-xl-3 col-lg-4 col-md-6">
    <label className="stage-filter-label">
      Stage Status
    </label>

    <select
      className="stage-input"
      value={tableFilters.stageStatus}
      onChange={(event) =>
        onTableFilterChange(
          "stageStatus",
          event.target.value
        )
      }
    >
      {stageStatusOptions.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  </div>

  <div className="col-xl-2 col-lg-4 col-md-6">
    <label className="stage-filter-label">
      Shift
    </label>

    <select
      className="stage-input"
      value={tableFilters.shift}
      onChange={(event) =>
        onTableFilterChange(
          "shift",
          event.target.value
        )
      }
    >
      <option value="All">
        Whole Day - All Shifts
      </option>

      {shiftRows.map((shift) => {
        const shiftNo = Number(
          firstValue(
            shift.shift_no,
            shift.shiftNo,
            shift.no
          )
        );

        const shiftName =
          shift.shift_name ||
          shift.shiftName ||
          `Shift ${shiftNo}`;

        return (
          <option
            key={shift.shift_id || shiftNo}
            value={String(shiftNo)}
          >
            {shiftName}
          </option>
        );
      })}
    </select>
  </div>
</div>
    </div>

    <div className="table-responsive custom-scroll" style={{ maxHeight: 520 }}>
      <table className="table stage-table mb-0">
        <thead>
          <tr>
            <th>#</th>
            <th>ENGINE NO</th>
            <th>STAGE</th>
            <th>MODEL</th>
            
            <th>REWORK</th>
<th>PART STATUS</th>
<th>SCANNED BARCODES</th>
            <th>STAGE STATUS</th>
            <th>SHIFT</th>
            <th>COMPLETED AT</th>
            <th>RESULT</th>
          </tr>
        </thead>

        <tbody>
          {records.length === 0 ? (
            <tr>
             <td
  colSpan="11"
  style={{
    textAlign: "center",
    padding: 24,
    fontWeight: 600,
    color: brand.gray,
  }}
>
  No part scan records found for selected filters.
</td>
            </tr>
          ) : (
            records.map((row, index) => (
              <tr key={`${row.id}-${row.engineNo}-${index}`}>
  <td>{index + 1}</td>

  <td
    style={{
      fontWeight: 500,
      color: "var(--stage-accent)",
    }}
  >
    {row.engineNo}
  </td>

  <td>{row.stageNo}</td>
  <td>{row.model}</td>

 <td
  style={{
    fontWeight: 600,
  }}
>
  {row.rework}
</td>

  <td>{row.partSummary}</td>

  <td
    style={{
      maxWidth: 300,
      whiteSpace: "normal",
      lineHeight: 1.5,
    }}
  >
    {row.barcodeSummary}
  </td>

  <td>
    <StatusPill
      status={row.stageStatus || row.lineStatus}
      compact
    />
  </td>

  <td>
    {row.shiftName !== "-"
      ? row.shiftName
      : `Shift ${row.shiftNo}`}
  </td>

  <td>{row.completedAtDisplay}</td>

  <td>
    <StatusPill status={row.result} compact />
  </td>
</tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </SectionCard>
  );
};


const ModelWiseProductionCard = ({
  data = [],
  selectedShift,
  setSelectedShift,
  shiftsApiData,
  currentShiftNo,
  isLoading = false,
  error = "",
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);
  const shiftRows = getShiftRows(shiftsApiData);

  // const paretoData = useMemo(() => {
  //   const rows = safeArray(data).sort((a, b) => Number(b.total || 0) - Number(a.total || 0));
  //   const grandTotal = rows.reduce((sum, item) => sum + Number(item.total || 0), 0);
  //   let runningTotal = 0;

  //   return rows.map((item) => {
  //     runningTotal += Number(item.total || 0);
  //     return {
  //       ...item,
  //       cumulativePercent: grandTotal ? (runningTotal / grandTotal) * 100 : 0,
  //     };
  //   });
  // }, [data]);



  const chartData = useMemo(() => {
  return safeArray(data)
    .map((item) => ({
      ...item,
      actual: Number(item.actual ?? item.total ?? 0),
      ok: Number(item.ok || 0),
      nok: Number(item.nok || 0),
    }))
    .sort(
      (a, b) =>
        Number(b.actual || 0) -
        Number(a.actual || 0)
    );
}, [data]);


  const width = 760;
  const height = 250;
  const left = 58;
  const right = 52;
  const top = 30;
  const bottom = 42;
  const chartW = width - left - right;
  const chartH = height - top - bottom;
  const maxBarValue = Math.max(
...chartData.flatMap((x) => [
  Number(x.actual || 0),
  Number(x.ok || 0),
  Number(x.nok || 0),
]),
    1
  );
  const slotW = chartW / Math.max(chartData.length, 1);
  const barGap = 6;
  const barW = chartData.length
  ? Math.max(8, Math.min(20, (slotW - 26) / 3))
  : 18;
  const hovered = hoverIndex !== null ? chartData[hoverIndex] : null;

  const xForIndex = (index) => left + index * slotW + slotW / 2;
  // const yForCount = (value) => top + chartH - (Number(value || 0) / maxBarValue) * chartH;
  // const yForPercent = (value) => top + chartH - (Math.max(0, Math.min(100, Number(value || 0))) / 100) * chartH;

  // const linePoints = chartData
  //   .map((item, index) => `${xForIndex(index)},${yForPercent(item.cumulativePercent)}`)
  //   .join(" ");

  return (
    <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
      <SectionTitle
title="Model-wise Production"
subtitle="Actual, OK and NOK production count for each model."
  icon={Gauge}
  right={
    <select
      value={selectedShift || ""}
      onChange={(e) =>
        setSelectedShift(e.target.value ? Number(e.target.value) : null)
      }
      style={{
        minWidth: 170,
        height: 34,
        borderRadius: 6,
        padding: "0 10px",
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: "0.02em",
        color: "var(--stage-text)",
        background: "var(--stage-elevated)",
        border: "1px solid var(--stage-border)",
        outline: "none",
        cursor: "pointer",
      }}
    >
      {shiftRows.length ? (
        shiftRows.map((shift) => {
          const shiftNo = Number(
            firstValue(shift.shift_no, shift.shiftNo, shift.no)
          );

          const shiftName =
            shift.shift_name || shift.shiftName || `Shift ${shiftNo}`;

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

      <div className="industrial-chart-body" onMouseLeave={() => setHoverIndex(null)}>
      {hovered && (
  <div className="industrial-tooltip">
    <div className="industrial-tooltip-title">
      {hovered.model}
    </div>

    <div className="industrial-tooltip-row">
      Actual:{" "}
<strong>
  {Number(hovered.actual ?? hovered.total ?? 0)}
</strong>
    </div>

    <div className="industrial-tooltip-row">
      OK: <strong>{hovered.ok}</strong> | NOK:{" "}
      <strong>{hovered.nok}</strong>
    </div>
  </div>
)}

        <svg viewBox={`0 0 ${width} ${height}`} className="industrial-svg-chart">
          {[0, 1, 2, 3, 4].map((n) => {
            const y = top + n * (chartH / 4);
            return (
              <g key={n}>
                <line x1={left} y1={y} x2={width - right} y2={y} stroke="var(--stage-grid)" />
                <text
  x={left - 10}
  y={y + 4}
  textAnchor="end"
  className="industrial-axis-label"
>
  {Math.round(
    maxBarValue -
      n * (maxBarValue / 4)
  )}
</text>
              </g>
            );
          })}

          {isLoading ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              Loading model-wise production...
            </text>
          ) : error ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              style={{ fontSize: 14, fontWeight: 700, fill: brand.danger }}
            >
              {error}
            </text>
          ) : chartData.length === 0 ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              No model production data found
            </text>
          ) : (
            <>
             {chartData.map((item, index) => {
  const centerX = xForIndex(index);
  const baseY = top + chartH;

  const bars = [
    {
      key: "actual",
      value: Number(item.actual ?? item.total ?? 0),
      color: brand.gold,
    },
    {
      key: "ok",
      value: Number(item.ok || 0),
      color: brand.green,
    },
    {
      key: "nok",
      value: Number(item.nok || 0),
      color: brand.danger,
    },
  ];

  const totalBarsWidth =
    barW * 3 + barGap * 2;

  const firstBarX =
    centerX - totalBarsWidth / 2;

  return (
    <g
      key={`${item.model}-${index}`}
      onMouseEnter={() => setHoverIndex(index)}
    >
      <rect
        x={centerX - slotW / 2}
        y={top}
        width={slotW}
        height={chartH}
        fill="transparent"
      />

      {bars.map((bar, barIndex) => {
        const barHeight =
          (bar.value / maxBarValue) * chartH;

        const barX =
          firstBarX +
          barIndex * (barW + barGap);

        const barY =
          baseY - barHeight;

        const labelY =
          barHeight > 24
            ? barY + 16
            : barY - 6;

        return (
          <g key={bar.key}>
            <rect
              x={barX}
              y={barY}
              width={barW}
              height={barHeight}
              rx="5"
              fill={bar.color}
              opacity={
                hoverIndex === index
                  ? 1
                  : 0.92
              }
            />

            {bar.value > 0 && (
              <text
                x={barX + barW / 2}
                y={labelY}
                textAnchor="middle"
                className="industrial-axis-label"
                style={{
                  fill:
                    barHeight > 24
                      ? "#ffffff"
                      : bar.color,
                }}
              >
                {bar.value}
              </text>
            )}
          </g>
        );
      })}

      <text
        x={centerX}
        y="226"
        textAnchor="middle"
        className="industrial-axis-label"
      >
        {String(item.model).length > 9
          ? `${String(item.model).slice(0, 9)}…`
          : item.model}
      </text>
    </g>
  );
})}

              {/* <polyline fill="none" stroke={brand.gold} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={linePoints} /> */}

              {/* {chartData.map((item, index) => {
  const centerX = xForIndex(index);
  const baseY = top + chartH;

  const bars = [
    {
      key: "actual",
      value: Number(item.actual || 0),
      color: brand.gold,
    },
    {
      key: "ok",
      value: Number(item.ok || 0),
      color: brand.green,
    },
    {
      key: "nok",
      value: Number(item.nok || 0),
      color: brand.danger,
    },
  ];

  const totalBarsWidth =
    barW * 3 + barGap * 2;

  const firstBarX =
    centerX - totalBarsWidth / 2;

  return (
    <g
      key={`${item.model}-${index}`}
      onMouseEnter={() =>
        setHoverIndex(index)
      }
    >
      <rect
        x={centerX - slotW / 2}
        y={top}
        width={slotW}
        height={chartH}
        fill="transparent"
      />

      {bars.map((bar, barIndex) => {
        const barHeight =
          (bar.value / maxBarValue) *
          chartH;

        const barX =
          firstBarX +
          barIndex * (barW + barGap);

        const barY =
          baseY - barHeight;

        const labelY =
          barHeight > 24
            ? barY + 16
            : barY - 6;

        return (
          <g key={bar.key}>
            <rect
              x={barX}
              y={barY}
              width={barW}
              height={barHeight}
              rx="5"
              fill={bar.color}
              opacity={
                hoverIndex === index
                  ? 1
                  : 0.92
              }
            />

            <text
              x={barX + barW / 2}
              y={labelY}
              textAnchor="middle"
              className="industrial-axis-label"
              style={{
                fill:
                  barHeight > 24
                    ? "#ffffff"
                    : bar.color,
              }}
            >
              {bar.value}
            </text>
          </g>
        );
      })}

      <text
        x={centerX}
        y="226"
        textAnchor="middle"
        className="industrial-axis-label"
      >
        {String(item.model).length > 9
          ? `${String(item.model).slice(
              0,
              9
            )}…`
          : item.model}
      </text>
    </g>
  );
})} */}
            </>
          )}
        </svg>
      </div>

      <div className="industrial-chart-legend">
        {[
          ["Actual", brand.gold],
  ["OK", brand.green],
  ["NOK", brand.danger],
        ].map(([label, color]) => (
          <div key={label} className="industrial-legend-item">
            <span style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};


const PartScanStageDashboard = () => {
  const navigate = useNavigate();
  const { stageId } = useParams();
  const [searchParams] = useSearchParams();

  const routeStepId = searchParams.get("route_step_id");
  const lineId = searchParams.get("line_id");
  const stageFromQuery = searchParams.get("stage_no");
  const stageNameFromQuery = searchParams.get("stage_name");

  const [currentTime, setCurrentTime] = useState("");
const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";

const [theme, setTheme] = useState(() => {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "dark";
});
  const today = new Date().toISOString().split("T")[0];

  // Global dashboard shift
  const [selectedShift, setSelectedShift] = useState(null);

  // Independent chart shifts
  const [hourlySelectedShift, setHourlySelectedShift] = useState(null);
  const [modelWiseSelectedShift, setModelWiseSelectedShift] = useState(null);

  const [currentShiftNo, setCurrentShiftNo] = useState(null);

  const defaultDashboardFilters = useMemo(
    () => ({
      model: "All",
      fromDate: today,
      fromTime: "",
      toTime: "",
      shift: "All",
    }),
    [today]
  );

  const [filters, setFilters] = useState(defaultDashboardFilters);
  const [filterInputs, setFilterInputs] = useState(defaultDashboardFilters);

  const [tableFilters, setTableFilters] = useState({
  search: "",
  result: "All",
  stageStatus: "All",
  shift: "All",
});

  useEffect(() => {
    const tick = () => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);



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

  const selectedStageId = useMemo(
    () =>
      stageId && String(stageId).includes("-")
        ? stageId
        : searchParams.get("stage_id"),
    [stageId, searchParams]
  );

  const shiftsQuery = useQuery({
    queryKey: ["part-scan-shifts"],
    queryFn: () => fetchApiJson(SHIFTS_API, "Failed to fetch shifts"),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const shiftsApiData = shiftsQuery.data || null;

  const shiftRows = useMemo(
    () => getShiftRows(shiftsApiData),
    [shiftsApiData]
  );

const dashboardQuery = useQuery({
  queryKey: [
    "part-scan-dashboard",
    selectedStageId,
    routeStepId,
    filters.fromDate,
    filters.model,
    selectedShift,
  ],

  enabled: Boolean(selectedStageId),

  queryFn: async () => {
    const params = new URLSearchParams();

    params.set("stage_id", selectedStageId);
    params.set("date", filters.fromDate || today);

    if (routeStepId) {
      params.set("route_step_id", routeStepId);
    }

    if (selectedShift) {
      params.set(
        "shift_no",
        String(selectedShift)
      );
    }

    if (
      filters.model &&
      filters.model !== "All"
    ) {
      params.set(
        "model_id",
        String(filters.model)
      );
    }

    return fetchApiJson(
      `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
      "Failed to fetch part scan dashboard"
    );
  },

  refetchInterval: 15000,
  refetchOnWindowFocus: false,
});

  const dashboardData = dashboardQuery.data || null;
  const isLoading = dashboardQuery.isLoading;
  const apiError = !selectedStageId
    ? "stage_id is missing from the URL"
    : dashboardQuery.error?.message || "";

useEffect(() => {
  const apiShiftNo =
    dashboardData?.shift?.shift_no ||
    dashboardData?.filters?.shift_no ||
    null;

  if (!apiShiftNo) return;

  const normalizedShiftNo = Number(apiShiftNo);

  setCurrentShiftNo((previous) =>
    previous ?? normalizedShiftNo
  );

  setSelectedShift((previous) =>
    previous ?? normalizedShiftNo
  );

  setHourlySelectedShift((previous) =>
    previous ?? normalizedShiftNo
  );

  setModelWiseSelectedShift((previous) =>
    previous ?? normalizedShiftNo
  );

  setTableFilters((previous) => ({
    ...previous,
    shift:
      previous.shift === "All"
        ? String(normalizedShiftNo)
        : previous.shift,
  }));
}, [dashboardData]);

  const selectedStage = useMemo(() => {
    if (!dashboardData) return null;

    const stage = dashboardData.stage || {};
    const live = dashboardData.live_engine || {};
    const progress = dashboardData.current_engine_part_progress || {};

    return {
      ...stage,
      engine_no: live.engine_no,
      engine_updated_at: live.engine_updated_at,
      model_id: live.model_id,
      model_code: live.model_code,
      model_name: live.model_name,
      model_sku: live.model_sku,
      operation_name: stage.operation_name,
      current_engine_status: live.result,
      part_scan_status: live.result,
      current_part_scan_line_status: live.line_status,
      part_scan_line_status: live.line_status,
      part_scan_completed: Boolean(live.completed),
      has_current_part_scan: Boolean(live.completed),
      required_parts: safeArray(progress.parts).map((part) => ({
        ...part,
        required_qty: part.qty_required,
      })),
      current_part_scan_payload: {
        parts: safeArray(progress.parts).map((part) => ({
          ...part,
          required_qty: part.qty_required,
        })),
      },
    };
  }, [dashboardData]);

  const selectedStageName =
    selectedStage?.stage_name || stageNameFromQuery || "";

const partScanResultsQuery = useQuery({
  queryKey: [
    "part-scan-stage-results",
    selectedStageName,
    filters.fromDate,
    filters.model,
  ],

  enabled: Boolean(selectedStageName),

  queryFn: async () => {
    const params = new URLSearchParams();

    params.set(
      "stage_name",
      selectedStageName
    );

    params.set(
      "date",
      filters.fromDate || today
    );

    if (
      filters.model &&
      filters.model !== "All"
    ) {
      params.set(
        "model_id",
        String(filters.model)
      );
    }

    const result = await fetchApiJson(
      `${PART_SCAN_RESULTS_FILTER_API}?${params.toString()}`,
      "Failed to fetch part scan result records"
    );

    return Array.isArray(result)
      ? result
      : safeArray(result?.data);
  },

  refetchInterval: 20000,
  refetchOnWindowFocus: false,
});

  const partScanStageResults = partScanResultsQuery.data || [];

  const hourlyQuery = useQuery({
    queryKey: [
      "part-scan-hourly",
      selectedStageId,
      routeStepId,
      filters.fromDate,
      filters.model,
      hourlySelectedShift,
    ],
    enabled: Boolean(selectedStageId && hourlySelectedShift),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("stage_id", selectedStageId);
      params.set("date", filters.fromDate || today);
      params.set("shift_no", String(hourlySelectedShift));

      if (routeStepId) params.set("route_step_id", routeStepId);

      if (filters.model && filters.model !== "All") {
        params.set("model_id", String(filters.model));
      }

      const result = await fetchApiJson(
        `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
        "Failed to fetch hourly production"
      );

      return safeArray(result?.hourly).map((item) => ({
        hour: item.hour,
        actual: Number(item.actual || 0),
        ok: Number(item.ok || 0),
        nok: Number(item.nok || 0),
      }));
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: false,
  });

  const modelWiseQuery = useQuery({
    queryKey: [
      "part-scan-model-wise",
      selectedStageId,
      routeStepId,
      filters.fromDate,
      filters.model,
      modelWiseSelectedShift,
    ],
    enabled: Boolean(selectedStageId && modelWiseSelectedShift),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("stage_id", selectedStageId);
      params.set("date", filters.fromDate || today);
      params.set("shift_no", String(modelWiseSelectedShift));

      if (routeStepId) params.set("route_step_id", routeStepId);

      if (filters.model && filters.model !== "All") {
        params.set("model_id", String(filters.model));
      }

      const result = await fetchApiJson(
        `${PART_SCAN_DASHBOARD_API}?${params.toString()}`,
        "Failed to fetch model-wise production"
      );

      return safeArray(result?.model_wise).map((item) => ({
        model:
          item.model ||
          item.model_name ||
          item.model_code ||
          "UNKNOWN",
        total: Number(item.total || 0),
        ok: Number(item.ok || 0),
        nok: Number(item.nok || 0),
      }));
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: false,
  });

  const partScanRows = useMemo(() => {
    const shouldUseFilterApi = Boolean(selectedStage?.stage_name || stageNameFromQuery);

    if (shouldUseFilterApi) {
      return buildPartScanRows({
        ...(selectedStage || {}),
        part_scan_records: partScanStageResults,
      });
    }

    return buildPartScanRows(selectedStage);
  }, [partScanStageResults, selectedStage, stageNameFromQuery]);

const filteredRecords = useMemo(() => {
  return partScanRows.filter((row) => {
    const matchModel =
      filters.model === "All" ||
      String(row.model || "").trim() === String(filters.model || "").trim();

 const matchDate =
  !filters.fromDate || row.eventDate === filters.fromDate;

    const matchTime =
      (!filters.fromTime || row.eventTime >= filters.fromTime) &&
      (!filters.toTime || row.eventTime <= filters.toTime);

    const rowShiftNo = Number(
  firstValue(
    row.rawShiftNo,
    row.shiftNo
  )
);

const matchShift =
  !selectedShift ||
  rowShiftNo === Number(selectedShift);

    return matchModel && matchDate && matchTime && matchShift;
  });
}, [
  partScanRows,
  filters,
  selectedShift,
]);

const tableRecords = useMemo(() => {
  const search = String(
    tableFilters.search || ""
  )
    .trim()
    .toUpperCase();

  return partScanRows.filter((row) => {
    const matchModel =
      filters.model === "All" ||
      String(row.model || "").trim() ===
        String(filters.model || "").trim();

    const matchDate =
      !filters.fromDate ||
      row.eventDate === filters.fromDate;

    const matchTime =
      (!filters.fromTime ||
        row.eventTime >= filters.fromTime) &&
      (!filters.toTime ||
        row.eventTime <= filters.toTime);

    const matchShift =
      tableFilters.shift === "All" ||
      Number(row.shiftNo) ===
        Number(tableFilters.shift);

    const stageStatus =
      row.stageStatus ||
      row.lineStatus ||
      "-";

    const matchResult =
      tableFilters.result === "All" ||
      row.result === tableFilters.result;

    const matchStageStatus =
      tableFilters.stageStatus === "All" ||
      stageStatus === tableFilters.stageStatus;

    const searchableText = [
  row.engineNo,
  row.barcodeSummary,
  row.partSummary,
  row.model,
  row.stageNo,
  row.stageName,
  row.shiftName,
  row.rework,
]
      .join(" ")
      .toUpperCase();

    const matchSearch =
      !search ||
      searchableText.includes(search);

    return (
      matchModel &&
      matchDate &&
      matchTime &&
      matchShift &&
      matchResult &&
      matchStageStatus &&
      matchSearch
    );
  });
}, [
  partScanRows,
  filters,
  tableFilters,
]);

const modelOptions = useMemo(() => {
  const models = Array.from(
    new Set(
      partScanRows
        .map((row) => row.model)
        .filter((model) => model && model !== "-")
    )
  );

  return ["All", ...models];
}, [partScanRows]);

  const shiftOptions = useMemo(() => {
    const shifts = Array.from(
      new Set(partScanRows.map((row) => String(row.shiftNo || "-")).filter((shift) => shift && shift !== "-"))
    );
    return ["All", ...shifts];
  }, [partScanRows]);

  const resultOptions = useMemo(() => {
    const results = Array.from(new Set(filteredRecords.map((row) => row.result).filter(Boolean)));
    return ["All", ...results];
  }, [filteredRecords]);

  const stageStatusOptions = useMemo(() => {
    const statuses = Array.from(
      new Set(filteredRecords.map((row) => row.stageStatus || row.lineStatus).filter(Boolean))
    );
    return ["All", ...statuses];
  }, [filteredRecords]);

  const currentEngineRow = useMemo(() => {
    const progress = dashboardData?.current_engine_part_progress;
    const live = dashboardData?.live_engine;

    if (!progress || !live?.engine_no) return null;

    return {
      engineNo: live.engine_no,
      result: normalizeResult(progress.result || live.result),
      parts: safeArray(progress.parts).map((part) => ({
        ...part,
        required_qty: part.qty_required,
      })),
      progress: {
        totalRequired: Number(progress.total_required_quantity || 0),
        totalScanned: Number(progress.total_scanned_quantity || 0),
        percent: Number(progress.completion_percent || 0),
      },
    };
  }, [dashboardData]);

  const latestDashboardScan = dashboardData?.latest_completed_scan || null;

  const latestRow = useMemo(() => {
    if (!latestDashboardScan) return filteredRecords[0] || partScanRows[0] || null;

    const payload = latestDashboardScan.payload || {};
    const parts = safeArray(latestDashboardScan.parts || payload.parts);
    const scans = flattenPartScans(parts);

    return {
      id: latestDashboardScan.scan_id,
      scanId: latestDashboardScan.scan_id,
      engineNo: latestDashboardScan.engine_no,
      barcodeValue: latestDashboardScan.barcode_value,
      stageNo: toStageLabel(selectedStage?.stage_no),
      stageName: selectedStage?.stage_name || "-",
      model:
        latestDashboardScan.model_name ||
        latestDashboardScan.model_code ||
        "-",
      result: normalizeResult(latestDashboardScan.result),
      lineStatus: latestDashboardScan.line_status,
      stageStatus: latestDashboardScan.line_status,
      shiftNo: latestDashboardScan.shift_no,
      completedAt: latestDashboardScan.completed_at,
      completedAtDisplay: formatDateTime(latestDashboardScan.completed_at),
      parts,
      scans,
      progress: getPartProgress(parts),
      wrongAttempts: safeArray(latestDashboardScan.wrong_attempts),
   partSummary: parts.length
  ? parts
      .map((part) => {
        const scannedQty =
          getScannedQty(part);

        const requiredQty = Number(
          part?.required_qty ??
          part?.qty_required ??
          0
        );

        return `${displayValue(
          part?.part_no
        )}: ${scannedQty}/${requiredQty}`;
      })
      .join(", ")
  : "-",
    };
  }, [latestDashboardScan, filteredRecords, partScanRows, selectedStage]);

  const summary = useMemo(() => {
  const kpis = dashboardData?.kpis || {};

  return {
    total: Number(kpis.total_production || 0),
    completedCount: Number(kpis.total_production || 0),
    okCount: Number(kpis.ok || 0),
    nokCount: Number(kpis.nok || 0),
    wrongAttempts: Number(latestDashboardScan?.wrong_attempts_count || 0),
    engineCount: Number(kpis.total_production || 0),
    okPercent: Number(kpis.quality_percent || 0),
    completionPercent: Number(kpis.current_engine_completion_percent || 0),
    oeePercent: Number(dashboardData?.gauges?.first_pass_yield || 0),
    reworkCount: Number(kpis.total_rework || 0),
    inlineRework: Number(kpis.inline_rework || 0),
    offlineRework: Number(kpis.offline_rework || 0),
  };
}, [dashboardData, latestDashboardScan]);

  const currentEnginePartsText = useMemo(() => {
    const parts = dashboardData?.current_engine_part_progress?.parts;
    return formatPartsBeingScanned(parts);
  }, [dashboardData]);

  const stageInfo = {
    stageNo: selectedStage?.stage_no
      ? toStageLabel(selectedStage.stage_no)
      : toStageLabel(stageFromQuery || stageId),
    stageName: selectedStage?.stage_name || stageNameFromQuery || "Part Scan Stage",
    stageType: selectedStage?.stage_type || "PART_SCAN",
    lineName: selectedStage?.line_name || "ENGINE ASSEMBLY LINE 1",
    operation: selectedStage?.operation_name || latestRow?.operation || "-",
    engineNo: selectedStage?.engine_no || latestRow?.engineNo || "-",
    model:
      selectedStage?.model_name ||
      selectedStage?.model_code ||
      selectedStage?.model_sku ||
      latestRow?.model ||
      "-",
    routeStepId: selectedStage?.route_step_id || routeStepId || "-",
    status: normalizeResult(
      selectedStage?.current_engine_status || selectedStage?.part_scan_status || "IN PROCESS"
    ),
    stageStatus:
  selectedStage?.stage_status ||          // <-- new: BYPASS / INTERLOCKED / UNCONFIGURED from backend
  selectedStage?.current_part_scan_line_status ||
  selectedStage?.part_scan_line_status ||
  latestRow?.stageStatus ||
  latestRow?.lineStatus ||
  "-",
    partsBeingScanned: currentEnginePartsText,
  };

  const hourlyData = hourlyQuery.data || [];
  const modelWiseProduction = modelWiseQuery.data || [];

  const gaugeMetrics = {
    availability: Number(dashboardData?.gauges?.completion || 0),
    quality: Number(dashboardData?.gauges?.quality || 0),
    oee: Number(dashboardData?.gauges?.first_pass_yield || 0),
    performance: Number(dashboardData?.gauges?.completion || 0),
  };

  const updateFilter = (name, value) => {
    setFilterInputs((prev) => ({ ...prev, [name]: value }));
  };

  const applyDashboardFilters = () => {
    setFilters({ ...filterInputs });
  };

  const resetDashboardFilters = () => {
    setFilterInputs(defaultDashboardFilters);
    setFilters(defaultDashboardFilters);
  };

  const updateTableFilter = (name, value) => {
    setTableFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div
      className="stage-dashboard-root"
      data-theme={theme}
      style={{
        minHeight: "100vh",
        background: "var(--stage-page-bg)",
        fontFamily: "Montserrat, Inter, Arial, sans-serif",
        color: "var(--stage-text)",
        padding: "8px 0 24px",
        fontWeight: 400,
        overflowX: "hidden",
      }}
    >
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap');

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(14px); }
            to { opacity: 1; transform: translateY(0); }
          }

          @keyframes livePulse {
            0% { box-shadow: 0 0 0 0 rgba(34,197,94,0.36); }
            70% { box-shadow: 0 0 0 10px rgba(34,197,94,0); }
            100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
          }

          @keyframes industrialSweep {
            0% { transform: translateX(-120%); opacity: 0; }
            20% { opacity: 0.55; }
            100% { transform: translateX(120%); opacity: 0; }
          }

.stage-dashboard-root[data-theme="dark"] {
  --stage-page-bg: radial-gradient(circle at top left, rgba(30,199,241,0.10), transparent 30%), linear-gradient(135deg, #06111d 0%, #081827 52%, #07111d 100%);
  --stage-card-bg: rgba(14, 33, 53, 0.94);
  --stage-elevated: rgba(13, 33, 52, 0.92);
  --stage-border: rgba(77, 125, 171, 0.34);
  --stage-border-soft: rgba(77, 125, 171, 0.20);
  --stage-text: #ecf7ff;
  --stage-soft-text: #b8cbe0;
  --stage-muted: #8ba5bc;
  --stage-accent: #1ec7f1;
  --stage-accent-soft: rgba(30,199,241,0.13);
  --stage-accent-border: rgba(30,199,241,0.33);
  --stage-card-shadow: 0 16px 34px rgba(0,0,0,0.22);
  --stage-grid: rgba(173,199,224,0.13);
  --stage-input-bg: rgba(8, 24, 39, 0.95);
  --stage-filter-bg: rgba(8, 24, 39, 0.70);
  --stage-table-head-bg: #081827;
  --stage-table-row-hover: rgba(30,199,241,0.06);

  --stage-hero-bg: linear-gradient(135deg, #07111d 0%, #0b2035 58%, rgba(30,199,241,0.22) 160%);
  --stage-hero-text: #ecf7ff;
  --stage-hero-muted: rgba(255, 255, 255, 0.72);
  --stage-hero-border: rgba(255, 255, 255, 0.09);
  --stage-hero-card-bg: rgba(255, 255, 255, 0.08);
  --stage-hero-card-border: rgba(255, 255, 255, 0.13);
  --stage-table-head-text: #ffffff;
  --stage-table-row-bg: rgba(14, 33, 53, 0.94);
  --stage-table-row-alt-bg: rgba(11, 29, 47, 0.94);
}

.stage-dashboard-root[data-theme="light"] {
  --stage-page-bg: linear-gradient(135deg, #f5f8fb 0%, #ffffff 52%, #edf4fa 100%);
  --stage-card-bg: #ffffff;
  --stage-elevated: #f6f9fc;
  --stage-border: rgba(7,17,29,0.10);
  --stage-border-soft: rgba(7,17,29,0.07);
  --stage-text: #07111d;
  --stage-soft-text: #39444d;
  --stage-muted: #64748b;
  --stage-accent: #0ea5e9;
  --stage-accent-soft: rgba(14,165,233,0.10);
  --stage-accent-border: rgba(14,165,233,0.25);
  --stage-card-shadow: 0 14px 34px rgba(7,17,29,0.07);
  --stage-grid: rgba(7,17,29,0.08);
  --stage-input-bg: #ffffff;
  --stage-filter-bg: #f6f9fc;

  --stage-hero-bg: linear-gradient(135deg, #ffffff 0%, #f3f8fc 58%, #eaf5fb 100%);
  --stage-hero-text: #07111d;
  --stage-hero-muted: rgba(7, 17, 29, 0.62);
  --stage-hero-border: rgba(7, 17, 29, 0.10);
  --stage-hero-card-bg: rgba(7, 17, 29, 0.04);
  --stage-hero-card-border: rgba(7, 17, 29, 0.09);

  --stage-table-head-bg: #edf4f8;
  --stage-table-head-text: #1e293b;
  --stage-table-row-bg: #ffffff;
  --stage-table-row-alt-bg: #f7fafc;
  --stage-table-row-hover: rgba(14, 165, 233, 0.09);
}

--stage-hero-text: #07111d;
--stage-hero-muted: #64748b;
--stage-hero-border: rgba(7, 17, 29, 0.10);

--stage-table-head-bg: #edf4f8;
--stage-table-head-text: #1e293b;

--stage-table-row-bg: #ffffff;
--stage-table-row-alt-bg: #f7fafc;
--stage-table-row-hover: rgba(14, 165, 233, 0.09);
          }

--stage-hero-bg: linear-gradient(
  135deg,
  #07111d 0%,
  #0b2035 58%,
  rgba(30, 199, 241, 0.22) 160%
);

--stage-hero-text: #07111d;
--stage-hero-muted: rgba(255, 255, 255, 0.68);
--stage-hero-border: rgba(255, 255, 255, 0.09);

--stage-table-head-text: #ffffff;
--stage-table-row-bg: rgba(14, 33, 53, 0.94);
--stage-table-row-alt-bg: rgba(11, 29, 47, 0.94);

          .stage-dashboard-root * { box-sizing: border-box; }
          .stage-dashboard-root .container-fluid { padding-left: 8px !important; padding-right: 8px !important; max-width: 100% !important; }
          .stage-enter { animation: fadeUp 0.45s ease both; }
          .stage-dashboard-root .mt-4 { margin-top: 12px !important; }
          .stage-dashboard-root .g-3 { --bs-gutter-x: 10px; --bs-gutter-y: 10px; }
          .stage-dashboard-root, .stage-dashboard-root * { font-family: 'Montserrat', 'Inter', Arial, sans-serif !important; }

.stage-hero {
  background: var(--stage-hero-bg);
  color: var(--stage-hero-text);
  border: 1px solid var(--stage-hero-border);
  border-radius: 8px !important;
  box-shadow: var(--stage-card-shadow) !important;
  overflow: hidden;
  position: relative;
}
          .stage-hero::after {
            content: "";
            position: absolute;
            top: 0;
            bottom: 0;
            width: 36%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent);
            animation: industrialSweep 5.5s ease-in-out infinite;
            pointer-events: none;
          }

          .stage-square-button,
          .stage-theme-button,
          .stage-apply-button,
          .stage-reset-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            min-height: 38px;
            border-radius: 6px;
            border: 1px solid var(--stage-border);
            background: var(--stage-elevated);
            color: var(--stage-text);
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
            transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
          }

         .stage-square-button {
  width: 38px; min-width: 38px; padding: 0;
  color: var(--stage-hero-text);
  background: var(--stage-hero-card-bg);
  border-color: var(--stage-hero-card-border);
}
.stage-theme-button {
  padding: 0 12px;
  color: var(--stage-hero-text);
  background: var(--stage-hero-card-bg);
  border-color: var(--stage-hero-card-border);
}
          .stage-apply-button { padding: 0 13px; background: #1ec7f1; color: #07111d; border-color: rgba(30,199,241,0.75); }
          .stage-reset-button { padding: 0 13px; color: var(--stage-soft-text); }
          .stage-square-button:hover, .stage-theme-button:hover, .stage-apply-button:hover, .stage-reset-button:hover { transform: translateY(-1px); }

          .stage-mini-icon,
          .stage-section-icon {
            width: 30px;
            height: 30px;
            border-radius: 6px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--stage-accent);
            background: var(--stage-accent-soft);
            border: 1px solid var(--stage-accent-border);
          }

          .stage-title-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
         .stage-page-heading { margin: 0; font-size: 18px; font-weight: 500; color: var(--stage-hero-text); line-height: 1; }
.stage-line-name { font-size: 14px; font-weight: 500; color: var(--stage-accent); line-height: 1; }
.stage-subtitle-name { color: var(--stage-hero-muted); font-size: 13px; font-weight: 400; }
.stage-no-chip {
  border-radius: 6px;
  padding: 5px 8px;
  background: var(--stage-accent-soft);
  border: 1px solid var(--stage-accent-border);
  color: var(--stage-accent);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}       
    .stage-live-badge, .stage-time-badge {        
  display: inline-flex; align-items: center; gap: 6px; min-height: 34px;
  border-radius: 6px; padding: 0 11px; font-size: 12px; font-weight: 500;
  color: var(--stage-hero-text);
  background: var(--stage-hero-card-bg);
  border: 1px solid var(--stage-hero-card-border);
}
          .stage-live-badge::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; animation: livePulse 1.6s infinite; }
          .stage-live-badge.is-error::before { background: #ef4444; }

          .stage-info-strip, .stage-kpi-strip { display: grid; gap: 8px; width: 100%; align-items: stretch; }
          .stage-info-strip { grid-template-columns: repeat(6, minmax(0, 1fr)); }
          .stage-kpi-strip { grid-template-columns: repeat(5, minmax(0, 1fr)); }

          .stage-info-card {
  min-height: 86px;
  height: auto;
  background: var(--stage-hero-card-bg);
  border: 1px solid var(--stage-hero-card-border);
  border-radius: 8px;
  padding: 12px 13px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  overflow: visible;
}

          .stage-info-label, .stage-kpi-label { font-size: 13px; font-weight: 500; color: var(--stage-muted); letter-spacing: 0.055em; text-transform: uppercase; line-height: 1.15; margin-bottom: 8px; }
.stage-info-value {
  font-size: 17px;
  font-weight: 600;
  color: var(--stage-hero-text);
  line-height: 1.25;
  white-space: normal;
  overflow: visible;
  text-overflow: unset;
  word-break: break-word;
  overflow-wrap: anywhere;
}
            .stage-info-value.accent {
  color: var(--stage-accent);
  font-weight: 700;
}

          .stage-kpi-card { min-height: 96px; height: 96px; background: var(--stage-elevated); border: 1px solid var(--stage-border); border-radius: 8px; padding: 12px 12px 10px 17px; display: flex; flex-direction: column; justify-content: center; overflow: hidden; position: relative; box-shadow: var(--stage-card-shadow); }
          .stage-kpi-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--kpi-accent); }
          .stage-kpi-label { color: var(--kpi-accent); margin-bottom: 8px; }
          .stage-kpi-value { font-size: 34px; font-weight: 500; color: var(--stage-text); line-height: 0.95; letter-spacing: -0.025em; }
          .stage-kpi-unit { font-size: 16px; font-weight: 400; color: var(--stage-muted); margin-left: 4px; }
          .stage-kpi-subtitle { margin-top: 7px; font-size: 11px; font-weight: 400; color: var(--stage-muted); line-height: 1.15; text-transform: uppercase; letter-spacing: 0.035em; }

          .stage-input { width: 100%; border: 1px solid var(--stage-border); background: var(--stage-input-bg); border-radius: 6px; padding: 8px 10px; font-size: 13px; font-weight: 400; outline: none; color: var(--stage-text); min-height: 38px; }
          .stage-input:focus { border-color: var(--stage-accent); box-shadow: 0 0 0 3px var(--stage-accent-soft); }
          .stage-input option { background: var(--stage-card-bg); color: var(--stage-text); }
          .stage-filter-label { display: block; font-size: 12px; font-weight: 500; color: var(--stage-muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
          .stage-filter-panel { background: var(--stage-filter-bg) !important; border-color: var(--stage-border) !important; }

          .industrial-chart-card { overflow: hidden; }
          .industrial-chart-body { position: relative; min-height: 250px; }
          .industrial-svg-chart { width: 100%; height: 250px; display: block; }
          .industrial-tooltip { position: absolute; right: 12px; top: 8px; z-index: 6; background: rgba(7,17,29,0.96); color: #fff; border-radius: 8px; padding: 10px 12px; min-width: 195px; box-shadow: 0 16px 30px rgba(7,17,29,0.25); border: 1px solid rgba(245,158,11,0.28); border-top: 3px solid #f59e0b; }
          .industrial-tooltip-title { font-size: 14px; font-weight: 500; text-transform: uppercase; }
          .industrial-tooltip-row { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.78); margin-top: 4px; }
          .industrial-tooltip-row strong { font-weight: 500; color: #fff; }
          .industrial-axis-label { font-size: 11px; font-weight: 400; fill: var(--stage-muted); }
          .industrial-value-label { font-size: 12px; font-weight: 500; fill: var(--stage-text); }
          .industrial-pareto-label { font-size: 11px; font-weight: 500; fill: #ef4444; }
          .industrial-chart-message { font-size: 14px; font-weight: 400; fill: var(--stage-muted); }
          .industrial-chart-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 4px; }
          .industrial-legend-item { font-size: 12px; font-weight: 400; color: var(--stage-soft-text); line-height: 1; }
          .industrial-legend-item span { display: inline-block; width: 12px; height: 12px; margin-right: 5px; vertical-align: -2px; border-radius: 3px; }

          .stage-table-titlebar { padding: 14px 16px; background: linear-gradient(135deg, #07111d, #0e2135); color: #fff; border-bottom: 1px solid var(--stage-border); }
          .stage-table-title { font-size: 17px; font-weight: 500; color: #fff; letter-spacing: 0.035em; }
          .stage-table-subtitle { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.62); margin-top: 3px; }
          .stage-table-count { font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.72); }

.stage-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--stage-table-head-bg) !important;
  color: var(--stage-table-head-text) !important;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.055em;
  padding: 13px 12px !important;
  white-space: nowrap;
  border-color: var(--stage-border-soft) !important;
}
.stage-table tbody td {
  padding: 12px 12px !important;
  font-size: 13px;
  font-weight: 400;
  color: var(--stage-soft-text) !important;
  border-color: var(--stage-border-soft) !important;
  white-space: nowrap;
  vertical-align: middle;
  background: var(--stage-table-row-bg) !important;
}
  .stage-table tbody tr:nth-child(even) td {
  background: var(--stage-table-row-alt-bg) !important;
}

.stage-table tbody tr:hover td {
  background: var(--stage-table-row-hover) !important;
}
            .stage-table tbody tr:hover td { background: var(--stage-table-row-hover) !important; }
          .stage-table tbody td:nth-child(2), .stage-table tbody td:nth-child(6) { color: var(--stage-accent) !important; font-weight: 500 !important; }

          .custom-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
          .custom-scroll::-webkit-scrollbar-track { background: rgba(7,17,29,0.18); }
          .custom-scroll::-webkit-scrollbar-thumb { background: rgba(173,199,224,0.55); border-radius: 999px; }

          @media (max-width: 1500px) {
            .stage-info-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          }

          @media (max-width: 900px) {
            .stage-info-strip, .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          }

          @media (max-width: 520px) {
            .stage-info-strip, .stage-kpi-strip { grid-template-columns: 1fr; }
          }

        `}
      </style>

      <div className="container-fluid">
        <div className="stage-enter stage-hero">
          <div
            style={{
              position: "absolute",
              width: 280,
              height: 280,
              borderRadius: "50%",
              right: -90,
              top: -105,
              background: "radial-gradient(circle, rgba(219,153,65,0.34), transparent 68%)",
            }}
          />

          <div
            className="d-flex justify-content-between align-items-center flex-wrap gap-2"
            style={{
              padding: "10px 14px",
              borderBottom: "1px solid var(--stage-hero-border)",
              position: "relative",
              zIndex: 2,
            }}
          >
            <div className="d-flex align-items-center flex-wrap gap-2" style={{ minWidth: 0 }}>
              <button type="button" className="stage-square-button" onClick={() => navigate(-1)}>
                <ArrowLeft size={17} strokeWidth={2.2} />
              </button>
              <span className="stage-mini-icon">
                <Gauge size={17} strokeWidth={2.2} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="stage-title-line">
                  <h1 className="stage-page-heading">Part Scan Stage Dashboard</h1>
                  <span
  style={{
    color: "var(--stage-accent)",
    fontWeight: 500,
  }}
>
  |
</span>
                  <span className="stage-line-name">{stageInfo.lineName}</span>
                  <span className="stage-no-chip">{stageInfo.stageNo}</span>
                  <span className="stage-subtitle-name">{stageInfo.stageName}</span>
                </div>
              </div>
            </div>

           <div className="d-flex align-items-center flex-wrap gap-2">


  <select
    value={selectedShift ?? ""}
    onChange={(event) => {
      const value = event.target.value;
      const nextShift = value ? Number(value) : null;

      // Main shift updates the complete dashboard and resets
      // both chart-level shift filters to the same shift.
      setSelectedShift(nextShift);
      setHourlySelectedShift(nextShift);
      setModelWiseSelectedShift(nextShift);


        setTableFilters((previous) => ({
    ...previous,
    shift: nextShift
      ? String(nextShift)
      : "All",
  }));

    }}
    disabled={!shiftRows.length || isLoading}
    aria-label="Select dashboard shift"
    title="Filter complete dashboard by shift"
    style={{
      minWidth: 180,
      height: 38,
      borderRadius: 6,
      padding: "0 34px 0 12px",
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: "0.03em",
      color: "var(--stage-text)",
background: "var(--stage-elevated)",
border: "1px solid var(--stage-border)",
      outline: "none",
      cursor:
        !shiftRows.length || isLoading
          ? "not-allowed"
          : "pointer",
    }}
  >
    {!shiftRows.length && (
      <option value="">
        No shifts found
      </option>
    )}

    {shiftRows.map((shift) => {
      const shiftNo = Number(
        firstValue(
          shift.shift_no,
          shift.shiftNo,
          shift.no
        )
      );

      const shiftName =
        shift.shift_name ||
        shift.shiftName ||
        `Shift ${shiftNo}`;

      const isCurrent =
        Number(currentShiftNo) === shiftNo;

      return (
        <option
          key={shiftNo}
          value={shiftNo}
          style={{
            color: "#07111d",
            background: "#ffffff",
          }}
        >
          {isCurrent
            ? `${shiftName} (Current)`
            : shiftName}
        </option>
      );
    })}
  </select>

  <span className="stage-time-badge">
    {currentTime}
  </span>
              {/* <button type="button" className="stage-theme-button" onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}>
                {theme === "dark" ? <Moon size={14} strokeWidth={2.1} /> : <Sun size={14} strokeWidth={2.1} />}
                {theme === "dark" ? "Dark Mode" : "Light Mode"}
              </button> */}
            </div>
          </div>

          <div style={{ padding: "12px 14px 14px", position: "relative", zIndex: 2 }}>
            <div className="stage-info-strip">
              <InfoTile label="Live Engine" value={stageInfo.engineNo} status={stageInfo.status} />
              <InfoTile label="Operation" value={stageInfo.operation} />
              <InfoTile label="Model" value={stageInfo.model} />
              
              <InfoTile label="Stage Status" value={stageInfo.stageStatus} />
              <InfoTile label="Parts Being Scanned" value={stageInfo.partsBeingScanned} />
            </div>
          </div>
        </div>

        {apiError && (
          <div
            className="stage-enter mt-3"
            style={{
              borderRadius: 16,
              padding: "11px 14px",
              background: "rgba(229,57,53,0.09)",
              color: "#b3201d",
              border: "1px solid rgba(229,57,53,0.20)",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            API data not loaded yet: {apiError}
          </div>
        )}

 <div className="stage-enter mt-4">
  <div className="stage-kpi-strip">

    <MetricCard
      title="Total Production"
      value={summary.total}
      subtitle="Total completed engines"
      accent={brand.gold}
      dark
    />

    <MetricCard
      title="Ok"
      value={summary.okCount}
      subtitle="OK scan records"
      accent={brand.green}
      dark
    />
    <MetricCard
      title="Not OK"
      value={summary.nokCount}
      subtitle="Failed part scan records"
      accent={brand.danger}
      dark
    />
    <MetricCard
      title="Wrong Attempts"
      value={summary.wrongAttempts}
      subtitle="From payload.wrong_attempts"
      accent={brand.red}
      dark
    />
  <MetricCard
  title="Rework (Inline/Offline)"
  value={
    <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
      <span>
        {summary.inlineRework}
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: brand.gray,
            marginLeft: 4,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          IN
        </span>
      </span>
      <span>
        {summary.offlineRework}
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: brand.gray,
            marginLeft: 4,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          OFF
        </span>
      </span>
    </div>
  }
  subtitle="Inline / Offline rework records"
  accent={brand.blue}
  dark
/>

  </div>
</div>
     <div className="row g-3 mt-1 align-items-stretch">
  <div className="col-12 col-xl-6 stage-enter">
<HourlyPartScanChart
  data={hourlyData}
  isLoading={hourlyQuery.isLoading || hourlyQuery.isFetching}
  error={hourlyQuery.error?.message || ""}
  selectedShift={hourlySelectedShift}
  setSelectedShift={setHourlySelectedShift}
  shiftsApiData={shiftsApiData}
  currentShiftNo={currentShiftNo}
/>
  </div>

  <div className="col-12 col-xl-6 stage-enter">
<ModelWiseProductionCard
  data={modelWiseProduction}
  selectedShift={modelWiseSelectedShift}
  setSelectedShift={setModelWiseSelectedShift}
  shiftsApiData={shiftsApiData}
  currentShiftNo={currentShiftNo}
  isLoading={modelWiseQuery.isLoading || modelWiseQuery.isFetching}
  error={modelWiseQuery.error?.message || ""}
/>
  </div>
</div>

        <div className="stage-enter mt-4">
          <PartScanRecordsTable
            records={tableRecords}
            tableFilters={tableFilters}
            onTableFilterChange={updateTableFilter}
            resultOptions={resultOptions}
            stageStatusOptions={stageStatusOptions}
            shiftsApiData={shiftsApiData}
          />
        </div>
      </div>
    </div>
  );
};

export default PartScanStageDashboard;