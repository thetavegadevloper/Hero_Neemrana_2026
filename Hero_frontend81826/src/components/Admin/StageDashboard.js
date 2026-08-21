// import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
//   import "bootstrap/dist/css/bootstrap.min.css";
//   import { useNavigate, useParams, useSearchParams } from "react-router-dom";
//   import API_BASE_URL from "../../config";
//   import {
//     Activity,
//     AlertTriangle,
//     ArrowLeft,
//     BarChart3,
//     CheckCircle2,
//     ClipboardCheck,
//     Clock3,
//     Cpu,
//     Database,
//     Factory,
//     Filter,
//     Gauge,
//     Layers,
//     LineChart,
//     Moon,
//     RadioTower,
//     RotateCcw,
//     Settings,
//     ShieldAlert,
//     ShieldCheck,
//     Sun,
//     TimerReset,
//     Wrench,
//     X,
//     Zap,
//   } from "lucide-react";

//   const PROCESS_STAGE_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/process`;
//   const PROCESS_RESULTS_FILTER_API = `${API_BASE_URL}/api/process-results/filter`;
//   const SHIFTS_API = `${API_BASE_URL}/api/shifts`;
//   const MODELS_API = `${API_BASE_URL}/api/models`;
//   const DIFFERENT_BOLT_LIMIT_STAGE_ID =  "7cf40657-603b-452f-a266-2af890ca181f";



//   const DIFFERENT_BOLT_LIMITS = {
//   "1": {
//     label: "Bolt 1",
//     lsl: 60,
//     usl: 70,
//   },
//   "2": {
//     label: "Bolt 2",
//     lsl: 130,
//     usl: 140,
//   },
// };

//   const brand = {
//     dark: "#0b1220",
//     navy: "#172033",
//     panel: "#ffffff",
//     panel2: "#f8fafc",
//     slate: "#334155",
//     gray: "#64748b",
//     light: "#f8fafc",
//     gold: "#f59e0b",
//     red: "#dc2626",
//     white: "#ffffff",
//     green: "#16a34a",
//     danger: "#dc2626",
//     amber: "#f59e0b",
//     blue: "#1ec7f1",
//     bypass: "#7c3aed",
//   };

//   const todayInput = () => {
//     const d = new Date();
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const daysAgoInput = (days) => {
//     const d = new Date();
//     d.setDate(d.getDate() - days);
//     return dateInputFromDate(d);
//   };

//   const dateInputFromDate = (date) => {
//     if (!(date instanceof Date) || Number.isNaN(date.getTime())) return todayInput();
//     const yyyy = date.getFullYear();
//     const mm = String(date.getMonth() + 1).padStart(2, "0");
//     const dd = String(date.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const formatTime = (date) => {
//     if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--:--";
//     return date.toLocaleTimeString("en-IN", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: false,
//     });
//   };

//   const toNumber = (value, fallback = 0) => {
//     const n = Number(value);
//     return Number.isFinite(n) ? n : fallback;
//   };

//   const displayValue = (value, fallback = "-") => {
//     if (value === null || value === undefined || value === "") return fallback;
//     return value;
//   };

//   const normalizeStageNo = (value) => {
//     if (value === null || value === undefined || value === "") return "";
//     return String(value).replace(/^ST-/i, "").trim();
//   };

//   const toStageLabel = (value) => {
//     const raw = normalizeStageNo(value);
//     return raw ? `ST-${raw}` : "ST-90";
//   };

//   const normalizeResult = (value) => {
//     const result = String(value || "").trim().toUpperCase();
//     if (["OK", "PASS", "PASSED"].includes(result)) return "OK";
//     if (["NOK", "NOT OK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(result)) return "NOK";
//     if (
//   [
//     "RUNNING",
//     "INPROCESS",
//     "IN_PROCESS",
//     "IN PROCESS",
//     "IN-PROCESS",
//     "PROCESSING",
//   ].includes(result)
// ) {
//   return "IN PROCESS";
// }
//     if (!result) return "-";
//     return result;
//   };

//   const normalizeStageFlowResponse = (payload) => {
//     if (Array.isArray(payload)) return payload;
//     if (Array.isArray(payload?.data)) return payload.data;
//     if (Array.isArray(payload?.data?.data)) return payload.data.data;
//     if (Array.isArray(payload?.stages)) return payload.stages;
//     if (Array.isArray(payload?.data?.stages)) return payload.data.stages;
//     if (payload && typeof payload === "object" && payload.stage_id) return [payload];
//     return [];
//   };

//   const findSelectedStage = ({ stages, stageId, routeStepId, lineId, stageNo }) => {
//     if (!stages.length) return null;

//     const selectedStageNo = normalizeStageNo(stageNo || stageId);

    

//     const byRouteStep = routeStepId
//       ? stages.find((stage) => String(stage.route_step_id || "") === String(routeStepId))
//       : null;
//     if (byRouteStep) return byRouteStep;

//     const byStageId = stageId
//       ? stages.find((stage) => String(stage.stage_id || "") === String(stageId))
//       : null;
//     if (byStageId) return byStageId;

//     const byStageNo = selectedStageNo
//       ? stages.find((stage) => normalizeStageNo(stage.stage_no) === selectedStageNo)
//       : null;
//     if (byStageNo) return byStageNo;

//     const byLine = lineId
//       ? stages.find((stage) => String(stage.line_id || "") === String(lineId))
//       : null;
//     if (byLine) return byLine;

//     return stages[0];
//   };

//   const getPrimaryCpGroup = (stage) => {
//     const groups = Array.isArray(stage?.cp_groups) ? stage.cp_groups : [];
//     return groups[0] || null;
//   };

//   const buildRecordsFromStage = (stage) => {
//     const groups = Array.isArray(stage?.cp_groups) ? stage.cp_groups : [];
//     const fallbackTool = getPrimaryCpGroup(stage);

//     const records = groups.flatMap((group) => {
//       const groupRecords = Array.isArray(group.records) ? group.records : [];

//       return groupRecords.map((record, index) => {
//         const eventDate = record?.event_ts ? new Date(record.event_ts) : new Date();
//         const normalized = normalizeResult(record?.result);

//         return {
//           resultId: record?.result_id || `${group.measurement_key || "MEAS"}-${index}`,
//           stageNo: toStageLabel(stage?.stage_no),
//           stageName: stage?.stage_name || "-",
//           engine: record?.vin_no || record?.engine_no || stage?.engine_no || "-",
//           model: stage?.model_name || stage?.model_code || stage?.model_sku || "-",
//           machine: group?.tool_type || "DC_TOOL",
//           tool: group?.tool_code || fallbackTool?.tool_code || "-",
//           program: group?.program_name || (group?.program_no ? `PRG-${group.program_no}` : "-"),
//           programNo: group?.program_no || "-",
//           operation: stage?.operation_name || group?.program_name || "-",
//           measurementKey: group?.measurement_key || "-",
//           measurementName: group?.measurement_name || group?.measurement_key || "Torque",
//           valueType: group?.value_type || "TORQUE",
//           lsl: group?.lsl,
//           usl: group?.usl,
//           date: dateInputFromDate(eventDate),
//           time: formatTime(eventDate),
//           eventTs: eventDate.getTime(),
//           torque: toNumber(record?.value, 0),
//           angle: toNumber(record?.angle, 0),
//           cycle: "-",
//           result: normalized,
//           status: normalized,
//         };
//       });
//     });

//     return records
//       .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
//       .sort((a, b) => b.eventTs - a.eventTs)
//       .slice(0, 300);
//   };


//   const getAttemptsFromPayload = (payload) => {
//     if (!payload) return [];

//     let parsedPayload = payload;

//     if (typeof payload === "string") {
//       try {
//         parsedPayload = JSON.parse(payload);
//       } catch (error) {
//         console.error("Invalid process result value_payload:", error);
//         return [];
//       }
//     }

//     if (Array.isArray(parsedPayload)) return parsedPayload;
//     if (Array.isArray(parsedPayload.attempts)) return parsedPayload.attempts;
//     if (typeof parsedPayload === "object") return [parsedPayload];

//     return [];
//   };

//   const getAttemptResult = (attempt, fallback = "-") => {
//     return normalizeResult(
//       attempt?.attempt_result ||
//         attempt?.leak_status ||
//         attempt?.oil_status ||
//         attempt?.status ||
//         attempt?.result ||
//         fallback
//     );
//   };



//   const getFrontendBoltLimits = ({
//   stageId,
//   boltNo,
//   boltLsl,
//   boltUsl,
//   rowLsl,
//   rowUsl,
// }) => {
//   const isSpecialStage =
//     String(stageId || "")
//       .toLowerCase() ===
//     DIFFERENT_BOLT_LIMIT_STAGE_ID
//       .toLowerCase();

//   if (
//     isSpecialStage &&
//     boltNo &&
//     DIFFERENT_BOLT_LIMITS[
//       String(boltNo)
//     ]
//   ) {
//     return {
//       lsl:
//         DIFFERENT_BOLT_LIMITS[
//           String(boltNo)
//         ].lsl,

//       usl:
//         DIFFERENT_BOLT_LIMITS[
//           String(boltNo)
//         ].usl,
//     };
//   }

//   return {
//     lsl:
//       boltLsl ??
//       rowLsl ??
//       null,

//     usl:
//       boltUsl ??
//       rowUsl ??
//       null,
//   };
// };

//   const getBoltEntriesFromAttempt = (attempt) => {
//     const boltsArray = Array.isArray(attempt?.bolts) ? attempt.bolts : [];

//    if (boltsArray.length > 0) {
//   return boltsArray.map((bolt, index) => {
//     const boltNo = String(
//       bolt?.bolt_no ??
//       bolt?.boltNo ??
//       bolt?.bolt ??
//       index + 1
//     );

//     return {
//       boltNo,

//       measurementKey:
//         `BOLT_${boltNo}`,

//       measurementName:
//         `Bolt ${boltNo}`,

//       torque:
//         bolt?.torque ??
//         bolt?.torque_value ??
//         bolt?.value ??
//         "-",

//       angle:
//         bolt?.angle ??
//         bolt?.angle_value ??
//         "-",

//       result:
//         getAttemptResult(
//           bolt,
//           attempt?.attempt_result
//         ),

//       lsl:
//         bolt?.lsl ??
//         attempt?.lsl ??
//         null,

//       usl:
//         bolt?.usl ??
//         attempt?.usl ??
//         null,
//     };
//   });
// }

//     const boltsObject =
//       attempt?.bolts &&
//       !Array.isArray(attempt.bolts) &&
//       typeof attempt.bolts === "object"
//         ? attempt.bolts
//         : null;

//   if (
//   boltsObject &&
//   Object.keys(boltsObject).length > 0
// ) {
//   return Object.entries(
//     boltsObject
//   ).map(([boltNo, bolt]) => ({
//     boltNo:
//       String(boltNo),

//     measurementKey:
//       `BOLT_${boltNo}`,

//     measurementName:
//       `Bolt ${boltNo}`,

//     torque:
//       bolt?.torque ??
//       bolt?.torque_value ??
//       bolt?.value ??
//       "-",

//     angle:
//       bolt?.angle ??
//       bolt?.angle_value ??
//       "-",

//     result:
//       getAttemptResult(
//         bolt,
//         attempt?.attempt_result
//       ),

//     lsl:
//       bolt?.lsl ??
//       attempt?.lsl ??
//       null,

//     usl:
//       bolt?.usl ??
//       attempt?.usl ??
//       null,
//   }));
// }

//     return [];
//   };

//   const getNormalMeasurementFromAttempt = (attempt) => {
//     const type = String(
//       attempt?.process_type || attempt?.stage_type || ""
//     ).toUpperCase();

//     if (type === "LEAK_TEST") {
//       return {
//         measurementName: "Leak Value",
//         torque: attempt?.leak_value ?? attempt?.value ?? "-",
//         angle: "-",
//         result: getAttemptResult(attempt),

//         // do not put "-" here
//         lsl: attempt?.lsl ?? null,
//         usl: attempt?.usl ?? null,
//       };
//     }

//     if (type === "OIL_FILL") {
//       return {
//         measurementName: "Oil Level",
//         torque:
//           attempt?.oil_level_value ??
//           attempt?.oil_value ??
//           attempt?.value ??
//           "-",
//         angle: "-",
//         result: getAttemptResult(attempt),

//         // do not put "-" here
//         lsl: attempt?.lsl ?? null,
//         usl: attempt?.usl ?? null,
//       };
//     }

//     return {
//       measurementName:
//         attempt?.measurement_name ||
//         attempt?.parameter_name ||
//         attempt?.process_type ||
//         "Value",
//       torque:
//         attempt?.value ??
//         attempt?.measurement_value ??
//         attempt?.torque ??
//         attempt?.torque_value ??
//         attempt?.leak_value ??
//         attempt?.oil_level_value ??
//         "-",
//       angle: attempt?.angle ?? attempt?.angle_value ?? "-",
//       result: getAttemptResult(attempt),

//       // do not put "-" here
//       lsl: attempt?.lsl ?? null,
//       usl: attempt?.usl ?? null,
//     };
//   };

//   const buildRecordsFromProcessResults = (processResults, selectedStage, defaultStageNo) => {
//     const rows = [];

//     const data = Array.isArray(processResults) ? processResults : [];

//     data.forEach((row, rowIndex) => {
//       const attempts = getAttemptsFromPayload(row.value_payload);

//       const baseDate = row?.created_at || row?.event_ts;
//       const eventDate = baseDate ? new Date(baseDate) : new Date();

//       const baseStageNo =
//         row.stage_no ||
//         attempts?.[0]?.stage_no ||
//         selectedStage?.stage_no ||
//         defaultStageNo ||
//         "-";

//       const baseStageName =
//         row.stage_name ||
//         attempts?.[0]?.stage_name ||
//         row.stage_code ||
//         attempts?.[0]?.stage_code ||
//         selectedStage?.stage_name ||
//         "-";

//       const commonBase = {
//     engine: row.vin_no || row.engine_no || selectedStage?.engine_no || "-",
//     stageNo: toStageLabel(baseStageNo),
//     stageName: baseStageName,
//     model:
//       row.model_name ||
//       row.model_code ||
//       row.model_sku ||
//       selectedStage?.model_name ||
//       selectedStage?.model_code ||
//       selectedStage?.model_sku ||
//       "-",
//     machine:
//       row.machine_name ||
//       row.line_name ||
//       row.tool_type ||
//       selectedStage?.line_name ||
//       "-",
//     tool: row.tool_code || row.tool_type || "-",
//     program:
//       row.program_name ||
//       (row.program_no ? `PRG-${row.program_no}` : "-"),
//     programNo: row.program_no || "-",
//     operation: row.operation_name || baseStageName,
//     date: dateInputFromDate(eventDate),
//     time: formatTime(eventDate),
//     routeStepId: row.route_step_id || "-",
//     eventTs: eventDate.getTime(),
//     shiftNo: row.shift_no || "-",
//     cycle: "-",
//   };

//       if (!attempts.length) {
//         const normalizedResult = normalizeResult(row.result);

//         rows.push({
//           resultId: row.result_id || `PROCESS-${rowIndex}`,
//           ...commonBase,
//           measurementKey: "-",
//           measurementName: "-",
//           valueType: "-",
//           torque: "-",
//           angle: "-",
//           lsl: row.lsl ?? "-",
//           usl: row.usl ?? "-",
//           result: normalizedResult,
//           status: normalizedResult,
//           attemptsCount: 1,
//           rawAttempts: [],
//         });

//         return;
//       }

//       attempts.forEach((attempt, attemptIndex) => {
//         const attemptDateValue = attempt?.timestamp || row?.created_at || row?.event_ts;
//         const attemptDate = attemptDateValue ? new Date(attemptDateValue) : eventDate;

//         const attemptBase = {
//           ...commonBase,
//           stageNo: toStageLabel(attempt?.stage_no || baseStageNo),
//           stageName: attempt?.stage_name || baseStageName,
//           date: dateInputFromDate(attemptDate),
//           time: formatTime(attemptDate),
//           eventTs: attemptDate.getTime(),
//         };

//         const boltEntries = getBoltEntriesFromAttempt(attempt);

//       if (boltEntries.length > 0) {
//   boltEntries.forEach(
//     (bolt, boltIndex) => {
//       const normalizedResult =
//         normalizeResult(
//           bolt.result ||
//           row.result
//         );

//       const boltNo =
//         bolt.boltNo ||
//         String(boltIndex + 1);

//       const limits =
//         getFrontendBoltLimits({
//           stageId:
//             selectedStage?.stage_id,

//           boltNo,

//           boltLsl:
//             bolt.lsl,

//           boltUsl:
//             bolt.usl,

//           rowLsl:
//             row.lsl,

//           rowUsl:
//             row.usl,
//         });

//       rows.push({
//         resultId:
//           `${row.result_id || rowIndex}-${attemptIndex}-${boltIndex}`,

//         ...attemptBase,

//         boltNo,

//         measurementKey:
//           bolt.measurementKey ||
//           `BOLT_${boltNo}`,

//         measurementName:
//           bolt.measurementName ||
//           `Bolt ${boltNo}`,

//         valueType:
//           "TORQUE",

//         torque:
//           bolt.torque,

//         angle:
//           bolt.angle,

//         lsl:
//           limits.lsl ?? "-",

//         usl:
//           limits.usl ?? "-",

//         result:
//           normalizedResult,

//         status:
//           normalizedResult,

//         attemptIndex,

//         attemptsCount:
//           attempts.length,
//       });
//     }
//   );

//   return;
// }

//         const measurement = getNormalMeasurementFromAttempt(attempt);
//         const normalizedResult = normalizeResult(measurement.result || row.result);

//         rows.push({
//           resultId: `${row.result_id || rowIndex}-${attemptIndex}`,
//           ...attemptBase,
//           measurementKey: measurement.measurementName,
//           measurementName: measurement.measurementName,
//           valueType: "VALUE",
//           torque: measurement.torque,
//           angle: measurement.angle,
//           lsl: measurement.lsl ?? row.lsl ?? "-",
//           usl: measurement.usl ?? row.usl ?? "-",
//           result: normalizedResult,
//           status: normalizedResult,
//           attemptIndex,
//           attemptsCount: attempts.length,
//         });
//       });
//     });

//   return rows
//     .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
//     .sort((a, b) => b.eventTs - a.eventTs);
//   };

//   const buildTrendRecordsFromStage = (stage) => {
//     const records = Array.isArray(stage?.trend_records)
//       ? stage.trend_records
//       : [];

//     return records
//       .map((record, index) => {
//         const eventDate = record?.time ? new Date(record.time) : new Date();
//         const normalized = normalizeResult(record?.result);

//         return {
//           resultId: record?.resultId || `TREND-${index}`,
//           stageNo: toStageLabel(stage?.stage_no),
//           stageName: stage?.stage_name || "-",
//           engine: record?.engine || stage?.engine_no || "-",
//           model:
//             stage?.model_name ||
//             stage?.model_code ||
//             stage?.model_sku ||
//             "-",
//           machine: record?.machine || "-",
//           tool: record?.machine || "-",
//           program: record?.program || "-",
//           programNo: record?.program || "-",
//           operation: stage?.operation_name || "-",
//           measurementKey: record?.measurementName || "-",
//           measurementName: record?.measurementName || "Torque",
//           valueType: "TORQUE",
//           lsl: record?.lsl,
//           usl: record?.usl,
//           date: dateInputFromDate(eventDate),
//           time: formatTime(eventDate),
//           eventTs: eventDate.getTime(),
//           torque: toNumber(record?.torque, 0),
//           angle: toNumber(record?.angle, 0),
//           cycle: "-",
//           result: normalized,
//           status: normalized,
//         };
//       })
//       .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
//       .sort((a, b) => a.eventTs - b.eventTs);
//   };



//   const calculateMean = (values) => {
//     if (!values.length) return 0;
//     return values.reduce((sum, value) => sum + value, 0) / values.length;
//   };

//   const calculateSampleSd = (values) => {
//     if (values.length < 2) return 0;
//     const mean = calculateMean(values);
//     const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / (values.length - 1);
//     return Math.sqrt(variance);
//   };

//   const getStatusStyle = (status) => {
//     const value = String(status || "").toUpperCase();

//     if (["OK", "PASS", "RUNNING", "AUTO", "CONNECTED"].includes(value)) {
//       return {
//         bg: "rgba(33,195,107,0.12)",
//         color: "#22C55E",
//         border: "rgba(33,195,107,0.42)",
//       };
//     }

//     if (
//   [
//     "NOK",
//     "FAIL",
//     "ALARM",
//     "NOT OK",
//     "DISCONNECTED",
//     "INTERLOCK",
//     "INTERLOCKED",
//   ].includes(value)
// ) {
//       return {
//         bg: "rgba(229,57,53,0.12)",
//         color: "#EF4444",
//         border: "rgba(229,57,53,0.42)",
//       };
//     }

//     if (["BYPASS", "WARNING", "MANUAL", "IN PROCESS"].includes(value)) {
//       return {
//         bg: "rgba(247,183,49,0.16)",
//         color: "#FBBF24",
//         border: "rgba(247,183,49,0.48)",
//       };
//     }

//     return {
//       bg: "rgba(93,93,93,0.10)",
//       color: brand.slate,
//       border: "rgba(93,93,93,0.22)",
//     };
//   };

//   const StatusPill = ({ status, compact = false }) => {
//     const style = getStatusStyle(status);

//     return (
//       <span
//         style={{
//           display: "inline-flex",
//           alignItems: "center",
//           justifyContent: "center",
//           minWidth: compact ? 54 : 82,
//           padding: compact ? "4px 7px" : "7px 12px",
//           borderRadius: 4,
//           fontSize: compact ? 10 : 12,
//           fontWeight: 650,
//           background: style.bg,
//           color: style.color,
//           border: `1px solid ${style.border}`,
//           letterSpacing: "0.07em",
//           textTransform: "uppercase",
//           lineHeight: 1,
//           whiteSpace: "nowrap",
//         }}
//       >
//         {status}
//       </span>
//     );
//   };

//   const SectionCard = ({ children, className = "", style = {} }) => (
//     <div
//       className={`stage-section-card ${className}`}
//       style={{
//         background: "var(--stage-card-bg)",
//         borderRadius: 8,
//         border: "1px solid var(--stage-border)",
//         borderTop: "4px solid var(--stage-accent)",
//         boxShadow: "var(--stage-card-shadow)",
//         position: "relative",
//         overflow: "hidden",
//         ...style,
//       }}
//     >
//       {children}
//     </div>
//   );

//   const SectionTitle = ({ title, subtitle, right, icon: Icon = BarChart3 }) => (
//     <div className="stage-section-title d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
//       <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
//         {Icon && (
//           <span
//             className="stage-section-icon"
//             style={{
//               color: "var(--stage-accent)",
//               background: "var(--stage-accent-soft)",
//               border: "1px solid var(--stage-accent-border)",
//             }}
//           >
//             <Icon size={18} strokeWidth={2.4} />
//           </span>
//         )}

//         <div style={{ minWidth: 0 }}>
//           <div
//             style={{
//               fontSize: 16,
//               fontWeight: 800,
//               color: "var(--stage-text)",
//               letterSpacing: "0.035em",
//               textTransform: "uppercase",
//               lineHeight: 1.12,
//             }}
//           >
//             {title}
//           </div>

//           {subtitle && (
//             <div
//               style={{
//                 fontSize: 11,
//                 fontWeight: 700,
//                 color: "var(--stage-muted)",
//                 marginTop: 2,
//                 lineHeight: 1.35,
//                 letterSpacing: "0.02em",
//               }}
//             >
//               {subtitle}
//             </div>
//           )}
//         </div>
//       </div>

//       {right}
//     </div>
//   );


//   const MetricCard = ({ title, value, unit, subtitle, accent = brand.gold, icon: Icon = Gauge }) => (
//     <div
//       className="industrial-metric-card"
//       style={{
//         minHeight: 78,
//         borderRadius: 6,
//         padding: "9px 12px",
//         overflow: "hidden",
//         position: "relative",
//         background: "var(--stage-card-bg)",
//         color: "var(--stage-text)",
//         border: "1px solid var(--stage-border)",
//         borderLeft: `3px solid ${accent}`,
//         boxShadow: "var(--stage-card-shadow)",
//       }}
//     >
//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           background: `linear-gradient(90deg, ${accent}14 0%, transparent 38%)`,
//           pointerEvents: "none",
//         }}
//       />

//       <div style={{ position: "relative", zIndex: 2 }}>
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 7,
//             marginBottom: 5,
//             minWidth: 0,
//           }}
//         >
//           {Icon && <Icon size={17} color={accent} strokeWidth={2.25} />}

//           <div
//             style={{
//               fontSize: 11,
//               fontWeight: 800,
//               color: "var(--stage-muted)",
//               textTransform: "uppercase",
//               letterSpacing: "0.04em",
//               lineHeight: 1.1,
//               whiteSpace: "nowrap",
//               overflow: "hidden",
//               textOverflow: "ellipsis",
//             }}
//           >
//             {title}
//           </div>
//         </div>

//         <div
//           style={{
//             display: "flex",
//             alignItems: "baseline",
//             gap: 7,
//             lineHeight: 1,
//           }}
//         >
//           <div
//             style={{
//               fontSize: "clamp(27px, 2.15vw, 34px)",
//               fontWeight: 900,
//               color: "var(--stage-text)",
//               letterSpacing: "-0.04em",
//               lineHeight: 1,
//             }}
//           >
//             {displayValue(value)}
//           </div>

//           {unit && (
//             <span
//               style={{
//                 fontSize: 12,
//                 fontWeight: 900,
//                 color: "var(--stage-muted)",
//               }}
//             >
//               {unit}
//             </span>
//           )}
//         </div>

//         <div
//           style={{
//             marginTop: 5,
//             fontSize: 10.5,
//             fontWeight: 700,
//             color: "var(--stage-muted)",
//             whiteSpace: "nowrap",
//             overflow: "hidden",
//             textOverflow: "ellipsis",
//             letterSpacing: "0.03em",
//             textTransform: "uppercase",
//           }}
//         >
//           {subtitle}
//         </div>
//       </div>
//     </div>
//   );


//   const InfoTile = ({ label, value, status, icon: Icon = ClipboardCheck }) => (
//     <div
//       className="stage-info-tile"
//       style={{
//         borderRadius: 6,
//         padding: "7px 9px",
//         background: "var(--stage-elevated)",
//         border: "1px solid var(--stage-border)",
//         minHeight: 56,
//         boxShadow: "var(--stage-inner-shadow)",
//       }}
//     >
//       <div
//         style={{
//           display: "flex",
//           alignItems: "center",
//           gap: 6,
//           marginBottom: 4,
//           minWidth: 0,
//         }}
//       >
//         {Icon && <Icon size={14} color="var(--stage-accent)" strokeWidth={2.25} />}

//         <div
//           style={{
//             fontSize: 10.5,
//             fontWeight: 800,
//             color: "var(--stage-muted)",
//             textTransform: "uppercase",
//             letterSpacing: "0.055em",
//             lineHeight: 1.2,
//             whiteSpace: "nowrap",
//             overflow: "hidden",
//             textOverflow: "ellipsis",
//           }}
//         >
//           {label}
//         </div>
//       </div>

//       <div className="d-flex justify-content-between align-items-end gap-2">
//         <div
//           style={{
//             fontSize: 16,
//             fontWeight: 850,
//             color: "var(--stage-text)",
//             lineHeight: 1.1,
//             maxWidth: "100%",
//             overflow: "hidden",
//             textOverflow: "ellipsis",
//             whiteSpace: "nowrap",
//           }}
//           title={displayValue(value)}
//         >
//           {displayValue(value)}
//         </div>

//         {status && <StatusPill status={status} compact />}
//       </div>
//     </div>
//   );


//   const CircularGauge = ({ label, value, color = brand.gold, sub }) => {
//     const radius = 43;
//     const circumference = 2 * Math.PI * radius;
//     const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
//     const offset = circumference - (safeValue / 100) * circumference;

//     return (
//       <SectionCard style={{ padding: 15, textAlign: "center", minHeight: 162 }}>
//         <svg width="104" height="104" viewBox="0 0 112 112">
//           <circle cx="56" cy="56" r={radius} fill="none" stroke="var(--stage-grid)" strokeWidth="11" />
//           <circle
//             cx="56"
//             cy="56"
//             r={radius}
//             fill="none"
//             stroke={color}
//             strokeWidth="11"
//             strokeLinecap="round"
//             strokeDasharray={circumference}
//             strokeDashoffset={offset}
//             transform="rotate(-90 56 56)"
//           />
//           <text x="56" y="54" textAnchor="middle" style={{ fontSize: 23, fontWeight: 500, fill: brand.dark }}>
//             {safeValue.toFixed(0)}
//           </text>
//           <text x="56" y="71" textAnchor="middle" style={{ fontSize: 10, fontWeight: 300, fill: "var(--stage-muted)" }}>
//             %
//           </text>
//         </svg>
//         <div style={{ fontSize: 13, fontWeight: 400, color: brand.dark }}>{label}</div>
//         {sub && <div style={{ fontSize: 11, fontWeight: 300, color: brand.gray }}>{sub}</div>}
//       </SectionCard>
//     );
//   };

//   const SmallSignal = ({ name, value, status }) => {
//     const s = getStatusStyle(status);

//     return (
//       <div
//         className="d-flex align-items-center justify-content-between gap-2"
//         style={{
//           padding: "10px 0",
//           borderBottom: "1px solid rgba(255,255,255,0.10)",
//         }}
//       >
//         <div>
//           <div style={{ fontSize: 13, fontWeight: 300, color: "rgba(255,255,255,0.76)" }}>{name}</div>
//           <div style={{ fontSize: 11, fontWeight: 300, color: "rgba(255,255,255,0.48)" }}>Signal value</div>
//         </div>
//         <div className="d-flex align-items-center gap-2">
//           <span style={{ fontSize: 14, fontWeight: 500, color: "#ffffff" }}>{displayValue(value)}</span>
//           <span
//             style={{
//               width: 10,
//               height: 10,
//               borderRadius: "50%",
//               background: s.color,
//               boxShadow: `0 0 0 4px ${s.bg}`,
//             }}
//           />
//         </div>
//       </div>
//     );
//   };



//   const generateStageRecords = (stageNo) => {
//     const base = new Date();
//     base.setHours(7, 0, 0, 0);

//     const machines = ["DC TOOL-01", "DC TOOL-02", "DC TOOL-03"];
//     const models = ["MODEL-A", "MODEL-B", "MODEL-C"];
//     const programs = ["PRG-01", "PRG-02", "PRG-03", "PRG-04"];

//     return Array.from({ length: 300 }, (_, index) => {
//       const dt = new Date(base.getTime() + index * 52 * 1000);
//       const forcedHigh = index % 53 === 0;
//       const forcedLow = index % 41 === 0 && index % 53 !== 0;
//       const normalTorque = 20.45 + Math.sin(index / 9) * 0.72 + ((index % 11) - 5) * 0.035;
//       const torque = forcedHigh ? 23.15 : forcedLow ? 17.65 : Number(normalTorque.toFixed(2));
//       const angle = forcedHigh ? 46.4 : forcedLow ? 34.8 : Number((40.2 + Math.cos(index / 11) * 1.4).toFixed(1));
//       const result = torque >= 18 && torque <= 22 && angle >= 35 && angle <= 45 ? "OK" : "NOK";

//       return {
//         resultId: `STATIC-${index}`,
//         stageNo,
//         stageName: "Fuel Pump Sub Assembly",
//         engine: `ENG${String(16701 + index).padStart(6, "0")}`,
//         model: models[index % models.length],
//         machine: machines[index % machines.length],
//         tool: `TOOL-${String((index % 4) + 1).padStart(2, "0")}`,
//         program: programs[index % programs.length],
//         programNo: (index % 4) + 1,
//         operation: "Fuel Pump Tightening",
//         measurementKey: "BOLT_1",
//         measurementName: "Bolt 1",
//         valueType: "TORQUE",
//         lsl: 18,
//         usl: 22,
//         date: todayInput(),
//         time: formatTime(dt),
//         eventTs: dt.getTime(),
//         torque,
//         angle,
//         cycle: 38 + (index % 9),
//         result,
//         status: result,
//       };
//     })
//       .reverse()
//       .slice(0, 300);
//   };

//   const generateHourlyData = (records) => {
//     const hours = ["07-08", "08-09", "09-10", "10-11", "11-12", "12-13", "13-14", "14-15"];
//     return hours.map((hour, index) => {
//       const [start] = hour.split("-");
//       const actualFromRecords = records.filter((row) => row.time.startsWith(start)).length;
//       const actual = actualFromRecords || 35 + index * 4;
//       const okFromRecords = records.filter((row) => row.time.startsWith(start) && row.result === "OK").length;
//       const ok = actualFromRecords ? okFromRecords : actual - (index % 3);
//       const nok = Math.max(actual - ok, index % 3);
//       return { hour, target: 58, actual, ok, nok };
//     });
//   };


// const TorqueTrendChart = ({
//   data = [],
//   stats = {},
//   filterControls,
//   isLoading = false,
//   error = "",
// }) => {
//   const [hoverIndex, setHoverIndex] = useState(null);

//   const trendRecords = useMemo(() => {
//     return [...data]
//       .filter((row) =>
//         Number.isFinite(Number(row.torque))
//       )
//       .sort(
//         (a, b) =>
//           Number(b.eventTs || 0) -
//           Number(a.eventTs || 0)
//       );
//   }, [data]);

//   useEffect(() => {
//     setHoverIndex(null);
//   }, [data]);

//   const chart = useMemo(() => {
//     const values = trendRecords.map(
//       (row) => Number(row.torque)
//     );

//     const calculatedMean =
//       calculateMean(values);

//     const calculatedSd =
//       calculateSampleSd(values);

//     const mean = Number.isFinite(
//       Number(stats?.mean)
//     )
//       ? Number(stats.mean)
//       : calculatedMean;

//     const sd = Number.isFinite(
//       Number(stats?.sd)
//     )
//       ? Math.abs(Number(stats.sd))
//       : calculatedSd;

//     const lsl = Number.isFinite(
//       Number(stats?.lsl)
//     )
//       ? Number(stats.lsl)
//       : undefined;

//     const usl = Number.isFinite(
//       Number(stats?.usl)
//     )
//       ? Number(stats.usl)
//       : undefined;

//     const referenceValues = [
//       mean,
//       mean - sd,
//       mean + sd,
//       lsl,
//       usl,
//     ].filter(Number.isFinite);

//     const allValues = [
//       ...values,
//       ...referenceValues,
//     ];

// const rawMin = allValues.length
//   ? Math.min(...allValues)
//   : 0;

// const rawMax = allValues.length
//   ? Math.max(...allValues)
//   : 10;

// // tighter padding so the trend does not look too flat
// const padding = Math.max(
//   (rawMax - rawMin) * 0.05,
//   0.5
// );

// const min = rawMin - padding;
// const max = rawMax + padding;
// const range = max - min || 1;

// // bigger chart height
// const height = 420;
// const left = 64;
// const right = 32;
// const top = 24;
// const bottom = 58;

// // 38px makes a 300-record chart more than 11,000px wide.
// // 18–22px is enough for an industrial trend chart.
// const pointSpacing = 20;
// const minimumWidth = 760;
// const maximumWidth = 6000;

// const calculatedWidth =
//   left +
//   right +
//   Math.max(trendRecords.length - 1, 1) * pointSpacing;

// const width = Math.min(
//   maximumWidth,
//   Math.max(minimumWidth, calculatedWidth)
// );

// const needsScroll = calculatedWidth > minimumWidth;
    

//     const chartWidth =
//       width - left - right;

//     const chartHeight =
//       height - top - bottom;

//     const yForValue = (value) =>
//       top +
//       chartHeight -
//       ((Number(value) - min) / range) *
//         chartHeight;

//     const coordinates = trendRecords.map(
//       (item, index) => {
//         const x =
//           trendRecords.length <= 1
//             ? left + chartWidth / 2
//             : left +
//               (index /
//                 (trendRecords.length - 1)) *
//                 chartWidth;

//         return {
//           ...item,
//           x,
//           y: yForValue(item.torque),
//         };
//       }
//     );

//     return {
//       width,
//       height,
//       left,
//       right,
//       top,
//       bottom,
//       chartWidth,
//       chartHeight,
//       coordinates,
//       mean,
//       sd,
//       lsl,
//       usl,
//       min,
//       max,
//       needsScroll,
//       yForValue,
//     };
//   }, [trendRecords, stats]);

//   const hovered =
//   hoverIndex !== null
//     ? chart.coordinates[hoverIndex]
//     : null;

//   const sigma =
//     hovered &&
//     chart.sd > 0
//       ? (
//           (Number(hovered.torque) -
//             chart.mean) /
//           chart.sd
//         ).toFixed(2)
//       : "0.00";

// const handlePointerMove = useCallback(
//   (event) => {
//     const totalPoints = chart.coordinates.length;

//     if (!totalPoints) return;

//     const svg = event.currentTarget;
//     const rect = svg.getBoundingClientRect();

//     if (!rect.width) return;

//     // Convert browser X position into SVG viewBox coordinates.
//     const pointerX =
//       ((event.clientX - rect.left) / rect.width) * chart.width;

//     const clampedX = Math.max(
//       chart.left,
//       Math.min(pointerX, chart.width - chart.right)
//     );

//     let nearestIndex = 0;

//     if (totalPoints > 1) {
//       const ratio =
//         (clampedX - chart.left) / chart.chartWidth;

//       nearestIndex = Math.round(
//         ratio * (totalPoints - 1)
//       );

//       nearestIndex = Math.max(
//         0,
//         Math.min(totalPoints - 1, nearestIndex)
//       );
//     }

//     setHoverIndex((currentIndex) =>
//       currentIndex === nearestIndex
//         ? currentIndex
//         : nearestIndex
//     );
//   },
//   [
//     chart.coordinates.length,
//     chart.width,
//     chart.left,
//     chart.right,
//     chart.chartWidth,
//   ]
// );

//   const referenceLines = [
//     {
//       label: "Mean",
//       value: chart.mean,
//       color: "#22c55e",
//       dash: "5 5",
//     },
//     {
//       label: "+1σ",
//       value: chart.mean + chart.sd,
//       color: "#94a3b8",
//       dash: "3 5",
//     },
//     {
//       label: "-1σ",
//       value: chart.mean - chart.sd,
//       color: "#94a3b8",
//       dash: "3 5",
//     },
//     {
//       label: "LSL",
//       value: chart.lsl,
//       color: "#38bdf8",
//       dash: "7 5",
//     },
//     {
//       label: "USL",
//       value: chart.usl,
//       color: "#f97316",
//       dash: "7 5",
//     },
//   ].filter((line) =>
//     Number.isFinite(line.value)
//   );

//   const xLabelInterval = Math.max(
//     Math.ceil(
//       trendRecords.length / 12
//     ),
//     1
//   );

//   return (
//   <SectionCard
//   className="torque-trend-card"
//   style={{
//     padding: 14,
//   }}
// >
//       <SectionTitle
//         title={`Torque Trend (${trendRecords.length} Records)`}
//         subtitle={`Model: ${
//           stats?.model || "-"
//         }${
//           stats?.modelName
//             ? ` - ${stats.modelName}`
//             : ""
//         } · newest VIN/engine appears first`}
//         right={
//           <div className="trend-summary-strip">
//             <span>
//               Mean
//               <strong>
//                 {Number.isFinite(
//                   chart.mean
//                 )
//                   ? chart.mean.toFixed(2)
//                   : "-"}
//               </strong>
//             </span>

//             <span>
//               σ
//               <strong>
//                 {Number.isFinite(chart.sd)
//                   ? chart.sd.toFixed(2)
//                   : "-"}
//               </strong>
//             </span>

//             <span>
//               LSL
//               <strong>
//                 {Number.isFinite(
//                   chart.lsl
//                 )
//                   ? chart.lsl.toFixed(2)
//                   : "-"}
//               </strong>
//             </span>

//             <span>
//               USL
//               <strong>
//                 {Number.isFinite(
//                   chart.usl
//                 )
//                   ? chart.usl.toFixed(2)
//                   : "-"}
//               </strong>
//             </span>
//           </div>
//         }
//       />

//       {filterControls && (
//         <div className="torque-filter-box">
//           {filterControls}
//         </div>
//       )}

//       {isLoading ? (
//         <div className="trend-empty-state">
//           Loading trend data...
//         </div>
//       ) : error ? (
//         <div className="trend-empty-state trend-error-state">
//           {error}
//         </div>
//       ) : !trendRecords.length ? (
//         <div className="trend-empty-state">
//           No torque records found for the selected
//           model and time range.
//         </div>
//       ) : (
//         <div className="torque-chart-layout">
//           <div
//             className="torque-chart-scroll"
//             style={{
//               overflowX: chart.needsScroll
//                 ? "auto"
//                 : "hidden",
//             }}
//           >
//             <svg
//               viewBox={`0 0 ${chart.width} ${chart.height}`}
//               className="torque-chart-svg"
//               style={{
//                 width: chart.needsScroll
//                   ? `${chart.width}px`
//                   : "100%",

//                 minWidth: chart.needsScroll
//                   ? `${chart.width}px`
//                   : "100%",

//                 height: `${chart.height}px`,
//               }}
//               onPointerMove={handlePointerMove}
// onPointerLeave={() => setHoverIndex(null)}
//             >
//               {[0, 1, 2, 3, 4].map(
//                 (gridIndex) => {
//                   const y =
//                     chart.top +
//                     gridIndex *
//                       (chart.chartHeight / 4);

//                   const value =
//                     chart.max -
//                     gridIndex *
//                       ((chart.max -
//                         chart.min) /
//                         4);

//                   return (
//                     <g key={gridIndex}>
//                       <line
//                         x1={chart.left}
//                         y1={y}
//                         x2={
//                           chart.width -
//                           chart.right
//                         }
//                         y2={y}
//                         stroke="var(--stage-grid)"
//                         strokeWidth="1"
//                       />

//                       <text
//                         x={chart.left - 10}
//                         y={y + 4}
//                         textAnchor="end"
//                         className="trend-axis-text"
//                       >
//                         {value.toFixed(1)}
//                       </text>
//                     </g>
//                   );
//                 }
//               )}

//               {Number.isFinite(chart.lsl) &&
//   Number.isFinite(chart.usl) && (
//     <rect
//       x={chart.left}
//       y={chart.yForValue(chart.usl)}
//       width={chart.width - chart.left - chart.right}
//       height={
//         chart.yForValue(chart.lsl) -
//         chart.yForValue(chart.usl)
//       }
//       fill="rgba(56, 189, 248, 0.08)"
//       stroke="rgba(56, 189, 248, 0.18)"
//       strokeWidth="1"
//       rx="4"
//     />
// )}

//               {referenceLines.map(
//                 (line) => {
//                   const y =
//                     chart.yForValue(
//                       line.value
//                     );

//                   if (
//                     y < chart.top ||
//                     y >
//                       chart.top +
//                         chart.chartHeight
//                   ) {
//                     return null;
//                   }

//                   return (
//                     <g
//                       key={`${line.label}-${line.value}`}
//                     >
//                       <line
//                         x1={chart.left}
//                         y1={y}
//                         x2={
//                           chart.width -
//                           chart.right
//                         }
//                         y2={y}
//                         stroke={line.color}
//                         strokeWidth="1.4"
//                         strokeDasharray={
//                           line.dash
//                         }
//                       />

//                      <text
//   x={chart.left + 8}
//   y={y - 6}
//   textAnchor="start"
//   style={{
//     fill: line.color,
//     fontSize: 10,
//     fontWeight: 800,
//   }}
// >
//   {line.label} {Number(line.value).toFixed(2)}
// </text>
//                     </g>
//                   );
//                 }
//               )}

//               <polyline
//                 fill="none"
//                 stroke="#f59e0b"
//                 strokeWidth="2.7"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 points={chart.coordinates
//                   .map(
//                     (point) =>
//                       `${point.x},${point.y}`
//                   )
//                   .join(" ")}
//               />

//               {chart.coordinates.map((point, index) => {
//   const isHovered = index === hoverIndex;
//   const isNok = point.result === "NOK";

//   const shouldRenderPoint =
//     isHovered ||
//     isNok ||
//     index % 5 === 0;

//   if (!shouldRenderPoint) {
//     return null;
//   }

//   return (
//     <g key={`${point.resultId}-${index}`}>
//       <circle
//         cx={point.x}
//         cy={point.y}
//         r={isHovered ? 6 : isNok ? 4.5 : 3}
//         fill={isNok ? "#ef4444" : "#ffffff"}
//         stroke={isNok ? "#ef4444" : "#f59e0b"}
//         strokeWidth={isHovered ? 3 : 2}
//         pointerEvents="none"
//       />
//     </g>
//   );
// })}

//               {hovered && (
//                 <line
//                   x1={hovered.x}
//                   y1={chart.top}
//                   x2={hovered.x}
//                   y2={
//                     chart.top +
//                     chart.chartHeight
//                   }
//                   stroke="rgba(245,158,11,0.55)"
//                   strokeDasharray="4 5"
//                 />
//               )}
//             </svg>
//           </div>

//           <div className="torque-hover-box">
//             {hovered ? (
//               <>
//                 <div className="trend-hover-header">
//                   <div>
//                     <span>
//                       VIN / Engine
//                     </span>

//                     <strong>
//                       {hovered.engine}
//                     </strong>
//                   </div>

//                   <StatusPill
//                     status={
//                       hovered.result
//                     }
//                     compact
//                   />
//                 </div>

//                 <div className="trend-hover-model">
//                   <span>Model</span>

//                   <strong>
//                     {hovered.model}
//                     {hovered.modelName &&
//                     hovered.modelName !== "-"
//                       ? ` - ${hovered.modelName}`
//                       : ""}
//                   </strong>
//                 </div>

//                 <div className="trend-hover-grid">
//                   <div>
//                     <span>Torque</span>
//                     <strong>
//                       {Number(
//                         hovered.torque
//                       ).toFixed(2)}{" "}
//                       Nm
//                     </strong>
//                   </div>

//                   <div>
//                     <span>LSL</span>
//                     <strong>
//                       {Number.isFinite(
//                         Number(
//                           hovered.lsl ??
//                             chart.lsl
//                         )
//                       )
//                         ? Number(
//                             hovered.lsl ??
//                               chart.lsl
//                           ).toFixed(2)
//                         : "-"}
//                     </strong>
//                   </div>

//                   <div>
//                     <span>USL</span>
//                     <strong>
//                       {Number.isFinite(
//                         Number(
//                           hovered.usl ??
//                             chart.usl
//                         )
//                       )
//                         ? Number(
//                             hovered.usl ??
//                               chart.usl
//                           ).toFixed(2)
//                         : "-"}
//                     </strong>
//                   </div>

//                   <div>
//                     <span>Sigma</span>
//                     <strong>
//                       {sigma} σ
//                     </strong>
//                   </div>

//                   <div>
//                     <span>Tool</span>
//                     <strong>
//                       {hovered.tool}
//                     </strong>
//                   </div>

//                   <div>
//                     <span>Program</span>
//                     <strong>
//                       {hovered.program}
//                     </strong>
//                   </div>
//                 </div>

//                 <div className="trend-hover-footer">
//                   {hovered.fullDate}
//                 </div>
//               </>
//             ) : (
//               <div className="trend-empty-hover">
//                 Move over a chart point to inspect
//                 its data.
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </SectionCard>
//   );
// };

// const ProductionBarChart = ({
//   data = [],
//   isLoading = false,
//   error = "",
//   shiftLabel = "Current Shift",
// }) => {
//   const [hoverIndex, setHoverIndex] = useState(null);

//   const chartData = Array.isArray(data) ? data : [];

//   const maxValue = Math.max(
//     ...chartData.map((item) =>
//       Number(
//         item.total ??
//           (Number(item.ok || 0) + Number(item.nok || 0))
//       )
//     ),
//     1
//   );

//   const hovered =
//     hoverIndex !== null ? chartData[hoverIndex] : null;

//   const chartLeft = 50;
//   const chartRight = 735;
//   const chartBase = 198;
//   const chartHeight = 145;
//   const availableWidth = chartRight - chartLeft;

//   return (
//     <SectionCard
//       className="industrial-chart-card"
//       style={{
//         padding: 12,
//         height: 375,
//         minHeight: 375,
//       }}
//     >
//       <SectionTitle
//         title="Hourly Production"
//         icon={BarChart3}
//         subtitle={`Total production with OK/NOK split — ${shiftLabel}.`}
//       />

//       <div
//         className="industrial-chart-body"
//         onMouseLeave={() => setHoverIndex(null)}
//       >
//         {hovered && (
//           <div className="industrial-tooltip">
//             <div className="industrial-tooltip-title">
//               {hovered.hour}
//             </div>

//             <div className="industrial-tooltip-row">
//               Total: <strong>{hovered.total}</strong>
//             </div>

//             <div className="industrial-tooltip-row">
//               OK: <strong>{hovered.ok}</strong>
//               {" | "}
//               NOK: <strong>{hovered.nok}</strong>
//             </div>
//           </div>
//         )}

//         <svg
//           viewBox="0 0 760 250"
//           className="industrial-svg-chart"
//         >
//           {[0, 1, 2, 3, 4].map((gridIndex) => (
//             <line
//               key={gridIndex}
//               x1={chartLeft}
//               y1={30 + gridIndex * 42}
//               x2={chartRight}
//               y2={30 + gridIndex * 42}
//               stroke="var(--stage-grid)"
//             />
//           ))}

//           {isLoading ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message"
//             >
//               Loading hourly production...
//             </text>
//           ) : error ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message industrial-chart-error"
//             >
//               {error}
//             </text>
//           ) : chartData.length === 0 ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message"
//             >
//               No hourly production data available
//             </text>
//           ) : (
//             chartData.map((item, index) => {
//               const total = Number(
//                 item.total ??
//                   (Number(item.ok || 0) +
//                     Number(item.nok || 0))
//               );

//               const ok = Number(item.ok || 0);
//               const nok = Number(item.nok || 0);

//               const groupWidth =
//                 availableWidth / chartData.length;

//               const centerX =
//                 chartLeft +
//                 groupWidth * index +
//                 groupWidth / 2;

//               const barWidth = Math.min(
//                 22,
//                 Math.max(12, groupWidth * 0.27)
//               );

//               const totalX =
//                 centerX - barWidth - 3;

//               const resultX =
//                 centerX + 3;

//               const totalHeight =
//                 (total / maxValue) * chartHeight;

//               const okHeight =
//                 (ok / maxValue) * chartHeight;

//               const nokHeight =
//                 (nok / maxValue) * chartHeight;

//               return (
//                 <g
//                   key={`${item.hour}-${index}`}
//                   onMouseEnter={() => setHoverIndex(index)}
//                 >
//                   <rect
//                     x={centerX - groupWidth / 2}
//                     y="18"
//                     width={groupWidth}
//                     height="205"
//                     fill="transparent"
//                   />

//                   {/* Total bar */}
//                   <rect
//                     x={totalX}
//                     y={chartBase - totalHeight}
//                     width={barWidth}
//                     height={totalHeight}
//                     rx="3"
//                     fill={brand.blue}
//                     opacity="0.85"
//                   />

//                   {/* Total value */}
//                   <text
//                     x={totalX + barWidth / 2}
//                     y={chartBase - totalHeight - 7}
//                     textAnchor="middle"
//                     className="industrial-value-label"
//                   >
//                     {total}
//                   </text>

//                   {/* OK portion */}
//                   <rect
//                     x={resultX}
//                     y={chartBase - okHeight - nokHeight}
//                     width={barWidth}
//                     height={okHeight}
//                     rx="3"
//                     fill={brand.green}
//                   />

//                   {/* NOK portion */}
//                   <rect
//                     x={resultX}
//                     y={chartBase - nokHeight}
//                     width={barWidth}
//                     height={nokHeight}
//                     rx="3"
//                     fill={brand.danger}
//                   />

//                   <text
//                     x={centerX}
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

//       <div className="industrial-chart-legend">
//         {[
//           ["Total", brand.blue],
//           ["OK", brand.green],
//           ["NOK", brand.danger],
//         ].map(([label, color]) => (
//           <div
//             key={label}
//             className="industrial-legend-item"
//           >
//             <span style={{ background: color }} />
//             {label}
//           </div>
//         ))}
//       </div>
//     </SectionCard>
//   );
// };

// const ModelProductionPareto = ({
//   data = [],
//   isLoading = false,
//   error = "",
//   shiftLabel = "Current Shift",
// }) => {
//   const [hoverIndex, setHoverIndex] = useState(null);

//   const rows = Array.isArray(data) ? data : [];

//   const maxValue = Math.max(
//     ...rows.map((item) =>
//       Number(
//         item.total ??
//           (Number(item.ok || 0) + Number(item.nok || 0))
//       )
//     ),
//     1
//   );

//   const hovered =
//     hoverIndex !== null ? rows[hoverIndex] : null;

//   const chartLeft = 50;
//   const chartRight = 735;
//   const chartBase = 198;
//   const chartHeight = 145;
//   const availableWidth = chartRight - chartLeft;

//   return (
//     <SectionCard
//       className="industrial-chart-card"
//       style={{
//         padding: 12,
//         height: 375,
//         minHeight: 375,
//       }}
//     >
//       <SectionTitle
//         title="Model-wise Production"
//         icon={Layers}
//         subtitle={`Total production with OK/NOK split — ${shiftLabel}.`}
//       />

//       <div
//         className="industrial-chart-body"
//         onMouseLeave={() => setHoverIndex(null)}
//       >
//         {hovered && (
//           <div className="industrial-tooltip">
//             <div className="industrial-tooltip-title">
//               {hovered.model}
//             </div>

//             <div className="industrial-tooltip-row">
//               Total: <strong>{hovered.total}</strong>
//             </div>

//             <div className="industrial-tooltip-row">
//               OK: <strong>{hovered.ok}</strong>
//               {" | "}
//               NOK: <strong>{hovered.nok}</strong>
//             </div>
//           </div>
//         )}

//         <svg
//           viewBox="0 0 760 250"
//           className="industrial-svg-chart"
//         >
//           {[0, 1, 2, 3, 4].map((gridIndex) => (
//             <line
//               key={gridIndex}
//               x1={chartLeft}
//               y1={30 + gridIndex * 42}
//               x2={chartRight}
//               y2={30 + gridIndex * 42}
//               stroke="var(--stage-grid)"
//             />
//           ))}

//           {isLoading ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message"
//             >
//               Loading model-wise production...
//             </text>
//           ) : error ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message industrial-chart-error"
//             >
//               {error}
//             </text>
//           ) : rows.length === 0 ? (
//             <text
//               x="380"
//               y="125"
//               textAnchor="middle"
//               className="industrial-chart-message"
//             >
//               No model-wise production data available
//             </text>
//           ) : (
//             rows.map((item, index) => {
//               const total = Number(
//                 item.total ??
//                   (Number(item.ok || 0) +
//                     Number(item.nok || 0))
//               );

//               const ok = Number(item.ok || 0);
//               const nok = Number(item.nok || 0);

//               const groupWidth =
//                 availableWidth / rows.length;

//               const centerX =
//                 chartLeft +
//                 groupWidth * index +
//                 groupWidth / 2;

//               const barWidth = Math.min(
//                 34,
//                 Math.max(18, groupWidth * 0.18)
//               );

//               const totalX =
//                 centerX - barWidth - 5;

//               const resultX =
//                 centerX + 5;

//               const totalHeight =
//                 (total / maxValue) * chartHeight;

//               const okHeight =
//                 (ok / maxValue) * chartHeight;

//               const nokHeight =
//                 (nok / maxValue) * chartHeight;

//               return (
//                 <g
//                   key={`${item.model}-${index}`}
//                   onMouseEnter={() => setHoverIndex(index)}
//                 >
//                   <rect
//                     x={centerX - groupWidth / 2}
//                     y="18"
//                     width={groupWidth}
//                     height="205"
//                     fill="transparent"
//                   />

//                   {/* Total bar */}
//                   <rect
//                     x={totalX}
//                     y={chartBase - totalHeight}
//                     width={barWidth}
//                     height={totalHeight}
//                     rx="3"
//                     fill={brand.blue}
//                     opacity="0.85"
//                   />

//                   {/* Total value */}
//                   <text
//                     x={totalX + barWidth / 2}
//                     y={chartBase - totalHeight - 7}
//                     textAnchor="middle"
//                     className="industrial-value-label"
//                   >
//                     {total}
//                   </text>

//                   {/* OK portion */}
//                   <rect
//                     x={resultX}
//                     y={chartBase - okHeight - nokHeight}
//                     width={barWidth}
//                     height={okHeight}
//                     rx="3"
//                     fill={brand.green}
//                   />

//                   {/* NOK portion */}
//                   <rect
//                     x={resultX}
//                     y={chartBase - nokHeight}
//                     width={barWidth}
//                     height={nokHeight}
//                     rx="3"
//                     fill={brand.danger}
//                   />

//                   <text
//                     x={centerX}
//                     y="226"
//                     textAnchor="middle"
//                     className="industrial-axis-label"
//                   >
//                     {String(item.model || "-").slice(0, 14)}
//                   </text>
//                 </g>
//               );
//             })
//           )}
//         </svg>
//       </div>

//       <div className="industrial-chart-legend">
//         {[
//           ["Total", brand.blue],
//           ["OK", brand.green],
//           ["NOK", brand.danger],
//         ].map(([label, color]) => (
//           <div
//             key={label}
//             className="industrial-legend-item"
//           >
//             <span style={{ background: color }} />
//             {label}
//           </div>
//         ))}
//       </div>
//     </SectionCard>
//   );
// };




// const parseValuePayload = (payload) => {
//   if (!payload) return {};

//   if (
//     typeof payload === "object" &&
//     !Array.isArray(payload)
//   ) {
//     return payload;
//   }

//   if (typeof payload === "string") {
//     try {
//       const parsed = JSON.parse(payload);

//       return parsed &&
//         typeof parsed === "object" &&
//         !Array.isArray(parsed)
//         ? parsed
//         : {};
//     } catch (error) {
//       console.error(
//         "Invalid process result value_payload:",
//         error
//       );

//       return {};
//     }
//   }

//   return {};
// };





// const buildEngineSummaries = (
//   processResults,
//   selectedStage,
//   defaultStageNo
// ) => {
//   const rows = Array.isArray(processResults)
//     ? processResults
//     : [];

//   const engineMap = new Map();

//   rows.forEach((row) => {
//     const engine = String(
//       row.vin_no ||
//         row.engine_no ||
//         ""
//     ).trim();

//     if (!engine) return;

//     const payload = parseValuePayload(
//       row.value_payload
//     );

//     const attempts =
//       getAttemptsFromPayload(
//         row.value_payload
//       );

//     // Prefer event_ts because that represents
//     // the actual process-result timestamp.
//     const baseDate =
//       row.event_ts ||
//       row.created_at;

//     const eventDate = baseDate
//       ? new Date(baseDate)
//       : new Date();

//     if (Number.isNaN(eventDate.getTime())) {
//       return;
//     }

//     const rowLsl =
//       row.lsl !== null &&
//       row.lsl !== undefined &&
//       row.lsl !== "" &&
//       Number.isFinite(Number(row.lsl))
//         ? Number(row.lsl)
//         : null;

//     const rowUsl =
//       row.usl !== null &&
//       row.usl !== undefined &&
//       row.usl !== "" &&
//       Number.isFinite(Number(row.usl))
//         ? Number(row.usl)
//         : null;

//     const model =
//       row.model_name ||
//       row.model_code ||
//       row.model_sku ||
//       selectedStage?.model_name ||
//       selectedStage?.model_code ||
//       "-";

//     const tool =
//       row.tool_code ||
//       row.tool_type ||
//       "-";

//     const program =
//       row.program_name ||
//       (row.program_no
//         ? `PRG-${row.program_no}`
//         : "-");

//     const stageNoLabel = toStageLabel(
//       row.stage_no ||
//         selectedStage?.stage_no ||
//         defaultStageNo
//     );

//     const stageName =
//       row.stage_name ||
//       selectedStage?.stage_name ||
//       "-";

//     // Rework comes directly from:
//     // value_payload.rework
//     const rowIsRework =
//       payload.rework === true;

//       // The top-level database result is the authoritative
// // result for this process-result record.
// const rowResult = normalizeResult(row.result);

//     const attemptEntries = attempts.length
//       ? attempts.map(
//           (attempt, attemptIndex) => {
//             const boltEntries =
//               getBoltEntriesFromAttempt(
//                 attempt
//               );

//             const attemptDateValue =
//               attempt?.timestamp ||
//               attempt?.event_ts ||
//               baseDate;

//             const attemptDate =
//               attemptDateValue
//                 ? new Date(
//                     attemptDateValue
//                   )
//                 : eventDate;

//             const attemptIsRework =
//               rowIsRework ||
//               attempt?.rework === true;

//             if (boltEntries.length) {
//               const normalizedBolts =
//   boltEntries.map(
//     (bolt, boltIndex) => {
//       const boltNo =
//         bolt.boltNo ||
//         String(boltIndex + 1);

//       const limits =
//         getFrontendBoltLimits({
//           stageId:
//             selectedStage?.stage_id,

//           boltNo,

//           boltLsl:
//             bolt.lsl,

//           boltUsl:
//             bolt.usl,

//           rowLsl,

//           rowUsl,
//         });

//       return {
//         ...bolt,

//         boltNo,

//         measurementKey:
//           bolt.measurementKey ||
//           `BOLT_${boltNo}`,

//         measurementName:
//           bolt.measurementName ||
//           `Bolt ${boltNo}`,

//         result:
//           normalizeResult(
//             bolt.result ||
//             attempt.result ||
//             row.result
//           ),

//         lsl:
//           limits.lsl,

//         usl:
//           limits.usl,
//       };
//     }
//   );

//            const payloadAttemptResult =
//   normalizedBolts.some(
//     (bolt) => bolt.result === "NOK"
//   )
//     ? "NOK"
//     : normalizedBolts.every(
//         (bolt) => bolt.result === "OK"
//       )
//     ? "OK"
//     : normalizeResult(
//         attempt.attempt_result ||
//           attempt.result
//       );

// // Prefer t_process_result.result.
// // Use payload result only when row.result is missing.
// const attemptResult =
//   rowResult !== "-"
//     ? rowResult
//     : payloadAttemptResult;

//               return {
//                 attemptIndex,
//                 time:
//                   formatTime(attemptDate),
//                 fullDate:
//                   attemptDate.toLocaleString(
//                     "en-IN"
//                   ),
//                 eventTs:
//                   attemptDate.getTime(),
//                 result: attemptResult,
//                 isRework:
//                   attemptIsRework,
//                 bolts:
//                   normalizedBolts,
//               };
//             }

//             const measurement =
//               getNormalMeasurementFromAttempt(
//                 attempt
//               );

//             return {
//               attemptIndex,
//               time:
//                 formatTime(attemptDate),
//               fullDate:
//                 attemptDate.toLocaleString(
//                   "en-IN"
//                 ),
//               eventTs:
//                 attemptDate.getTime(),

//               result:
//   rowResult !== "-"
//     ? rowResult
//     : normalizeResult(
//         measurement.result ||
//           attempt.attempt_result ||
//           attempt.result
//       ),

//               isRework:
//                 attemptIsRework,

//               bolts: [
//                 {
//                   measurementName:
//                     measurement.measurementName ||
//                     attempt.measurement_name ||
//                     attempt.measurement_key ||
//                     "Measurement",

//                   torque:
//                     measurement.torque ??
//                     attempt.torque ??
//                     attempt.value ??
//                     "-",

//                   angle:
//                     measurement.angle ??
//                     attempt.angle ??
//                     "-",

//                   lsl:
//                     measurement.lsl !== null &&
//                     measurement.lsl !== undefined &&
//                     measurement.lsl !== ""
//                       ? Number(
//                           measurement.lsl
//                         )
//                       : rowLsl,

//                   usl:
//                     measurement.usl !== null &&
//                     measurement.usl !== undefined &&
//                     measurement.usl !== ""
//                       ? Number(
//                           measurement.usl
//                         )
//                       : rowUsl,

//                   result:
//                     normalizeResult(
//                       measurement.result ||
//                         attempt.result ||
//                         row.result
//                     ),
//                 },
//               ],
//             };
//           }
//         )
//       : [
//           {
//             attemptIndex: 0,
//             time:
//               formatTime(eventDate),
//             fullDate:
//               eventDate.toLocaleString(
//                 "en-IN"
//               ),
//             eventTs:
//               eventDate.getTime(),

//            result:
//   rowResult !== "-"
//     ? rowResult
//     : normalizeResult(payload.result),

//             isRework:
//               rowIsRework,

//             bolts: [
//               {
//                 measurementName:
//                   payload.measurement_name ||
//                   payload.measurement_key ||
//                   payload.process_type ||
//                   "Measurement",

//                 torque:
//                   payload.torque ??
//                   payload.value ??
//                   "-",

//                 angle:
//                   payload.angle ??
//                   "-",

//                 lsl: rowLsl,
//                 usl: rowUsl,

//                 result:
//   rowResult !== "-"
//     ? rowResult
//     : normalizeResult(payload.result),
//               },
//             ],
//           },
//         ];

//     const existing =
//       engineMap.get(engine);

//     const entry =
//       existing || {
//         engine,
//         model,
//         tool,
//         program,
//         stageNo: stageNoLabel,
//         stageName,

//         time:
//           formatTime(eventDate),

//         fullDate:
//           eventDate.toLocaleString(
//             "en-IN"
//           ),

//         eventTs:
//           eventDate.getTime(),

//         // Keep the API shift directly.
//         shiftNo:
//           row.shift_no !== null &&
//           row.shift_no !== undefined
//             ? String(row.shift_no)
//             : "",

//         shiftName:
//           row.shift_name || "",

//         lsl: rowLsl,
//         usl: rowUsl,

// payloadHasRework: false,

// // Result and rework flag from the latest database row.
// latestResult: rowResult,
// latestRework: rowIsRework,

// rawRowCount: 0,
// attemptsDetail: [],
//       };

//     entry.rawRowCount += 1;

//     entry.payloadHasRework =
//       entry.payloadHasRework ||
//       rowIsRework;

//     entry.attemptsDetail.push(
//       ...attemptEntries
//     );

//     // Store details from the latest row.
// if (
//   eventDate.getTime() >= entry.eventTs
// ) {
//   entry.time = formatTime(eventDate);

//   entry.fullDate =
//     eventDate.toLocaleString("en-IN");

//   entry.eventTs = eventDate.getTime();

//   entry.model = model;
//   entry.tool = tool;
//   entry.program = program;
//   entry.stageNo = stageNoLabel;
//   entry.stageName = stageName;

//   // Latest database record controls final status.
//   entry.latestResult = rowResult;
//   entry.latestRework = rowIsRework;

//   entry.shiftNo =
//     row.shift_no !== null &&
//     row.shift_no !== undefined
//       ? String(row.shift_no)
//       : entry.shiftNo;

//   entry.shiftName =
//     row.shift_name ||
//     entry.shiftName;

//   entry.lsl =
//     rowLsl ??
//     entry.lsl;

//   entry.usl =
//     rowUsl ??
//     entry.usl;
// }

//     engineMap.set(
//       engine,
//       entry
//     );
//   });

//   return Array.from(
//     engineMap.values()
//   )
//     .map((entry) => {
//       const sortedAttempts = [
//         ...entry.attemptsDetail,
//       ].sort(
//         (a, b) =>
//           a.eventTs - b.eventTs
//       );

//       const lastAttempt =
//         sortedAttempts[
//           sortedAttempts.length - 1
//         ];

//      const overallResult =
//   entry.latestResult &&
//   entry.latestResult !== "-"
//     ? entry.latestResult
//     : lastAttempt?.result || "-";

   

//       /*
//        * Primary rework rule:
//        * value_payload.rework === true
//        *
//        * Multiple rows/attempts remain as fallback
//        * because repeated process records also
//        * indicate that the operation was repeated.
//        */
//       const isRework =
//   entry.latestRework === true;

//       const nokAttemptsCount =
//         sortedAttempts.filter(
//           (attempt) =>
//             attempt.result === "NOK"
//         ).length;

//       return {
//         ...entry,
//         attemptsDetail:
//           sortedAttempts,
//         overallResult,
//         isRework,
//         nokAttemptsCount,
//       };
//     })
//     .sort(
//       (a, b) =>
//         b.eventTs - a.eventTs
//     );
// };


//   const getShiftNumber = (shift) =>
//   shift?.shift_no ??
//   shift?.shiftNo ??
//   shift?.id ??
//   "";

// const timeToMinutes = (value) => {
//   if (!value) return null;

//   const [hours, minutes] = String(value)
//     .split(":")
//     .map((part) => Number(part));

//   if (!Number.isFinite(hours)) return null;

//   return hours * 60 + (Number.isFinite(minutes) ? minutes : 0);
// };

// const getCurrentShiftValue = (shifts) => {
//   const shiftList = Array.isArray(shifts) ? shifts : [];

//   if (!shiftList.length) return "";

//   const now = new Date();
//   const currentMinutes = now.getHours() * 60 + now.getMinutes();

//   const currentShift = shiftList.find((shift) => {
//    const startMinutes = timeToMinutes(
//       shift.shift_start_time || shift.start_time || shift.startTime
//     );

//     const endMinutes = timeToMinutes(
//       shift.shift_end_time || shift.end_time || shift.endTime
//     );

//     if (startMinutes === null || endMinutes === null) {
//       return false;
//     }

//     // Normal shift, for example 07:00–15:00
//     if (startMinutes <= endMinutes) {
//       return (
//         currentMinutes >= startMinutes &&
//         currentMinutes < endMinutes
//       );
//     }

//     // Overnight shift, for example 22:00–06:00
//     return (
//       currentMinutes >= startMinutes ||
//       currentMinutes < endMinutes
//     );
//   });

//   return currentShift
//     ? String(getShiftNumber(currentShift))
//     : "";
// };

// const getShiftValueForTimestamp = (timestamp, shifts) => {
//   const shiftList = Array.isArray(shifts) ? shifts : [];

//   if (!timestamp || !shiftList.length) return "";

//   const date = new Date(timestamp);

//   if (Number.isNaN(date.getTime())) return "";

//   const timestampMinutes =
//     date.getHours() * 60 + date.getMinutes();

//   const matchedShift = shiftList.find((shift) => {
//     const startMinutes = timeToMinutes(
//       shift.shift_start_time || shift.start_time || shift.startTime
//     );

//     const endMinutes = timeToMinutes(
//       shift.shift_end_time || shift.end_time || shift.endTime
//     );

//     if (startMinutes === null || endMinutes === null) {
//       return false;
//     }

//     if (startMinutes <= endMinutes) {
//       return (
//         timestampMinutes >= startMinutes &&
//         timestampMinutes < endMinutes
//       );
//     }

//     return (
//       timestampMinutes >= startMinutes ||
//       timestampMinutes < endMinutes
//     );
//   });

//   return matchedShift
//     ? String(getShiftNumber(matchedShift))
//     : "";
// };

//   // Modal shown when the user clicks "View" on an engine row. Shows every
//   // attempt (rework included) with its bolt / measurement breakdown, NOK
//   // entries highlighted.
//   const EngineDetailModal = ({
//   engineRow,
//   onClose,
//   isDifferentBoltLimitStage = false,
// }) => {
//     if (!engineRow) return null;

//     return (
//       <div className="engine-modal-backdrop" onClick={onClose}>
//         <div className="engine-modal-panel" onClick={(e) => e.stopPropagation()}>
//           <div className="engine-modal-header">
//             <div>
//               <div className="engine-modal-eyebrow">Engine Detail</div>
//               <div className="engine-modal-title">{engineRow.engine}</div>
//               <div className="engine-modal-subtitle">
//                 {engineRow.model} &middot; {engineRow.tool} &middot; {engineRow.program}
//               </div>
//             </div>

//             <div className="d-flex align-items-center gap-2">
//               <StatusPill status={engineRow.overallResult} />
//               <button type="button" className="engine-modal-close" onClick={onClose}>
//                 <X size={16} strokeWidth={2.4} />
//               </button>
//             </div>
//           </div>

//           <div className="engine-modal-meta-row">
//             <div className="engine-modal-meta-item">
//               <span>Total Attempts</span>
//               <strong>{engineRow.attemptsDetail.length}</strong>
//             </div>
//             <div className="engine-modal-meta-item">
//               <span>Rework</span>
//               <strong>{engineRow.isRework ? "Yes" : "No"}</strong>
//             </div>
//             <div className="engine-modal-meta-item">
//               <span>NOK Attempts</span>
//               <strong style={{ color: engineRow.nokAttemptsCount ? "#ef4444" : undefined }}>
//                 {engineRow.nokAttemptsCount}
//               </strong>
//             </div>
//             <div className="engine-modal-meta-item">
//   <span>Shift</span>

//   <strong>
//     {engineRow.shiftName ||
//       engineRow.shiftNo ||
//       "-"}
//   </strong>
// </div>

// {isDifferentBoltLimitStage ? (
//   <>
//     <div className="engine-modal-meta-item">
//       <span>Bolt 1 Limits</span>

//       <strong>
//         {DIFFERENT_BOLT_LIMITS["1"].lsl} –{" "}
//         {DIFFERENT_BOLT_LIMITS["1"].usl} Nm
//       </strong>
//     </div>

//     <div className="engine-modal-meta-item">
//       <span>Bolt 2 Limits</span>

//       <strong>
//         {DIFFERENT_BOLT_LIMITS["2"].lsl} –{" "}
//         {DIFFERENT_BOLT_LIMITS["2"].usl} Nm
//       </strong>
//     </div>
//   </>
// ) : (
//   <>
//     <div className="engine-modal-meta-item">
//       <span>LSL</span>

//       <strong>
//         {displayValue(engineRow.lsl)}
//       </strong>
//     </div>

//     <div className="engine-modal-meta-item">
//       <span>USL</span>

//       <strong>
//         {displayValue(engineRow.usl)}
//       </strong>
//     </div>
//   </>
// )}

// <div className="engine-modal-meta-item">
//   <span>USL</span>

//   <strong>
//     {displayValue(
//       engineRow.usl
//     )}
//   </strong>
// </div>
//             <div className="engine-modal-meta-item">
//               <span>Last Update</span>
//               <strong>{engineRow.time}</strong>
//             </div>
//           </div>

//           <div className="engine-modal-body custom-scroll">
//             {engineRow.attemptsDetail.map((attempt, index) => (
//               <div key={index} className="engine-attempt-block">
//                 <div className="engine-attempt-heading">
//                   <span>
//                     Attempt {index + 1}
//                     {index === engineRow.attemptsDetail.length - 1 ? " (Final)" : ""}
//                   </span>
//                   <span className="engine-attempt-time">{attempt.time}</span>
//                   <StatusPill status={attempt.result} compact />
//                 </div>

//                 {attempt.bolts.length ? (
//                   <table className="engine-bolt-table">
//                     <thead>
//                       <tr>
//                         <th>Measurement</th>
//                         <th>Torque</th>
//                         <th>Angle</th>
//                         <th>LSL</th>
//                         <th>USL</th>
//                         <th>Result</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {attempt.bolts.map((bolt, boltIndex) => (
//                         <tr
//                           key={boltIndex}
//                           className={bolt.result === "NOK" ? "is-nok-row" : ""}
//                         >
//                           <td>{displayValue(bolt.measurementName)}</td>
//                           <td>{displayValue(bolt.torque)}</td>
//                           <td>{displayValue(bolt.angle)}</td>
//                           <td>{displayValue(bolt.lsl)}</td>
//                           <td>{displayValue(bolt.usl)}</td>
//                           <td>
//                             <StatusPill status={bolt.result} compact />
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 ) : (
//                   <div className="engine-attempt-empty">No bolt / measurement breakdown available.</div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   };

// const EngineRecordsTable = ({
//   engineRows = [],
//   shifts = [],
//   currentShiftValue = "",
//   isLoading = false,
//   error = "",
//   shiftFilter = "",
//   onShiftFilterChange = () => {},
//   isDifferentBoltLimitStage = false,
// }) => {
//   const [tableFilters, setTableFilters] = useState({
//     model: "All",
//     result: "All",
//   });

//   const [viewEngine, setViewEngine] = useState(null);

//   const modelOptions = useMemo(() => {
//     return [
//       "All",
//       ...Array.from(
//         new Set(
//           engineRows
//             .map((row) => String(row.model || "").trim())
//             .filter((value) => value && value !== "-")
//         )
//       ).sort(),
//     ];
//   }, [engineRows]);

//   const shiftOptions = useMemo(() => {
//     return shifts
//       .map((shift) => ({
//         value: String(
//           shift.shift_no ??
//             shift.shiftNo ??
//             shift.id ??
//             ""
//         ),
//         label:
//           shift.shift_name ||
//           shift.shiftName ||
//           `Shift ${shift.shift_no ?? shift.shiftNo ?? ""}`,
//       }))
//       .filter((shift) => shift.value);
//   }, [shifts]);

// useEffect(() => {
//   if (!currentShiftValue || shiftFilter) {
//     // Do not overwrite the user's manual selection.
//     return;
//   }

//   onShiftFilterChange(String(currentShiftValue));
// }, [currentShiftValue, shiftFilter, onShiftFilterChange]);

// const filteredRows = useMemo(() => {
//   const today = todayInput();

//   return engineRows.filter((row) => {
//     const eventDate = new Date(row.eventTs);

//     if (Number.isNaN(eventDate.getTime())) {
//       return false;
//     }

//     // Always restrict table to today. The fetch is already shift-scoped
//     // (or unscoped for "All Shifts") server-side, so no client-side shift
//     // re-check is needed here.
//     const rowDate = dateInputFromDate(eventDate);

//     if (rowDate !== today) {
//       return false;
//     }

//     const modelMatches =
//       tableFilters.model === "All" ||
//       String(row.model) === String(tableFilters.model);

//     const resultMatches =
//       tableFilters.result === "All" ||
//       String(row.overallResult) === String(tableFilters.result);

//     return modelMatches && resultMatches;
//   });
// }, [engineRows, tableFilters]);

// const reset = () => {
//   setTableFilters({
//     model: "All",
//     result: "All",
//   });
//   onShiftFilterChange(String(currentShiftValue || ""));
// };
//   return (
//     <SectionCard
//       className="stage-records-card"
//       style={{ overflow: "hidden" }}
//     >
//       <div className="stage-table-titlebar">
//         <div className="d-flex align-items-center gap-2">
//           <span className="stage-section-icon">
//             <Database size={17} />
//           </span>

//           <div className="stage-table-title">
//             Today&apos;s Stage Records — {filteredRows.length} Engines
//           </div>
//         </div>
//       </div>

//       <div
//         className="row g-2 align-items-end"
//         style={{
//           padding: "10px 12px",
//           background: "var(--stage-elevated)",
//           borderBottom: "1px solid var(--stage-border)",
//         }}
//       >
//         <div className="col-xl-4 col-md-6">
//           <label className="stage-filter-label">
//             Shift
//           </label>

//          <select
//             className="stage-input"
//             value={shiftFilter}
//             onChange={(event) => onShiftFilterChange(event.target.value)}
//             disabled={!shiftOptions.length}
//           >
//            <option value="ALL">
//   All Shifts — Full Day
// </option>

//             {shiftOptions.map((shift) => (
//               <option
//                 key={shift.value}
//                 value={shift.value}
//               >
//                 {shift.label}
//                 {String(shift.value) ===
//                 String(currentShiftValue)
//                   ? " • Running"
//                   : ""}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="col-xl-3 col-md-6">
//           <label className="stage-filter-label">
//             Model
//           </label>

//           <select
//             className="stage-input"
//             value={tableFilters.model}
//             onChange={(event) =>
//               setTableFilters((previous) => ({
//                 ...previous,
//                 model: event.target.value,
//               }))
//             }
//           >
//             {modelOptions.map((model) => (
//               <option
//                 key={model}
//                 value={model}
//               >
//                 {model === "All"
//                   ? "All Models"
//                   : model}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="col-xl-3 col-md-6">
//           <label className="stage-filter-label">
//             Result
//           </label>

//           <select
//             className="stage-input"
//             value={tableFilters.result}
//             onChange={(event) =>
//               setTableFilters((previous) => ({
//                 ...previous,
//                 result: event.target.value,
//               }))
//             }
//           >
//             <option value="All">All Results</option>
//             <option value="OK">OK</option>
//             <option value="NOK">NOK</option>
//           </select>
//         </div>

//         <div className="col-xl-2 col-md-6">
//           <button
//             type="button"
//             className="stage-btn-secondary"
//             onClick={reset}
//           >
//             <RotateCcw size={14} />
//             Reset
//           </button>
//         </div>
//       </div>

//       <div
//         className="table-responsive custom-scroll"
//         style={{
//           maxHeight: 560,
//           minHeight: 360,
//         }}
//       >
//         <table className="table stage-table mb-0">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>ENGINE NO</th>
//               <th>MODEL</th>
//               <th>TIME</th>
//               <th>TOOL</th>
//               <th>TOOL PROGRAM</th>
//               <th>REWORK</th>
//               <th>OVERALL STATUS</th>
//               <th>VIEW</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading ? (
//               <tr>
//                 <td colSpan="9">
//                   Loading process result records...
//                 </td>
//               </tr>
//             ) : error ? (
//               <tr>
//                 <td colSpan="9">
//                   {error}
//                 </td>
//               </tr>
//             ) : filteredRows.length === 0 ? (
//               <tr>
//                 <td colSpan="9">
//                   No engines found for today and selected shift.
//                 </td>
//               </tr>
//             ) : (
//               filteredRows.map((row, index) => (
//                 <tr key={`${row.engine}-${row.eventTs}-${index}`}>
//                   <td>{index + 1}</td>
//                   <td>{row.engine}</td>
//                   <td>{row.model}</td>
//                   <td>{row.time}</td>
//                   <td>{row.tool}</td>
//                   <td>{row.program}</td>
//                   <td>
//                     {row.isRework ? "Yes" : "No"}
//                   </td>
//                   <td>
//                     <StatusPill
//                       status={row.overallResult}
//                       compact
//                     />
//                   </td>
//                   <td>
//                     <button
//                       type="button"
//                       className="stage-view-btn"
//                       onClick={() => setViewEngine(row)}
//                     >
//                       View
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {viewEngine && (
//   <EngineDetailModal
//     engineRow={viewEngine}
//     onClose={() => setViewEngine(null)}
//     isDifferentBoltLimitStage={
//       isDifferentBoltLimitStage
//     }
//   />
// )}
//     </SectionCard>
//   );
// };

//   const StageDashboard = () => {
//     const navigate = useNavigate();
//     const { stageId } = useParams();
//     const [searchParams] = useSearchParams();

//     const routeStepId = searchParams.get("route_step_id");
//     const lineId = searchParams.get("line_id");
//     const stageFromQuery = searchParams.get("stage_no");
//     const stageNameFromQuery = searchParams.get("stage_name");

//     const stageNo = useMemo(() => {
//       if (stageFromQuery) return toStageLabel(stageFromQuery);
//       if (stageId && !String(stageId).includes("-")) return toStageLabel(stageId);
//       return "ST-90";
//     }, [stageFromQuery, stageId]);

//     const [currentTime, setCurrentTime] = useState("");
//     const [theme, setTheme] = useState(() => localStorage.getItem("stage-dashboard-theme") || "dark");

//     // Main dashboard API state
//     const [dashboardData, setDashboardData] = useState(null);
//     const [isLoading, setIsLoading] = useState(false);
//     const [apiError, setApiError] = useState("");

//     // Existing process-result API is kept only for the records table
//     // and for deriving all models used at this stage so far.
//     const [processStageResults, setProcessStageResults] = useState([]);
//     const [processRecordsLoading, setProcessRecordsLoading] = useState(false);
//     const [processRecordsError, setProcessRecordsError] = useState("");

//     // Shift master API
//     const [shifts, setShifts] = useState([]);
//     const [shiftsLoading, setShiftsLoading] = useState(false);

//     // Models master API (/api/models) - used for the model filter instead of
//     // deriving the list from whatever process-result rows happen to exist.
//     const [apiModels, setApiModels] = useState([]);
//     const [apiModelsLoading, setApiModelsLoading] = useState(false);

//     // Dashboard-wide shift filter shown at the top of the page. Changing
//     // this also drives the torque-trend shift filter and is passed down as
//     // the default selection for the hourly / model-wise chart shift filters
//     // (those local filters remain, and can still be overridden individually).
//     const [globalShift, setGlobalShift] = useState("");
//     const [lastKnownModel, setLastKnownModel] = useState(() => localStorage.getItem(`stage-last-model-${stageId || "default"}`) || "-");
// const [tableShiftFilter, setTableShiftFilter] = useState("");

//     const processResultsRequestRef = useRef(0);

//     const [selectedBolt, setSelectedBolt] =
//   useState("1");

//   const currentStageId =
//   dashboardData?.stage?.stage_id ||
//   stageId ||
//   "";

// const isDifferentBoltLimitStage =
//   String(currentStageId)
//     .toLowerCase() ===
//   DIFFERENT_BOLT_LIMIT_STAGE_ID
//     .toLowerCase();


//     useEffect(() => {
//   setSelectedBolt("1");
// }, [currentStageId]);

//     const defaultChartFilters = useMemo(
//       () => ({
//         fromDate: todayInput(),
//         toDate: todayInput(),
//         fromTime: "00:00",
//         toTime: "23:59",
//         shift: "",
//         modelId: "",
//       }),
//       []
//     );

//    const initialTrendFilters = {
//   fromDate: todayInput(),
//   toDate: todayInput(),
//   fromTime: "",
//   toTime: "",
//   shift: "",
//   modelId: "",
// };

// const [chartFilterInputs, setChartFilterInputs] =
//   useState(initialTrendFilters);

// const [filters, setFilters] =
//   useState(initialTrendFilters);

//     // Stage id used by both the dashboard API and the existing table API.
//     const selectedStageId = useMemo(() => {
//       if (stageId && String(stageId).includes("-")) return stageId;
//       return searchParams.get("stage_id") || "";
//     }, [stageId, searchParams]);

//     // =========================================================
//     // CURRENT CLOCK
//     // =========================================================
//     useEffect(() => {
//       const tick = () => {
//         setCurrentTime(
//           new Date().toLocaleTimeString("en-IN", {
//             hour: "2-digit",
//             minute: "2-digit",
//             second: "2-digit",
//           })
//         );
//       };

//       tick();
//       const timer = setInterval(tick, 1000);
//       return () => clearInterval(timer);
//     }, []);

//     useEffect(() => {
//       localStorage.setItem("stage-dashboard-theme", theme);
//     }, [theme]);

//     // =========================================================
//     // SHIFTS MASTER
//     // GET /api/shifts
//     // =========================================================
//     const fetchShifts = useCallback(async () => {
//       try {
//         setShiftsLoading(true);

//         const response = await fetch(SHIFTS_API);
//         const result = await response.json();

//         if (!response.ok) {
//           throw new Error(result?.message || "Failed to fetch shifts");
//         }

//         const rows = Array.isArray(result)
//           ? result
//           : Array.isArray(result?.data)
//           ? result.data
//           : Array.isArray(result?.shifts)
//           ? result.shifts
//           : [];

//         setShifts(rows);
//       } catch (error) {
//         console.error("fetchShifts error:", error);
//         setShifts([]);
//       } finally {
//         setShiftsLoading(false);
//       }
//     }, []);

//     useEffect(() => {
//       fetchShifts();
//     }, [fetchShifts]);

//     // =========================================================
//     // MODELS MASTER
//     // GET /api/models
//     //
//     // Used directly for the Model filter instead of deriving the list
//     // from whatever process-result rows happen to be loaded.
//     // =========================================================
//     const fetchApiModels = useCallback(async () => {
//       try {
//         setApiModelsLoading(true);

//         const response = await fetch(MODELS_API);
//         const result = await response.json();

//         if (!response.ok) {
//           throw new Error(result?.message || "Failed to fetch models");
//         }

//         const rows = Array.isArray(result)
//           ? result
//           : Array.isArray(result?.data)
//           ? result.data
//           : Array.isArray(result?.models)
//           ? result.models
//           : [];

//         setApiModels(rows);
//       } catch (error) {
//         console.error("fetchApiModels error:", error);
//         setApiModels([]);
//       } finally {
//         setApiModelsLoading(false);
//       }
//     }, []);

//     useEffect(() => {
//       fetchApiModels();
//     }, [fetchApiModels]);

//     // =========================================================
//     // EXISTING PROCESS RESULT API
//     //
//     // Kept for:
//     // 1. Records table (now grouped per engine)
//     //
//     // Removed from:
//     // - KPI calculation
//     // - live stage information
//     // - hourly chart
//     // - model-wise chart
//     // - torque trend
//     // - model filter options (now /api/models)
//     // =========================================================
// const fetchProcessStageResults = useCallback(async () => {
//   if (!selectedStageId) {
//     setProcessStageResults([]);
//     return;
//   }

//   const requestId = ++processResultsRequestRef.current;

//   try {
//     setProcessRecordsLoading(true);
//     setProcessRecordsError("");

//     const today = todayInput();

//     const params = new URLSearchParams({
//       stage_id: selectedStageId,
//       from_date: today,
//       to_date: today,
//     });

//     // Only scope to a shift when a specific one is picked. Blank/"ALL"
//     // omits shift_no so the backend returns every shift for today.
//     if (tableShiftFilter && tableShiftFilter !== "ALL") {
//       params.set("shift_no", tableShiftFilter);
//     }

//     const response = await fetch(
//       `${PROCESS_RESULTS_FILTER_API}?${params.toString()}`,
//       { headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } }
//     );

//     const result = await response.json();

//     if (!response.ok) {
//       throw new Error(result?.message || "Failed to fetch process result records");
//     }

//     // A newer request has already started — this response is stale, drop it.
//     if (requestId !== processResultsRequestRef.current) return;

//     const records = Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
//     setProcessStageResults(records);
//   } catch (error) {
//     if (requestId !== processResultsRequestRef.current) return;
//     console.error("fetchProcessStageResults error:", error);
//     setProcessRecordsError(error.message || "Process result API error");
//     setProcessStageResults([]);
//   } finally {
//     if (requestId === processResultsRequestRef.current) {
//       setProcessRecordsLoading(false);
//     }
//   }
// }, [selectedStageId, tableShiftFilter]);

//     useEffect(() => {
//       fetchProcessStageResults();

//       const timer = setInterval(
//         fetchProcessStageResults,
//         20000
//       );

//       return () => clearInterval(timer);
//     }, [fetchProcessStageResults]);

//     // =========================================================
//     // NEW PROCESS STAGE DASHBOARD API
//     //
//     // GET /api/stage-dashboard/process
//     //
//     // This single API now supplies:
//     // - live stage data
//     // - OK / NOK
//     // - Cp / Cpk
//     // - rework
//     // - bypass / interlock
//     // - torque trend
//     // - hourly
//     // - model-wise
//     // =========================================================
//    const fetchProcessDashboard = useCallback(async () => {
//   if (!selectedStageId) {
//     return;
//   }

//   try {
//     setIsLoading(true);
//     setApiError("");

//     const params = new URLSearchParams({
//       stage_id: selectedStageId,
//     });

//     if (filters.shift) {
//       params.set("shift_no", filters.shift);
//     }

//     if (filters.modelId) {
//       params.set("model_id", filters.modelId);
//     }

//     if (filters.fromDate) {
//       params.set("from_date", filters.fromDate);
//     }

//     if (filters.toDate) {
//       params.set("to_date", filters.toDate);
//     }

//     if (filters.fromTime) {
//       params.set("from_time", filters.fromTime);
//     }

//     if (filters.toTime) {
//       params.set("to_time", filters.toTime);
//     }

//     const response = await fetch(
//       `${PROCESS_STAGE_DASHBOARD_API}?${params.toString()}`,
//       {
//         headers: {
//           Authorization: `Bearer ${
//             localStorage.getItem("token") || ""
//           }`,
//         },
//       }
//     );

//     const result = await response.json();

//     if (!response.ok || !result?.success) {
//       throw new Error(
//         result?.message ||
//           "Failed to fetch process stage dashboard"
//       );
//     }

//     setDashboardData(result);
//   } catch (error) {
//     console.error(
//       "fetchProcessDashboard error:",
//       error
//     );

//     setApiError(
//       error?.message ||
//         "Unable to load process stage dashboard"
//     );
//   } finally {
//     setIsLoading(false);
//   }
// }, [selectedStageId, filters]);

//     useEffect(() => {
//       fetchProcessDashboard();

//       const refresh = setInterval(
//         fetchProcessDashboard,
//         20000
//       );

//       return () => clearInterval(refresh);
//     }, [fetchProcessDashboard]);

//     // =========================================================
//     // SELECTED STAGE
//     //
//     // Now comes directly from the new dashboard API.
//     // =========================================================
//     const selectedStage = dashboardData?.stage || null;


//        const currentShiftValue = useMemo(() => {
//   return getCurrentShiftValue(shifts);
// }, [shifts]);

//    useEffect(() => {
//   const liveIdentifier = String(
//     selectedStage?.live_identifier ||
//     selectedStage?.live_engine ||
//     selectedStage?.live_vin ||
//     ""
//   ).trim();

//   const model =
//     selectedStage?.model_name ||
//     selectedStage?.model_code ||
//     "";

//   const blankPitch =
//     !liveIdentifier ||
//     [
//       "BLANKPITCH",
//       "BLANK PITCH",
//       "BLANK_PITCH",
//     ].includes(
//       liveIdentifier.toUpperCase()
//     );

//   if (!blankPitch && model) {
//     setLastKnownModel(model);

//     localStorage.setItem(
//       `stage-last-model-${
//         stageId || "default"
//       }`,
//       model
//     );
//   }
// }, [selectedStage, stageId]);
      
  

//     // =========================================================
//     // ENGINE-LEVEL RECORDS TABLE
//     //
//     // Existing table API is grouped per-engine (see buildEngineSummaries).
//     // =========================================================
//     const engineSummaries = useMemo(() => {
//       return buildEngineSummaries(processStageResults, selectedStage, stageNo);
//     }, [processStageResults, selectedStage, stageNo]);

//     // =========================================================
//     // MODEL OPTIONS
//     //
//     // Comes directly from /api/models now.
//     // =========================================================
//     const modelOptions = useMemo(() => {
//       return apiModels
//         .map((model) => ({
//           model_id: model.model_id ?? model.id ?? null,
//           model_code: model.model_code ?? model.sku ?? model.code ?? null,
//           model_name:
//             model.model_name ?? model.name ?? model.model_code ?? model.code ?? null,
//         }))
//         .filter((model) => model.model_id !== null && model.model_id !== undefined)
//         .sort((a, b) =>
//           String(a.model_name || a.model_code || "").localeCompare(
//             String(b.model_name || b.model_code || "")
//           )
//         );
//     }, [apiModels]);

//     // =========================================================
//     // MODEL-WISE DATA
//     //
//     // Comes directly from dashboard API.
//     // =========================================================
//     const modelProductionSummary = useMemo(() => {
//       return (dashboardData?.model_wise || []).map((row) => ({
//         ...row,
//         model:
//           row.model_name ||
//           row.model_code ||
//           "Unknown Model",
//         total: Number(
//           row.total ?? (Number(row.ok || 0) + Number(row.nok || 0))
//         ),
//         ok: Number(row.ok || 0),
//         nok: Number(row.nok || 0),
//       }));
//     }, [dashboardData?.model_wise]);

//     // =========================================================
//     // HOURLY DATA
//     //
//     // Comes directly from dashboard API.
//     // =========================================================
//     // const hourlyProductionData = useMemo(() => {
//     //   return (dashboardData?.hourly || []).map((item) => ({
//     //     hour: item.hour,
//     //     ok: Number(item.ok || 0),
//     //     nok: Number(item.nok || 0),
//     //     total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
//     //     shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
//     //   }));
//     // }, [dashboardData?.hourly]);

//     const hourlyProductionData = useMemo(() => {
//       const apiHourly = dashboardData?.hourly || [];
//       const apiHourlyMap = new Map(apiHourly.map((item) => [item.hour, item]));

//       // Resolve which shift's start/end times to use for building buckets.
//       const activeShiftValue = filters.shift || currentShiftValue;
//       const activeShift = shifts.find(
//         (shift) =>
//           String(shift.shift_no ?? shift.shiftNo ?? shift.id ?? "") ===
//           String(activeShiftValue)
//       );

//       // Shifts not loaded yet, or no match found - fall back to raw API data.
//       if (!activeShift) {
//         return apiHourly.map((item) => ({
//           hour: item.hour,
//           ok: Number(item.ok || 0),
//           nok: Number(item.nok || 0),
//           total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
//           shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
//         }));
//       }

//       const startMinutes = timeToMinutes(
//         activeShift.shift_start_time || activeShift.startTime
//       );
//       const endMinutes = timeToMinutes(
//         activeShift.shift_end_time || activeShift.endTime
//       );

//       if (startMinutes === null || endMinutes === null) {
//         return apiHourly.map((item) => ({
//           hour: item.hour,
//           ok: Number(item.ok || 0),
//           nok: Number(item.nok || 0),
//           total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
//           shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
//         }));
//       }

//       const startHour = Math.floor(startMinutes / 60);
//       const rawEndHour = Math.ceil(endMinutes / 60);
//       // Handles overnight shifts (e.g. 22:00 - 06:00) by wrapping past midnight.
//       const totalHours = ((rawEndHour - startHour + 24) % 24) || 24;

//       const buckets = [];
//       for (let i = 0; i < totalHours; i++) {
//         const bucketStart = (startHour + i) % 24;
//         const bucketEnd = (bucketStart + 1) % 24;
//         const label = `${String(bucketStart).padStart(2, "0")}-${String(bucketEnd).padStart(2, "0")}`;

//         const apiItem = apiHourlyMap.get(label);

//         buckets.push({
//           hour: label,
//           ok: Number(apiItem?.ok || 0),
//           nok: Number(apiItem?.nok || 0),
//           total: Number(
//             apiItem?.total ?? (Number(apiItem?.ok || 0) + Number(apiItem?.nok || 0))
//           ),
//           shift_no:
//             apiItem?.shift_no ??
//             apiItem?.shiftNo ??
//             apiItem?.shift ??
//             activeShift.shift_no ??
//             "",
//         });
//       }

//       return buckets;
//     }, [dashboardData?.hourly, shifts, filters.shift, currentShiftValue]);

//     // =========================================================
//     // TORQUE TREND
//     //
//     // Convert lightweight API response to the existing chart shape.
//     // No styling or chart component changes required.
//     // =========================================================
//    const chartRecords = useMemo(() => {
//   const stage =
//     dashboardData?.stage || {};

//   const rows = Array.isArray(
//     dashboardData?.torque_trend
//   )
//     ? dashboardData.torque_trend
//     : [];

//   return rows
//     .map((row, index) => {
//       const eventDate = row?.time
//         ? new Date(row.time)
//         : null;

//       const validDate =
//         eventDate &&
//         !Number.isNaN(
//           eventDate.getTime()
//         );

//       return {
//         resultId:
//           row.result_id ||
//           `TREND-${index}`,

//         stageNo:
//           toStageLabel(
//             stage.stage_no || stageNo
//           ),

//         stageName:
//           stage.stage_name ||
//           stageNameFromQuery ||
//           "-",

//         engine:
//           row.engine ||
//           row.vin_no ||
//           stage.live_identifier ||
//           stage.live_engine ||
//           stage.live_vin ||
//           "-",

//         modelId:
//           row.model_id ||
//           filters.modelId ||
//           stage.model_id ||
//           null,

//         model:
//           row.model_code ||
//           stage.model_code ||
//           "-",

//         modelName:
//           row.model_name ||
//           stage.model_name ||
//           "-",

//         machine:
//           row.tool_type ||
//           stage.tool_type ||
//           "-",

//         tool:
//           row.tool_code ||
//           stage.tool ||
//           "-",

//         program:
//           row.program_name ||
//           stage.program_name ||
//           (stage.program_no
//             ? `PRG-${stage.program_no}`
//             : "-"),

//         programNo:
//           row.program_no ??
//           stage.program_no ??
//           "-",

//         operation:
//           stage.operation || "-",

//         measurementKey:
//           row.measurement_key ||
//           "TORQUE",

//         measurementName:
//           row.measurement_name ||
//           "Torque",

//         valueType: "TORQUE",

//         lsl:
//           row.lsl !== null &&
//           row.lsl !== undefined
//             ? Number(row.lsl)
//             : null,

//         usl:
//           row.usl !== null &&
//           row.usl !== undefined
//             ? Number(row.usl)
//             : null,

//         date: validDate
//           ? dateInputFromDate(eventDate)
//           : "-",

//         time: validDate
//           ? eventDate.toLocaleTimeString(
//               "en-IN",
//               {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 second: "2-digit",
//                 hour12: false,
//                 timeZone:
//                   "Asia/Kolkata",
//               }
//             )
//           : "-",

//         fullDate: validDate
//           ? eventDate.toLocaleString(
//               "en-IN",
//               {
//                 timeZone:
//                   "Asia/Kolkata",
//               }
//             )
//           : "-",

//         eventTs: validDate
//           ? eventDate.getTime()
//           : 0,

//         torque: Number(row.torque),

//         angle:
//           row.angle !== null &&
//           row.angle !== undefined &&
//           Number.isFinite(
//             Number(row.angle)
//           )
//             ? Number(row.angle)
//             : null,

//         cycle: "-",

//         result:
//           normalizeResult(row.result),

//         status:
//           normalizeResult(row.result),
//       };
//     })
//     .filter((row) =>
//       Number.isFinite(row.torque)
//     );
// }, [
//   dashboardData?.torque_trend,
//   dashboardData?.stage,
//   filters.modelId,
//   stageNo,
//   stageNameFromQuery,
// ]);

//     // =========================================================
//     // SHIFT OPTIONS
//     //
//     // Uses /api/shifts only.
//     // =========================================================
//     const shiftOptions = useMemo(() => {
//       return shifts
//         .map((shift) => ({
//           value:
//             shift.shift_no ??
//             shift.shiftNo ??
//             shift.id ??
//             "",
//           label:
//             shift.shift_name ||
//             shift.shiftName ||
//             `Shift ${shift.shift_no ?? shift.shiftNo ?? ""}`,
//         }))
//         .filter(
//           (shift) =>
//             shift.value !== null &&
//             shift.value !== undefined &&
//             shift.value !== ""
//         );
//     }, [shifts]);
    

//     // Human label for the "current" shift (e.g. "Morning Shift") instead of
//     // the generic word "Current".


// const currentShiftOption = useMemo(() => {
//   return shiftOptions.find(
//     (shift) => String(shift.value) === String(currentShiftValue)
//   );
// }, [shiftOptions, currentShiftValue]);

// const currentShiftLabel =
//   currentShiftOption?.label || "Shift Not Available";


// useEffect(() => {
//   const shiftStart =
//     dashboardData?.shift?.window_start || "";

//   const shiftEnd =
//     dashboardData?.shift?.window_end || "";

//   const liveModelId =
//     dashboardData?.stage?.model_id || "";

//   if (!shiftStart || !shiftEnd) {
//     return;
//   }

//   const nextFilters = {
//     fromDate:
//       shiftStart.slice(0, 10) ||
//       todayInput(),

//     toDate:
//       shiftEnd.slice(0, 10) ||
//       todayInput(),

//     fromTime:
//       shiftStart.slice(11, 16) ||
//       "",

//     toTime:
//       shiftEnd.slice(11, 16) ||
//       "",

//     shift: String(
//       dashboardData?.shift?.shift_no ||
//       currentShiftValue ||
//       ""
//     ),

//     modelId: String(liveModelId || ""),
//   };

//   setChartFilterInputs((previous) => {
//     const alreadyInitialized =
//       previous.fromTime &&
//       previous.toTime &&
//       previous.shift;

//     return alreadyInitialized
//       ? previous
//       : nextFilters;
//   });

//   setFilters((previous) => {
//     const alreadyInitialized =
//       previous.fromTime &&
//       previous.toTime &&
//       previous.shift;

//     return alreadyInitialized
//       ? previous
//       : nextFilters;
//   });

//   setGlobalShift((previous) => {
//     return (
//       previous ||
//       nextFilters.shift
//     );
//   });
// }, [
//   dashboardData?.shift?.window_start,
//   dashboardData?.shift?.window_end,
//   dashboardData?.shift?.shift_no,
//   dashboardData?.stage?.model_id,
//   currentShiftValue,
// ]);

//     // =========================================================
//     // CHART STATS
//     // =========================================================
//   const chartStats = useMemo(() => {
//   const visibleRows =
//     chartRecords.filter((row) =>
//       Number.isFinite(
//         Number(row.torque)
//       )
//     );

//   const visibleTorqueValues =
//     visibleRows.map((row) =>
//       Number(row.torque)
//     );

//   const rowWithLimits =
//     visibleRows.find(
//       (row) =>
//         Number.isFinite(
//           Number(row.lsl)
//         ) &&
//         Number.isFinite(
//           Number(row.usl)
//         )
//     );

//   return {
//     mean:
//       calculateMean(
//         visibleTorqueValues
//       ),

//     sd:
//       calculateSampleSd(
//         visibleTorqueValues
//       ),

//     lsl:
//       rowWithLimits
//         ? Number(rowWithLimits.lsl)
//         : Number.isFinite(
//             Number(selectedStage?.lsl)
//           )
//         ? Number(selectedStage.lsl)
//         : undefined,

//     usl:
//       rowWithLimits
//         ? Number(rowWithLimits.usl)
//         : Number.isFinite(
//             Number(selectedStage?.usl)
//           )
//         ? Number(selectedStage.usl)
//         : undefined,

//     model:
//       visibleRows[0]?.model ||
//       selectedStage?.model_code ||
//       "-",

//     modelName:
//       visibleRows[0]?.modelName ||
//       selectedStage?.model_name ||
//       "-",
//   };
// }, [
//   chartRecords,
//   selectedStage,
// ]);

//     // =========================================================
//     // KPI SUMMARY
//     //
//     // Comes directly from dashboard API.
//     // =========================================================
//     const summary = useMemo(() => {
//       const kpi = dashboardData?.kpi || {};

//       return {
//         okCount: Number(kpi.ok || 0),
//         nokCount: Number(kpi.nok || 0),
//         totalProduction: Number(kpi.total_production ?? (Number(kpi.ok || 0) + Number(kpi.nok || 0))),

//         cp:
//           kpi.cp === null ||
//           kpi.cp === undefined ||
//           !Number.isFinite(Number(kpi.cp))
//             ? null
//             : Number(kpi.cp),

//         cpk:
//           kpi.cpk === null ||
//           kpi.cpk === undefined ||
//           !Number.isFinite(Number(kpi.cpk))
//             ? null
//             : Number(kpi.cpk),

//         inlineRework:
//           Number(kpi.rework?.inline || 0),

//         offlineRework:
//           Number(kpi.rework?.offline || 0),

//         bypassCount:
//           Number(kpi.bypass || 0),

//         interlockCount:
//           Number(kpi.interlock || 0),

//         mean: chartStats.mean,
//         sd: chartStats.sd,
//       };
//     }, [dashboardData?.kpi, chartStats]);

//     // A specific (non-current) shift or model filter means we are looking at
//     // a filtered / historical slice, not the live line — so the "live
//     // engine" fields should not pretend to show current data.
//    const isFilteredView =
//       (Boolean(filters.shift) &&
//         String(filters.shift) !== String(currentShiftValue)) ||
//       Boolean(filters.modelId);

//     // =========================================================
//     // LIVE STAGE INFORMATION
//     // =========================================================
// const formatSpec = (value) => {
//   const num = Number(value);

//   if (!Number.isFinite(num)) {
//     return "-";
//   }

//   return Number.isInteger(num)
//     ? String(num)
//     : num.toFixed(2);
// };

// // =========================================================
// // LIVE STAGE INFORMATION
// // =========================================================
// const stageInfo = {
//   stageNo: selectedStage?.stage_no
//     ? toStageLabel(selectedStage.stage_no)
//     : stageNo,

//   stageName:
//     selectedStage?.stage_name ||
//     stageNameFromQuery ||
//     "Process Stage",

//   lineName:
//     selectedStage?.line_name ||
//     "Production Line",

//   operation:
//     selectedStage?.operation ||
//     selectedStage?.stage_name ||
//     "-",

//   // Always show live stage status returned by the API.
//   status: normalizeResult(
//     selectedStage?.stage_status ||
//       selectedStage?.engine_status ||
//       "IN PROCESS"
//   ),

//   // Always show the current live identifier.
//   identifier:
//     selectedStage?.live_identifier ||
//     selectedStage?.live_engine ||
//     selectedStage?.live_vin ||
//     "-",

//   model:
//     selectedStage?.model_name ||
//     selectedStage?.model_code ||
//     lastKnownModel ||
//     "-",

//   tool:
//     selectedStage?.tool ||
//     "-",

//   toolProgram:
//     selectedStage?.program_name ||
//     (selectedStage?.program_no
//       ? `PRG-${selectedStage.program_no}`
//       : "-"),

//   machine:
//     selectedStage?.tool_type ||
//     "-",
// };

// const identifierType = String(
//   selectedStage?.identifier_type || ""
// )
//   .trim()
//   .toUpperCase();

// const liveIdentifierLabel =
//   ["VIN", "VIN_NO"].includes(identifierType)
//     ? "Live VIN"
//     : ["ENGINE", "ENGINE_NO"].includes(identifierType)
//     ? "Live Engine"
//     : "Live Identifier";

// const liveIdentifierStatus = normalizeResult(
//   selectedStage?.engine_status ||
//     selectedStage?.stage_status ||
//     "IN PROCESS"
// );

// const headerLsl =
//   chartStats?.lsl ??
//   selectedStage?.lsl;

// const headerUsl =
//   chartStats?.usl ??
//   selectedStage?.usl;

// const statusText =
//   stageInfo.status === "-"
//     ? isFilteredView
//       ? "-"
//       : "IN PROCESS"
//     : stageInfo.status;

// const topInfoTiles = [
//   {
//     label: liveIdentifierLabel,
//     value: stageInfo.identifier,
//     tone: brand.blue,
//     status: liveIdentifierStatus,
//     isIdentifier: true,
//   },
//   {
//     label: "Operation",
//     value: stageInfo.operation,
//     tone: brand.blue,
//   },
//   {
//     label: "Model",
//     value: stageInfo.model,
//     tone: brand.blue,
//   },
//   {
//     label: "Tool",
//     value: stageInfo.tool,
//     tone: brand.blue,
//   },
//   {
//     label: "Tool Program",
//     value: `${stageInfo.toolProgram} / ${stageInfo.machine}`,
//     tone: brand.blue,
//     wide: true,
//   },
// ...(isDifferentBoltLimitStage
//   ? [
//       {
//         label: "Bolt 1 Limits",
//         value: `${DIFFERENT_BOLT_LIMITS["1"].lsl} – ${DIFFERENT_BOLT_LIMITS["1"].usl} Nm`,
//         tone: brand.blue,
//         isLimit: true,
//       },
//       {
//         label: "Bolt 2 Limits",
//         value: `${DIFFERENT_BOLT_LIMITS["2"].lsl} – ${DIFFERENT_BOLT_LIMITS["2"].usl} Nm`,
//         tone: brand.amber,
//         isLimit: true,
//       },
//     ]
//   : [
//       {
//         label: "LSL",
//         value: formatSpec(headerLsl),
//         tone: brand.blue,
//         isLimit: true,
//       },
//       {
//         label: "USL",
//         value: formatSpec(headerUsl),
//         tone: brand.amber,
//         isLimit: true,
//       },
//     ]),
//   {
//     label: "Stage Status",
//     value: statusText,
//     tone:
//       statusText === "NOK"
//         ? brand.danger
//         : brand.green,
//   },
// ];
   

//     const updateFilter = (name, value) => {
//       setChartFilterInputs((prev) => ({
//         ...prev,
//         [name]: value,
//       }));
//     };

//     const applyChartFilters = () => {
//       setFilters({
//         ...chartFilterInputs,
//       });

//       // Keep the top-level shift selector in sync if it was changed here.
//       setGlobalShift(chartFilterInputs.shift || "");
//     };

// const resetChartFilters = () => {
//   const shiftStart =
//     dashboardData?.shift?.window_start ||
//     "";

//   const shiftEnd =
//     dashboardData?.shift?.window_end ||
//     "";

//   const nextFilters = {
//     fromDate:
//       shiftStart.slice(0, 10) ||
//       todayInput(),

//     toDate:
//       shiftEnd.slice(0, 10) ||
//       todayInput(),

//     fromTime:
//       shiftStart.slice(11, 16) ||
//       "",

//     toTime:
//       shiftEnd.slice(11, 16) ||
//       "",

//     shift: String(
//       dashboardData?.shift?.shift_no ||
//       currentShiftValue ||
//       ""
//     ),

//     modelId: String(
//       dashboardData?.stage?.model_id ||
//       ""
//     ),
//   };

//   setChartFilterInputs(nextFilters);
//   setFilters(nextFilters);
//   setGlobalShift(nextFilters.shift);
// };

//     // Top-level, dashboard-wide shift selector. Applies immediately and
//     // pushes the choice down into the torque-trend filters as well as the
//     // hourly / model-wise chart default shift (those charts keep their own
//     // local selector too, and can still be changed independently afterward).
//     const handleGlobalShiftChange = (value) => {
//       setGlobalShift(value);
//       setChartFilterInputs((prev) => ({ ...prev, shift: value }));
//       setFilters((prev) => ({ ...prev, shift: value }));
//     };


//     const kpiCards = [
//       { title: "Total Production", value: summary.totalProduction, accent: brand.blue },
//       { title: "OK", value: summary.okCount, accent: brand.green },
//       { title: "NOK", value: summary.nokCount, accent: brand.danger },
//       { title: "CP", value: summary.cp !== null ? summary.cp.toFixed(2) : "-", accent: brand.bypass },
//       { title: "CPK", value: summary.cpk !== null ? summary.cpk.toFixed(2) : "-", accent: brand.bypass },
//       { title: "Rework (In/Off)", value: `${summary.inlineRework}/${summary.offlineRework}`, accent: brand.amber },
      
//       { title: "Bypass/Interlock", value: `${summary.bypassCount}/${summary.interlockCount}`, accent: "#f97316" },
      
//     ];

//     const torqueFilterControls = (
//       <div className="stage-filter-strip">
//         <div className="stage-filter-field">
//           <label>From Date</label>
//           <input type="date" className="stage-input" value={chartFilterInputs.fromDate} onChange={(e) => updateFilter("fromDate", e.target.value)} />
//         </div>
//         <div className="stage-filter-field">
//           <label>To Date</label>
//           <input type="date" className="stage-input" value={chartFilterInputs.toDate} onChange={(e) => updateFilter("toDate", e.target.value)} />
//         </div>
//         <div className="stage-filter-field compact">
//           <label>From Time</label>
//           <input type="time" className="stage-input" value={chartFilterInputs.fromTime} onChange={(e) => updateFilter("fromTime", e.target.value)} />
//         </div>
//         <div className="stage-filter-field compact">
//           <label>To Time</label>
//           <input type="time" className="stage-input" value={chartFilterInputs.toTime} onChange={(e) => updateFilter("toTime", e.target.value)} />
//         </div>
//         <div className="stage-filter-field compact">
//           <label>Shift</label>
//           <select
//   className="stage-input"
//   value={chartFilterInputs.shift}
//   onChange={(event) =>
//     updateFilter("shift", event.target.value)
//   }
//   disabled={shiftsLoading || !shiftOptions.length}
// >
//   {shiftOptions.map((shift) => (
//     <option key={shift.value} value={String(shift.value)}>
//       {shift.label}
//       {String(shift.value) === String(currentShiftValue)
//         ? " • Running"
//         : ""}
//     </option>
//   ))}
// </select>
//         </div>

//        <div className="stage-filter-field">
//   <label>Model</label>

//   <select
//     className="stage-input"
//     value={
//       chartFilterInputs.modelId
//     }
//     onChange={(event) =>
//       updateFilter(
//         "modelId",
//         event.target.value
//       )
//     }
//     disabled={
//       apiModelsLoading ||
//       !modelOptions.length
//     }
//   >
//     <option value="" disabled>
//       Select Model
//     </option>

//     {modelOptions.map((model) => (
//       <option
//         key={model.model_id}
//         value={model.model_id}
//       >
//         {model.model_code}
//         {model.model_name
//           ? ` - ${model.model_name}`
//           : ""}
//       </option>
//     ))}
//   </select>
// </div>
//         <button type="button" className="stage-apply-button" onClick={applyChartFilters}>
//           <Filter size={13} strokeWidth={2.2} /> Apply
//         </button>
//         <button type="button" className="stage-reset-button" onClick={resetChartFilters}>
//           <RotateCcw size={13} strokeWidth={2.2} /> Reset
//         </button>
//       </div>
//     );

//     return (
//       <div className="stage-dashboard-root" data-theme={theme}>
//         <style>{`
//           @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');

//           .stage-dashboard-root[data-theme="dark"] {
//             --stage-page-bg: #07111d;
//             --stage-card-bg: #0e2135;
//             --stage-elevated: #0d2134;
//             --stage-tile-bg: #0c2034;
//             --stage-border: rgba(77, 125, 171, 0.34);
//             --stage-border-soft: rgba(77, 125, 171, 0.20);
//             --stage-text: #f8fafc;
//             --stage-muted: #8aa7c5;
//             --stage-soft-text: #d7e8f7;
//             --stage-grid: rgba(103, 148, 188, 0.22);
//             --stage-input-bg: #061421;
//             --stage-table-head-bg: #102a43;
//             --stage-table-row-bg: #0b1d2f;
//             --stage-table-row-alt-bg: #0d2238;
//             --stage-table-row-hover: #163653;
//             --stage-accent: #1ec7f1;
//             --stage-accent-soft: rgba(30,199,241,0.12);
//             --stage-accent-border: rgba(30,199,241,0.35);
//             --stage-shadow: rgba(0, 0, 0, 0.22);
//             --stage-card-shadow: none;
//           }

//           .stage-dashboard-root[data-theme="light"] {
//             --stage-page-bg: #eef1f6;
//             --stage-card-bg: #ffffff;
//             --stage-elevated: #f8fafc;
//             --stage-tile-bg: #ffffff;
//             --stage-border: #d7e1ec;
//             --stage-border-soft: #e6edf5;
//             --stage-text: #0f172a;
//             --stage-muted: #64748b;
//             --stage-soft-text: #334155;
//             --stage-grid: #e8edf4;
//             --stage-input-bg: #ffffff;
//             --stage-table-head-bg: #f8fafc;
//             --stage-table-row-bg: #ffffff;
//             --stage-table-row-alt-bg: #f8fafc;
//             --stage-table-row-hover: #f1f5f9;
//             --stage-accent: #037e94;
//             --stage-accent-soft: rgba(3,126,148,0.10);
//             --stage-accent-border: rgba(3,126,148,0.30);
//             --stage-shadow: rgba(15, 23, 42, 0.08);
//             --stage-card-shadow: none;
//           }

//           html,
//           body,
//           #root {
//             width: 100%;
//             max-width: 100%;
//             overflow-x: hidden !important;
//           }

//           .stage-dashboard-root {
//             width: 100%;
//             max-width: 100%;
//             min-height: 100vh;
//             background: var(--stage-page-bg);
//             color: var(--stage-text);
//             font-family: 'Montserrat', Arial, sans-serif;
//             padding: 8px 0 12px 0;
//             font-size: 14px;
//             font-weight: 600;
//             overflow-x: hidden !important;
//             box-sizing: border-box;
//           }

//           .stage-dashboard-root *,
//           .stage-dashboard-root *::before,
//           .stage-dashboard-root *::after {
//             box-sizing: border-box;
//             font-family: inherit;
//           }

//           .stage-dashboard-root .container-fluid {
//             width: 100%;
//             max-width: 100%;
//             padding-left: 6px !important;
//             padding-right: 6px !important;
//             margin-left: 0 !important;
//             margin-right: 0 !important;
//             overflow-x: hidden !important;
//           }

//           .stage-dashboard-root .mt-3 { margin-top: 10px !important; }
//           .stage-dashboard-root .mt-2 { margin-top: 8px !important; }
//           .stage-dashboard-root .g-2 { --bs-gutter-x: 8px; --bs-gutter-y: 8px; }

//           .stage-dashboard-root .row {
//             max-width: 100%;
//             margin-left: 0;
//             margin-right: 0;
//           }

//           .stage-dashboard-root .row > [class*="col-"] {
//             padding-left: 4px;
//             padding-right: 4px;
//             min-width: 0;
//           }

//           .stage-topbar,
//           .stage-section-card,
//           .stage-info-card,
//           .stage-kpi-card,
//           .stage-strip-section {
//             background: var(--stage-card-bg) !important;
//             border: 1px solid var(--stage-border) !important;
//             border-radius: 6px !important;
//             box-shadow: var(--stage-card-shadow) !important;
//             max-width: 100%;
//             min-width: 0;
//           }

//           .stage-section-card {
//             overflow: hidden !important;
//           }

//           .stage-topbar {
//             min-height: 52px;
//             padding: 8px 10px;
//             display: flex;
//             align-items: center;
//             justify-content: space-between;
//             gap: 8px;
//             flex-wrap: wrap;
//             margin: 0 0 8px 0 !important;
//             width: 100%;
//             max-width: 100%;
//           }

//           .stage-title-zone,
//           .stage-actions,
//           .stage-title-line {
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             flex-wrap: wrap;
//             min-width: 0;
//           }

//           .stage-actions { justify-content: flex-end; }

//           .stage-square-button,
//           .stage-mini-icon {
//             width: 28px;
//             height: 28px;
//             border-radius: 5px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             flex: 0 0 auto;
//           }

//           .stage-square-button {
//             background: transparent;
//             color: #cfe9ff;
//             border: 1px solid var(--stage-border);
//             cursor: pointer;
//           }

//           .stage-mini-icon {
//             color: var(--stage-accent);
//             background: var(--stage-accent-soft);
//             border: 1px solid var(--stage-accent-border);
//           }

//           .stage-page-heading {
//             margin: 0;
//             font-size: 17px;
//             font-weight: 900;
//             color: var(--stage-text);
//             line-height: 1;
//             letter-spacing: 0.045em;
//             text-transform: uppercase;
//           }

//           .stage-line-name {
//             font-size: 14px;
//             font-weight: 900;
//             color: var(--stage-accent);
//             line-height: 1;
//             letter-spacing: 0.045em;
//             text-transform: uppercase;
//           }

//           .stage-no-chip {
//             padding: 4px 8px;
//             border-radius: 4px;
//             background: rgba(124, 58, 237, 0.18);
//             border: 1px solid rgba(124, 58, 237, 0.34);
//             color: #a78bfa;
//             font-size: 12px;
//             font-weight: 900;
//             line-height: 1;
//           }

//           .stage-subtitle-name {
//             color: var(--stage-soft-text);
//             font-size: 13px;
//             font-weight: 700;
//             line-height: 1;
//           }

//           .stage-live-badge,
//           .stage-time-badge,
//           .stage-theme-button {
//             height: 28px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             gap: 6px;
//             border-radius: 4px;
//             padding: 0 10px;
//             font-size: 12px;
//             font-weight: 700;
//             letter-spacing: 0.015em;
//             border: 1px solid var(--stage-border);
//             background: var(--stage-elevated);
//             color: var(--stage-text);
//             white-space: nowrap;
//           }

//           .stage-live-badge {
//             color: #22c55e;
//             background: rgba(22,163,74,0.12);
//             border-color: rgba(22,163,74,0.28);
//           }

//           .stage-live-badge.is-error {
//             color: #ef4444;
//             background: rgba(239,68,68,0.12);
//             border-color: rgba(239,68,68,0.30);
//           }

//           .stage-theme-button { cursor: pointer; }

//           .stage-strip-section {
//             padding: 9px;
//             box-shadow: var(--stage-card-shadow);
//           }

//           .stage-strip-section.info-section {
//             border-top: 4px solid var(--stage-accent) !important;
//           }

//           .stage-strip-section.kpi-section {
//             border-top: 4px solid rgba(245, 158, 11, 0.95) !important;
//           }

//           .stage-strip-title {
//             font-size: 12px;
//             font-weight: 700;
//             color: var(--stage-muted);
//             text-transform: uppercase;
//             letter-spacing: 0.065em;
//             margin-bottom: 8px;
//           }

//           .stage-info-strip,
//           .stage-kpi-strip {
//             display: grid;
//             gap: 8px;
//             width: 100%;
//             max-width: 100%;
//           }

//           .stage-info-strip { grid-template-columns: repeat(8, minmax(0, 1fr)); }
//           .stage-kpi-strip { grid-template-columns: repeat(9, minmax(0, 1fr)); }

//           .stage-info-card {
//             min-height: 82px;
//             height: 82px;
//             background: var(--stage-elevated) !important;
//             padding: 10px 11px;
//             display: flex;
//             flex-direction: column;
//             justify-content: flex-start;
//             overflow: hidden;
//           }

//           .stage-info-label,
//           .stage-kpi-label {
//             font-size: 12px;
//             font-weight: 700;
//             color: var(--stage-muted);
//             letter-spacing: 0.065em;
//             text-transform: uppercase;
//             line-height: 1.1;
//             margin-bottom: 7px;
//           }

//           .stage-info-value {
//             font-size: 15px;
//             font-weight: 700;
//             color: var(--stage-text);
//             line-height: 1.22;
//             white-space: normal;
//             overflow: visible;
//             text-overflow: unset;
//             word-break: break-word;
//           }

//           .stage-info-value.accent { color: var(--stage-accent); }
//           .stage-status-text { color: #22c55e; font-weight: 800; }

//           .stage-kpi-card {
//             min-height: 82px;
//             height: 82px;
//             background: var(--stage-elevated) !important;
//             padding: 9px 12px 9px 17px;
//             display: flex;
//             flex-direction: column;
//             justify-content: center;
//             overflow: hidden;
//             position: relative;
//           }

//           .stage-kpi-card::before {
//             content: "";
//             position: absolute;
//             left: 0;
//             top: 0;
//             bottom: 0;
//             width: 5px;
//             background: var(--kpi-accent);
//             border-radius: 6px 0 0 6px;
//           }

//           .stage-kpi-label {
//             color: var(--kpi-accent);
//             font-size: 12.5px;
//             font-weight: 800;
//             margin-bottom: 7px;
//           }

//           .stage-kpi-value {
//             font-size: 31px;
//             font-weight: 800;
//             color: var(--stage-text);
//             line-height: 0.95;
//             letter-spacing: -0.03em;
//           }

//           .stage-kpi-unit {
//             font-size: 15px;
//             font-weight: 700;
//             color: var(--stage-muted);
//             margin-left: 4px;
//           }

//           .stage-section-title { margin-bottom: 10px !important; }

//           .stage-section-icon {
//             width: 24px;
//             height: 24px;
//             border-radius: 4px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             color: var(--stage-accent) !important;
//             background: var(--stage-accent-soft) !important;
//             border: 1px solid var(--stage-accent-border) !important;
//             flex: 0 0 auto;
//           }

//           .stage-section-title [style*="font-size: 16"] {
//             font-size: 15px !important;
//             font-weight: 900 !important;
//             letter-spacing: 0.035em !important;
//           }

//           .stage-chart-stats {
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             font-size: 12px;
//             font-weight: 700;
//             color: #9bc8ff;
//           }

//           .stage-filter-strip {
//             display: flex;
//             flex-wrap: wrap;
//             gap: 8px;
//             align-items: end;
//             margin: 14px 0 12px;
//             max-width: 100%;
//           }

//           .stage-filter-field label,
//           .stage-filter-label {
//             display: block;
//             margin-bottom: 6px;
//             font-size: 10.5px;
//             font-weight: 800;
//             color: var(--stage-muted);
//             letter-spacing: 0.055em;
//             text-transform: uppercase;
//           }

//           .stage-input {
//             width: 100%;
//             min-height: 32px;
//             border: 1px solid var(--stage-border);
//             background: var(--stage-input-bg);
//             border-radius: 4px;
//             padding: 6px 10px;
//             color: var(--stage-text);
//             font-size: 12px;
//             font-weight: 700;
//             outline: none;
//           }

//           .stage-dashboard-root[data-theme="dark"] .stage-input option {
//             background: #061421;
//             color: #ffffff;
//           }

//           .stage-apply-button,
//           .stage-reset-button,
//           .stage-btn-secondary {
//             min-height: 32px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             gap: 6px;
//             border-radius: 4px;
//             font-size: 12px;
//             font-weight: 800;
//             border: 1px solid var(--stage-border);
//             cursor: pointer;
//             padding: 0 10px;
//             width: 100%;
//           }

//           .stage-apply-button {
//             background: var(--stage-accent);
//             color: #061421;
//             border-color: var(--stage-accent);
//           }

//           .stage-reset-button,
//           .stage-btn-secondary {
//             background: var(--stage-elevated);
//             color: var(--stage-text);
//           }

//           .torque-filter-box {
//             width: 100%;
//             max-width: 100%;
//             overflow: hidden;
//             margin: 8px 0 10px;
//             padding: 9px 10px;
//             border-radius: 6px;
//             background: rgba(245, 158, 11, 0.06);
//             border: 1px solid rgba(245, 158, 11, 0.18);
//           }

//           .torque-filter-box .stage-filter-strip {
//             margin: 0;
//           }

//           .industrial-chart-card { display: flex; flex-direction: column; }
//           .industrial-chart-body { position: relative; height: 300px; min-height: 0; }
//           .industrial-svg-chart { width: 100%; height: 282px; display: block; }

//           .industrial-tooltip {
//             position: absolute;
//             right: 10px;
//             top: 4px;
//             z-index: 5;
//             background: rgba(5,15,25,0.96);
//             color: #ffffff;
//             border-radius: 5px;
//             padding: 9px 11px;
//             min-width: 210px;
//             border: 1px solid rgba(255,255,255,0.14);
//           }

//           .industrial-tooltip-title { font-size: 14px; font-weight: 900; text-transform: uppercase; }
//           .industrial-tooltip-row { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.84); margin-top: 4px; }
//           .industrial-axis-label { font-size: 11px; font-weight: 700; fill: var(--stage-muted); }
//           .industrial-value-label { font-size: 12px; font-weight: 800; fill: var(--stage-text); }
//           .industrial-pareto-label { font-size: 11px; font-weight: 800; fill: #ef4444; }
//           .industrial-chart-message { font-size: 14px; font-weight: 800; fill: var(--stage-muted); }
//           .industrial-chart-error { fill: #ef4444; }
//           .industrial-chart-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 4px; }
//           .industrial-legend-item { font-size: 12px; font-weight: 800; color: var(--stage-soft-text); line-height: 1; }
//           .industrial-legend-item span { display: inline-block; width: 12px; height: 12px; margin-right: 5px; vertical-align: -2px; }

//           :root {
//             --torque-chart-width: 3000px;
//             --torque-hover-width: 300px;
//             --torque-gap: 10px;
//             --torque-panel-height: 392px;
//             --torque-svg-height: 382px;
//           }

//           .torque-chart-window {
//             width: 100%;
//             max-width: 100%;
//             min-width: 0;
//             overflow: hidden !important;
//           }

//           .torque-chart-layout {
//             display: grid;
//             grid-template-columns: minmax(0, calc(100% - var(--torque-hover-width) - var(--torque-gap))) var(--torque-hover-width);
//             gap: var(--torque-gap);
//             width: 100%;
//             max-width: 100%;
//             min-width: 0;
//             overflow: hidden !important;
//             align-items: stretch;
//           }

//           .torque-chart-layout > * { min-width: 0; }

//           .torque-chart-scroll {
//             width: 100%;
//             max-width: 100%;
//             min-width: 0;
//             height: var(--torque-panel-height);
//             overflow-x: auto !important;
//             overflow-y: hidden !important;
//             padding-bottom: 7px;
//             scrollbar-width: thin;
//             scrollbar-color: rgba(245, 158, 11, 0.55) transparent;
//             overscroll-behavior-x: contain;
//           }

//           .torque-chart-inner {
//             width: var(--torque-chart-width);
//             min-width: var(--torque-chart-width);
//             max-width: var(--torque-chart-width);
//           }

//           .torque-chart-svg {
//             display: block;
//             width: var(--torque-chart-width) !important;
//             min-width: var(--torque-chart-width) !important;
//             max-width: var(--torque-chart-width) !important;
//             height: var(--torque-svg-height);
//             cursor: crosshair;
//           }

//           .torque-chart-scroll::-webkit-scrollbar { height: 7px; }
//           .torque-chart-scroll::-webkit-scrollbar-track { background: transparent; }
//           .torque-chart-scroll::-webkit-scrollbar-thumb {
//             background: rgba(245, 158, 11, 0.55);
//             border-radius: 999px;
//           }

//           .torque-hover-box {
//             position: static !important;
//             width: var(--torque-hover-width);
//             min-width: var(--torque-hover-width);
//             max-width: var(--torque-hover-width);
//             height: var(--torque-panel-height);
//             min-height: var(--torque-panel-height);
//             background: rgba(7, 17, 29, 0.96);
//             color: #ffffff;
//             border-radius: 6px;
//             padding: 14px;
//             box-shadow: 0 18px 35px rgba(7, 17, 29, 0.28);
//             border: 1px solid rgba(245, 158, 11, 0.35);
//             border-top: 3px solid #f59e0b;
//             display: flex;
//             flex-direction: column;
//             justify-content: flex-start;
//             overflow: hidden;
//             margin: 0;
//           }

//           .torque-hover-muted {
//             font-size: 12px;
//             font-weight: 600;
//             color: rgba(255, 255, 255, 0.62);
//             line-height: 1.3;
//           }

//           .torque-hover-engine {
//             font-size: 18px;
//             font-weight: 800;
//             margin-top: 6px;
//             margin-bottom: 9px;
//             color: #ffffff;
//             word-break: break-word;
//             line-height: 1.22;
//           }

//           .torque-hover-row {
//             display: flex;
//             justify-content: space-between;
//             align-items: flex-start;
//             gap: 14px;
//             margin-top: 9px;
//             font-size: 12px;
//             font-weight: 600;
//             color: rgba(255, 255, 255, 0.72);
//           }

//           .torque-hover-row strong {
//             font-size: 13px;
//             font-weight: 800;
//             color: #ffffff;
//             text-align: right;
//             word-break: break-word;
//             max-width: 145px;
//           }

//           .stage-table-titlebar {
//             padding: 10px 12px;
//             border-bottom: 1px solid var(--stage-border-soft);
//             background: var(--stage-card-bg);
//           }

//           .stage-table-title {
//             font-size: 16px;
//             font-weight: 900;
//             color: var(--stage-text);
//             letter-spacing: 0.035em;
//             text-transform: uppercase;
//             line-height: 1.2;
//           }

//           .stage-records-card .row {
//             padding: 9px 10px !important;
//           }

//           .stage-table {
//             min-width: 1180px;
//             margin-bottom: 0;
//             border-collapse: separate;
//             border-spacing: 0;
//           }

//           .stage-table thead th {
//             position: sticky;
//             top: 0;
//             z-index: 3;
//             background: var(--stage-table-head-bg) !important;
//             color: var(--stage-text) !important;
//             font-size: 12px;
//             font-weight: 900 !important;
//             letter-spacing: 0.055em;
//             padding: 10px 12px !important;
//             white-space: nowrap;
//             border-color: var(--stage-border-soft) !important;
//             text-transform: uppercase;
//             vertical-align: middle;
//           }

//           .stage-table tbody td {
//             padding: 10px 12px !important;
//             font-size: 13px;
//             font-weight: 700 !important;
//             color: var(--stage-soft-text) !important;
//             background: var(--stage-table-row-bg) !important;
//             border-color: var(--stage-border-soft) !important;
//             white-space: nowrap;
//             vertical-align: middle;
//             line-height: 1.25;
//           }

//           .stage-table tbody tr:nth-child(even) td {
//             background: var(--stage-table-row-alt-bg) !important;
//           }

//           .stage-table tbody tr:hover td {
//             background: var(--stage-table-row-hover) !important;
//             color: var(--stage-text) !important;
//           }

//           .stage-table tbody td:nth-child(2) { color: var(--stage-accent) !important; font-weight: 900 !important; }

//           .custom-scroll {
//             overflow: auto !important;
//             border-top: 1px solid var(--stage-border-soft);
//           }

//           .custom-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
//           .custom-scroll::-webkit-scrollbar-track { background: #061421; }
//           .custom-scroll::-webkit-scrollbar-thumb { background: rgba(173,199,224,0.72); border-radius: 999px; }

//           .industrial-metric-card,
//           .stage-info-tile {
//             font-family: inherit;
//           }

//           @media (max-width: 1500px) {
//             .stage-info-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); }
//             .stage-kpi-strip { grid-template-columns: repeat(5, minmax(0, 1fr)); }
//           }

//           @media (max-width: 1100px) {
//             .torque-chart-layout { grid-template-columns: 1fr; }
//             .torque-hover-box {
//               width: 100%;
//               min-width: 0;
//               max-width: 100%;
//               height: auto;
//               min-height: 170px;
//             }
//           }

//           @media (max-width: 900px) {
//             .stage-info-strip,
//             .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
//             .stage-filter-strip,
//             .torque-filter-box .stage-filter-strip { flex-direction: column; align-items: stretch; }
//           }

//           @media (max-width: 560px) {
//             .stage-dashboard-root .container-fluid { padding-left: 4px !important; padding-right: 4px !important; }
//             .stage-info-strip,
//             .stage-kpi-strip { grid-template-columns: 1fr; }
//             .stage-page-heading { font-size: 15px; }
//             .stage-topbar { padding: 8px; }
//           }

//           /* ================= CONSOLIDATED FINAL LOOK + NEW FEATURE STYLES =================
//              NOTE: the several near-duplicate "override" blocks that used to follow the base
//              CSS above (re-declaring colors, spacing, and — critically — a fixed-column grid
//              for .stage-filter-strip that caused filters/Apply button to wrap awkwardly) have
//              been consolidated into this single block. Only the final, intended visual result
//              is kept, and the filter-strip stays flex-based (see base CSS) so it never
//              overflows into a new row while there is still horizontal room.
//           */
//           .stage-dashboard-root,
//           .stage-dashboard-root * {
//             font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
//           }

//           .stage-dashboard-root[data-theme="dark"] {
//             --stage-page-bg: #0b1220;
//             --stage-card-bg: #172033;
//             --stage-elevated: #1e293b;
//             --stage-tile-bg: #111827;
//             --stage-border: rgba(255,255,255,0.08);
//             --stage-border-soft: rgba(255,255,255,0.06);
//             --stage-text: #f8fafc;
//             --stage-muted: #94a3b8;
//             --stage-soft-text: #cbd5e1;
//             --stage-grid: rgba(148,163,184,0.16);
//             --stage-input-bg: #111827;
//             --stage-table-head-bg: #111827;
//             --stage-table-row-bg: #172033;
//             --stage-table-row-alt-bg: #1e293b;
//             --stage-table-row-hover: rgba(30,199,241,0.08);
//             --stage-accent: #1ec7f1;
//             --stage-accent-soft: rgba(30,199,241,0.10);
//             --stage-accent-border: rgba(30,199,241,0.28);
//             --stage-card-shadow: 0 10px 28px rgba(0,0,0,0.24);
//           }

//           .stage-dashboard-root[data-theme="light"] {
//             --stage-page-bg: #eef1f6;
//             --stage-card-bg: #ffffff;
//             --stage-elevated: #f8fafc;
//             --stage-tile-bg: #ffffff;
//             --stage-border: #dde3ec;
//             --stage-border-soft: #e8edf4;
//             --stage-text: #0f172a;
//             --stage-muted: #64748b;
//             --stage-soft-text: #475569;
//             --stage-grid: #e8edf4;
//             --stage-input-bg: #f8fafc;
//             --stage-table-head-bg: #f8fafc;
//             --stage-table-row-bg: #ffffff;
//             --stage-table-row-alt-bg: #f8fafc;
//             --stage-table-row-hover: #f1f5f9;
//             --stage-accent: #037e94;
//             --stage-accent-soft: rgba(3,126,148,0.10);
//             --stage-accent-border: rgba(3,126,148,0.30);
//             --stage-card-shadow: none;
//           }

//           .stage-dashboard-root { background: var(--stage-page-bg) !important; color: var(--stage-text) !important; font-size: 13px !important; font-weight: 600 !important; }
//           .stage-dashboard-root .container-fluid { padding-left: 10px !important; padding-right: 10px !important; }

//           .stage-topbar,
//           .stage-strip-section,
//           .stage-section-card,
//           .stage-info-card,
//           .stage-kpi-card {
//             background: var(--stage-card-bg) !important;
//             border: 1px solid var(--stage-border) !important;
//             border-radius: 8px !important;
//             box-shadow: var(--stage-card-shadow) !important;
//           }

//           .stage-topbar {
//             min-height: 78px !important;
//             padding: 12px 14px !important;
//             margin: 0 0 10px 0 !important;
//             align-items: center !important;
//             border-top: 4px solid var(--stage-accent) !important;
//             flex-wrap: nowrap !important;
//           }

//           .stage-title-zone { gap: 11px !important; align-items: center !important; min-width: 0 !important; flex: 1 1 auto !important; }

//           .stage-page-eyebrow {
//             font-size: 11px !important; font-weight: 800 !important; color: var(--stage-muted) !important;
//             letter-spacing: 0.10em !important; text-transform: uppercase !important; line-height: 1 !important;
//           }

//           .stage-primary-row { display: flex !important; align-items: center !important; gap: 9px !important; min-width: 0 !important; flex-wrap: wrap !important; }

//           .stage-main-stage-name {
//             margin: 0 !important; font-size: clamp(22px, 2vw, 32px) !important; font-weight: 900 !important;
//             line-height: 1.05 !important; letter-spacing: -0.03em !important; color: var(--stage-text) !important;
//             max-width: min(760px, 46vw) !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
//           }

//           .stage-no-chip {
//             border-radius: 6px !important; padding: 7px 10px !important; background: var(--stage-accent-soft) !important;
//             border: 1px solid var(--stage-accent-border) !important; color: var(--stage-accent) !important;
//             font-size: 12.5px !important; font-weight: 900 !important; line-height: 1 !important; letter-spacing: 0.045em !important;
//           }

//           .stage-line-meta {
//             display: flex !important; align-items: center !important; gap: 7px !important; min-width: 0 !important;
//             font-size: 12px !important; font-weight: 750 !important; color: var(--stage-soft-text) !important;
//             letter-spacing: 0.025em !important; text-transform: uppercase !important; opacity: 0.9;
//           }

//           .stage-line-name { font-size: 12px !important; font-weight: 800 !important; color: var(--stage-accent) !important; letter-spacing: 0.045em !important; text-transform: uppercase !important; }
//           .stage-dot-separator { color: var(--stage-muted) !important; font-weight: 900 !important; }

//           .stage-square-button, .stage-mini-icon {
//             width: 34px !important; height: 34px !important; border-radius: 7px !important;
//             background: var(--stage-elevated) !important; border: 1px solid var(--stage-border) !important;
//             color: var(--stage-accent) !important; box-shadow: none !important;
//           }

//           .stage-actions { gap: 8px !important; flex: 0 0 auto !important; flex-wrap: nowrap !important; }

//           .stage-shift-select,
//           .stage-live-badge,
//           .stage-time-badge,
//           .stage-theme-button {
//             height: 34px !important; border-radius: 6px !important; padding: 0 12px !important; font-size: 12px !important;
//             font-weight: 800 !important; letter-spacing: 0.02em !important; background: var(--stage-elevated) !important;
//             border: 1px solid var(--stage-border) !important; color: var(--stage-soft-text) !important; white-space: nowrap !important;
//           }

//           .stage-shift-select {
//             display: inline-flex !important; align-items: center !important; gap: 6px !important; cursor: pointer !important;
//             border-color: var(--stage-accent-border) !important; background: var(--stage-accent-soft) !important; color: var(--stage-accent) !important;
//             outline: none !important;
//           }

//           .stage-live-badge:not(.is-error) { color: #16a34a !important; background: rgba(22,163,74,0.10) !important; border-color: rgba(22,163,74,0.28) !important; }
//           .stage-live-badge.is-error { color: #ef4444 !important; background: rgba(239,68,68,0.10) !important; border-color: rgba(239,68,68,0.28) !important; }

//           .stage-strip-section { padding: 10px !important; margin-top: 8px !important; }
//           .stage-strip-section.info-section { border-top: 3px solid var(--stage-accent) !important; }
//           .stage-strip-section.kpi-section { border-top: 3px solid #f59e0b !important; }

//           .stage-strip-title { margin: 0 0 8px !important; font-size: 12px !important; font-weight: 900 !important; color: var(--stage-text) !important; letter-spacing: 0.07em !important; text-transform: uppercase !important; }

//           .stage-info-strip { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)) !important; gap: 8px !important; }
//           .stage-kpi-strip { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)) !important; gap: 8px !important; }

//           .stage-info-card {
//             height: auto !important; min-height: 66px !important; padding: 8px 10px !important;
//             background: var(--stage-elevated) !important; border-left: 3px solid var(--stage-accent) !important; justify-content: center !important;
//           }

//           .stage-info-label, .stage-kpi-label { margin-bottom: 5px !important; font-size: 10.5px !important; font-weight: 900 !important; color: var(--stage-muted) !important; letter-spacing: 0.06em !important; line-height: 1.05 !important; text-transform: uppercase !important; }

//           .stage-info-value {
//             font-size: 15px !important; font-weight: 800 !important; color: var(--stage-text) !important;
//             line-height: 1.15 !important; letter-spacing: -0.015em !important; white-space: normal !important; overflow: hidden !important;
//           }

//           .stage-info-value.accent, .stage-status-text { color: var(--stage-accent) !important; }
//           .stage-info-value.status-cell { display: flex !important; align-items: center !important; }

//           .stage-kpi-card { height: auto !important; min-height: 84px !important; padding: 9px 11px 9px 15px !important; background: var(--stage-elevated) !important; border-left: 0 !important; justify-content: center !important; position: relative !important; }
//           .stage-kpi-card::before { content: "" !important; position: absolute !important; left: 0 !important; top: 0 !important; bottom: 0 !important; width: 4px !important; background: var(--kpi-accent) !important; border-radius: 8px 0 0 8px !important; }
//           .stage-kpi-label { color: var(--stage-muted) !important; }
//           .stage-kpi-value { font-size: clamp(24px, 2vw, 32px) !important; font-weight: 900 !important; line-height: 0.95 !important; letter-spacing: -0.045em !important; color: var(--stage-text) !important; }
//           .stage-kpi-unit { font-size: 12px !important; font-weight: 800 !important; color: var(--stage-muted) !important; margin-left: 4px !important; }

//           .stage-section-card { border-top: 3px solid var(--stage-accent) !important; }
//           .stage-section-icon { width: 28px !important; height: 28px !important; border-radius: 7px !important; background: var(--stage-accent-soft) !important; border: 1px solid var(--stage-accent-border) !important; color: var(--stage-accent) !important; box-shadow: none !important; }
//           .stage-section-title [style*="font-size: 16"] { font-size: 15px !important; font-weight: 900 !important; color: var(--stage-text) !important; letter-spacing: 0.035em !important; }
//           .stage-section-title [style*="font-size: 11"] { font-size: 11px !important; font-weight: 700 !important; color: var(--stage-muted) !important; }

//           .stage-input, .stage-apply-button, .stage-reset-button, .stage-btn-secondary {
//             min-height: 31px !important; border-radius: 5px !important; font-size: 12px !important; font-weight: 800 !important;
//             background: var(--stage-input-bg) !important; border: 1px solid var(--stage-border) !important; color: var(--stage-text) !important; box-shadow: none !important;
//           }
//           .stage-apply-button { background: var(--stage-accent) !important; color: #061421 !important; border-color: var(--stage-accent) !important; }

//           /* Filter strip: fields sit inline with fixed comfortable widths, buttons stay
//              their natural (auto) width so they don't force an early wrap. */
//           .stage-filter-strip { align-items: end !important; }
//           .stage-filter-field { flex: 0 1 150px !important; min-width: 130px !important; }
//           .stage-filter-field.compact { flex: 0 1 108px !important; min-width: 96px !important; }
//           .stage-filter-strip .stage-apply-button,
//           .stage-filter-strip .stage-reset-button { width: auto !important; flex: 0 0 auto !important; white-space: nowrap !important; }

//           .torque-filter-box { border-radius: 7px !important; background: var(--stage-elevated) !important; border: 1px solid var(--stage-border) !important; padding: 9px 10px !important; }

//           .industrial-chart-card { background: var(--stage-card-bg) !important; }
//           .industrial-tooltip { border-radius: 6px !important; background: #111827 !important; border: 1px solid rgba(255,255,255,0.12) !important; box-shadow: var(--stage-card-shadow) !important; }

//           .torque-hover-box { background: #111827 !important; border: 1px solid var(--stage-border) !important; border-top: 3px solid #f59e0b !important; box-shadow: var(--stage-card-shadow) !important; }
//           .torque-hover-engine { font-size: 18px !important; font-weight: 800 !important; color: #ffffff !important; }

//           .stage-table-titlebar { padding: 10px 12px !important; background: var(--stage-card-bg) !important; border-bottom: 1px solid var(--stage-border-soft) !important; }
//           .stage-table-title { font-size: 15px !important; font-weight: 900 !important; letter-spacing: 0.035em !important; }
//           .stage-table thead th { background: var(--stage-table-head-bg) !important; color: var(--stage-soft-text) !important; font-size: 11px !important; font-weight: 900 !important; letter-spacing: 0.055em !important; padding: 10px 11px !important; }
//           .stage-table tbody td { background: var(--stage-table-row-bg) !important; color: var(--stage-soft-text) !important; font-size: 12px !important; font-weight: 700 !important; padding: 10px 11px !important; line-height: 1.25 !important; }
//           .stage-table tbody tr:nth-child(even) td { background: var(--stage-table-row-alt-bg) !important; }
//           .stage-table tbody tr:hover td { background: var(--stage-table-row-hover) !important; }

//           .custom-scroll::-webkit-scrollbar-track { background: var(--stage-page-bg) !important; }
//           .custom-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.55) !important; border-radius: 999px !important; }

//           /* ---------- View button (engine table) ---------- */
//           .engine-view-button {
//             display: inline-flex; align-items: center; justify-content: center;
//             min-width: 64px; padding: 6px 12px; border-radius: 5px;
//             font-size: 11.5px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase;
//             background: var(--stage-accent-soft); color: var(--stage-accent);
//             border: 1px solid var(--stage-accent-border); cursor: pointer;
//             transition: background 120ms ease, color 120ms ease;
//           }
//           .engine-view-button:hover { background: var(--stage-accent); color: #061421; }

//           /* ---------- Engine detail modal ---------- */
//           .engine-modal-backdrop {
//             position: fixed; inset: 0; z-index: 2000;
//             background: rgba(5, 10, 18, 0.62);
//             display: flex; align-items: center; justify-content: center;
//             padding: 24px;
//           }
//           .engine-modal-panel {
//             width: min(720px, 100%); max-height: 85vh; overflow: hidden;
//             display: flex; flex-direction: column;
//             background: var(--stage-card-bg); border: 1px solid var(--stage-border);
//             border-top: 4px solid var(--stage-accent); border-radius: 10px;
//             box-shadow: 0 24px 60px rgba(0,0,0,0.4);
//           }
//           .engine-modal-header {
//             display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
//             padding: 16px 18px; border-bottom: 1px solid var(--stage-border-soft);
//           }
//           .engine-modal-eyebrow { font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--stage-muted); }
//           .engine-modal-title { font-size: 22px; font-weight: 900; letter-spacing: -0.02em; color: var(--stage-text); margin-top: 2px; }
//           .engine-modal-subtitle { font-size: 12px; font-weight: 700; color: var(--stage-soft-text); margin-top: 3px; }
//           .engine-modal-close {
//             width: 30px; height: 30px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center;
//             background: var(--stage-elevated); border: 1px solid var(--stage-border); color: var(--stage-text); cursor: pointer;
//           }
//           .engine-modal-meta-row {
//             display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px;
//             padding: 12px 18px; border-bottom: 1px solid var(--stage-border-soft); background: var(--stage-elevated);
//           }
//           .engine-modal-meta-item { display: flex; flex-direction: column; gap: 4px; }
//           .engine-modal-meta-item span { font-size: 10px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--stage-muted); }
//           .engine-modal-meta-item strong { font-size: 15px; font-weight: 900; color: var(--stage-text); }
//           .engine-modal-body { padding: 14px 18px 18px; overflow-y: auto; }
//           .engine-attempt-block { margin-bottom: 14px; border: 1px solid var(--stage-border-soft); border-radius: 8px; overflow: hidden; }
//           .engine-attempt-block:last-child { margin-bottom: 0; }
//           .engine-attempt-heading {
//             display: flex; align-items: center; gap: 10px; padding: 9px 12px;
//             background: var(--stage-elevated); font-size: 12px; font-weight: 800; color: var(--stage-text);
//           }
//           .engine-attempt-time { color: var(--stage-muted); font-weight: 700; margin-left: auto; margin-right: 4px; }
//           .engine-attempt-empty { padding: 12px; font-size: 12px; font-weight: 600; color: var(--stage-muted); }
//           .engine-bolt-table { width: 100%; border-collapse: collapse; }
//           .engine-bolt-table th {
//             text-align: left; font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
//             color: var(--stage-muted); padding: 8px 12px; background: var(--stage-card-bg); border-bottom: 1px solid var(--stage-border-soft);
//           }
//           .engine-bolt-table td { padding: 8px 12px; font-size: 12px; font-weight: 700; color: var(--stage-soft-text); border-bottom: 1px solid var(--stage-border-soft); }
//           .engine-bolt-table tr.is-nok-row td { background: rgba(239,68,68,0.08); color: #fecaca; }

//           @media (max-width: 1280px) {
//             .stage-main-stage-name { max-width: 60vw !important; font-size: 22px !important; }
//           }
//           @media (max-width: 900px) {
//             .stage-topbar { flex-wrap: wrap !important; min-height: auto !important; }
//             .stage-main-stage-name { max-width: 100% !important; white-space: normal !important; }
//             .stage-actions { flex-wrap: wrap !important; justify-content: flex-start !important; }
//             .stage-info-strip, .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
//             .engine-modal-meta-row { grid-template-columns: repeat(2, minmax(0,1fr)) !important; }
//           }
//           @media (max-width: 560px) {
//             .stage-info-strip, .stage-kpi-strip { grid-template-columns: 1fr !important; }
//             .stage-main-stage-name { font-size: 20px !important; }
//             .engine-modal-panel { max-height: 92vh; }
//           }
//           @media (prefers-reduced-motion: reduce) {
//             .stage-dashboard-root *, .stage-dashboard-root *::before, .stage-dashboard-root *::after { animation: none !important; transition: none !important; }
//           }



// .torque-filter-box {
//   margin: 12px 0;
//   padding: 12px;
//   border: 1px solid var(--stage-border);
//   border-radius: 8px;
//   background: var(--stage-elevated);
// }

// .trend-filter-grid {
//   display: grid;
//   grid-template-columns:
//     repeat(4, minmax(120px, 1fr))
//     minmax(190px, 1.4fr)
//     auto;
//   gap: 10px;
//   align-items: end;
// }

// .trend-filter-field {
//   min-width: 0;
// }

// .trend-filter-field label {
//   display: block;
//   margin-bottom: 5px;
//   color: var(--stage-muted);
//   font-size: 10px;
//   font-weight: 800;
//   letter-spacing: 0.06em;
//   text-transform: uppercase;
// }

// .trend-filter-field input,
// .trend-filter-field select {
//   width: 100%;
//   height: 38px;
//   padding: 0 10px;
//   color: var(--stage-text);
//   background: var(--stage-card-bg);
//   border: 1px solid var(--stage-border);
//   border-radius: 6px;
//   outline: none;
//   font-size: 12px;
//   font-weight: 700;
// }

// .trend-filter-field input:focus,
// .trend-filter-field select:focus {
//   border-color: var(--stage-accent);
//   box-shadow: 0 0 0 3px var(--stage-accent-soft);
// }

// .trend-reset-button {
//   height: 38px;
//   padding: 0 14px;
//   border: 1px solid rgba(245, 158, 11, 0.45);
//   border-radius: 6px;
//   color: #111827;
//   background: #f59e0b;
//   font-size: 11px;
//   font-weight: 900;
//   letter-spacing: 0.04em;
//   text-transform: uppercase;
// }

// .trend-summary-strip {
//   display: flex;
//   gap: 6px;
//   flex-wrap: wrap;
// }

// .trend-summary-strip span {
//   display: flex;
//   gap: 6px;
//   align-items: center;
//   padding: 6px 9px;
//   color: var(--stage-muted);
//   background: var(--stage-elevated);
//   border: 1px solid var(--stage-border);
//   border-radius: 6px;
//   font-size: 10px;
//   font-weight: 800;
//   text-transform: uppercase;
// }

// .trend-summary-strip strong {
//   color: var(--stage-text);
//   font-size: 12px;
// }

// .torque-chart-layout {
//   display: grid;
//   grid-template-columns: minmax(0, 1fr) 260px;
//   gap: 12px;
//   align-items: stretch;
// }

// .torque-chart-scroll {
//   width: 100%;
//   min-width: 0;
//   border: 1px solid var(--stage-border);
//   border-radius: 8px;
//   background: var(--stage-card-bg);
//   scrollbar-width: thin;
//   scrollbar-color: var(--stage-muted) transparent;
// }

// .torque-chart-scroll::-webkit-scrollbar {
//   height: 8px;
// }

// .torque-chart-scroll::-webkit-scrollbar-thumb {
//   border-radius: 20px;
//   background: var(--stage-muted);
// }

// .torque-chart-svg {
//   display: block;
// }

// .trend-axis-text {
//   fill: var(--stage-muted);
//   font-size: 10px;
//   font-weight: 700;
// }

// .torque-hover-box {
//   min-height: 390px;
//   padding: 14px;
//   border: 1px solid var(--stage-border);
//   border-radius: 8px;
//   color: var(--stage-text);
//   background:
//     linear-gradient(
//       180deg,
//       rgba(245, 158, 11, 0.08),
//       transparent 42%
//     ),
//     var(--stage-elevated);
//   box-shadow: var(--stage-inner-shadow);
// }

// .trend-hover-header {
//   display: flex;
//   justify-content: space-between;
//   gap: 10px;
//   padding-bottom: 12px;
//   border-bottom: 1px solid var(--stage-border);
// }

// .trend-hover-header span,
// .trend-hover-model span,
// .trend-hover-grid span {
//   display: block;
//   margin-bottom: 4px;
//   color: var(--stage-muted);
//   font-size: 9px;
//   font-weight: 800;
//   letter-spacing: 0.07em;
//   text-transform: uppercase;
// }

// .trend-hover-header strong {
//   color: var(--stage-text);
//   font-size: 15px;
//   overflow-wrap: anywhere;
// }

// .trend-hover-model {
//   margin-top: 12px;
//   padding: 10px;
//   border: 1px solid rgba(245, 158, 11, 0.25);
//   border-radius: 6px;
//   background: rgba(245, 158, 11, 0.07);
// }

// .trend-hover-model strong {
//   color: #f59e0b;
//   font-size: 13px;
// }

// .trend-hover-grid {
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 8px;
//   margin-top: 12px;
// }

// .trend-hover-grid > div {
//   padding: 9px;
//   border: 1px solid var(--stage-border);
//   border-radius: 6px;
//   background: var(--stage-card-bg);
// }

// .trend-hover-grid strong {
//   color: var(--stage-text);
//   font-size: 12px;
// }

// .trend-hover-footer {
//   margin-top: 12px;
//   padding-top: 10px;
//   border-top: 1px solid var(--stage-border);
//   color: var(--stage-muted);
//   font-size: 10px;
//   font-weight: 700;
// }

// .trend-empty-state {
//   display: grid;
//   min-height: 390px;
//   place-items: center;
//   color: var(--stage-muted);
//   border: 1px dashed var(--stage-border);
//   border-radius: 8px;
//   font-size: 13px;
//   font-weight: 700;
// }

// .trend-error-state {
//   color: #ef4444;
// }

// .trend-empty-hover {
//   display: grid;
//   height: 100%;
//   place-items: center;
//   text-align: center;
//   color: var(--stage-muted);
//   font-size: 12px;
//   font-weight: 700;
// }

// @media (max-width: 1200px) {
//   .trend-filter-grid {
//     grid-template-columns:
//       repeat(3, minmax(140px, 1fr));
//   }

//   .torque-chart-layout {
//     grid-template-columns: 1fr;
//   }

//   .torque-hover-box {
//     min-height: auto;
//   }
// }

// @media (max-width: 700px) {
//   .trend-filter-grid {
//     grid-template-columns: 1fr 1fr;
//   }

//   .trend-model-field,
//   .trend-reset-button {
//     grid-column: 1 / -1;
//   }
// }



// /* =========================================================
//    TORQUE TREND
//    Keep only one definition for these classes
//    ========================================================= */

// .torque-trend-card {
//   width: 100%;
//   min-width: 0;
//   overflow: hidden !important;
// }

// .torque-chart-layout {
//   display: grid;
//   grid-template-columns: minmax(0, 1fr) minmax(230px, 270px);
//   gap: 12px;
//   width: 100%;
//   min-width: 0;
//   align-items: stretch;
// }

// .torque-chart-layout > * {
//   min-width: 0;
// }

// .torque-chart-scroll {
//   position: relative;
//   width: 100%;
//   min-width: 0;
//   height: 420px;

//   overflow-x: auto;
//   overflow-y: hidden;

//   border: 1px solid var(--stage-border);
//   border-radius: 8px;
//   background: var(--stage-card-bg);

//   scrollbar-width: thin;
//   scrollbar-color: rgba(245, 158, 11, 0.65) transparent;

//   overscroll-behavior-x: contain;
//   contain: layout paint;
// }

// .torque-chart-svg {
//   display: block;
//   height: 420px;
//   max-width: none;
//   cursor: crosshair;
//   user-select: none;
//   touch-action: pan-x;
// }

// .torque-chart-scroll::-webkit-scrollbar {
//   height: 8px;
// }

// .torque-chart-scroll::-webkit-scrollbar-track {
//   background: transparent;
// }

// .torque-chart-scroll::-webkit-scrollbar-thumb {
//   border-radius: 999px;
//   background: rgba(245, 158, 11, 0.65);
// }

// .torque-chart-scroll::-webkit-scrollbar-thumb:hover {
//   background: rgba(245, 158, 11, 0.85);
// }

// /* This is a details panel, not an absolute tooltip */
// .torque-hover-box {
//   position: relative;
//   width: 100%;
//   min-width: 0;
//   height: 420px;
//   min-height: 0;
//   padding: 14px;

//   overflow-x: hidden;
//   overflow-y: auto;

//   border: 1px solid var(--stage-border);
//   border-top: 3px solid #f59e0b;
//   border-radius: 8px;

//   color: var(--stage-text);
//   background:
//     linear-gradient(
//       180deg,
//       rgba(245, 158, 11, 0.09),
//       transparent 42%
//     ),
//     var(--stage-elevated);

//   box-shadow: var(--stage-inner-shadow);
// }

// .trend-hover-header {
//   display: flex;
//   justify-content: space-between;
//   align-items: flex-start;
//   gap: 8px;
//   min-width: 0;
//   padding-bottom: 12px;
//   border-bottom: 1px solid var(--stage-border);
// }

// .trend-hover-header > div {
//   min-width: 0;
// }

// .trend-hover-header strong,
// .trend-hover-model strong,
// .trend-hover-grid strong {
//   display: block;
//   max-width: 100%;
//   overflow-wrap: anywhere;
//   word-break: break-word;
// }

// .trend-hover-header strong {
//   color: var(--stage-text);
//   font-size: 14px;
// }

// .trend-hover-model {
//   margin-top: 12px;
//   padding: 10px;
//   overflow: hidden;
//   border: 1px solid rgba(245, 158, 11, 0.25);
//   border-radius: 6px;
//   background: rgba(245, 158, 11, 0.07);
// }

// .trend-hover-grid {
//   display: grid;
//   grid-template-columns: repeat(2, minmax(0, 1fr));
//   gap: 8px;
//   margin-top: 12px;
// }

// .trend-hover-grid > div {
//   min-width: 0;
//   padding: 9px;
//   overflow: hidden;
//   border: 1px solid var(--stage-border);
//   border-radius: 6px;
//   background: var(--stage-card-bg);
// }

// .trend-hover-header span,
// .trend-hover-model span,
// .trend-hover-grid span {
//   display: block;
//   margin-bottom: 4px;
//   color: var(--stage-muted);
//   font-size: 9px;
//   font-weight: 800;
//   letter-spacing: 0.07em;
//   text-transform: uppercase;
// }

// .trend-hover-grid strong {
//   color: var(--stage-text);
//   font-size: 12px;
// }

// .trend-hover-footer {
//   margin-top: 12px;
//   padding-top: 10px;
//   overflow-wrap: anywhere;
//   border-top: 1px solid var(--stage-border);
//   color: var(--stage-muted);
//   font-size: 10px;
//   font-weight: 700;
// }

// .trend-axis-text {
//   fill: var(--stage-muted);
//   font-size: 10px;
//   font-weight: 700;
// }

// @media (max-width: 1200px) {
//   .torque-chart-layout {
//     grid-template-columns: minmax(0, 1fr) 230px;
//   }

//   .trend-hover-grid {
//     grid-template-columns: 1fr;
//   }
// }

// @media (max-width: 900px) {
//   .torque-chart-layout {
//     grid-template-columns: 1fr;
//   }

//   .torque-chart-scroll,
//   .torque-chart-svg {
//     height: 390px;
//   }

//   .torque-hover-box {
//     height: auto;
//     max-height: 350px;
//   }

//   .trend-hover-grid {
//     grid-template-columns: repeat(2, minmax(0, 1fr));
//   }
// }

// @media (max-width: 560px) {
//   .torque-chart-scroll,
//   .torque-chart-svg {
//     height: 350px;
//   }

//   .trend-hover-grid {
//     grid-template-columns: 1fr;
//   }
// }
//         `}</style>

//         <div className="container-fluid px-0">
//           <header className="stage-topbar">
//             <div className="stage-title-zone">
//               <button type="button" className="stage-square-button" onClick={() => navigate(-1)}>
//                 <ArrowLeft size={17} strokeWidth={2.2} />
//               </button>
//               <span className="stage-mini-icon">
//                 <Gauge size={17} strokeWidth={2.2} />
//               </span>
//               <div style={{ minWidth: 0 }}>
//                 <div className="stage-title-line stage-title-line-redesign">
//                   <div className="stage-heading-stack">
//                     <div className="stage-page-eyebrow">Stage Process Dashboard</div>
//                     <div className="stage-primary-row">
//                       <span className="stage-no-chip">{stageInfo.stageNo}</span>
//                       <h1 className="stage-subtitle-name stage-main-stage-name">{stageInfo.stageName}</h1>
//                     </div>
//                     <div className="stage-line-meta">
//                       <span className="stage-line-name">{stageInfo.lineName}</span>
//                       <span className="stage-dot-separator">•</span>
//                       <span>{stageInfo.operation}</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="stage-actions">
//               {/* Dashboard-wide shift filter. Selecting a shift here also updates
//                   the shift filter inside the Torque Trend filter strip, and is
//                   passed down as the default shift for the Hourly Production and
//                   Model-wise Pareto charts (their own per-chart shift filters
//                   remain available and still override this locally). */}
//               <select
//   className="stage-shift-select"
//   value={globalShift}
//   onChange={(event) =>
//     handleGlobalShiftChange(event.target.value)
//   }
//   disabled={shiftsLoading || !shiftOptions.length}
//   title={`Running shift: ${currentShiftLabel}`}
// >
//   {shiftOptions.map((shift) => (
//     <option key={shift.value} value={String(shift.value)}>
//       {shift.label}
//       {String(shift.value) === String(currentShiftValue)
//         ? " • Running"
//         : ""}
//     </option>
//   ))}
// </select>

//               <span className={`stage-live-badge ${apiError ? "is-error" : ""}`}>
//                 <Activity size={13} strokeWidth={2.1} />
//                 {isLoading
//                   ? "Syncing"
//                   : apiError
//                   ? "API Error"
//                   : `Live · Shift ${dashboardData?.shift?.shift_no ?? "-"}`}
//               </span>
//               <span className="stage-time-badge">{currentTime}</span>
//               <button type="button" className="stage-theme-button" onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}>
//                 {theme === "dark" ? <Moon size={14} strokeWidth={2.1} /> : <Sun size={14} strokeWidth={2.1} />}
//                 {theme === "dark" ? "Dark Mode" : "Light Mode"}
//               </button>
//             </div>
//           </header>

// <div className="stage-strip-section info-section">
//   <div className="stage-strip-title">Live Stage Information</div>

//   <div className="stage-info-strip">
//     {topInfoTiles.map((tile) => (
//       <div key={tile.label} className="stage-info-card" title={displayValue(tile.value)}>
//         <div className="stage-info-label">{tile.label}</div>

//         {tile.isStatus ? (
//           <div className="stage-info-value status-cell">
//             <StatusPill status={tile.value} compact />
//           </div>
//         ) : (
//           <div
//   className={`stage-info-value ${
//   tile.isIdentifier || tile.isLimit ? "accent" : ""
// } ${
//   tile.label === "Stage Status" ? "stage-status-text" : ""
// }`}
// >
//   <span>{displayValue(tile.value)}</span>
//   {tile.status && <StatusPill status={tile.status} compact />}
// </div>
//         )}
//       </div>
//     ))}
//   </div>
// </div>

// <div className="stage-strip-section kpi-section mt-2">
//   <div className="stage-strip-title">Stage KPI Summary</div>

//   <div className="stage-kpi-strip">
//     {kpiCards.map((card) => (
//       <div
//         key={card.title}
//         className="stage-kpi-card"
//         style={{ "--kpi-accent": card.accent }}
//         title={`${card.title}: ${card.value}${card.unit || ""}`}
//       >
//         <div className="stage-kpi-label">
//           {card.title}
//         </div>

//         <div>
//           <span className="stage-kpi-value">{displayValue(card.value)}</span>
//           {card.unit && <span className="stage-kpi-unit">{card.unit}</span>}
//         </div>
//       </div>
//     ))}
//   </div>
// </div>

//           {apiError && (
//             <div
//               className="mt-3"
//               style={{
//                 borderRadius: 5,
//                 padding: "10px 12px",
//                 background: "rgba(239,68,68,0.10)",
//                 color: "#fecaca",
//                 border: "1px solid rgba(239,68,68,0.28)",
//                 fontSize: 12,
//                 fontWeight: 600,
//               }}
//             >
//               API data not loaded yet: {apiError}.
//             </div>
//           )}

//           <div className="mt-3">
//             <TorqueTrendChart
//   data={chartRecords}
//   stats={chartStats}
//   filterControls={
//     torqueFilterControls
//   }
//   isLoading={isLoading}
//   error={apiError}
// />
//           </div>

//           <div className="row g-2 mt-3">
//   <div className="col-12 col-xl-6">
//     <ProductionBarChart
//       data={hourlyProductionData}
//       isLoading={isLoading}
//       error={apiError}
//       shiftLabel={globalShift ? (shiftOptions.find((s) => String(s.value) === String(globalShift))?.label || `Shift ${globalShift}`) : "Current Shift"}
//     />
//   </div>

//   <div className="col-12 col-xl-6">
//     <ModelProductionPareto
//       data={modelProductionSummary}
//       isLoading={isLoading}
//       error={apiError}
//       shiftLabel={globalShift ? (shiftOptions.find((s) => String(s.value) === String(globalShift))?.label || `Shift ${globalShift}`) : "Current Shift"}
//     />
//   </div>
// </div>

//           <div className="mt-3">
//            <EngineRecordsTable
//   engineRows={engineSummaries}
//   shifts={shifts}
//   currentShiftValue={currentShiftValue}
//   isLoading={processRecordsLoading}
//   error={processRecordsError}
//   shiftFilter={tableShiftFilter}
//   onShiftFilterChange={setTableShiftFilter}
//   isDifferentBoltLimitStage={
//     isDifferentBoltLimitStage
//   }
// />
//           </div>
//         </div>
//       </div>
//     );
//   };

//   export default StageDashboard;




import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
  import "bootstrap/dist/css/bootstrap.min.css";
  import { useNavigate, useParams, useSearchParams } from "react-router-dom";
  import API_BASE_URL from "../../config";
  import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    BarChart3,
    CheckCircle2,
    ClipboardCheck,
    Clock3,
    Cpu,
    Database,
    Factory,
    Filter,
    Gauge,
    Layers,
    LineChart,
    Moon,
    RadioTower,
    RotateCcw,
    Settings,
    ShieldAlert,
    ShieldCheck,
    Sun,
    TimerReset,
    Wrench,
    X,
    Zap,
  } from "lucide-react";

  const PROCESS_STAGE_DASHBOARD_API = `${API_BASE_URL}/api/stage-flow/process`;
  const PROCESS_RESULTS_FILTER_API = `${API_BASE_URL}/api/process-results/filter`;
  const SHIFTS_API = `${API_BASE_URL}/api/shifts`;
  const MODELS_API = `${API_BASE_URL}/api/models`;
  const DIFFERENT_BOLT_LIMIT_STAGE_ID =  "7cf40657-603b-452f-a266-2af890ca181f";



  const DIFFERENT_BOLT_LIMITS = {
  "1": {
    label: "Bolt 1",
    lsl: 60,
    usl: 70,
  },
  "2": {
    label: "Bolt 2",
    lsl: 130,
    usl: 140,
  },
};

  const brand = {
    dark: "#0b1220",
    navy: "#172033",
    panel: "#ffffff",
    panel2: "#f8fafc",
    slate: "#334155",
    gray: "#64748b",
    light: "#f8fafc",
    gold: "#f59e0b",
    red: "#dc2626",
    white: "#ffffff",
    green: "#16a34a",
    danger: "#dc2626",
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

  const formatTime = (date) => {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--:--";
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const toNumber = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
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
    return raw ? `ST-${raw}` : "ST-90";
  };

  const normalizeResult = (value) => {
    const result = String(value || "").trim().toUpperCase();
    if (["OK", "PASS", "PASSED"].includes(result)) return "OK";
    if (["NOK", "NOT OK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(result)) return "NOK";
    if (
  [
    "RUNNING",
    "INPROCESS",
    "IN_PROCESS",
    "IN PROCESS",
    "IN-PROCESS",
    "PROCESSING",
  ].includes(result)
) {
  return "IN PROCESS";
}
    if (!result) return "-";
    return result;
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

  const getPrimaryCpGroup = (stage) => {
    const groups = Array.isArray(stage?.cp_groups) ? stage.cp_groups : [];
    return groups[0] || null;
  };

  const buildRecordsFromStage = (stage) => {
    const groups = Array.isArray(stage?.cp_groups) ? stage.cp_groups : [];
    const fallbackTool = getPrimaryCpGroup(stage);

    const records = groups.flatMap((group) => {
      const groupRecords = Array.isArray(group.records) ? group.records : [];

      return groupRecords.map((record, index) => {
        const eventDate = record?.event_ts ? new Date(record.event_ts) : new Date();
        const normalized = normalizeResult(record?.result);

        return {
          resultId: record?.result_id || `${group.measurement_key || "MEAS"}-${index}`,
          stageNo: toStageLabel(stage?.stage_no),
          stageName: stage?.stage_name || "-",
          engine: record?.vin_no || record?.engine_no || stage?.engine_no || "-",
          model: stage?.model_name || stage?.model_code || stage?.model_sku || "-",
          machine: group?.tool_type || "DC_TOOL",
          tool: group?.tool_code || fallbackTool?.tool_code || "-",
          program: group?.program_name || (group?.program_no ? `PRG-${group.program_no}` : "-"),
          programNo: group?.program_no || "-",
          operation: stage?.operation_name || group?.program_name || "-",
          measurementKey: group?.measurement_key || "-",
          measurementName: group?.measurement_name || group?.measurement_key || "Torque",
          valueType: group?.value_type || "TORQUE",
          lsl: group?.lsl,
          usl: group?.usl,
          date: dateInputFromDate(eventDate),
          time: formatTime(eventDate),
          eventTs: eventDate.getTime(),
          torque: toNumber(record?.value, 0),
          angle: toNumber(record?.angle, 0),
          cycle: "-",
          result: normalized,
          status: normalized,
        };
      });
    });

    return records
      .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
      .sort((a, b) => b.eventTs - a.eventTs)
      .slice(0, 300);
  };


  const getAttemptsFromPayload = (payload) => {
    if (!payload) return [];

    let parsedPayload = payload;

    if (typeof payload === "string") {
      try {
        parsedPayload = JSON.parse(payload);
      } catch (error) {
        console.error("Invalid process result value_payload:", error);
        return [];
      }
    }

    if (Array.isArray(parsedPayload)) return parsedPayload;
    if (Array.isArray(parsedPayload.attempts)) return parsedPayload.attempts;
    if (typeof parsedPayload === "object") return [parsedPayload];

    return [];
  };

  const getAttemptResult = (attempt, fallback = "-") => {
    return normalizeResult(
      attempt?.attempt_result ||
        attempt?.leak_status ||
        attempt?.oil_status ||
        attempt?.status ||
        attempt?.result ||
        fallback
    );
  };



  const getFrontendBoltLimits = ({
  stageId,
  boltNo,
  boltLsl,
  boltUsl,
  rowLsl,
  rowUsl,
}) => {
  const isSpecialStage =
    String(stageId || "")
      .toLowerCase() ===
    DIFFERENT_BOLT_LIMIT_STAGE_ID
      .toLowerCase();

  if (
    isSpecialStage &&
    boltNo &&
    DIFFERENT_BOLT_LIMITS[
      String(boltNo)
    ]
  ) {
    return {
      lsl:
        DIFFERENT_BOLT_LIMITS[
          String(boltNo)
        ].lsl,

      usl:
        DIFFERENT_BOLT_LIMITS[
          String(boltNo)
        ].usl,
    };
  }

  return {
    lsl:
      boltLsl ??
      rowLsl ??
      null,

    usl:
      boltUsl ??
      rowUsl ??
      null,
  };
};

  const getBoltEntriesFromAttempt = (attempt) => {
    const boltsArray = Array.isArray(attempt?.bolts) ? attempt.bolts : [];

   if (boltsArray.length > 0) {
  return boltsArray.map((bolt, index) => {
    const boltNo = String(
      bolt?.bolt_no ??
      bolt?.boltNo ??
      bolt?.bolt ??
      index + 1
    );

    return {
      boltNo,

      measurementKey:
        `BOLT_${boltNo}`,

      measurementName:
        `Bolt ${boltNo}`,

      torque:
        bolt?.torque ??
        bolt?.torque_value ??
        bolt?.value ??
        "-",

      angle:
        bolt?.angle ??
        bolt?.angle_value ??
        "-",

      result:
        getAttemptResult(
          bolt,
          attempt?.attempt_result
        ),

      lsl:
        bolt?.lsl ??
        attempt?.lsl ??
        null,

      usl:
        bolt?.usl ??
        attempt?.usl ??
        null,
    };
  });
}

    const boltsObject =
      attempt?.bolts &&
      !Array.isArray(attempt.bolts) &&
      typeof attempt.bolts === "object"
        ? attempt.bolts
        : null;

  if (
  boltsObject &&
  Object.keys(boltsObject).length > 0
) {
  return Object.entries(
    boltsObject
  ).map(([boltNo, bolt]) => ({
    boltNo:
      String(boltNo),

    measurementKey:
      `BOLT_${boltNo}`,

    measurementName:
      `Bolt ${boltNo}`,

    torque:
      bolt?.torque ??
      bolt?.torque_value ??
      bolt?.value ??
      "-",

    angle:
      bolt?.angle ??
      bolt?.angle_value ??
      "-",

    result:
      getAttemptResult(
        bolt,
        attempt?.attempt_result
      ),

    lsl:
      bolt?.lsl ??
      attempt?.lsl ??
      null,

    usl:
      bolt?.usl ??
      attempt?.usl ??
      null,
  }));
}

    return [];
  };

  const getNormalMeasurementFromAttempt = (attempt) => {
    const type = String(
      attempt?.process_type || attempt?.stage_type || ""
    ).toUpperCase();

    if (type === "LEAK_TEST") {
      return {
        measurementName: "Leak Value",
        torque: attempt?.leak_value ?? attempt?.value ?? "-",
        angle: "-",
        result: getAttemptResult(attempt),

        // do not put "-" here
        lsl: attempt?.lsl ?? null,
        usl: attempt?.usl ?? null,
      };
    }

    if (type === "OIL_FILL") {
      return {
        measurementName: "Oil Level",
        torque:
          attempt?.oil_level_value ??
          attempt?.oil_value ??
          attempt?.value ??
          "-",
        angle: "-",
        result: getAttemptResult(attempt),

        // do not put "-" here
        lsl: attempt?.lsl ?? null,
        usl: attempt?.usl ?? null,
      };
    }

    return {
      measurementName:
        attempt?.measurement_name ||
        attempt?.parameter_name ||
        attempt?.process_type ||
        "Value",
      torque:
        attempt?.value ??
        attempt?.measurement_value ??
        attempt?.torque ??
        attempt?.torque_value ??
        attempt?.leak_value ??
        attempt?.oil_level_value ??
        "-",
      angle: attempt?.angle ?? attempt?.angle_value ?? "-",
      result: getAttemptResult(attempt),

      // do not put "-" here
      lsl: attempt?.lsl ?? null,
      usl: attempt?.usl ?? null,
    };
  };

  const buildRecordsFromProcessResults = (processResults, selectedStage, defaultStageNo) => {
    const rows = [];

    const data = Array.isArray(processResults) ? processResults : [];

    data.forEach((row, rowIndex) => {
      const attempts = getAttemptsFromPayload(row.value_payload);

      const baseDate = row?.created_at || row?.event_ts;
      const eventDate = baseDate ? new Date(baseDate) : new Date();

      const baseStageNo =
        row.stage_no ||
        attempts?.[0]?.stage_no ||
        selectedStage?.stage_no ||
        defaultStageNo ||
        "-";

      const baseStageName =
        row.stage_name ||
        attempts?.[0]?.stage_name ||
        row.stage_code ||
        attempts?.[0]?.stage_code ||
        selectedStage?.stage_name ||
        "-";

      const commonBase = {
    engine: row.vin_no || row.engine_no || selectedStage?.engine_no || "-",
    stageNo: toStageLabel(baseStageNo),
    stageName: baseStageName,
    model:
      row.model_name ||
      row.model_code ||
      row.model_sku ||
      selectedStage?.model_name ||
      selectedStage?.model_code ||
      selectedStage?.model_sku ||
      "-",
    machine:
      row.machine_name ||
      row.line_name ||
      row.tool_type ||
      selectedStage?.line_name ||
      "-",
    tool: row.tool_code || row.tool_type || "-",
    program:
      row.program_name ||
      (row.program_no ? `PRG-${row.program_no}` : "-"),
    programNo: row.program_no || "-",
    operation: row.operation_name || baseStageName,
    date: dateInputFromDate(eventDate),
    time: formatTime(eventDate),
    routeStepId: row.route_step_id || "-",
    eventTs: eventDate.getTime(),
    shiftNo: row.shift_no || "-",
    cycle: "-",
  };

      if (!attempts.length) {
        const normalizedResult = normalizeResult(row.result);

        rows.push({
          resultId: row.result_id || `PROCESS-${rowIndex}`,
          ...commonBase,
          measurementKey: "-",
          measurementName: "-",
          valueType: "-",
          torque: "-",
          angle: "-",
          lsl: row.lsl ?? "-",
          usl: row.usl ?? "-",
          result: normalizedResult,
          status: normalizedResult,
          attemptsCount: 1,
          rawAttempts: [],
        });

        return;
      }

      attempts.forEach((attempt, attemptIndex) => {
        const attemptDateValue = attempt?.timestamp || row?.created_at || row?.event_ts;
        const attemptDate = attemptDateValue ? new Date(attemptDateValue) : eventDate;

        const attemptBase = {
          ...commonBase,
          stageNo: toStageLabel(attempt?.stage_no || baseStageNo),
          stageName: attempt?.stage_name || baseStageName,
          date: dateInputFromDate(attemptDate),
          time: formatTime(attemptDate),
          eventTs: attemptDate.getTime(),
        };

        const boltEntries = getBoltEntriesFromAttempt(attempt);

      if (boltEntries.length > 0) {
  boltEntries.forEach(
    (bolt, boltIndex) => {
      const normalizedResult =
        normalizeResult(
          bolt.result ||
          row.result
        );

      const boltNo =
        bolt.boltNo ||
        String(boltIndex + 1);

      const limits =
        getFrontendBoltLimits({
          stageId:
            selectedStage?.stage_id,

          boltNo,

          boltLsl:
            bolt.lsl,

          boltUsl:
            bolt.usl,

          rowLsl:
            row.lsl,

          rowUsl:
            row.usl,
        });

      rows.push({
        resultId:
          `${row.result_id || rowIndex}-${attemptIndex}-${boltIndex}`,

        ...attemptBase,

        boltNo,

        measurementKey:
          bolt.measurementKey ||
          `BOLT_${boltNo}`,

        measurementName:
          bolt.measurementName ||
          `Bolt ${boltNo}`,

        valueType:
          "TORQUE",

        torque:
          bolt.torque,

        angle:
          bolt.angle,

        lsl:
          limits.lsl ?? "-",

        usl:
          limits.usl ?? "-",

        result:
          normalizedResult,

        status:
          normalizedResult,

        attemptIndex,

        attemptsCount:
          attempts.length,
      });
    }
  );

  return;
}

        const measurement = getNormalMeasurementFromAttempt(attempt);
        const normalizedResult = normalizeResult(measurement.result || row.result);

        rows.push({
          resultId: `${row.result_id || rowIndex}-${attemptIndex}`,
          ...attemptBase,
          measurementKey: measurement.measurementName,
          measurementName: measurement.measurementName,
          valueType: "VALUE",
          torque: measurement.torque,
          angle: measurement.angle,
          lsl: measurement.lsl ?? row.lsl ?? "-",
          usl: measurement.usl ?? row.usl ?? "-",
          result: normalizedResult,
          status: normalizedResult,
          attemptIndex,
          attemptsCount: attempts.length,
        });
      });
    });

  return rows
    .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
    .sort((a, b) => b.eventTs - a.eventTs);
  };

  const buildTrendRecordsFromStage = (stage) => {
    const records = Array.isArray(stage?.trend_records)
      ? stage.trend_records
      : [];

    return records
      .map((record, index) => {
        const eventDate = record?.time ? new Date(record.time) : new Date();
        const normalized = normalizeResult(record?.result);

        return {
          resultId: record?.resultId || `TREND-${index}`,
          stageNo: toStageLabel(stage?.stage_no),
          stageName: stage?.stage_name || "-",
          engine: record?.engine || stage?.engine_no || "-",
          model:
            stage?.model_name ||
            stage?.model_code ||
            stage?.model_sku ||
            "-",
          machine: record?.machine || "-",
          tool: record?.machine || "-",
          program: record?.program || "-",
          programNo: record?.program || "-",
          operation: stage?.operation_name || "-",
          measurementKey: record?.measurementName || "-",
          measurementName: record?.measurementName || "Torque",
          valueType: "TORQUE",
          lsl: record?.lsl,
          usl: record?.usl,
          date: dateInputFromDate(eventDate),
          time: formatTime(eventDate),
          eventTs: eventDate.getTime(),
          torque: toNumber(record?.torque, 0),
          angle: toNumber(record?.angle, 0),
          cycle: "-",
          result: normalized,
          status: normalized,
        };
      })
      .filter((row) => row.result !== "IN PROCESS" && row.result !== "-")
      .sort((a, b) => a.eventTs - b.eventTs);
  };



  const calculateMean = (values) => {
    if (!values.length) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  };

  const calculateSampleSd = (values) => {
    if (values.length < 2) return 0;
    const mean = calculateMean(values);
    const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / (values.length - 1);
    return Math.sqrt(variance);
  };

  const getStatusStyle = (status) => {
    const value = String(status || "").toUpperCase();

    if (["OK", "PASS", "RUNNING", "AUTO", "CONNECTED"].includes(value)) {
      return {
        bg: "rgba(33,195,107,0.12)",
        color: "#22C55E",
        border: "rgba(33,195,107,0.42)",
      };
    }

    if (
  [
    "NOK",
    "FAIL",
    "ALARM",
    "NOT OK",
    "DISCONNECTED",
    "INTERLOCK",
    "INTERLOCKED",
  ].includes(value)
) {
      return {
        bg: "rgba(229,57,53,0.12)",
        color: "#EF4444",
        border: "rgba(229,57,53,0.42)",
      };
    }

    if (["BYPASS", "WARNING", "MANUAL", "IN PROCESS"].includes(value)) {
      return {
        bg: "rgba(247,183,49,0.16)",
        color: "#FBBF24",
        border: "rgba(247,183,49,0.48)",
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
          minWidth: compact ? 54 : 82,
          padding: compact ? "4px 7px" : "7px 12px",
          borderRadius: 4,
          fontSize: compact ? 10 : 12,
          fontWeight: 650,
          background: style.bg,
          color: style.color,
          border: `1px solid ${style.border}`,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {status}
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
          <span
            className="stage-section-icon"
            style={{
              color: "var(--stage-accent)",
              background: "var(--stage-accent-soft)",
              border: "1px solid var(--stage-accent-border)",
            }}
          >
            <Icon size={18} strokeWidth={2.4} />
          </span>
        )}

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "var(--stage-text)",
              letterSpacing: "0.035em",
              textTransform: "uppercase",
              lineHeight: 1.12,
            }}
          >
            {title}
          </div>

          {subtitle && (
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "var(--stage-muted)",
                marginTop: 2,
                lineHeight: 1.35,
                letterSpacing: "0.02em",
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


  const MetricCard = ({ title, value, unit, subtitle, accent = brand.gold, icon: Icon = Gauge }) => (
    <div
      className="industrial-metric-card"
      style={{
        minHeight: 78,
        borderRadius: 6,
        padding: "9px 12px",
        overflow: "hidden",
        position: "relative",
        background: "var(--stage-card-bg)",
        color: "var(--stage-text)",
        border: "1px solid var(--stage-border)",
        borderLeft: `3px solid ${accent}`,
        boxShadow: "var(--stage-card-shadow)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, ${accent}14 0%, transparent 38%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            marginBottom: 5,
            minWidth: 0,
          }}
        >
          {Icon && <Icon size={17} color={accent} strokeWidth={2.25} />}

          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "var(--stage-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              lineHeight: 1.1,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 7,
            lineHeight: 1,
          }}
        >
          <div
            style={{
              fontSize: "clamp(27px, 2.15vw, 34px)",
              fontWeight: 900,
              color: "var(--stage-text)",
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            {displayValue(value)}
          </div>

          {unit && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 900,
                color: "var(--stage-muted)",
              }}
            >
              {unit}
            </span>
          )}
        </div>

        <div
          style={{
            marginTop: 5,
            fontSize: 10.5,
            fontWeight: 700,
            color: "var(--stage-muted)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            letterSpacing: "0.03em",
            textTransform: "uppercase",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );


  const InfoTile = ({ label, value, status, icon: Icon = ClipboardCheck }) => (
    <div
      className="stage-info-tile"
      style={{
        borderRadius: 6,
        padding: "7px 9px",
        background: "var(--stage-elevated)",
        border: "1px solid var(--stage-border)",
        minHeight: 56,
        boxShadow: "var(--stage-inner-shadow)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 4,
          minWidth: 0,
        }}
      >
        {Icon && <Icon size={14} color="var(--stage-accent)" strokeWidth={2.25} />}

        <div
          style={{
            fontSize: 10.5,
            fontWeight: 800,
            color: "var(--stage-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.055em",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {label}
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-end gap-2">
        <div
          style={{
            fontSize: 16,
            fontWeight: 850,
            color: "var(--stage-text)",
            lineHeight: 1.1,
            maxWidth: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={displayValue(value)}
        >
          {displayValue(value)}
        </div>

        {status && <StatusPill status={status} compact />}
      </div>
    </div>
  );


  const CircularGauge = ({ label, value, color = brand.gold, sub }) => {
    const radius = 43;
    const circumference = 2 * Math.PI * radius;
    const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
    const offset = circumference - (safeValue / 100) * circumference;

    return (
      <SectionCard style={{ padding: 15, textAlign: "center", minHeight: 162 }}>
        <svg width="104" height="104" viewBox="0 0 112 112">
          <circle cx="56" cy="56" r={radius} fill="none" stroke="var(--stage-grid)" strokeWidth="11" />
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 56 56)"
          />
          <text x="56" y="54" textAnchor="middle" style={{ fontSize: 23, fontWeight: 500, fill: brand.dark }}>
            {safeValue.toFixed(0)}
          </text>
          <text x="56" y="71" textAnchor="middle" style={{ fontSize: 10, fontWeight: 300, fill: "var(--stage-muted)" }}>
            %
          </text>
        </svg>
        <div style={{ fontSize: 13, fontWeight: 400, color: brand.dark }}>{label}</div>
        {sub && <div style={{ fontSize: 11, fontWeight: 300, color: brand.gray }}>{sub}</div>}
      </SectionCard>
    );
  };

  const SmallSignal = ({ name, value, status }) => {
    const s = getStatusStyle(status);

    return (
      <div
        className="d-flex align-items-center justify-content-between gap-2"
        style={{
          padding: "10px 0",
          borderBottom: "1px solid rgba(255,255,255,0.10)",
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 300, color: "rgba(255,255,255,0.76)" }}>{name}</div>
          <div style={{ fontSize: 11, fontWeight: 300, color: "rgba(255,255,255,0.48)" }}>Signal value</div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span style={{ fontSize: 14, fontWeight: 500, color: "#ffffff" }}>{displayValue(value)}</span>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: s.color,
              boxShadow: `0 0 0 4px ${s.bg}`,
            }}
          />
        </div>
      </div>
    );
  };



  const generateStageRecords = (stageNo) => {
    const base = new Date();
    base.setHours(7, 0, 0, 0);

    const machines = ["DC TOOL-01", "DC TOOL-02", "DC TOOL-03"];
    const models = ["MODEL-A", "MODEL-B", "MODEL-C"];
    const programs = ["PRG-01", "PRG-02", "PRG-03", "PRG-04"];

    return Array.from({ length: 300 }, (_, index) => {
      const dt = new Date(base.getTime() + index * 52 * 1000);
      const forcedHigh = index % 53 === 0;
      const forcedLow = index % 41 === 0 && index % 53 !== 0;
      const normalTorque = 20.45 + Math.sin(index / 9) * 0.72 + ((index % 11) - 5) * 0.035;
      const torque = forcedHigh ? 23.15 : forcedLow ? 17.65 : Number(normalTorque.toFixed(2));
      const angle = forcedHigh ? 46.4 : forcedLow ? 34.8 : Number((40.2 + Math.cos(index / 11) * 1.4).toFixed(1));
      const result = torque >= 18 && torque <= 22 && angle >= 35 && angle <= 45 ? "OK" : "NOK";

      return {
        resultId: `STATIC-${index}`,
        stageNo,
        stageName: "Fuel Pump Sub Assembly",
        engine: `ENG${String(16701 + index).padStart(6, "0")}`,
        model: models[index % models.length],
        machine: machines[index % machines.length],
        tool: `TOOL-${String((index % 4) + 1).padStart(2, "0")}`,
        program: programs[index % programs.length],
        programNo: (index % 4) + 1,
        operation: "Fuel Pump Tightening",
        measurementKey: "BOLT_1",
        measurementName: "Bolt 1",
        valueType: "TORQUE",
        lsl: 18,
        usl: 22,
        date: todayInput(),
        time: formatTime(dt),
        eventTs: dt.getTime(),
        torque,
        angle,
        cycle: 38 + (index % 9),
        result,
        status: result,
      };
    })
      .reverse()
      .slice(0, 300);
  };

  const generateHourlyData = (records) => {
    const hours = ["07-08", "08-09", "09-10", "10-11", "11-12", "12-13", "13-14", "14-15"];
    return hours.map((hour, index) => {
      const [start] = hour.split("-");
      const actualFromRecords = records.filter((row) => row.time.startsWith(start)).length;
      const actual = actualFromRecords || 35 + index * 4;
      const okFromRecords = records.filter((row) => row.time.startsWith(start) && row.result === "OK").length;
      const ok = actualFromRecords ? okFromRecords : actual - (index % 3);
      const nok = Math.max(actual - ok, index % 3);
      return { hour, target: 58, actual, ok, nok };
    });
  };


const TorqueTrendChart = ({
  data = [],
  stats = {},
  filterControls,
  isLoading = false,
  error = "",
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);
  const chartScrollRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const node = chartScrollRef.current;
    if (!node) return undefined;

    const updateWidth = () => setContainerWidth(node.clientWidth);
    updateWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const trendRecords = useMemo(() => {
    return [...data]
      .filter((row) =>
        Number.isFinite(Number(row.torque))
      )
      .sort(
        (a, b) =>
          Number(b.eventTs || 0) -
          Number(a.eventTs || 0)
      );
  }, [data]);

  useEffect(() => {
    setHoverIndex(null);
  }, [data]);

  const chart = useMemo(() => {
    const values = trendRecords.map(
      (row) => Number(row.torque)
    );

    const calculatedMean =
      calculateMean(values);

    const calculatedSd =
      calculateSampleSd(values);

    const mean = Number.isFinite(
      Number(stats?.mean)
    )
      ? Number(stats.mean)
      : calculatedMean;

    const sd = Number.isFinite(
      Number(stats?.sd)
    )
      ? Math.abs(Number(stats.sd))
      : calculatedSd;

    const lsl = Number.isFinite(
      Number(stats?.lsl)
    )
      ? Number(stats.lsl)
      : undefined;

    const usl = Number.isFinite(
      Number(stats?.usl)
    )
      ? Number(stats.usl)
      : undefined;

    const referenceValues = [
      mean,
      mean - sd,
      mean + sd,
      lsl,
      usl,
    ].filter(Number.isFinite);

    const allValues = [
      ...values,
      ...referenceValues,
    ];

const rawMin = allValues.length
  ? Math.min(...allValues)
  : 0;

const rawMax = allValues.length
  ? Math.max(...allValues)
  : 10;

// tighter padding so the trend does not look too flat
const padding = Math.max(
  (rawMax - rawMin) * 0.05,
  0.5
);

const min = rawMin - padding;
const max = rawMax + padding;
const range = max - min || 1;

// bigger chart height
// bigger chart height
const height = 420;
const left = 64;
const right = 32;
const top = 24;
const bottom = 58;

// Comfortable gap between points so a single point is easy to hover.
const pointSpacing = 26;
const maximumWidth = 6000;
const fallbackWidth = 760; // used only before the container is measured

const availableWidth = containerWidth || fallbackWidth;

// Width the data actually needs at this spacing.
const contentWidth =
  left + right + Math.max(trendRecords.length - 1, 0) * pointSpacing;

// Only scroll when the points genuinely don't fit in the space we have.
const needsScroll = contentWidth > availableWidth;

const width = needsScroll
  ? Math.min(maximumWidth, contentWidth)
  : availableWidth;
    

    const chartWidth =
      width - left - right;

    const chartHeight =
      height - top - bottom;

    const yForValue = (value) =>
      top +
      chartHeight -
      ((Number(value) - min) / range) *
        chartHeight;

    const coordinates = trendRecords.map(
      (item, index) => {
        const x =
          trendRecords.length <= 1
            ? left + chartWidth / 2
            : left +
              (index /
                (trendRecords.length - 1)) *
                chartWidth;

        return {
          ...item,
          x,
          y: yForValue(item.torque),
        };
      }
    );

    return {
      width,
      height,
      left,
      right,
      top,
      bottom,
      chartWidth,
      chartHeight,
      coordinates,
      mean,
      sd,
      lsl,
      usl,
      min,
      max,
      needsScroll,
      yForValue,
    };
  }, [trendRecords, stats, containerWidth]);

  const hovered =
  hoverIndex !== null
    ? chart.coordinates[hoverIndex]
    : null;

  const sigma =
    hovered &&
    chart.sd > 0
      ? (
          (Number(hovered.torque) -
            chart.mean) /
          chart.sd
        ).toFixed(2)
      : "0.00";

const handlePointerMove = useCallback(
  (event) => {
    const totalPoints = chart.coordinates.length;

    if (!totalPoints) return;

    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();

    if (!rect.width) return;

    // Convert browser X position into SVG viewBox coordinates.
    const pointerX =
      ((event.clientX - rect.left) / rect.width) * chart.width;

    const clampedX = Math.max(
      chart.left,
      Math.min(pointerX, chart.width - chart.right)
    );

    let nearestIndex = 0;

    if (totalPoints > 1) {
      const ratio =
        (clampedX - chart.left) / chart.chartWidth;

      nearestIndex = Math.round(
        ratio * (totalPoints - 1)
      );

      nearestIndex = Math.max(
        0,
        Math.min(totalPoints - 1, nearestIndex)
      );
    }

    setHoverIndex((currentIndex) =>
      currentIndex === nearestIndex
        ? currentIndex
        : nearestIndex
    );
  },
  [
    chart.coordinates.length,
    chart.width,
    chart.left,
    chart.right,
    chart.chartWidth,
  ]
);

  const referenceLines = [
    {
      label: "Mean",
      value: chart.mean,
      color: "#22c55e",
      dash: "5 5",
    },
    {
      label: "+1σ",
      value: chart.mean + chart.sd,
      color: "#94a3b8",
      dash: "3 5",
    },
    {
      label: "-1σ",
      value: chart.mean - chart.sd,
      color: "#94a3b8",
      dash: "3 5",
    },
    {
      label: "LSL",
      value: chart.lsl,
      color: "#38bdf8",
      dash: "7 5",
    },
    {
      label: "USL",
      value: chart.usl,
      color: "#f97316",
      dash: "7 5",
    },
  ].filter((line) =>
    Number.isFinite(line.value)
  );

  const xLabelInterval = Math.max(
    Math.ceil(
      trendRecords.length / 12
    ),
    1
  );

  return (
  <SectionCard
  className="torque-trend-card"
  style={{
    padding: 14,
  }}
>
      <SectionTitle
        title={`Torque Trend (${trendRecords.length} Records)`}
        subtitle={`Model: ${
          stats?.model || "-"
        }${
          stats?.modelName
            ? ` - ${stats.modelName}`
            : ""
        } · newest VIN/engine appears first`}
        right={
          <div className="trend-summary-strip">
            <span>
              Mean
              <strong>
                {Number.isFinite(
                  chart.mean
                )
                  ? chart.mean.toFixed(2)
                  : "-"}
              </strong>
            </span>

            <span>
              σ
              <strong>
                {Number.isFinite(chart.sd)
                  ? chart.sd.toFixed(2)
                  : "-"}
              </strong>
            </span>

            <span>
              LSL
              <strong>
                {Number.isFinite(
                  chart.lsl
                )
                  ? chart.lsl.toFixed(2)
                  : "-"}
              </strong>
            </span>

            <span>
              USL
              <strong>
                {Number.isFinite(
                  chart.usl
                )
                  ? chart.usl.toFixed(2)
                  : "-"}
              </strong>
            </span>
          </div>
        }
      />

      {filterControls && (
        <div className="torque-filter-box">
          {filterControls}
        </div>
      )}

      {isLoading ? (
        <div className="trend-empty-state">
          Loading trend data...
        </div>
      ) : error ? (
        <div className="trend-empty-state trend-error-state">
          {error}
        </div>
      ) : !trendRecords.length ? (
        <div className="trend-empty-state">
          No torque records found for the selected
          model and time range.
        </div>
      ) : (
        <div className="torque-chart-layout">
       <div
            ref={chartScrollRef}
            className="torque-chart-scroll"
            style={{
              overflowX: chart.needsScroll
                ? "auto"
                : "hidden",
            }}
          >
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              className="torque-chart-svg"
              style={{
                width: chart.needsScroll
                  ? `${chart.width}px`
                  : "100%",

                minWidth: chart.needsScroll
                  ? `${chart.width}px`
                  : "100%",

                height: `${chart.height}px`,
              }}
              onPointerMove={handlePointerMove}
onPointerLeave={() => setHoverIndex(null)}
            >
              {[0, 1, 2, 3, 4].map(
                (gridIndex) => {
                  const y =
                    chart.top +
                    gridIndex *
                      (chart.chartHeight / 4);

                  const value =
                    chart.max -
                    gridIndex *
                      ((chart.max -
                        chart.min) /
                        4);

                  return (
                    <g key={gridIndex}>
                      <line
                        x1={chart.left}
                        y1={y}
                        x2={
                          chart.width -
                          chart.right
                        }
                        y2={y}
                        stroke="var(--stage-grid)"
                        strokeWidth="1"
                      />

                      <text
                        x={chart.left - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="trend-axis-text"
                      >
                        {value.toFixed(1)}
                      </text>
                    </g>
                  );
                }
              )}

              {Number.isFinite(chart.lsl) &&
  Number.isFinite(chart.usl) && (
    <rect
      x={chart.left}
      y={chart.yForValue(chart.usl)}
      width={chart.width - chart.left - chart.right}
      height={
        chart.yForValue(chart.lsl) -
        chart.yForValue(chart.usl)
      }
      fill="rgba(56, 189, 248, 0.08)"
      stroke="rgba(56, 189, 248, 0.18)"
      strokeWidth="1"
      rx="4"
    />
)}

              {referenceLines.map(
                (line) => {
                  const y =
                    chart.yForValue(
                      line.value
                    );

                  if (
                    y < chart.top ||
                    y >
                      chart.top +
                        chart.chartHeight
                  ) {
                    return null;
                  }

                  return (
                    <g
                      key={`${line.label}-${line.value}`}
                    >
                      <line
                        x1={chart.left}
                        y1={y}
                        x2={
                          chart.width -
                          chart.right
                        }
                        y2={y}
                        stroke={line.color}
                        strokeWidth="1.4"
                        strokeDasharray={
                          line.dash
                        }
                      />

                     <text
  x={chart.left + 8}
  y={y - 6}
  textAnchor="start"
  style={{
    fill: line.color,
    fontSize: 10,
    fontWeight: 800,
  }}
>
  {line.label} {Number(line.value).toFixed(2)}
</text>
                    </g>
                  );
                }
              )}

              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chart.coordinates
                  .map(
                    (point) =>
                      `${point.x},${point.y}`
                  )
                  .join(" ")}
              />

              {chart.coordinates.map((point, index) => {
  const isHovered = index === hoverIndex;
  const isNok = point.result === "NOK";

  const shouldRenderPoint =
    isHovered ||
    isNok ||
    index % 5 === 0;

  if (!shouldRenderPoint) {
    return null;
  }

  return (
    <g key={`${point.resultId}-${index}`}>
      <circle
        cx={point.x}
        cy={point.y}
        r={isHovered ? 6 : isNok ? 4.5 : 3}
        fill={isNok ? "#ef4444" : "#ffffff"}
        stroke={isNok ? "#ef4444" : "#f59e0b"}
        strokeWidth={isHovered ? 3 : 2}
        pointerEvents="none"
      />
    </g>
  );
})}

              {hovered && (
                <line
                  x1={hovered.x}
                  y1={chart.top}
                  x2={hovered.x}
                  y2={
                    chart.top +
                    chart.chartHeight
                  }
                  stroke="rgba(245,158,11,0.55)"
                  strokeDasharray="4 5"
                />
              )}
            </svg>
          </div>

          <div className="torque-hover-box">
            {hovered ? (
              <>
                <div className="trend-hover-header">
                  <div>
                    <span>
                      VIN / Engine
                    </span>

                    <strong>
                      {hovered.engine}
                    </strong>
                  </div>

                  <StatusPill
                    status={
                      hovered.result
                    }
                    compact
                  />
                </div>

                <div className="trend-hover-model">
                  <span>Model</span>

                  <strong>
                    {hovered.model}
                    {hovered.modelName &&
                    hovered.modelName !== "-"
                      ? ` - ${hovered.modelName}`
                      : ""}
                  </strong>
                </div>

                <div className="trend-hover-grid">
                  <div>
                    <span>Torque</span>
                    <strong>
                      {Number(
                        hovered.torque
                      ).toFixed(2)}{" "}
                      Nm
                    </strong>
                  </div>

                  <div>
                    <span>LSL</span>
                    <strong>
                      {Number.isFinite(
                        Number(
                          hovered.lsl ??
                            chart.lsl
                        )
                      )
                        ? Number(
                            hovered.lsl ??
                              chart.lsl
                          ).toFixed(2)
                        : "-"}
                    </strong>
                  </div>

                  <div>
                    <span>USL</span>
                    <strong>
                      {Number.isFinite(
                        Number(
                          hovered.usl ??
                            chart.usl
                        )
                      )
                        ? Number(
                            hovered.usl ??
                              chart.usl
                          ).toFixed(2)
                        : "-"}
                    </strong>
                  </div>

                  <div>
                    <span>Sigma</span>
                    <strong>
                      {sigma} σ
                    </strong>
                  </div>

                  <div>
                    <span>Tool</span>
                    <strong>
                      {hovered.tool}
                    </strong>
                  </div>

                  <div>
                    <span>Program</span>
                    <strong>
                      {hovered.program}
                    </strong>
                  </div>
                </div>

                <div className="trend-hover-footer">
                  {hovered.fullDate}
                </div>
              </>
            ) : (
              <div className="trend-empty-hover">
                Move over a chart point to inspect
                its data.
              </div>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
};

const ProductionBarChart = ({
  data = [],
  isLoading = false,
  error = "",
  shiftLabel = "Current Shift",
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const chartData = Array.isArray(data) ? data : [];

  const maxValue = Math.max(
    ...chartData.map((item) =>
      Number(
        item.total ??
          (Number(item.ok || 0) + Number(item.nok || 0))
      )
    ),
    1
  );

  const hovered =
    hoverIndex !== null ? chartData[hoverIndex] : null;

  const chartLeft = 50;
  const chartRight = 735;
  const chartBase = 198;
  const chartHeight = 145;
  const availableWidth = chartRight - chartLeft;

  return (
    <SectionCard
      className="industrial-chart-card"
      style={{
        padding: 12,
        height: 375,
        minHeight: 375,
      }}
    >
      <SectionTitle
        title="Hourly Production"
        icon={BarChart3}
        subtitle={`Total production with OK/NOK split — ${shiftLabel}.`}
      />

      <div
        className="industrial-chart-body"
        onMouseLeave={() => setHoverIndex(null)}
      >
        {hovered && (
          <div className="industrial-tooltip">
            <div className="industrial-tooltip-title">
              {hovered.hour}
            </div>

            <div className="industrial-tooltip-row">
              Total: <strong>{hovered.total}</strong>
            </div>

            <div className="industrial-tooltip-row">
              OK: <strong>{hovered.ok}</strong>
              {" | "}
              NOK: <strong>{hovered.nok}</strong>
            </div>
          </div>
        )}

        <svg
          viewBox="0 0 760 250"
          className="industrial-svg-chart"
        >
          {[0, 1, 2, 3, 4].map((gridIndex) => (
            <line
              key={gridIndex}
              x1={chartLeft}
              y1={30 + gridIndex * 42}
              x2={chartRight}
              y2={30 + gridIndex * 42}
              stroke="var(--stage-grid)"
            />
          ))}

          {isLoading ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message"
            >
              Loading hourly production...
            </text>
          ) : error ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message industrial-chart-error"
            >
              {error}
            </text>
          ) : chartData.length === 0 ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message"
            >
              No hourly production data available
            </text>
          ) : (
            chartData.map((item, index) => {
              const total = Number(
                item.total ??
                  (Number(item.ok || 0) +
                    Number(item.nok || 0))
              );

              const ok = Number(item.ok || 0);
              const nok = Number(item.nok || 0);

              const groupWidth =
                availableWidth / chartData.length;

              const centerX =
                chartLeft +
                groupWidth * index +
                groupWidth / 2;

              const barWidth = Math.min(
                22,
                Math.max(12, groupWidth * 0.27)
              );

              const totalX =
                centerX - barWidth - 3;

              const resultX =
                centerX + 3;

              const totalHeight =
                (total / maxValue) * chartHeight;

              const okHeight =
                (ok / maxValue) * chartHeight;

              const nokHeight =
                (nok / maxValue) * chartHeight;

              return (
                <g
                  key={`${item.hour}-${index}`}
                  onMouseEnter={() => setHoverIndex(index)}
                >
                  <rect
                    x={centerX - groupWidth / 2}
                    y="18"
                    width={groupWidth}
                    height="205"
                    fill="transparent"
                  />

                  {/* Total bar */}
                  <rect
                    x={totalX}
                    y={chartBase - totalHeight}
                    width={barWidth}
                    height={totalHeight}
                    rx="3"
                    fill={brand.blue}
                    opacity="0.85"
                  />

                  {/* Total value */}
                  <text
                    x={totalX + barWidth / 2}
                    y={chartBase - totalHeight - 7}
                    textAnchor="middle"
                    className="industrial-value-label"
                  >
                    {total}
                  </text>

                  {/* OK portion */}
                  <rect
                    x={resultX}
                    y={chartBase - okHeight - nokHeight}
                    width={barWidth}
                    height={okHeight}
                    rx="3"
                    fill={brand.green}
                  />

                  {/* NOK portion */}
                  <rect
                    x={resultX}
                    y={chartBase - nokHeight}
                    width={barWidth}
                    height={nokHeight}
                    rx="3"
                    fill={brand.danger}
                  />

                  <text
                    x={centerX}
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

      <div className="industrial-chart-legend">
        {[
          ["Total", brand.blue],
          ["OK", brand.green],
          ["NOK", brand.danger],
        ].map(([label, color]) => (
          <div
            key={label}
            className="industrial-legend-item"
          >
            <span style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

const ModelProductionPareto = ({
  data = [],
  isLoading = false,
  error = "",
  shiftLabel = "Current Shift",
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const rows = Array.isArray(data) ? data : [];

  const maxValue = Math.max(
    ...rows.map((item) =>
      Number(
        item.total ??
          (Number(item.ok || 0) + Number(item.nok || 0))
      )
    ),
    1
  );

  const hovered =
    hoverIndex !== null ? rows[hoverIndex] : null;

  const chartLeft = 50;
  const chartRight = 735;
  const chartBase = 198;
  const chartHeight = 145;
  const availableWidth = chartRight - chartLeft;

  return (
    <SectionCard
      className="industrial-chart-card"
      style={{
        padding: 12,
        height: 375,
        minHeight: 375,
      }}
    >
      <SectionTitle
        title="Model-wise Production"
        icon={Layers}
        subtitle={`Total production with OK/NOK split — ${shiftLabel}.`}
      />

      <div
        className="industrial-chart-body"
        onMouseLeave={() => setHoverIndex(null)}
      >
        {hovered && (
          <div className="industrial-tooltip">
            <div className="industrial-tooltip-title">
              {hovered.model}
            </div>

            <div className="industrial-tooltip-row">
              Total: <strong>{hovered.total}</strong>
            </div>

            <div className="industrial-tooltip-row">
              OK: <strong>{hovered.ok}</strong>
              {" | "}
              NOK: <strong>{hovered.nok}</strong>
            </div>
          </div>
        )}

        <svg
          viewBox="0 0 760 250"
          className="industrial-svg-chart"
        >
          {[0, 1, 2, 3, 4].map((gridIndex) => (
            <line
              key={gridIndex}
              x1={chartLeft}
              y1={30 + gridIndex * 42}
              x2={chartRight}
              y2={30 + gridIndex * 42}
              stroke="var(--stage-grid)"
            />
          ))}

          {isLoading ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message"
            >
              Loading model-wise production...
            </text>
          ) : error ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message industrial-chart-error"
            >
              {error}
            </text>
          ) : rows.length === 0 ? (
            <text
              x="380"
              y="125"
              textAnchor="middle"
              className="industrial-chart-message"
            >
              No model-wise production data available
            </text>
          ) : (
            rows.map((item, index) => {
              const total = Number(
                item.total ??
                  (Number(item.ok || 0) +
                    Number(item.nok || 0))
              );

              const ok = Number(item.ok || 0);
              const nok = Number(item.nok || 0);

              const groupWidth =
                availableWidth / rows.length;

              const centerX =
                chartLeft +
                groupWidth * index +
                groupWidth / 2;

              const barWidth = Math.min(
                34,
                Math.max(18, groupWidth * 0.18)
              );

              const totalX =
                centerX - barWidth - 5;

              const resultX =
                centerX + 5;

              const totalHeight =
                (total / maxValue) * chartHeight;

              const okHeight =
                (ok / maxValue) * chartHeight;

              const nokHeight =
                (nok / maxValue) * chartHeight;

              return (
                <g
                  key={`${item.model}-${index}`}
                  onMouseEnter={() => setHoverIndex(index)}
                >
                  <rect
                    x={centerX - groupWidth / 2}
                    y="18"
                    width={groupWidth}
                    height="205"
                    fill="transparent"
                  />

                  {/* Total bar */}
                  <rect
                    x={totalX}
                    y={chartBase - totalHeight}
                    width={barWidth}
                    height={totalHeight}
                    rx="3"
                    fill={brand.blue}
                    opacity="0.85"
                  />

                  {/* Total value */}
                  <text
                    x={totalX + barWidth / 2}
                    y={chartBase - totalHeight - 7}
                    textAnchor="middle"
                    className="industrial-value-label"
                  >
                    {total}
                  </text>

                  {/* OK portion */}
                  <rect
                    x={resultX}
                    y={chartBase - okHeight - nokHeight}
                    width={barWidth}
                    height={okHeight}
                    rx="3"
                    fill={brand.green}
                  />

                  {/* NOK portion */}
                  <rect
                    x={resultX}
                    y={chartBase - nokHeight}
                    width={barWidth}
                    height={nokHeight}
                    rx="3"
                    fill={brand.danger}
                  />

                  <text
                    x={centerX}
                    y="226"
                    textAnchor="middle"
                    className="industrial-axis-label"
                  >
                    {String(item.model || "-").slice(0, 14)}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>

      <div className="industrial-chart-legend">
        {[
          ["Total", brand.blue],
          ["OK", brand.green],
          ["NOK", brand.danger],
        ].map(([label, color]) => (
          <div
            key={label}
            className="industrial-legend-item"
          >
            <span style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};




const parseValuePayload = (payload) => {
  if (!payload) return {};

  if (
    typeof payload === "object" &&
    !Array.isArray(payload)
  ) {
    return payload;
  }

  if (typeof payload === "string") {
    try {
      const parsed = JSON.parse(payload);

      return parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
        ? parsed
        : {};
    } catch (error) {
      console.error(
        "Invalid process result value_payload:",
        error
      );

      return {};
    }
  }

  return {};
};





const buildEngineSummaries = (
  processResults,
  selectedStage,
  defaultStageNo
) => {
  const rows = Array.isArray(processResults)
    ? processResults
    : [];

  const engineMap = new Map();

  rows.forEach((row) => {
    const engine = String(
      row.vin_no ||
        row.engine_no ||
        ""
    ).trim();

    if (!engine) return;

    const payload = parseValuePayload(
      row.value_payload
    );

    const attempts =
      getAttemptsFromPayload(
        row.value_payload
      );

    // Prefer event_ts because that represents
    // the actual process-result timestamp.
    const baseDate =
      row.event_ts ||
      row.created_at;

    const eventDate = baseDate
      ? new Date(baseDate)
      : new Date();

    if (Number.isNaN(eventDate.getTime())) {
      return;
    }

    const rowLsl =
      row.lsl !== null &&
      row.lsl !== undefined &&
      row.lsl !== "" &&
      Number.isFinite(Number(row.lsl))
        ? Number(row.lsl)
        : null;

    const rowUsl =
      row.usl !== null &&
      row.usl !== undefined &&
      row.usl !== "" &&
      Number.isFinite(Number(row.usl))
        ? Number(row.usl)
        : null;

    const model =
      row.model_name ||
      row.model_code ||
      row.model_sku ||
      selectedStage?.model_name ||
      selectedStage?.model_code ||
      "-";

    const tool =
      row.tool_code ||
      row.tool_type ||
      "-";

    const program =
      row.program_name ||
      (row.program_no
        ? `PRG-${row.program_no}`
        : "-");

    const stageNoLabel = toStageLabel(
      row.stage_no ||
        selectedStage?.stage_no ||
        defaultStageNo
    );

    const stageName =
      row.stage_name ||
      selectedStage?.stage_name ||
      "-";

    // Rework comes directly from:
    // value_payload.rework
   const rowIsRework =
  payload.is_rework === true ||
  payload.is_rework === "true" ||
  payload.is_rework === 1 ||
  payload.is_rework === "1" ||
  payload.rework === true ||
  Number(payload.rework_no || 0) > 0;

      // The top-level database result is the authoritative
// result for this process-result record.
const rowResult = normalizeResult(row.result);

    const attemptEntries = attempts.length
      ? attempts.map(
          (attempt, attemptIndex) => {
            const boltEntries =
              getBoltEntriesFromAttempt(
                attempt
              );

            const attemptDateValue =
              attempt?.timestamp ||
              attempt?.event_ts ||
              baseDate;

            const attemptDate =
              attemptDateValue
                ? new Date(
                    attemptDateValue
                  )
                : eventDate;

            const attemptIsRework =
              rowIsRework ||
              attempt?.rework === true;

            if (boltEntries.length) {
              const normalizedBolts =
  boltEntries.map(
    (bolt, boltIndex) => {
      const boltNo =
        bolt.boltNo ||
        String(boltIndex + 1);

      const limits =
        getFrontendBoltLimits({
          stageId:
            selectedStage?.stage_id,

          boltNo,

          boltLsl:
            bolt.lsl,

          boltUsl:
            bolt.usl,

          rowLsl,

          rowUsl,
        });

      return {
        ...bolt,

        boltNo,

        measurementKey:
          bolt.measurementKey ||
          `BOLT_${boltNo}`,

        measurementName:
          bolt.measurementName ||
          `Bolt ${boltNo}`,

        result:
          normalizeResult(
            bolt.result ||
            attempt.result ||
            row.result
          ),

        lsl:
          limits.lsl,

        usl:
          limits.usl,
      };
    }
  );

           const payloadAttemptResult =
  normalizedBolts.some(
    (bolt) => bolt.result === "NOK"
  )
    ? "NOK"
    : normalizedBolts.every(
        (bolt) => bolt.result === "OK"
      )
    ? "OK"
    : normalizeResult(
        attempt.attempt_result ||
          attempt.result
      );

// Prefer t_process_result.result.
// Use payload result only when row.result is missing.
const attemptResult =
  rowResult !== "-"
    ? rowResult
    : payloadAttemptResult;

              return {
                attemptIndex,
                time:
                  formatTime(attemptDate),
                fullDate:
                  attemptDate.toLocaleString(
                    "en-IN"
                  ),
                eventTs:
                  attemptDate.getTime(),
                result: attemptResult,
                isRework:
                  attemptIsRework,
                bolts:
                  normalizedBolts,
              };
            }

            const measurement =
              getNormalMeasurementFromAttempt(
                attempt
              );

            return {
              attemptIndex,
              time:
                formatTime(attemptDate),
              fullDate:
                attemptDate.toLocaleString(
                  "en-IN"
                ),
              eventTs:
                attemptDate.getTime(),

              result:
  rowResult !== "-"
    ? rowResult
    : normalizeResult(
        measurement.result ||
          attempt.attempt_result ||
          attempt.result
      ),

              isRework:
                attemptIsRework,

              bolts: [
                {
                  measurementName:
                    measurement.measurementName ||
                    attempt.measurement_name ||
                    attempt.measurement_key ||
                    "Measurement",

                  torque:
                    measurement.torque ??
                    attempt.torque ??
                    attempt.value ??
                    "-",

                  angle:
                    measurement.angle ??
                    attempt.angle ??
                    "-",

                  lsl:
                    measurement.lsl !== null &&
                    measurement.lsl !== undefined &&
                    measurement.lsl !== ""
                      ? Number(
                          measurement.lsl
                        )
                      : rowLsl,

                  usl:
                    measurement.usl !== null &&
                    measurement.usl !== undefined &&
                    measurement.usl !== ""
                      ? Number(
                          measurement.usl
                        )
                      : rowUsl,

                  result:
                    normalizeResult(
                      measurement.result ||
                        attempt.result ||
                        row.result
                    ),
                },
              ],
            };
          }
        )
      : [
          {
            attemptIndex: 0,
            time:
              formatTime(eventDate),
            fullDate:
              eventDate.toLocaleString(
                "en-IN"
              ),
            eventTs:
              eventDate.getTime(),

           result:
  rowResult !== "-"
    ? rowResult
    : normalizeResult(payload.result),

            isRework:
              rowIsRework,

            bolts: [
              {
                measurementName:
                  payload.measurement_name ||
                  payload.measurement_key ||
                  payload.process_type ||
                  "Measurement",

                torque:
                  payload.torque ??
                  payload.value ??
                  "-",

                angle:
                  payload.angle ??
                  "-",

                lsl: rowLsl,
                usl: rowUsl,

                result:
  rowResult !== "-"
    ? rowResult
    : normalizeResult(payload.result),
              },
            ],
          },
        ];

    const existing =
      engineMap.get(engine);

    const entry =
      existing || {
        engine,
        model,
        tool,
        program,
        stageNo: stageNoLabel,
        stageName,

        time:
          formatTime(eventDate),

        fullDate:
          eventDate.toLocaleString(
            "en-IN"
          ),

        eventTs:
          eventDate.getTime(),

        // Keep the API shift directly.
        shiftNo:
          row.shift_no !== null &&
          row.shift_no !== undefined
            ? String(row.shift_no)
            : "",

        shiftName:
          row.shift_name || "",

        lsl: rowLsl,
        usl: rowUsl,

payloadHasRework: false,

// Result and rework flag from the latest database row.
latestResult: rowResult,
latestRework: rowIsRework,

rawRowCount: 0,
attemptsDetail: [],
      };

    entry.rawRowCount += 1;

   entry.payloadHasRework =
  entry.payloadHasRework ||
  rowIsRework;

    entry.attemptsDetail.push(
      ...attemptEntries
    );

    // Store details from the latest row.
if (
  eventDate.getTime() >= entry.eventTs
) {
  entry.time = formatTime(eventDate);

  entry.fullDate =
    eventDate.toLocaleString("en-IN");

  entry.eventTs = eventDate.getTime();

  entry.model = model;
  entry.tool = tool;
  entry.program = program;
  entry.stageNo = stageNoLabel;
  entry.stageName = stageName;

  // Latest database record controls final status.
  entry.latestResult = rowResult;
  entry.latestRework = rowIsRework;

  entry.shiftNo =
    row.shift_no !== null &&
    row.shift_no !== undefined
      ? String(row.shift_no)
      : entry.shiftNo;

  entry.shiftName =
    row.shift_name ||
    entry.shiftName;

  entry.lsl =
    rowLsl ??
    entry.lsl;

  entry.usl =
    rowUsl ??
    entry.usl;
}

    engineMap.set(
      engine,
      entry
    );
  });

  return Array.from(
    engineMap.values()
  )
    .map((entry) => {
      const sortedAttempts = [
        ...entry.attemptsDetail,
      ].sort(
        (a, b) =>
          a.eventTs - b.eventTs
      );

      const lastAttempt =
        sortedAttempts[
          sortedAttempts.length - 1
        ];

     const overallResult =
  entry.latestResult &&
  entry.latestResult !== "-"
    ? entry.latestResult
    : lastAttempt?.result || "-";

   

      /*
       * Primary rework rule:
       * value_payload.rework === true
       *
       * Multiple rows/attempts remain as fallback
       * because repeated process records also
       * indicate that the operation was repeated.
       */
    const isRework =
  entry.payloadHasRework === true;

      const nokAttemptsCount =
        sortedAttempts.filter(
          (attempt) =>
            attempt.result === "NOK"
        ).length;

      return {
        ...entry,
        attemptsDetail:
          sortedAttempts,
        overallResult,
        isRework,
        nokAttemptsCount,
      };
    })
    .sort(
      (a, b) =>
        b.eventTs - a.eventTs
    );
};


  const getShiftNumber = (shift) =>
  shift?.shift_no ??
  shift?.shiftNo ??
  shift?.id ??
  "";

const timeToMinutes = (value) => {
  if (!value) return null;

  const [hours, minutes] = String(value)
    .split(":")
    .map((part) => Number(part));

  if (!Number.isFinite(hours)) return null;

  return hours * 60 + (Number.isFinite(minutes) ? minutes : 0);
};

const getCurrentShiftValue = (shifts) => {
  const shiftList = Array.isArray(shifts) ? shifts : [];

  if (!shiftList.length) return "";

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const currentShift = shiftList.find((shift) => {
   const startMinutes = timeToMinutes(
      shift.shift_start_time || shift.start_time || shift.startTime
    );

    const endMinutes = timeToMinutes(
      shift.shift_end_time || shift.end_time || shift.endTime
    );

    if (startMinutes === null || endMinutes === null) {
      return false;
    }

    // Normal shift, for example 07:00–15:00
    if (startMinutes <= endMinutes) {
      return (
        currentMinutes >= startMinutes &&
        currentMinutes < endMinutes
      );
    }

    // Overnight shift, for example 22:00–06:00
    return (
      currentMinutes >= startMinutes ||
      currentMinutes < endMinutes
    );
  });

  return currentShift
    ? String(getShiftNumber(currentShift))
    : "";
};

const getShiftValueForTimestamp = (timestamp, shifts) => {
  const shiftList = Array.isArray(shifts) ? shifts : [];

  if (!timestamp || !shiftList.length) return "";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "";

  const timestampMinutes =
    date.getHours() * 60 + date.getMinutes();

  const matchedShift = shiftList.find((shift) => {
    const startMinutes = timeToMinutes(
      shift.shift_start_time || shift.start_time || shift.startTime
    );

    const endMinutes = timeToMinutes(
      shift.shift_end_time || shift.end_time || shift.endTime
    );

    if (startMinutes === null || endMinutes === null) {
      return false;
    }

    if (startMinutes <= endMinutes) {
      return (
        timestampMinutes >= startMinutes &&
        timestampMinutes < endMinutes
      );
    }

    return (
      timestampMinutes >= startMinutes ||
      timestampMinutes < endMinutes
    );
  });

  return matchedShift
    ? String(getShiftNumber(matchedShift))
    : "";
};

  // Modal shown when the user clicks "View" on an engine row. Shows every
  // attempt (rework included) with its bolt / measurement breakdown, NOK
  // entries highlighted.
  const EngineDetailModal = ({
  engineRow,
  onClose,
  isDifferentBoltLimitStage = false,
}) => {
    if (!engineRow) return null;

    return (
      <div className="engine-modal-backdrop" onClick={onClose}>
        <div className="engine-modal-panel" onClick={(e) => e.stopPropagation()}>
          <div className="engine-modal-header">
            <div>
              <div className="engine-modal-eyebrow">Engine Detail</div>
              <div className="engine-modal-title">{engineRow.engine}</div>
              <div className="engine-modal-subtitle">
                {engineRow.model} &middot; {engineRow.tool} &middot; {engineRow.program}
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <StatusPill status={engineRow.overallResult} />
              <button type="button" className="engine-modal-close" onClick={onClose}>
                <X size={16} strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <div className="engine-modal-meta-row">
            <div className="engine-modal-meta-item">
              <span>Total Attempts</span>
              <strong>{engineRow.attemptsDetail.length}</strong>
            </div>
            <div className="engine-modal-meta-item">
              <span>Rework</span>
              <strong>{engineRow.isRework ? "Yes" : "No"}</strong>
            </div>
            <div className="engine-modal-meta-item">
              <span>NOK Attempts</span>
              <strong style={{ color: engineRow.nokAttemptsCount ? "#ef4444" : undefined }}>
                {engineRow.nokAttemptsCount}
              </strong>
            </div>
            <div className="engine-modal-meta-item">
  <span>Shift</span>

  <strong>
    {engineRow.shiftName ||
      engineRow.shiftNo ||
      "-"}
  </strong>
</div>

{isDifferentBoltLimitStage ? (
  <>
    <div className="engine-modal-meta-item">
      <span>Bolt 1 Limits</span>

      <strong>
        {DIFFERENT_BOLT_LIMITS["1"].lsl} –{" "}
        {DIFFERENT_BOLT_LIMITS["1"].usl} Nm
      </strong>
    </div>

    <div className="engine-modal-meta-item">
      <span>Bolt 2 Limits</span>

      <strong>
        {DIFFERENT_BOLT_LIMITS["2"].lsl} –{" "}
        {DIFFERENT_BOLT_LIMITS["2"].usl} Nm
      </strong>
    </div>
  </>
) : (
  <>
    <div className="engine-modal-meta-item">
      <span>LSL</span>

      <strong>
        {displayValue(engineRow.lsl)}
      </strong>
    </div>

    <div className="engine-modal-meta-item">
      <span>USL</span>

      <strong>
        {displayValue(engineRow.usl)}
      </strong>
    </div>
  </>
)}

<div className="engine-modal-meta-item">
  <span>USL</span>

  <strong>
    {displayValue(
      engineRow.usl
    )}
  </strong>
</div>
            <div className="engine-modal-meta-item">
              <span>Last Update</span>
              <strong>{engineRow.time}</strong>
            </div>
          </div>

          <div className="engine-modal-body custom-scroll">
            {engineRow.attemptsDetail.map((attempt, index) => (
              <div key={index} className="engine-attempt-block">
                <div className="engine-attempt-heading">
                  <span>
                    Attempt {index + 1}
                    {index === engineRow.attemptsDetail.length - 1 ? " (Final)" : ""}
                  </span>
                  <span className="engine-attempt-time">{attempt.time}</span>
                  <StatusPill status={attempt.result} compact />
                </div>

                {attempt.bolts.length ? (
                  <table className="engine-bolt-table">
                    <thead>
                      <tr>
                        <th>Measurement</th>
                        <th>Torque</th>
                        <th>Angle</th>
                        <th>LSL</th>
                        <th>USL</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempt.bolts.map((bolt, boltIndex) => (
                        <tr
                          key={boltIndex}
                          className={bolt.result === "NOK" ? "is-nok-row" : ""}
                        >
                          <td>{displayValue(bolt.measurementName)}</td>
                          <td>{displayValue(bolt.torque)}</td>
                          <td>{displayValue(bolt.angle)}</td>
                          <td>{displayValue(bolt.lsl)}</td>
                          <td>{displayValue(bolt.usl)}</td>
                          <td>
                            <StatusPill status={bolt.result} compact />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="engine-attempt-empty">No bolt / measurement breakdown available.</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

const EngineRecordsTable = ({
  engineRows = [],
  shifts = [],
  currentShiftValue = "",
  isLoading = false,
  error = "",
  shiftFilter = "",
  onShiftFilterChange = () => {},
  isDifferentBoltLimitStage = false,
}) => {
  const [tableFilters, setTableFilters] = useState({
    model: "All",
    result: "All",
  });

  const [viewEngine, setViewEngine] = useState(null);

  const modelOptions = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(
          engineRows
            .map((row) => String(row.model || "").trim())
            .filter((value) => value && value !== "-")
        )
      ).sort(),
    ];
  }, [engineRows]);

  const shiftOptions = useMemo(() => {
    return shifts
      .map((shift) => ({
        value: String(
          shift.shift_no ??
            shift.shiftNo ??
            shift.id ??
            ""
        ),
        label:
          shift.shift_name ||
          shift.shiftName ||
          `Shift ${shift.shift_no ?? shift.shiftNo ?? ""}`,
      }))
      .filter((shift) => shift.value);
  }, [shifts]);

useEffect(() => {
  if (!currentShiftValue || shiftFilter) {
    // Do not overwrite the user's manual selection.
    return;
  }

  onShiftFilterChange(String(currentShiftValue));
}, [currentShiftValue, shiftFilter, onShiftFilterChange]);

const filteredRows = useMemo(() => {
  const today = todayInput();

  return engineRows.filter((row) => {
    const eventDate = new Date(row.eventTs);

    if (Number.isNaN(eventDate.getTime())) {
      return false;
    }

    // Always restrict table to today. The fetch is already shift-scoped
    // (or unscoped for "All Shifts") server-side, so no client-side shift
    // re-check is needed here.
    const rowDate = dateInputFromDate(eventDate);

    if (rowDate !== today) {
      return false;
    }

    const modelMatches =
      tableFilters.model === "All" ||
      String(row.model) === String(tableFilters.model);

    const resultMatches =
      tableFilters.result === "All" ||
      String(row.overallResult) === String(tableFilters.result);

    return modelMatches && resultMatches;
  });
}, [engineRows, tableFilters]);

const reset = () => {
  setTableFilters({
    model: "All",
    result: "All",
  });
  onShiftFilterChange(String(currentShiftValue || ""));
};
  return (
    <SectionCard
      className="stage-records-card"
      style={{ overflow: "hidden" }}
    >
      <div className="stage-table-titlebar">
        <div className="d-flex align-items-center gap-2">
          <span className="stage-section-icon">
            <Database size={17} />
          </span>

          <div className="stage-table-title">
            Today&apos;s Stage Records — {filteredRows.length} Engines
          </div>
        </div>
      </div>

      <div
        className="row g-2 align-items-end"
        style={{
          padding: "10px 12px",
          background: "var(--stage-elevated)",
          borderBottom: "1px solid var(--stage-border)",
        }}
      >
        <div className="col-xl-4 col-md-6">
          <label className="stage-filter-label">
            Shift
          </label>

         <select
            className="stage-input"
            value={shiftFilter}
            onChange={(event) => onShiftFilterChange(event.target.value)}
            disabled={!shiftOptions.length}
          >
           <option value="ALL">
  All Shifts — Full Day
</option>

            {shiftOptions.map((shift) => (
              <option
                key={shift.value}
                value={shift.value}
              >
                {shift.label}
                {String(shift.value) ===
                String(currentShiftValue)
                  ? " • Running"
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="col-xl-3 col-md-6">
          <label className="stage-filter-label">
            Model
          </label>

          <select
            className="stage-input"
            value={tableFilters.model}
            onChange={(event) =>
              setTableFilters((previous) => ({
                ...previous,
                model: event.target.value,
              }))
            }
          >
  {modelOptions.map((model) => (
  <option
    key={model}
    value={model}
  >
    {model}
  </option>
))}
          </select>
        </div>

        <div className="col-xl-3 col-md-6">
          <label className="stage-filter-label">
            Result
          </label>

          <select
            className="stage-input"
            value={tableFilters.result}
            onChange={(event) =>
              setTableFilters((previous) => ({
                ...previous,
                result: event.target.value,
              }))
            }
          >
            <option value="All">All Results</option>
            <option value="OK">OK</option>
            <option value="NOK">NOK</option>
          </select>
        </div>

        <div className="col-xl-2 col-md-6">
          <button
            type="button"
            className="stage-btn-secondary"
            onClick={reset}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      <div
        className="table-responsive custom-scroll"
        style={{
          maxHeight: 560,
          minHeight: 360,
        }}
      >
        <table className="table stage-table mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>ENGINE NO</th>
              <th>MODEL</th>
              <th>TIME</th>
              <th>TOOL</th>
              <th>TOOL PROGRAM</th>
              <th>REWORK</th>
              <th>OVERALL STATUS</th>
              <th>VIEW</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="9">
                  Loading process result records...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="9">
                  {error}
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan="9">
                  No engines found for today and selected shift.
                </td>
              </tr>
            ) : (
              filteredRows.map((row, index) => (
                <tr key={`${row.engine}-${row.eventTs}-${index}`}>
                  <td>{index + 1}</td>
                  <td>{row.engine}</td>
                  <td>{row.model}</td>
                  <td>{row.time}</td>
                  <td>{row.tool}</td>
                  <td>{row.program}</td>
                  <td>
                    {row.isRework ? "Yes" : "No"}
                  </td>
                  <td>
                    <StatusPill
                      status={row.overallResult}
                      compact
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="stage-view-btn"
                      onClick={() => setViewEngine(row)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {viewEngine && (
  <EngineDetailModal
    engineRow={viewEngine}
    onClose={() => setViewEngine(null)}
    isDifferentBoltLimitStage={
      isDifferentBoltLimitStage
    }
  />
)}
    </SectionCard>
  );
};

  const StageDashboard = () => {
    const navigate = useNavigate();
    const { stageId } = useParams();
    const [searchParams] = useSearchParams();

    const routeStepId = searchParams.get("route_step_id");
    const lineId = searchParams.get("line_id");
    const stageFromQuery = searchParams.get("stage_no");
    const stageNameFromQuery = searchParams.get("stage_name");

    const stageNo = useMemo(() => {
      if (stageFromQuery) return toStageLabel(stageFromQuery);
      if (stageId && !String(stageId).includes("-")) return toStageLabel(stageId);
      return "ST-90";
    }, [stageFromQuery, stageId]);

    const [currentTime, setCurrentTime] = useState("");
    const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";

const [theme, setTheme] = useState(() => {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "dark";
});

    // Main dashboard API state
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    // Existing process-result API is kept only for the records table
    // and for deriving all models used at this stage so far.
    const [processStageResults, setProcessStageResults] = useState([]);
    const [processRecordsLoading, setProcessRecordsLoading] = useState(false);
    const [processRecordsError, setProcessRecordsError] = useState("");

    // Shift master API
    const [shifts, setShifts] = useState([]);
    const [shiftsLoading, setShiftsLoading] = useState(false);

    // Models master API (/api/models) - used for the model filter instead of
    // deriving the list from whatever process-result rows happen to exist.
    const [apiModels, setApiModels] = useState([]);
    const [apiModelsLoading, setApiModelsLoading] = useState(false);

    // Dashboard-wide shift filter shown at the top of the page. Changing
    // this also drives the torque-trend shift filter and is passed down as
    // the default selection for the hourly / model-wise chart shift filters
    // (those local filters remain, and can still be overridden individually).
    const [globalShift, setGlobalShift] = useState("");
    const [lastKnownModel, setLastKnownModel] = useState(() => localStorage.getItem(`stage-last-model-${stageId || "default"}`) || "-");
const [tableShiftFilter, setTableShiftFilter] = useState("");

    const processResultsRequestRef = useRef(0);

    const [selectedBolt, setSelectedBolt] =
  useState("1");

    // true = model filter follows the live engine's model automatically.
    // false = operator manually picked a model; stop auto-following until Reset.
    const lastSyncedLiveModelRef = useRef("");
  const currentStageId =
  dashboardData?.stage?.stage_id ||
  stageId ||
  "";

const isDifferentBoltLimitStage =
  String(currentStageId)
    .toLowerCase() ===
  DIFFERENT_BOLT_LIMIT_STAGE_ID
    .toLowerCase();

    const defaultChartFilters = useMemo(
      () => ({
        fromDate: todayInput(),
        toDate: todayInput(),
        fromTime: "00:00",
        toTime: "23:59",
        shift: "",
        modelId: "",
      }),
      []
    );

   const initialTrendFilters = {
  fromDate: todayInput(),
  toDate: todayInput(),
  fromTime: "",
  toTime: "",
  shift: "",
  modelId: "",
};

const [chartFilterInputs, setChartFilterInputs] =
  useState(initialTrendFilters);

const [filters, setFilters] =
  useState(initialTrendFilters);

    // Stage id used by both the dashboard API and the existing table API.
    const selectedStageId = useMemo(() => {
      if (stageId && String(stageId).includes("-")) return stageId;
      return searchParams.get("stage_id") || "";
    }, [stageId, searchParams]);

    // =========================================================
    // CURRENT CLOCK
    // =========================================================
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

    // =========================================================
    // SHIFTS MASTER
    // GET /api/shifts
    // =========================================================
    const fetchShifts = useCallback(async () => {
      try {
        setShiftsLoading(true);

        const response = await fetch(SHIFTS_API);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.message || "Failed to fetch shifts");
        }

        const rows = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.shifts)
          ? result.shifts
          : [];

        setShifts(rows);
      } catch (error) {
        console.error("fetchShifts error:", error);
        setShifts([]);
      } finally {
        setShiftsLoading(false);
      }
    }, []);

    useEffect(() => {
      fetchShifts();
    }, [fetchShifts]);

    // =========================================================
    // MODELS MASTER
    // GET /api/models
    //
    // Used directly for the Model filter instead of deriving the list
    // from whatever process-result rows happen to be loaded.
    // =========================================================
    const fetchApiModels = useCallback(async () => {
      try {
        setApiModelsLoading(true);

        const response = await fetch(MODELS_API);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.message || "Failed to fetch models");
        }

        const rows = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.models)
          ? result.models
          : [];

        setApiModels(rows);
      } catch (error) {
        console.error("fetchApiModels error:", error);
        setApiModels([]);
      } finally {
        setApiModelsLoading(false);
      }
    }, []);

    useEffect(() => {
      fetchApiModels();
    }, [fetchApiModels]);

    // =========================================================
    // EXISTING PROCESS RESULT API
    //
    // Kept for:
    // 1. Records table (now grouped per engine)
    //
    // Removed from:
    // - KPI calculation
    // - live stage information
    // - hourly chart
    // - model-wise chart
    // - torque trend
    // - model filter options (now /api/models)
    // =========================================================
const fetchProcessStageResults = useCallback(async () => {
  if (!selectedStageId) {
    setProcessStageResults([]);
    return;
  }

  const requestId = ++processResultsRequestRef.current;

  try {
    setProcessRecordsLoading(true);
    setProcessRecordsError("");

    const today = todayInput();

    const params = new URLSearchParams({
      stage_id: selectedStageId,
      from_date: today,
      to_date: today,
    });

    // Only scope to a shift when a specific one is picked. Blank/"ALL"
    // omits shift_no so the backend returns every shift for today.
    if (tableShiftFilter && tableShiftFilter !== "ALL") {
      params.set("shift_no", tableShiftFilter);
    }

    const response = await fetch(
      `${PROCESS_RESULTS_FILTER_API}?${params.toString()}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result?.message || "Failed to fetch process result records");
    }

    // A newer request has already started — this response is stale, drop it.
    if (requestId !== processResultsRequestRef.current) return;

    const records = Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
    setProcessStageResults(records);
  } catch (error) {
    if (requestId !== processResultsRequestRef.current) return;
    console.error("fetchProcessStageResults error:", error);
    setProcessRecordsError(error.message || "Process result API error");
    setProcessStageResults([]);
  } finally {
    if (requestId === processResultsRequestRef.current) {
      setProcessRecordsLoading(false);
    }
  }
}, [selectedStageId, tableShiftFilter]);

    useEffect(() => {
      fetchProcessStageResults();

      const timer = setInterval(
        fetchProcessStageResults,
        20000
      );

      return () => clearInterval(timer);
    }, [fetchProcessStageResults]);

    // =========================================================
    // NEW PROCESS STAGE DASHBOARD API
    //
    // GET /api/stage-dashboard/process
    //
    // This single API now supplies:
    // - live stage data
    // - OK / NOK
    // - Cp / Cpk
    // - rework
    // - bypass / interlock
    // - torque trend
    // - hourly
    // - model-wise
    // =========================================================
   const fetchProcessDashboard = useCallback(async () => {
  if (!selectedStageId) {
    return;
  }

  try {
    setIsLoading(true);
    setApiError("");

    const params = new URLSearchParams({
      stage_id: selectedStageId,
    });

    if (filters.shift) {
      params.set("shift_no", filters.shift);
    }

    if (filters.modelId) {
      params.set("model_id", filters.modelId);
    }

    if (filters.fromDate) {
      params.set("from_date", filters.fromDate);
    }

    if (filters.toDate) {
      params.set("to_date", filters.toDate);
    }

    if (filters.fromTime) {
      params.set("from_time", filters.fromTime);
    }

    if (filters.toTime) {
      params.set("to_time", filters.toTime);
    }

    const response = await fetch(
      `${PROCESS_STAGE_DASHBOARD_API}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${
            localStorage.getItem("token") || ""
          }`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok || !result?.success) {
      throw new Error(
        result?.message ||
          "Failed to fetch process stage dashboard"
      );
    }

    setDashboardData(result);
  } catch (error) {
    console.error(
      "fetchProcessDashboard error:",
      error
    );

    setApiError(
      error?.message ||
        "Unable to load process stage dashboard"
    );
  } finally {
    setIsLoading(false);
  }
}, [selectedStageId, filters]);

    useEffect(() => {
      fetchProcessDashboard();

      const refresh = setInterval(
        fetchProcessDashboard,
        20000
      );

      return () => clearInterval(refresh);
    }, [fetchProcessDashboard]);

    // =========================================================
    // SELECTED STAGE
    //
    // Now comes directly from the new dashboard API.
    // =========================================================
    const selectedStage = dashboardData?.stage || null;


       const currentShiftValue = useMemo(() => {
  return getCurrentShiftValue(shifts);
}, [shifts]);

   useEffect(() => {
  const liveIdentifier = String(
    selectedStage?.live_identifier ||
    selectedStage?.live_engine ||
    selectedStage?.live_vin ||
    ""
  ).trim();

  const model =
    selectedStage?.model_name ||
    selectedStage?.model_code ||
    "";

  const blankPitch =
    !liveIdentifier ||
    [
      "BLANKPITCH",
      "BLANK PITCH",
      "BLANK_PITCH",
    ].includes(
      liveIdentifier.toUpperCase()
    );

  if (!blankPitch && model) {
    setLastKnownModel(model);

    localStorage.setItem(
      `stage-last-model-${
        stageId || "default"
      }`,
      model
    );
  }
}, [selectedStage, stageId]);
      
  

    // =========================================================
    // ENGINE-LEVEL RECORDS TABLE
    //
    // Existing table API is grouped per-engine (see buildEngineSummaries).
    // =========================================================
    const engineSummaries = useMemo(() => {
      return buildEngineSummaries(processStageResults, selectedStage, stageNo);
    }, [processStageResults, selectedStage, stageNo]);

    // =========================================================
    // MODEL OPTIONS
    //
    // Comes directly from /api/models now.
    // =========================================================
    const modelOptions = useMemo(() => {
      return apiModels
        .map((model) => ({
          model_id: model.model_id ?? model.id ?? null,
          model_code: model.model_code ?? model.sku ?? model.code ?? null,
          model_name:
            model.model_name ?? model.name ?? model.model_code ?? model.code ?? null,
        }))
        .filter((model) => model.model_id !== null && model.model_id !== undefined)
        .sort((a, b) =>
          String(a.model_name || a.model_code || "").localeCompare(
            String(b.model_name || b.model_code || "")
          )
        );
    }, [apiModels]);



// =========================================================
// LIVE MODEL → TORQUE TREND MODEL FILTER
//
// Behaviour:
// 1. Initial load uses the live engine model.
// 2. Operator can manually select another model.
// 3. Manual selection remains while the live model is unchanged.
// 4. When the live model changes, the filter follows it again.
// =========================================================

const liveModelOption = useMemo(() => {
  if (!modelOptions.length) {
    return null;
  }

  const stage = dashboardData?.stage || {};

  const liveModelId =
    stage.model_id ??
    null;

  const liveModelCode = String(
    stage.model_code || ""
  )
    .trim()
    .toLowerCase();

  const liveModelName = String(
    stage.model_name ||
    lastKnownModel ||
    ""
  )
    .trim()
    .toLowerCase();

  // Ignore empty fallback values.
  const normalizedLiveModelName =
    liveModelName === "-"
      ? ""
      : liveModelName;

  // 1. Exact model ID
  if (
    liveModelId !== null &&
    liveModelId !== undefined &&
    String(liveModelId).trim() !== ""
  ) {
    const idMatch = modelOptions.find(
      (option) =>
        String(option.model_id) ===
        String(liveModelId)
    );

    if (idMatch) {
      return idMatch;
    }
  }

  // 2. Exact model code or name
  const exactMatch = modelOptions.find(
    (option) => {
      const optionCode = String(
        option.model_code || ""
      )
        .trim()
        .toLowerCase();

      const optionName = String(
        option.model_name || ""
      )
        .trim()
        .toLowerCase();

      return (
        (liveModelCode &&
          optionCode === liveModelCode) ||
        (liveModelCode &&
          optionName === liveModelCode) ||
        (normalizedLiveModelName &&
          optionName === normalizedLiveModelName) ||
        (normalizedLiveModelName &&
          optionCode === normalizedLiveModelName)
      );
    }
  );

  if (exactMatch) {
    return exactMatch;
  }

  // 3. Partial match for values such as:
  // R4AA vs R4AA X440T
  const partialMatch = modelOptions.find(
    (option) => {
      const optionCode = String(
        option.model_code || ""
      )
        .trim()
        .toLowerCase();

      const optionName = String(
        option.model_name || ""
      )
        .trim()
        .toLowerCase();

      const optionValues = [
        optionCode,
        optionName,
      ].filter(Boolean);

      const liveValues = [
        liveModelCode,
        normalizedLiveModelName,
      ].filter(Boolean);

      return optionValues.some(
        (optionValue) =>
          liveValues.some(
            (liveValue) =>
              optionValue.includes(liveValue) ||
              liveValue.includes(optionValue)
          )
      );
    }
  );

  return partialMatch || null;
}, [
  dashboardData?.stage?.model_id,
  dashboardData?.stage?.model_code,
  dashboardData?.stage?.model_name,
  lastKnownModel,
  modelOptions,
]);

useEffect(() => {
  if (!liveModelOption?.model_id) {
    return;
  }

  const nextModelId = String(
    liveModelOption.model_id
  );

  /*
   * Do not override an operator's manual selection
   * while the live model remains unchanged.
   */
  if (
    lastSyncedLiveModelRef.current ===
    nextModelId
  ) {
    return;
  }

  /*
   * Initial model or actual live-model change:
   * update both the displayed control and applied API filter.
   */
  lastSyncedLiveModelRef.current =
    nextModelId;

  setChartFilterInputs((previous) => {
    if (
      String(previous.modelId) ===
      nextModelId
    ) {
      return previous;
    }

    return {
      ...previous,
      modelId: nextModelId,
    };
  });

  setFilters((previous) => {
    if (
      String(previous.modelId) ===
      nextModelId
    ) {
      return previous;
    }

    return {
      ...previous,
      modelId: nextModelId,
    };
  });
}, [liveModelOption]);

    // =========================================================
    // MODEL-WISE DATA
    //
    // Comes directly from dashboard API.
    // =========================================================
    const modelProductionSummary = useMemo(() => {
      return (dashboardData?.model_wise || []).map((row) => ({
        ...row,
        model:
          row.model_name ||
          row.model_code ||
          "Unknown Model",
        total: Number(
          row.total ?? (Number(row.ok || 0) + Number(row.nok || 0))
        ),
        ok: Number(row.ok || 0),
        nok: Number(row.nok || 0),
      }));
    }, [dashboardData?.model_wise]);

    // =========================================================
    // HOURLY DATA
    //
    // Comes directly from dashboard API.
    // =========================================================
    // const hourlyProductionData = useMemo(() => {
    //   return (dashboardData?.hourly || []).map((item) => ({
    //     hour: item.hour,
    //     ok: Number(item.ok || 0),
    //     nok: Number(item.nok || 0),
    //     total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
    //     shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
    //   }));
    // }, [dashboardData?.hourly]);

    const hourlyProductionData = useMemo(() => {
      const apiHourly = dashboardData?.hourly || [];
      const apiHourlyMap = new Map(apiHourly.map((item) => [item.hour, item]));

      // Resolve which shift's start/end times to use for building buckets.
      const activeShiftValue = filters.shift || currentShiftValue;
      const activeShift = shifts.find(
        (shift) =>
          String(shift.shift_no ?? shift.shiftNo ?? shift.id ?? "") ===
          String(activeShiftValue)
      );

      // Shifts not loaded yet, or no match found - fall back to raw API data.
      if (!activeShift) {
        return apiHourly.map((item) => ({
          hour: item.hour,
          ok: Number(item.ok || 0),
          nok: Number(item.nok || 0),
          total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
          shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
        }));
      }

      const startMinutes = timeToMinutes(
        activeShift.shift_start_time || activeShift.startTime
      );
      const endMinutes = timeToMinutes(
        activeShift.shift_end_time || activeShift.endTime
      );

      if (startMinutes === null || endMinutes === null) {
        return apiHourly.map((item) => ({
          hour: item.hour,
          ok: Number(item.ok || 0),
          nok: Number(item.nok || 0),
          total: Number(item.total ?? (Number(item.ok || 0) + Number(item.nok || 0))),
          shift_no: item.shift_no ?? item.shiftNo ?? item.shift ?? "",
        }));
      }

      const startHour = Math.floor(startMinutes / 60);
      const rawEndHour = Math.ceil(endMinutes / 60);
      // Handles overnight shifts (e.g. 22:00 - 06:00) by wrapping past midnight.
      const totalHours = ((rawEndHour - startHour + 24) % 24) || 24;

      const buckets = [];
      for (let i = 0; i < totalHours; i++) {
        const bucketStart = (startHour + i) % 24;
        const bucketEnd = (bucketStart + 1) % 24;
        const label = `${String(bucketStart).padStart(2, "0")}-${String(bucketEnd).padStart(2, "0")}`;

        const apiItem = apiHourlyMap.get(label);

        buckets.push({
          hour: label,
          ok: Number(apiItem?.ok || 0),
          nok: Number(apiItem?.nok || 0),
          total: Number(
            apiItem?.total ?? (Number(apiItem?.ok || 0) + Number(apiItem?.nok || 0))
          ),
          shift_no:
            apiItem?.shift_no ??
            apiItem?.shiftNo ??
            apiItem?.shift ??
            activeShift.shift_no ??
            "",
        });
      }

      return buckets;
    }, [dashboardData?.hourly, shifts, filters.shift, currentShiftValue]);

    // =========================================================
    // TORQUE TREND
    //
    // Convert lightweight API response to the existing chart shape.
    // No styling or chart component changes required.
    // =========================================================
   const chartRecords = useMemo(() => {
  const stage =
    dashboardData?.stage || {};

  const rows = Array.isArray(
    dashboardData?.torque_trend
  )
    ? dashboardData.torque_trend
    : [];

  return rows
    .map((row, index) => {
      const eventDate = row?.time
        ? new Date(row.time)
        : null;

      const validDate =
        eventDate &&
        !Number.isNaN(
          eventDate.getTime()
        );

      return {
        resultId:
          row.result_id ||
          `TREND-${index}`,

        stageNo:
          toStageLabel(
            stage.stage_no || stageNo
          ),

        stageName:
          stage.stage_name ||
          stageNameFromQuery ||
          "-",

        engine:
          row.engine ||
          row.vin_no ||
          stage.live_identifier ||
          stage.live_engine ||
          stage.live_vin ||
          "-",

        modelId:
          row.model_id ||
          filters.modelId ||
          stage.model_id ||
          null,

        model:
          row.model_code ||
          stage.model_code ||
          "-",

        modelName:
          row.model_name ||
          stage.model_name ||
          "-",

        machine:
          row.tool_type ||
          stage.tool_type ||
          "-",

        tool:
          row.tool_code ||
          stage.tool ||
          "-",

        program:
          row.program_name ||
          stage.program_name ||
          (stage.program_no
            ? `PRG-${stage.program_no}`
            : "-"),

        programNo:
          row.program_no ??
          stage.program_no ??
          "-",

        operation:
          stage.operation || "-",

       boltNo:
          row.bolt_no ?? null,

        measurementKey:
          row.measurement_key ||
          "TORQUE",

        measurementName:
          row.measurement_name ||
          (row.bolt_no
            ? `Bolt ${row.bolt_no}`
            : "Torque"),

        valueType: "TORQUE",

        lsl:
          row.lsl !== null &&
          row.lsl !== undefined
            ? Number(row.lsl)
            : null,

        usl:
          row.usl !== null &&
          row.usl !== undefined
            ? Number(row.usl)
            : null,

        date: validDate
          ? dateInputFromDate(eventDate)
          : "-",

        time: validDate
          ? eventDate.toLocaleTimeString(
              "en-IN",
              {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
                timeZone:
                  "Asia/Kolkata",
              }
            )
          : "-",

        fullDate: validDate
          ? eventDate.toLocaleString(
              "en-IN",
              {
                timeZone:
                  "Asia/Kolkata",
              }
            )
          : "-",

        eventTs: validDate
          ? eventDate.getTime()
          : 0,

        torque: Number(row.torque),

        angle:
          row.angle !== null &&
          row.angle !== undefined &&
          Number.isFinite(
            Number(row.angle)
          )
            ? Number(row.angle)
            : null,

        cycle: "-",

        result:
          normalizeResult(row.result),

        status:
          normalizeResult(row.result),
      };
    })
    .filter((row) =>
      Number.isFinite(row.torque)
    );
}, [
  dashboardData?.torque_trend,
  dashboardData?.stage,
  filters.modelId,
  stageNo,
  stageNameFromQuery,
]);

    // For the special 2-bolt stage, only show the currently selected
    // bolt's series in the trend chart. Every other stage is untouched.
    const visibleTrendRecords = useMemo(() => {
      if (!isDifferentBoltLimitStage) return chartRecords;
      return chartRecords.filter(
        (row) => String(row.boltNo || "1") === String(selectedBolt)
      );
    }, [chartRecords, isDifferentBoltLimitStage, selectedBolt]);

    // =========================================================
    // SHIFT OPTIONS
    //
    // Uses /api/shifts only.
    // =========================================================
    const shiftOptions = useMemo(() => {
      return shifts
        .map((shift) => ({
          value:
            shift.shift_no ??
            shift.shiftNo ??
            shift.id ??
            "",
          label:
            shift.shift_name ||
            shift.shiftName ||
            `Shift ${shift.shift_no ?? shift.shiftNo ?? ""}`,
        }))
        .filter(
          (shift) =>
            shift.value !== null &&
            shift.value !== undefined &&
            shift.value !== ""
        );
    }, [shifts]);
    

    // Human label for the "current" shift (e.g. "Morning Shift") instead of
    // the generic word "Current".


const currentShiftOption = useMemo(() => {
  return shiftOptions.find(
    (shift) => String(shift.value) === String(currentShiftValue)
  );
}, [shiftOptions, currentShiftValue]);

const currentShiftLabel =
  currentShiftOption?.label || "Shift Not Available";


useEffect(() => {
  const shiftStart =
    dashboardData?.shift?.window_start || "";

  const shiftEnd =
    dashboardData?.shift?.window_end || "";

  if (!shiftStart || !shiftEnd) {
    return;
  }

  const nextFilters = {
    fromDate:
      shiftStart.slice(0, 10) ||
      todayInput(),

    toDate:
      shiftEnd.slice(0, 10) ||
      todayInput(),

    fromTime:
      shiftStart.slice(11, 16) ||
      "",

    toTime:
      shiftEnd.slice(11, 16) ||
      "",

    shift: String(
      dashboardData?.shift?.shift_no ||
      currentShiftValue ||
      ""
    ),
  };

  // modelId is owned by the model-auto-sync effect — never overwrite it
  // here, just carry whatever value is already there forward.
  setChartFilterInputs((previous) => {
    const alreadyInitialized =
      previous.fromTime &&
      previous.toTime &&
      previous.shift;

    return alreadyInitialized
      ? previous
      : { ...nextFilters, modelId: previous.modelId };
  });

  setFilters((previous) => {
    const alreadyInitialized =
      previous.fromTime &&
      previous.toTime &&
      previous.shift;

    return alreadyInitialized
      ? previous
      : { ...nextFilters, modelId: previous.modelId };
  });

  setGlobalShift((previous) => {
    return (
      previous ||
      nextFilters.shift
    );
  });
}, [
  dashboardData?.shift?.window_start,
  dashboardData?.shift?.window_end,
  dashboardData?.shift?.shift_no,
  currentShiftValue,
]);

    // =========================================================
    // CHART STATS
    // =========================================================
const chartStats = useMemo(() => {
  const visibleRows =
    visibleTrendRecords.filter((row) =>
      Number.isFinite(
        Number(row.torque)
      )
    );

  const visibleTorqueValues =
    visibleRows.map((row) =>
      Number(row.torque)
    );

  const rowWithLimits =
    visibleRows.find(
      (row) =>
        Number.isFinite(
          Number(row.lsl)
        ) &&
        Number.isFinite(
          Number(row.usl)
        )
    );

  return {
    mean:
      calculateMean(
        visibleTorqueValues
      ),

    sd:
      calculateSampleSd(
        visibleTorqueValues
      ),

    lsl:
      rowWithLimits
        ? Number(rowWithLimits.lsl)
        : Number.isFinite(
            Number(selectedStage?.lsl)
          )
        ? Number(selectedStage.lsl)
        : undefined,

    usl:
      rowWithLimits
        ? Number(rowWithLimits.usl)
        : Number.isFinite(
            Number(selectedStage?.usl)
          )
        ? Number(selectedStage.usl)
        : undefined,

    model:
      visibleRows[0]?.model ||
      selectedStage?.model_code ||
      "-",

    modelName:
      visibleRows[0]?.modelName ||
      selectedStage?.model_name ||
      "-",
  };
}, [
  visibleTrendRecords,
  selectedStage,
]);

    // =========================================================
    // KPI SUMMARY
    //
    // Comes directly from dashboard API.
    // =========================================================
    const summary = useMemo(() => {
      const kpi = dashboardData?.kpi || {};

      return {
        okCount: Number(kpi.ok || 0),
        nokCount: Number(kpi.nok || 0),
        totalProduction: Number(kpi.total_production ?? (Number(kpi.ok || 0) + Number(kpi.nok || 0))),

        cp:
          kpi.cp === null ||
          kpi.cp === undefined ||
          !Number.isFinite(Number(kpi.cp))
            ? null
            : Number(kpi.cp),

        cpk:
          kpi.cpk === null ||
          kpi.cpk === undefined ||
          !Number.isFinite(Number(kpi.cpk))
            ? null
            : Number(kpi.cpk),

        inlineRework:
          Number(kpi.rework?.inline || 0),

        offlineRework:
          Number(kpi.rework?.offline || 0),

        bypassCount:
          Number(kpi.bypass || 0),

        interlockCount:
          Number(kpi.interlock || 0),

        mean: chartStats.mean,
        sd: chartStats.sd,
      };
    }, [dashboardData?.kpi, chartStats]);

    // A specific (non-current) shift or model filter means we are looking at
    // a filtered / historical slice, not the live line — so the "live
    // engine" fields should not pretend to show current data.
   const isFilteredView =
      (Boolean(filters.shift) &&
        String(filters.shift) !== String(currentShiftValue)) ||
      Boolean(filters.modelId);

    // =========================================================
    // LIVE STAGE INFORMATION
    // =========================================================
const formatSpec = (value) => {
  const num = Number(value);

  if (!Number.isFinite(num)) {
    return "-";
  }

  return Number.isInteger(num)
    ? String(num)
    : num.toFixed(2);
};

// =========================================================
// LIVE STAGE INFORMATION
// =========================================================
const stageInfo = {
  stageNo: selectedStage?.stage_no
    ? toStageLabel(selectedStage.stage_no)
    : stageNo,

  stageName:
    selectedStage?.stage_name ||
    stageNameFromQuery ||
    "Process Stage",

  lineName:
    selectedStage?.line_name ||
    "Production Line",

  operation:
    selectedStage?.operation ||
    selectedStage?.stage_name ||
    "-",

  // Always show live stage status returned by the API.
  status: normalizeResult(
    selectedStage?.stage_status ||
      selectedStage?.engine_status ||
      "IN PROCESS"
  ),

  // Always show the current live identifier.
  identifier:
    selectedStage?.live_identifier ||
    selectedStage?.live_engine ||
    selectedStage?.live_vin ||
    "-",

  model:
    selectedStage?.model_name ||
    selectedStage?.model_code ||
    lastKnownModel ||
    "-",

  tool:
    selectedStage?.tool ||
    "-",

  toolProgram:
    selectedStage?.program_name ||
    (selectedStage?.program_no
      ? `PRG-${selectedStage.program_no}`
      : "-"),

  machine:
    selectedStage?.tool_type ||
    "-",
};

const identifierType = String(
  selectedStage?.identifier_type || ""
)
  .trim()
  .toUpperCase();

const liveIdentifierLabel =
  ["VIN", "VIN_NO"].includes(identifierType)
    ? "Live VIN"
    : ["ENGINE", "ENGINE_NO"].includes(identifierType)
    ? "Live Engine"
    : "Live Identifier";

const liveIdentifierStatus = normalizeResult(
  selectedStage?.engine_status ||
    selectedStage?.stage_status ||
    "IN PROCESS"
);

const headerLsl =
  chartStats?.lsl ??
  selectedStage?.lsl;

const headerUsl =
  chartStats?.usl ??
  selectedStage?.usl;

const statusText =
  stageInfo.status === "-"
    ? isFilteredView
      ? "-"
      : "IN PROCESS"
    : stageInfo.status;

const topInfoTiles = [
  {
    label: liveIdentifierLabel,
    value: stageInfo.identifier,
    tone: brand.blue,
    status: liveIdentifierStatus,
    isIdentifier: true,
  },
  {
    label: "Operation",
    value: stageInfo.operation,
    tone: brand.blue,
  },
  {
    label: "Model",
    value: stageInfo.model,
    tone: brand.blue,
  },
  {
    label: "Tool",
    value: stageInfo.tool,
    tone: brand.blue,
  },
  {
    label: "Tool Program",
    value: `${stageInfo.toolProgram} / ${stageInfo.machine}`,
    tone: brand.blue,
    wide: true,
  },
...(isDifferentBoltLimitStage
  ? [
      {
        label: "Bolt 1 Limits",
        value: `${DIFFERENT_BOLT_LIMITS["1"].lsl} – ${DIFFERENT_BOLT_LIMITS["1"].usl} Nm`,
        tone: brand.blue,
        isLimit: true,
      },
      {
        label: "Bolt 2 Limits",
        value: `${DIFFERENT_BOLT_LIMITS["2"].lsl} – ${DIFFERENT_BOLT_LIMITS["2"].usl} Nm`,
        tone: brand.amber,
        isLimit: true,
      },
    ]
  : [
      {
        label: "LSL",
        value: formatSpec(headerLsl),
        tone: brand.blue,
        isLimit: true,
      },
      {
        label: "USL",
        value: formatSpec(headerUsl),
        tone: brand.amber,
        isLimit: true,
      },
    ]),
  {
    label: "Stage Status",
    value: statusText,
    tone:
      statusText === "NOK"
        ? brand.danger
        : brand.green,
  },
];
   

    const updateFilter = (name, value) => {
      setChartFilterInputs((prev) => ({
        ...prev,
        [name]: value,
      }));
    };

    const applyChartFilters = () => {
      setFilters({
        ...chartFilterInputs,
      });

      // Keep the top-level shift selector in sync if it was changed here.
      setGlobalShift(chartFilterInputs.shift || "");
    };

const resetChartFilters = () => {
  const shiftStart =
    dashboardData?.shift?.window_start ||
    "";

  const shiftEnd =
    dashboardData?.shift?.window_end ||
    "";

  const nextFilters = {
    fromDate:
      shiftStart.slice(0, 10) ||
      todayInput(),

    toDate:
      shiftEnd.slice(0, 10) ||
      todayInput(),

    fromTime:
      shiftStart.slice(11, 16) ||
      "",

    toTime:
      shiftEnd.slice(11, 16) ||
      "",

    shift: String(
      dashboardData?.shift?.shift_no ||
      currentShiftValue ||
      ""
    ),

// Left blank on purpose — the model-auto-sync effect fills this in
    // with the live engine's model as soon as modelFilterAuto flips true.
 modelId: liveModelOption?.model_id
  ? String(liveModelOption.model_id)
  : "",
  };

setChartFilterInputs(nextFilters);
setFilters(nextFilters);
setGlobalShift(nextFilters.shift);

lastSyncedLiveModelRef.current =
  nextFilters.modelId || "";   
};

    // Top-level, dashboard-wide shift selector. Applies immediately and
    // pushes the choice down into the torque-trend filters as well as the
    // hourly / model-wise chart default shift (those charts keep their own
    // local selector too, and can still be changed independently afterward).
    const handleGlobalShiftChange = (value) => {
      setGlobalShift(value);
      setChartFilterInputs((prev) => ({ ...prev, shift: value }));
      setFilters((prev) => ({ ...prev, shift: value }));
    };


    const kpiCards = [
      { title: "Total Production", value: summary.totalProduction, accent: brand.blue },
      { title: "OK", value: summary.okCount, accent: brand.green },
      { title: "NOK", value: summary.nokCount, accent: brand.danger },
      { title: "CP", value: summary.cp !== null ? summary.cp.toFixed(2) : "-", accent: brand.bypass },
      { title: "CPK", value: summary.cpk !== null ? summary.cpk.toFixed(2) : "-", accent: brand.bypass },
      { title: "Rework (In/Off)", value: `${summary.inlineRework}/${summary.offlineRework}`, accent: brand.amber },
      
      { title: "Bypass/Interlock", value: `${summary.bypassCount}/${summary.interlockCount}`, accent: "#f97316" },
      
    ];

    const torqueFilterControls = (
      <div className="stage-filter-strip">
        {isDifferentBoltLimitStage && (
          <div className="stage-bolt-toggle">
            <label className="stage-filter-label" style={{ marginBottom: 0 }}>
              Bolt
            </label>
            <div className="stage-bolt-toggle-group">
              {["1", "2"].map((boltNo) => (
                <button
                  key={boltNo}
                  type="button"
                  onClick={() => setSelectedBolt(boltNo)}
                  className={selectedBolt === boltNo ? "is-active" : ""}
                >
                  Bolt {boltNo}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="stage-filter-field">
          <label>From Date</label>
          <input type="date" className="stage-input" value={chartFilterInputs.fromDate} onChange={(e) => updateFilter("fromDate", e.target.value)} />
        </div>
        <div className="stage-filter-field">
          <label>To Date</label>
          <input type="date" className="stage-input" value={chartFilterInputs.toDate} onChange={(e) => updateFilter("toDate", e.target.value)} />
        </div>
        <div className="stage-filter-field compact">
          <label>From Time</label>
          <input type="time" className="stage-input" value={chartFilterInputs.fromTime} onChange={(e) => updateFilter("fromTime", e.target.value)} />
        </div>
        <div className="stage-filter-field compact">
          <label>To Time</label>
          <input type="time" className="stage-input" value={chartFilterInputs.toTime} onChange={(e) => updateFilter("toTime", e.target.value)} />
        </div>
        <div className="stage-filter-field compact">
          <label>Shift</label>
          <select
  className="stage-input"
  value={chartFilterInputs.shift}
  onChange={(event) =>
    updateFilter("shift", event.target.value)
  }
  disabled={shiftsLoading || !shiftOptions.length}
>
  {shiftOptions.map((shift) => (
    <option key={shift.value} value={String(shift.value)}>
      {shift.label}
      {String(shift.value) === String(currentShiftValue)
        ? " • Running"
        : ""}
    </option>
  ))}
</select>
        </div>

       <div className="stage-filter-field">
  <label>Model</label>

<select
  className="stage-input"
  value={chartFilterInputs.modelId}
  onChange={(event) => {
    /*
     * Manual selection is allowed.
     * It remains selected until the live model changes.
     */
    updateFilter(
      "modelId",
      event.target.value
    );
  }}
  disabled={
    apiModelsLoading ||
    !modelOptions.length
  }
>
  <option value="" disabled>
    {apiModelsLoading
      ? "Loading Models..."
      : "Select Model"}
  </option>

  {modelOptions.map((model) => (
    <option
      key={String(model.model_id)}
      value={String(model.model_id)}
    >
      {model.model_code}
      {model.model_name &&
      model.model_name !== model.model_code
        ? ` - ${model.model_name}`
        : ""}
    </option>
  ))}
</select>
</div>
        <button type="button" className="stage-apply-button" onClick={applyChartFilters}>
          <Filter size={13} strokeWidth={2.2} /> Apply
        </button>
        <button type="button" className="stage-reset-button" onClick={resetChartFilters}>
          <RotateCcw size={13} strokeWidth={2.2} /> Reset
        </button>
      </div>
    );

    return (
      <div className="stage-dashboard-root" data-theme={theme}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');

          .stage-dashboard-root[data-theme="dark"] {
            --stage-page-bg: #07111d;
            --stage-card-bg: #0e2135;
            --stage-elevated: #0d2134;
            --stage-tile-bg: #0c2034;
            --stage-border: rgba(77, 125, 171, 0.34);
            --stage-border-soft: rgba(77, 125, 171, 0.20);
            --stage-text: #f8fafc;
            --stage-muted: #8aa7c5;
            --stage-soft-text: #d7e8f7;
            --stage-grid: rgba(103, 148, 188, 0.22);
            --stage-input-bg: #061421;
            --stage-table-head-bg: #102a43;
            --stage-table-row-bg: #0b1d2f;
            --stage-table-row-alt-bg: #0d2238;
            --stage-table-row-hover: #163653;
            --stage-accent: #1ec7f1;
            --stage-accent-soft: rgba(30,199,241,0.12);
            --stage-accent-border: rgba(30,199,241,0.35);
            --stage-shadow: rgba(0, 0, 0, 0.22);
            --stage-card-shadow: none;
          }

          .stage-dashboard-root[data-theme="light"] {
            --stage-page-bg: #eef1f6;
            --stage-card-bg: #ffffff;
            --stage-elevated: #f8fafc;
            --stage-tile-bg: #ffffff;
            --stage-border: #d7e1ec;
            --stage-border-soft: #e6edf5;
            --stage-text: #0f172a;
            --stage-muted: #64748b;
            --stage-soft-text: #334155;
            --stage-grid: #e8edf4;
            --stage-input-bg: #ffffff;
            --stage-table-head-bg: #f8fafc;
            --stage-table-row-bg: #ffffff;
            --stage-table-row-alt-bg: #f8fafc;
            --stage-table-row-hover: #f1f5f9;
            --stage-accent: #037e94;
            --stage-accent-soft: rgba(3,126,148,0.10);
            --stage-accent-border: rgba(3,126,148,0.30);
            --stage-shadow: rgba(15, 23, 42, 0.08);
            --stage-card-shadow: none;
          }

          html,
          body,
          #root {
            width: 100%;
            max-width: 100%;
            overflow-x: hidden !important;
          }

          .stage-dashboard-root {
            width: 100%;
            max-width: 100%;
            min-height: 100vh;
            background: var(--stage-page-bg);
            color: var(--stage-text);
            font-family: 'Montserrat', Arial, sans-serif;
            padding: 8px 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            overflow-x: hidden !important;
            box-sizing: border-box;
          }

          .stage-dashboard-root *,
          .stage-dashboard-root *::before,
          .stage-dashboard-root *::after {
            box-sizing: border-box;
            font-family: inherit;
          }

          .stage-dashboard-root .container-fluid {
            width: 100%;
            max-width: 100%;
            padding-left: 6px !important;
            padding-right: 6px !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
            overflow-x: hidden !important;
          }

          .stage-dashboard-root .mt-3 { margin-top: 10px !important; }
          .stage-dashboard-root .mt-2 { margin-top: 8px !important; }
          .stage-dashboard-root .g-2 { --bs-gutter-x: 8px; --bs-gutter-y: 8px; }

          .stage-dashboard-root .row {
            max-width: 100%;
            margin-left: 0;
            margin-right: 0;
          }

          .stage-dashboard-root .row > [class*="col-"] {
            padding-left: 4px;
            padding-right: 4px;
            min-width: 0;
          }

          .stage-topbar,
          .stage-section-card,
          .stage-info-card,
          .stage-kpi-card,
          .stage-strip-section {
            background: var(--stage-card-bg) !important;
            border: 1px solid var(--stage-border) !important;
            border-radius: 6px !important;
            box-shadow: var(--stage-card-shadow) !important;
            max-width: 100%;
            min-width: 0;
          }

          .stage-section-card {
            overflow: hidden !important;
          }

          .stage-topbar {
            min-height: 52px;
            padding: 8px 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            flex-wrap: wrap;
            margin: 0 0 8px 0 !important;
            width: 100%;
            max-width: 100%;
          }

          .stage-title-zone,
          .stage-actions,
          .stage-title-line {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            min-width: 0;
          }

          .stage-actions { justify-content: flex-end; }

          .stage-square-button,
          .stage-mini-icon {
            width: 28px;
            height: 28px;
            border-radius: 5px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 auto;
          }

          .stage-square-button {
            background: transparent;
            color: #cfe9ff;
            border: 1px solid var(--stage-border);
            cursor: pointer;
          }

          .stage-mini-icon {
            color: var(--stage-accent);
            background: var(--stage-accent-soft);
            border: 1px solid var(--stage-accent-border);
          }

          .stage-page-heading {
            margin: 0;
            font-size: 17px;
            font-weight: 900;
            color: var(--stage-text);
            line-height: 1;
            letter-spacing: 0.045em;
            text-transform: uppercase;
          }

          .stage-line-name {
            font-size: 14px;
            font-weight: 900;
            color: var(--stage-accent);
            line-height: 1;
            letter-spacing: 0.045em;
            text-transform: uppercase;
          }

          .stage-no-chip {
            padding: 4px 8px;
            border-radius: 4px;
            background: rgba(124, 58, 237, 0.18);
            border: 1px solid rgba(124, 58, 237, 0.34);
            color: #a78bfa;
            font-size: 12px;
            font-weight: 900;
            line-height: 1;
          }

          .stage-subtitle-name {
            color: var(--stage-soft-text);
            font-size: 13px;
            font-weight: 700;
            line-height: 1;
          }

          .stage-live-badge,
          .stage-time-badge,
          .stage-theme-button {
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            border-radius: 4px;
            padding: 0 10px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.015em;
            border: 1px solid var(--stage-border);
            background: var(--stage-elevated);
            color: var(--stage-text);
            white-space: nowrap;
          }

          .stage-live-badge {
            color: #22c55e;
            background: rgba(22,163,74,0.12);
            border-color: rgba(22,163,74,0.28);
          }

          .stage-live-badge.is-error {
            color: #ef4444;
            background: rgba(239,68,68,0.12);
            border-color: rgba(239,68,68,0.30);
          }

          .stage-theme-button { cursor: pointer; }

          .stage-strip-section {
            padding: 9px;
            box-shadow: var(--stage-card-shadow);
          }

          .stage-strip-section.info-section {
            border-top: 4px solid var(--stage-accent) !important;
          }

          .stage-strip-section.kpi-section {
            border-top: 4px solid rgba(245, 158, 11, 0.95) !important;
          }

          .stage-strip-title {
            font-size: 12px;
            font-weight: 700;
            color: var(--stage-muted);
            text-transform: uppercase;
            letter-spacing: 0.065em;
            margin-bottom: 8px;
          }

          .stage-info-strip,
          .stage-kpi-strip {
            display: grid;
            gap: 8px;
            width: 100%;
            max-width: 100%;
          }

          .stage-info-strip { grid-template-columns: repeat(8, minmax(0, 1fr)); }
          .stage-kpi-strip { grid-template-columns: repeat(9, minmax(0, 1fr)); }

          .stage-info-card {
            min-height: 82px;
            height: 82px;
            background: var(--stage-elevated) !important;
            padding: 10px 11px;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            overflow: hidden;
          }

          .stage-info-label,
          .stage-kpi-label {
            font-size: 12px;
            font-weight: 700;
            color: var(--stage-muted);
            letter-spacing: 0.065em;
            text-transform: uppercase;
            line-height: 1.1;
            margin-bottom: 7px;
          }

          .stage-info-value {
            font-size: 15px;
            font-weight: 700;
            color: var(--stage-text);
            line-height: 1.22;
            white-space: normal;
            overflow: visible;
            text-overflow: unset;
            word-break: break-word;
          }

          .stage-info-value.accent { color: var(--stage-accent); }
          .stage-status-text { color: #22c55e; font-weight: 800; }

          .stage-kpi-card {
            min-height: 82px;
            height: 82px;
            background: var(--stage-elevated) !important;
            padding: 9px 12px 9px 17px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            overflow: hidden;
            position: relative;
          }

          .stage-kpi-card::before {
            content: "";
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 5px;
            background: var(--kpi-accent);
            border-radius: 6px 0 0 6px;
          }

          .stage-kpi-label {
            color: var(--kpi-accent);
            font-size: 12.5px;
            font-weight: 800;
            margin-bottom: 7px;
          }

          .stage-kpi-value {
            font-size: 31px;
            font-weight: 800;
            color: var(--stage-text);
            line-height: 0.95;
            letter-spacing: -0.03em;
          }

          .stage-kpi-unit {
            font-size: 15px;
            font-weight: 700;
            color: var(--stage-muted);
            margin-left: 4px;
          }

          .stage-section-title { margin-bottom: 10px !important; }

          .stage-section-icon {
            width: 24px;
            height: 24px;
            border-radius: 4px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--stage-accent) !important;
            background: var(--stage-accent-soft) !important;
            border: 1px solid var(--stage-accent-border) !important;
            flex: 0 0 auto;
          }

          .stage-section-title [style*="font-size: 16"] {
            font-size: 15px !important;
            font-weight: 900 !important;
            letter-spacing: 0.035em !important;
          }

          .stage-chart-stats {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            font-weight: 700;
            color: #9bc8ff;
          }

          .stage-filter-strip {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            align-items: end;
            margin: 14px 0 12px;
            max-width: 100%;
          }

          .stage-filter-field label,
          .stage-filter-label {
            display: block;
            margin-bottom: 6px;
            font-size: 10.5px;
            font-weight: 800;
            color: var(--stage-muted);
            letter-spacing: 0.055em;
            text-transform: uppercase;
          }

          .stage-input {
            width: 100%;
            min-height: 32px;
            border: 1px solid var(--stage-border);
            background: var(--stage-input-bg);
            border-radius: 4px;
            padding: 6px 10px;
            color: var(--stage-text);
            font-size: 12px;
            font-weight: 700;
            outline: none;
          }

          .stage-dashboard-root[data-theme="dark"] .stage-input option {
            background: #061421;
            color: #ffffff;
          }

          .stage-apply-button,
          .stage-reset-button,
          .stage-btn-secondary {
            min-height: 32px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 800;
            border: 1px solid var(--stage-border);
            cursor: pointer;
            padding: 0 10px;
            width: 100%;
          }

          .stage-apply-button {
            background: var(--stage-accent);
            color: #061421;
            border-color: var(--stage-accent);
          }

          .stage-reset-button,
          .stage-btn-secondary {
            background: var(--stage-elevated);
            color: var(--stage-text);
          }

          .torque-filter-box {
            width: 100%;
            max-width: 100%;
            overflow: hidden;
            margin: 8px 0 10px;
            padding: 9px 10px;
            border-radius: 6px;
            background: rgba(245, 158, 11, 0.06);
            border: 1px solid rgba(245, 158, 11, 0.18);
          }

          .torque-filter-box .stage-filter-strip {
            margin: 0;
          }

          .industrial-chart-card { display: flex; flex-direction: column; }
          .industrial-chart-body { position: relative; height: 300px; min-height: 0; }
          .industrial-svg-chart { width: 100%; height: 282px; display: block; }

          .industrial-tooltip {
            position: absolute;
            right: 10px;
            top: 4px;
            z-index: 5;
            background: rgba(5,15,25,0.96);
            color: #ffffff;
            border-radius: 5px;
            padding: 9px 11px;
            min-width: 210px;
            border: 1px solid rgba(255,255,255,0.14);
          }

          .industrial-tooltip-title { font-size: 14px; font-weight: 900; text-transform: uppercase; }
          .industrial-tooltip-row { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.84); margin-top: 4px; }
          .industrial-axis-label { font-size: 11px; font-weight: 700; fill: var(--stage-muted); }
          .industrial-value-label { font-size: 12px; font-weight: 800; fill: var(--stage-text); }
          .industrial-pareto-label { font-size: 11px; font-weight: 800; fill: #ef4444; }
          .industrial-chart-message { font-size: 14px; font-weight: 800; fill: var(--stage-muted); }
          .industrial-chart-error { fill: #ef4444; }
          .industrial-chart-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 4px; }
          .industrial-legend-item { font-size: 12px; font-weight: 800; color: var(--stage-soft-text); line-height: 1; }
          .industrial-legend-item span { display: inline-block; width: 12px; height: 12px; margin-right: 5px; vertical-align: -2px; }

        


          .stage-table-titlebar {
            padding: 10px 12px;
            border-bottom: 1px solid var(--stage-border-soft);
            background: var(--stage-card-bg);
          }

          .stage-table-title {
            font-size: 16px;
            font-weight: 900;
            color: var(--stage-text);
            letter-spacing: 0.035em;
            text-transform: uppercase;
            line-height: 1.2;
          }

          .stage-records-card .row {
            padding: 9px 10px !important;
          }

          .stage-table {
            min-width: 1180px;
            margin-bottom: 0;
            border-collapse: separate;
            border-spacing: 0;
          }

          .stage-table thead th {
            position: sticky;
            top: 0;
            z-index: 3;
            background: var(--stage-table-head-bg) !important;
            color: var(--stage-text) !important;
            font-size: 12px;
            font-weight: 900 !important;
            letter-spacing: 0.055em;
            padding: 10px 12px !important;
            white-space: nowrap;
            border-color: var(--stage-border-soft) !important;
            text-transform: uppercase;
            vertical-align: middle;
          }

          .stage-table tbody td {
            padding: 10px 12px !important;
            font-size: 13px;
            font-weight: 700 !important;
            color: var(--stage-soft-text) !important;
            background: var(--stage-table-row-bg) !important;
            border-color: var(--stage-border-soft) !important;
            white-space: nowrap;
            vertical-align: middle;
            line-height: 1.25;
          }

          .stage-table tbody tr:nth-child(even) td {
            background: var(--stage-table-row-alt-bg) !important;
          }

          .stage-table tbody tr:hover td {
            background: var(--stage-table-row-hover) !important;
            color: var(--stage-text) !important;
          }

          .stage-table tbody td:nth-child(2) { color: var(--stage-accent) !important; font-weight: 900 !important; }

          .custom-scroll {
            overflow: auto !important;
            border-top: 1px solid var(--stage-border-soft);
          }

          .custom-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
          .custom-scroll::-webkit-scrollbar-track { background: #061421; }
          .custom-scroll::-webkit-scrollbar-thumb { background: rgba(173,199,224,0.72); border-radius: 999px; }

          .industrial-metric-card,
          .stage-info-tile {
            font-family: inherit;
          }

          @media (max-width: 1500px) {
            .stage-info-strip { grid-template-columns: repeat(4, minmax(0, 1fr)); }
            .stage-kpi-strip { grid-template-columns: repeat(5, minmax(0, 1fr)); }
          }

          @media (max-width: 1100px) {
            .torque-chart-layout { grid-template-columns: 1fr; }
            .torque-hover-box {
              width: 100%;
              min-width: 0;
              max-width: 100%;
              height: auto;
              min-height: 170px;
            }
          }

          @media (max-width: 900px) {
            .stage-info-strip,
            .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .stage-filter-strip,
            .torque-filter-box .stage-filter-strip { flex-direction: column; align-items: stretch; }
          }

          @media (max-width: 560px) {
            .stage-dashboard-root .container-fluid { padding-left: 4px !important; padding-right: 4px !important; }
            .stage-info-strip,
            .stage-kpi-strip { grid-template-columns: 1fr; }
            .stage-page-heading { font-size: 15px; }
            .stage-topbar { padding: 8px; }
          }

          /* ================= CONSOLIDATED FINAL LOOK + NEW FEATURE STYLES =================
             NOTE: the several near-duplicate "override" blocks that used to follow the base
             CSS above (re-declaring colors, spacing, and — critically — a fixed-column grid
             for .stage-filter-strip that caused filters/Apply button to wrap awkwardly) have
             been consolidated into this single block. Only the final, intended visual result
             is kept, and the filter-strip stays flex-based (see base CSS) so it never
             overflows into a new row while there is still horizontal room.
          */
          .stage-dashboard-root,
          .stage-dashboard-root * {
            font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
          }

          .stage-dashboard-root[data-theme="dark"] {
            --stage-page-bg: #0b1220;
            --stage-card-bg: #172033;
            --stage-elevated: #1e293b;
            --stage-tile-bg: #111827;
            --stage-border: rgba(255,255,255,0.08);
            --stage-border-soft: rgba(255,255,255,0.06);
            --stage-text: #f8fafc;
            --stage-muted: #94a3b8;
            --stage-soft-text: #cbd5e1;
            --stage-grid: rgba(148,163,184,0.16);
            --stage-input-bg: #111827;
            --stage-table-head-bg: #111827;
            --stage-table-row-bg: #172033;
            --stage-table-row-alt-bg: #1e293b;
            --stage-table-row-hover: rgba(30,199,241,0.08);
            --stage-accent: #1ec7f1;
            --stage-accent-soft: rgba(30,199,241,0.10);
            --stage-accent-border: rgba(30,199,241,0.28);
            --stage-card-shadow: 0 10px 28px rgba(0,0,0,0.24);
          }

          .stage-dashboard-root[data-theme="light"] {
            --stage-page-bg: #eef1f6;
            --stage-card-bg: #ffffff;
            --stage-elevated: #f8fafc;
            --stage-tile-bg: #ffffff;
            --stage-border: #dde3ec;
            --stage-border-soft: #e8edf4;
            --stage-text: #0f172a;
            --stage-muted: #64748b;
            --stage-soft-text: #475569;
            --stage-grid: #e8edf4;
            --stage-input-bg: #f8fafc;
            --stage-table-head-bg: #f8fafc;
            --stage-table-row-bg: #ffffff;
            --stage-table-row-alt-bg: #f8fafc;
            --stage-table-row-hover: #f1f5f9;
            --stage-accent: #037e94;
            --stage-accent-soft: rgba(3,126,148,0.10);
            --stage-accent-border: rgba(3,126,148,0.30);
            --stage-card-shadow: none;
          }

          .stage-dashboard-root { background: var(--stage-page-bg) !important; color: var(--stage-text) !important; font-size: 13px !important; font-weight: 600 !important; }
          .stage-dashboard-root .container-fluid { padding-left: 10px !important; padding-right: 10px !important; }

          .stage-topbar,
          .stage-strip-section,
          .stage-section-card,
          .stage-info-card,
          .stage-kpi-card {
            background: var(--stage-card-bg) !important;
            border: 1px solid var(--stage-border) !important;
            border-radius: 8px !important;
            box-shadow: var(--stage-card-shadow) !important;
          }

          .stage-topbar {
            min-height: 78px !important;
            padding: 12px 14px !important;
            margin: 0 0 10px 0 !important;
            align-items: center !important;
            border-top: 4px solid var(--stage-accent) !important;
            flex-wrap: nowrap !important;
          }

          .stage-title-zone { gap: 11px !important; align-items: center !important; min-width: 0 !important; flex: 1 1 auto !important; }

          .stage-page-eyebrow {
            font-size: 11px !important; font-weight: 800 !important; color: var(--stage-muted) !important;
            letter-spacing: 0.10em !important; text-transform: uppercase !important; line-height: 1 !important;
          }

          .stage-primary-row { display: flex !important; align-items: center !important; gap: 9px !important; min-width: 0 !important; flex-wrap: wrap !important; }

          .stage-main-stage-name {
            margin: 0 !important; font-size: clamp(22px, 2vw, 32px) !important; font-weight: 900 !important;
            line-height: 1.05 !important; letter-spacing: -0.03em !important; color: var(--stage-text) !important;
            max-width: min(760px, 46vw) !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
          }

          .stage-no-chip {
            border-radius: 6px !important; padding: 7px 10px !important; background: var(--stage-accent-soft) !important;
            border: 1px solid var(--stage-accent-border) !important; color: var(--stage-accent) !important;
            font-size: 12.5px !important; font-weight: 900 !important; line-height: 1 !important; letter-spacing: 0.045em !important;
          }

          .stage-line-meta {
            display: flex !important; align-items: center !important; gap: 7px !important; min-width: 0 !important;
            font-size: 12px !important; font-weight: 750 !important; color: var(--stage-soft-text) !important;
            letter-spacing: 0.025em !important; text-transform: uppercase !important; opacity: 0.9;
          }

          .stage-line-name { font-size: 12px !important; font-weight: 800 !important; color: var(--stage-accent) !important; letter-spacing: 0.045em !important; text-transform: uppercase !important; }
          .stage-dot-separator { color: var(--stage-muted) !important; font-weight: 900 !important; }

          .stage-square-button, .stage-mini-icon {
            width: 34px !important; height: 34px !important; border-radius: 7px !important;
            background: var(--stage-elevated) !important; border: 1px solid var(--stage-border) !important;
            color: var(--stage-accent) !important; box-shadow: none !important;
          }

          .stage-actions { gap: 8px !important; flex: 0 0 auto !important; flex-wrap: nowrap !important; }

          .stage-shift-select,
          .stage-live-badge,
          .stage-time-badge,
          .stage-theme-button {
            height: 34px !important; border-radius: 6px !important; padding: 0 12px !important; font-size: 12px !important;
            font-weight: 800 !important; letter-spacing: 0.02em !important; background: var(--stage-elevated) !important;
            border: 1px solid var(--stage-border) !important; color: var(--stage-soft-text) !important; white-space: nowrap !important;
          }

          .stage-shift-select {
            display: inline-flex !important; align-items: center !important; gap: 6px !important; cursor: pointer !important;
            border-color: var(--stage-accent-border) !important; background: var(--stage-accent-soft) !important; color: var(--stage-accent) !important;
            outline: none !important;
          }

          .stage-live-badge:not(.is-error) { color: #16a34a !important; background: rgba(22,163,74,0.10) !important; border-color: rgba(22,163,74,0.28) !important; }
          .stage-live-badge.is-error { color: #ef4444 !important; background: rgba(239,68,68,0.10) !important; border-color: rgba(239,68,68,0.28) !important; }

          .stage-strip-section { padding: 10px !important; margin-top: 8px !important; }
          .stage-strip-section.info-section { border-top: 3px solid var(--stage-accent) !important; }
          .stage-strip-section.kpi-section { border-top: 3px solid #f59e0b !important; }

          .stage-strip-title { margin: 0 0 8px !important; font-size: 12px !important; font-weight: 900 !important; color: var(--stage-text) !important; letter-spacing: 0.07em !important; text-transform: uppercase !important; }

          .stage-info-strip { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)) !important; gap: 8px !important; }
          .stage-kpi-strip { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)) !important; gap: 8px !important; }

          .stage-info-card {
            height: auto !important; min-height: 66px !important; padding: 8px 10px !important;
            background: var(--stage-elevated) !important; border-left: 3px solid var(--stage-accent) !important; justify-content: center !important;
          }

          .stage-info-label, .stage-kpi-label { margin-bottom: 5px !important; font-size: 10.5px !important; font-weight: 900 !important; color: var(--stage-muted) !important; letter-spacing: 0.06em !important; line-height: 1.05 !important; text-transform: uppercase !important; }

          .stage-info-value {
            font-size: 15px !important; font-weight: 800 !important; color: var(--stage-text) !important;
            line-height: 1.15 !important; letter-spacing: -0.015em !important; white-space: normal !important; overflow: hidden !important;
          }

          .stage-info-value.accent, .stage-status-text { color: var(--stage-accent) !important; }
          .stage-info-value.status-cell { display: flex !important; align-items: center !important; }

          .stage-kpi-card { height: auto !important; min-height: 84px !important; padding: 9px 11px 9px 15px !important; background: var(--stage-elevated) !important; border-left: 0 !important; justify-content: center !important; position: relative !important; }
          .stage-kpi-card::before { content: "" !important; position: absolute !important; left: 0 !important; top: 0 !important; bottom: 0 !important; width: 4px !important; background: var(--kpi-accent) !important; border-radius: 8px 0 0 8px !important; }
          .stage-kpi-label { color: var(--stage-muted) !important; }
          .stage-kpi-value { font-size: clamp(24px, 2vw, 32px) !important; font-weight: 900 !important; line-height: 0.95 !important; letter-spacing: -0.045em !important; color: var(--stage-text) !important; }
          .stage-kpi-unit { font-size: 12px !important; font-weight: 800 !important; color: var(--stage-muted) !important; margin-left: 4px !important; }

          .stage-section-card { border-top: 3px solid var(--stage-accent) !important; }
          .stage-section-icon { width: 28px !important; height: 28px !important; border-radius: 7px !important; background: var(--stage-accent-soft) !important; border: 1px solid var(--stage-accent-border) !important; color: var(--stage-accent) !important; box-shadow: none !important; }
          .stage-section-title [style*="font-size: 16"] { font-size: 15px !important; font-weight: 900 !important; color: var(--stage-text) !important; letter-spacing: 0.035em !important; }
          .stage-section-title [style*="font-size: 11"] { font-size: 11px !important; font-weight: 700 !important; color: var(--stage-muted) !important; }

          .stage-input, .stage-apply-button, .stage-reset-button, .stage-btn-secondary {
            min-height: 31px !important; border-radius: 5px !important; font-size: 12px !important; font-weight: 800 !important;
            background: var(--stage-input-bg) !important; border: 1px solid var(--stage-border) !important; color: var(--stage-text) !important; box-shadow: none !important;
          }
          .stage-apply-button { background: var(--stage-accent) !important; color: #061421 !important; border-color: var(--stage-accent) !important; }

          /* Filter strip: fields sit inline with fixed comfortable widths, buttons stay
             their natural (auto) width so they don't force an early wrap. */
          .stage-filter-strip { align-items: end !important; }
          .stage-filter-field { flex: 0 1 150px !important; min-width: 130px !important; }
          .stage-filter-field.compact { flex: 0 1 108px !important; min-width: 96px !important; }
          .stage-filter-strip .stage-apply-button,
          .stage-filter-strip .stage-reset-button { width: auto !important; flex: 0 0 auto !important; white-space: nowrap !important; }


          .stage-bolt-toggle {
            display: flex;
            align-items: center;
            gap: 8px;
            flex: 0 0 auto !important;
            margin-right: 4px;
          }
          .stage-bolt-toggle-group {
            display: inline-flex;
            gap: 4px;
            padding: 3px;
            border-radius: 7px;
            background: var(--stage-elevated);
            border: 1px solid var(--stage-border);
          }
          .stage-bolt-toggle-group button {
            min-width: 64px;
            height: 26px;
            padding: 0 12px;
            border-radius: 5px;
            border: none;
            font-size: 11.5px;
            font-weight: 800;
            letter-spacing: 0.03em;
            cursor: pointer;
            background: transparent;
            color: var(--stage-muted);
            white-space: nowrap;
          }
          .stage-bolt-toggle-group button.is-active {
            background: var(--stage-accent);
            color: #061421;
          }


          .torque-filter-box { border-radius: 7px !important; background: var(--stage-elevated) !important; border: 1px solid var(--stage-border) !important; padding: 9px 10px !important; }

          .industrial-chart-card { background: var(--stage-card-bg) !important; }
          .industrial-tooltip { border-radius: 6px !important; background: #111827 !important; border: 1px solid rgba(255,255,255,0.12) !important; box-shadow: var(--stage-card-shadow) !important; }

          .torque-hover-box { background: #111827 !important; border: 1px solid var(--stage-border) !important; border-top: 3px solid #f59e0b !important; box-shadow: var(--stage-card-shadow) !important; }
          .torque-hover-engine { font-size: 18px !important; font-weight: 800 !important; color: #ffffff !important; }

          .stage-table-titlebar { padding: 10px 12px !important; background: var(--stage-card-bg) !important; border-bottom: 1px solid var(--stage-border-soft) !important; }
          .stage-table-title { font-size: 15px !important; font-weight: 900 !important; letter-spacing: 0.035em !important; }
          .stage-table thead th { background: var(--stage-table-head-bg) !important; color: var(--stage-soft-text) !important; font-size: 11px !important; font-weight: 900 !important; letter-spacing: 0.055em !important; padding: 10px 11px !important; }
          .stage-table tbody td { background: var(--stage-table-row-bg) !important; color: var(--stage-soft-text) !important; font-size: 12px !important; font-weight: 700 !important; padding: 10px 11px !important; line-height: 1.25 !important; }
          .stage-table tbody tr:nth-child(even) td { background: var(--stage-table-row-alt-bg) !important; }
          .stage-table tbody tr:hover td { background: var(--stage-table-row-hover) !important; }

          .custom-scroll::-webkit-scrollbar-track { background: var(--stage-page-bg) !important; }
          .custom-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.55) !important; border-radius: 999px !important; }

          /* ---------- View button (engine table) ---------- */
          .engine-view-button {
            display: inline-flex; align-items: center; justify-content: center;
            min-width: 64px; padding: 6px 12px; border-radius: 5px;
            font-size: 11.5px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase;
            background: var(--stage-accent-soft); color: var(--stage-accent);
            border: 1px solid var(--stage-accent-border); cursor: pointer;
            transition: background 120ms ease, color 120ms ease;
          }
          .engine-view-button:hover { background: var(--stage-accent); color: #061421; }

          /* ---------- Engine detail modal ---------- */
          .engine-modal-backdrop {
            position: fixed; inset: 0; z-index: 2000;
            background: rgba(5, 10, 18, 0.62);
            display: flex; align-items: center; justify-content: center;
            padding: 24px;
          }
          .engine-modal-panel {
            width: min(720px, 100%); max-height: 85vh; overflow: hidden;
            display: flex; flex-direction: column;
            background: var(--stage-card-bg); border: 1px solid var(--stage-border);
            border-top: 4px solid var(--stage-accent); border-radius: 10px;
            box-shadow: 0 24px 60px rgba(0,0,0,0.4);
          }
          .engine-modal-header {
            display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
            padding: 16px 18px; border-bottom: 1px solid var(--stage-border-soft);
          }
          .engine-modal-eyebrow { font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--stage-muted); }
          .engine-modal-title { font-size: 22px; font-weight: 900; letter-spacing: -0.02em; color: var(--stage-text); margin-top: 2px; }
          .engine-modal-subtitle { font-size: 12px; font-weight: 700; color: var(--stage-soft-text); margin-top: 3px; }
          .engine-modal-close {
            width: 30px; height: 30px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center;
            background: var(--stage-elevated); border: 1px solid var(--stage-border); color: var(--stage-text); cursor: pointer;
          }
          .engine-modal-meta-row {
            display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px;
            padding: 12px 18px; border-bottom: 1px solid var(--stage-border-soft); background: var(--stage-elevated);
          }
          .engine-modal-meta-item { display: flex; flex-direction: column; gap: 4px; }
          .engine-modal-meta-item span { font-size: 10px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--stage-muted); }
          .engine-modal-meta-item strong { font-size: 15px; font-weight: 900; color: var(--stage-text); }
          .engine-modal-body { padding: 14px 18px 18px; overflow-y: auto; }
          .engine-attempt-block { margin-bottom: 14px; border: 1px solid var(--stage-border-soft); border-radius: 8px; overflow: hidden; }
          .engine-attempt-block:last-child { margin-bottom: 0; }
          .engine-attempt-heading {
            display: flex; align-items: center; gap: 10px; padding: 9px 12px;
            background: var(--stage-elevated); font-size: 12px; font-weight: 800; color: var(--stage-text);
          }
          .engine-attempt-time { color: var(--stage-muted); font-weight: 700; margin-left: auto; margin-right: 4px; }
          .engine-attempt-empty { padding: 12px; font-size: 12px; font-weight: 600; color: var(--stage-muted); }
          .engine-bolt-table { width: 100%; border-collapse: collapse; }
          .engine-bolt-table th {
            text-align: left; font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
            color: var(--stage-muted); padding: 8px 12px; background: var(--stage-card-bg); border-bottom: 1px solid var(--stage-border-soft);
          }
          .engine-bolt-table td { padding: 8px 12px; font-size: 12px; font-weight: 700; color: var(--stage-soft-text); border-bottom: 1px solid var(--stage-border-soft); }
          .engine-bolt-table tr.is-nok-row td { background: rgba(239,68,68,0.08); color: #fecaca; }

          @media (max-width: 1280px) {
            .stage-main-stage-name { max-width: 60vw !important; font-size: 22px !important; }
          }
          @media (max-width: 900px) {
            .stage-topbar { flex-wrap: wrap !important; min-height: auto !important; }
            .stage-main-stage-name { max-width: 100% !important; white-space: normal !important; }
            .stage-actions { flex-wrap: wrap !important; justify-content: flex-start !important; }
            .stage-info-strip, .stage-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
            .engine-modal-meta-row { grid-template-columns: repeat(2, minmax(0,1fr)) !important; }
          }
          @media (max-width: 560px) {
            .stage-info-strip, .stage-kpi-strip { grid-template-columns: 1fr !important; }
            .stage-main-stage-name { font-size: 20px !important; }
            .engine-modal-panel { max-height: 92vh; }
          }
          @media (prefers-reduced-motion: reduce) {
            .stage-dashboard-root *, .stage-dashboard-root *::before, .stage-dashboard-root *::after { animation: none !important; transition: none !important; }
          }



.torque-filter-box {
  margin: 12px 0;
  padding: 12px;
  border: 1px solid var(--stage-border);
  border-radius: 8px;
  background: var(--stage-elevated);
}

.trend-filter-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(120px, 1fr))
    minmax(190px, 1.4fr)
    auto;
  gap: 10px;
  align-items: end;
}

.trend-filter-field {
  min-width: 0;
}

.trend-filter-field label {
  display: block;
  margin-bottom: 5px;
  color: var(--stage-muted);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.trend-filter-field input,
.trend-filter-field select {
  width: 100%;
  height: 38px;
  padding: 0 10px;
  color: var(--stage-text);
  background: var(--stage-card-bg);
  border: 1px solid var(--stage-border);
  border-radius: 6px;
  outline: none;
  font-size: 12px;
  font-weight: 700;
}

.trend-filter-field input:focus,
.trend-filter-field select:focus {
  border-color: var(--stage-accent);
  box-shadow: 0 0 0 3px var(--stage-accent-soft);
}

.trend-reset-button {
  height: 38px;
  padding: 0 14px;
  border: 1px solid rgba(245, 158, 11, 0.45);
  border-radius: 6px;
  color: #111827;
  background: #f59e0b;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.trend-summary-strip {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.trend-summary-strip span {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 9px;
  color: var(--stage-muted);
  background: var(--stage-elevated);
  border: 1px solid var(--stage-border);
  border-radius: 6px;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
}

.trend-summary-strip strong {
  color: var(--stage-text);
  font-size: 12px;
}

.torque-chart-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 12px;
  align-items: stretch;
}

.torque-chart-scroll {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--stage-border);
  border-radius: 8px;
  background: var(--stage-card-bg);
  scrollbar-width: thin;
  scrollbar-color: var(--stage-muted) transparent;
}

.torque-chart-scroll::-webkit-scrollbar {
  height: 8px;
}

.torque-chart-scroll::-webkit-scrollbar-thumb {
  border-radius: 20px;
  background: var(--stage-muted);
}

.torque-chart-svg {
  display: block;
}

.trend-axis-text {
  fill: var(--stage-muted);
  font-size: 10px;
  font-weight: 700;
}

.torque-hover-box {
  min-height: 390px;
  padding: 14px;
  border: 1px solid var(--stage-border);
  border-radius: 8px;
  color: var(--stage-text);
  background:
    linear-gradient(
      180deg,
      rgba(245, 158, 11, 0.08),
      transparent 42%
    ),
    var(--stage-elevated);
  box-shadow: var(--stage-inner-shadow);
}

.trend-hover-header {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--stage-border);
}

.trend-hover-header span,
.trend-hover-model span,
.trend-hover-grid span {
  display: block;
  margin-bottom: 4px;
  color: var(--stage-muted);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.trend-hover-header strong {
  color: var(--stage-text);
  font-size: 15px;
  overflow-wrap: anywhere;
}

.trend-hover-model {
  margin-top: 12px;
  padding: 10px;
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 6px;
  background: rgba(245, 158, 11, 0.07);
}

.trend-hover-model strong {
  color: #f59e0b;
  font-size: 13px;
}

.trend-hover-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
}

.trend-hover-grid > div {
  padding: 9px;
  border: 1px solid var(--stage-border);
  border-radius: 6px;
  background: var(--stage-card-bg);
}

.trend-hover-grid strong {
  color: var(--stage-text);
  font-size: 12px;
}

.trend-hover-footer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--stage-border);
  color: var(--stage-muted);
  font-size: 10px;
  font-weight: 700;
}

.trend-empty-state {
  display: grid;
  min-height: 390px;
  place-items: center;
  color: var(--stage-muted);
  border: 1px dashed var(--stage-border);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
}

.trend-error-state {
  color: #ef4444;
}

.trend-empty-hover {
  display: grid;
  height: 100%;
  place-items: center;
  text-align: center;
  color: var(--stage-muted);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 1200px) {
  .trend-filter-grid {
    grid-template-columns:
      repeat(3, minmax(140px, 1fr));
  }

  .torque-chart-layout {
    grid-template-columns: 1fr;
  }

  .torque-hover-box {
    min-height: auto;
  }
}

@media (max-width: 700px) {
  .trend-filter-grid {
    grid-template-columns: 1fr 1fr;
  }

  .trend-model-field,
  .trend-reset-button {
    grid-column: 1 / -1;
  }
}



/* =========================================================
   TORQUE TREND
   Keep only one definition for these classes
   ========================================================= */

.torque-trend-card {
  width: 100%;
  min-width: 0;
  overflow: hidden !important;
}

.torque-chart-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 270px);
  gap: 12px;
  width: 100%;
  min-width: 0;
  align-items: stretch;
}

.torque-chart-layout > * {
  min-width: 0;
}

.torque-chart-scroll {
  position: relative;
  width: 100%;
  min-width: 0;
  height: 420px;

  overflow-x: auto;
  overflow-y: hidden;

  border: 1px solid var(--stage-border);
  border-radius: 8px;
  background: var(--stage-card-bg);

  scrollbar-width: thin;
  scrollbar-color: rgba(245, 158, 11, 0.65) transparent;

  overscroll-behavior-x: contain;
  contain: layout paint;
}

.torque-chart-svg {
  display: block;
  height: 420px;
  max-width: none;
  cursor: crosshair;
  user-select: none;
  touch-action: pan-x;
}

.torque-chart-scroll::-webkit-scrollbar {
  height: 8px;
}

.torque-chart-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.torque-chart-scroll::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.65);
}

.torque-chart-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(245, 158, 11, 0.85);
}

/* This is a details panel, not an absolute tooltip */
.torque-hover-box {
  position: relative;
  width: 100%;
  min-width: 0;
  height: 420px;
  min-height: 0;
  padding: 14px;

  overflow-x: hidden;
  overflow-y: auto;

  border: 1px solid var(--stage-border);
  border-top: 3px solid #f59e0b;
  border-radius: 8px;

  color: var(--stage-text);
  background:
    linear-gradient(
      180deg,
      rgba(245, 158, 11, 0.09),
      transparent 42%
    ),
    var(--stage-elevated);

  box-shadow: var(--stage-inner-shadow);
}

.trend-hover-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--stage-border);
}

.trend-hover-header > div {
  min-width: 0;
}

.trend-hover-header strong,
.trend-hover-model strong,
.trend-hover-grid strong {
  display: block;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.trend-hover-header strong {
  color: var(--stage-text);
  font-size: 14px;
}

.trend-hover-model {
  margin-top: 12px;
  padding: 10px;
  overflow: hidden;
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 6px;
  background: rgba(245, 158, 11, 0.07);
}

.trend-hover-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.trend-hover-grid > div {
  min-width: 0;
  padding: 9px;
  overflow: hidden;
  border: 1px solid var(--stage-border);
  border-radius: 6px;
  background: var(--stage-card-bg);
}

.trend-hover-header span,
.trend-hover-model span,
.trend-hover-grid span {
  display: block;
  margin-bottom: 4px;
  color: var(--stage-muted);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.trend-hover-grid strong {
  color: var(--stage-text);
  font-size: 12px;
}

.trend-hover-footer {
  margin-top: 12px;
  padding-top: 10px;
  overflow-wrap: anywhere;
  border-top: 1px solid var(--stage-border);
  color: var(--stage-muted);
  font-size: 10px;
  font-weight: 700;
}

.trend-axis-text {
  fill: var(--stage-muted);
  font-size: 10px;
  font-weight: 700;
}

@media (max-width: 1200px) {
  .torque-chart-layout {
    grid-template-columns: minmax(0, 1fr) 230px;
  }

  .trend-hover-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .torque-chart-layout {
    grid-template-columns: 1fr;
  }

  .torque-chart-scroll,
  .torque-chart-svg {
    height: 390px;
  }

  .torque-hover-box {
    height: auto;
    max-height: 350px;
  }

  .trend-hover-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .torque-chart-scroll,
  .torque-chart-svg {
    height: 350px;
  }

  .trend-hover-grid {
    grid-template-columns: 1fr;
  }
}
        `}</style>

        <div className="container-fluid px-0">
          <header className="stage-topbar">
            <div className="stage-title-zone">
              <button type="button" className="stage-square-button" onClick={() => navigate(-1)}>
                <ArrowLeft size={17} strokeWidth={2.2} />
              </button>
              <span className="stage-mini-icon">
                <Gauge size={17} strokeWidth={2.2} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="stage-title-line stage-title-line-redesign">
                  <div className="stage-heading-stack">
                    <div className="stage-page-eyebrow">Stage Process Dashboard</div>
                    <div className="stage-primary-row">
                      <span className="stage-no-chip">{stageInfo.stageNo}</span>
                      <h1 className="stage-subtitle-name stage-main-stage-name">{stageInfo.stageName}</h1>
                    </div>
                    <div className="stage-line-meta">
                      <span className="stage-line-name">{stageInfo.lineName}</span>
                      <span className="stage-dot-separator">•</span>
                      <span>{stageInfo.operation}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="stage-actions">
              {/* Dashboard-wide shift filter. Selecting a shift here also updates
                  the shift filter inside the Torque Trend filter strip, and is
                  passed down as the default shift for the Hourly Production and
                  Model-wise Pareto charts (their own per-chart shift filters
                  remain available and still override this locally). */}
              <select
  className="stage-shift-select"
  value={globalShift}
  onChange={(event) =>
    handleGlobalShiftChange(event.target.value)
  }
  disabled={shiftsLoading || !shiftOptions.length}
  title={`Running shift: ${currentShiftLabel}`}
>
  {shiftOptions.map((shift) => (
    <option key={shift.value} value={String(shift.value)}>
      {shift.label}
      {String(shift.value) === String(currentShiftValue)
        ? " • Running"
        : ""}
    </option>
  ))}
</select>

              <span className={`stage-live-badge ${apiError ? "is-error" : ""}`}>
                <Activity size={13} strokeWidth={2.1} />
                {isLoading
                  ? "Syncing"
                  : apiError
                  ? "API Error"
                  : `Live · Shift ${dashboardData?.shift?.shift_no ?? "-"}`}
              </span>
              <span className="stage-time-badge">{currentTime}</span>
              {/* <button type="button" className="stage-theme-button" onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}>
                {theme === "dark" ? <Moon size={14} strokeWidth={2.1} /> : <Sun size={14} strokeWidth={2.1} />}
                {theme === "dark" ? "Dark Mode" : "Light Mode"}
              </button> */}
            </div>
          </header>

<div className="stage-strip-section info-section">
  <div className="stage-strip-title">Live Stage Information</div>

  <div className="stage-info-strip">
    {topInfoTiles.map((tile) => (
      <div key={tile.label} className="stage-info-card" title={displayValue(tile.value)}>
        <div className="stage-info-label">{tile.label}</div>

        {tile.isStatus ? (
          <div className="stage-info-value status-cell">
            <StatusPill status={tile.value} compact />
          </div>
        ) : (
          <div
  className={`stage-info-value ${
  tile.isIdentifier || tile.isLimit ? "accent" : ""
} ${
  tile.label === "Stage Status" ? "stage-status-text" : ""
}`}
>
  <span>{displayValue(tile.value)}</span>
  {tile.status && <StatusPill status={tile.status} compact />}
</div>
        )}
      </div>
    ))}
  </div>
</div>

<div className="stage-strip-section kpi-section mt-2">
  <div className="stage-strip-title">Stage KPI Summary</div>

  <div className="stage-kpi-strip">
    {kpiCards.map((card) => (
      <div
        key={card.title}
        className="stage-kpi-card"
        style={{ "--kpi-accent": card.accent }}
        title={`${card.title}: ${card.value}${card.unit || ""}`}
      >
        <div className="stage-kpi-label">
          {card.title}
        </div>

        <div>
          <span className="stage-kpi-value">{displayValue(card.value)}</span>
          {card.unit && <span className="stage-kpi-unit">{card.unit}</span>}
        </div>
      </div>
    ))}
  </div>
</div>

          {apiError && (
            <div
              className="mt-3"
              style={{
                borderRadius: 5,
                padding: "10px 12px",
                background: "rgba(239,68,68,0.10)",
                color: "#fecaca",
                border: "1px solid rgba(239,68,68,0.28)",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              API data not loaded yet: {apiError}.
            </div>
          )}

  <div className="mt-3">
            <TorqueTrendChart
  data={visibleTrendRecords}
  stats={chartStats}
  filterControls={
    torqueFilterControls
  }
  isLoading={isLoading}
  error={apiError}
/>
          </div>

          <div className="row g-2 mt-3">
  <div className="col-12 col-xl-6">
    <ProductionBarChart
      data={hourlyProductionData}
      isLoading={isLoading}
      error={apiError}
      shiftLabel={globalShift ? (shiftOptions.find((s) => String(s.value) === String(globalShift))?.label || `Shift ${globalShift}`) : "Current Shift"}
    />
  </div>

  <div className="col-12 col-xl-6">
    <ModelProductionPareto
      data={modelProductionSummary}
      isLoading={isLoading}
      error={apiError}
      shiftLabel={globalShift ? (shiftOptions.find((s) => String(s.value) === String(globalShift))?.label || `Shift ${globalShift}`) : "Current Shift"}
    />
  </div>
</div>

          <div className="mt-3">
           <EngineRecordsTable
  engineRows={engineSummaries}
  shifts={shifts}
  currentShiftValue={currentShiftValue}
  isLoading={processRecordsLoading}
  error={processRecordsError}
  shiftFilter={tableShiftFilter}
  onShiftFilterChange={setTableShiftFilter}
  isDifferentBoltLimitStage={
    isDifferentBoltLimitStage
  }
/>
          </div>
        </div>
      </div>
    );
  };

  export default StageDashboard;