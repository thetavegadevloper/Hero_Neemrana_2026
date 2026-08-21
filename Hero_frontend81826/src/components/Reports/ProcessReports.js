

// import { useState, useMemo } from "react";
// import axios from "axios";
// import { RotateCcw, Eye, Download } from "lucide-react";
// import { useQuery, keepPreviousData } from "@tanstack/react-query";
// import API_BASE_URL from "../../config";

// const ENGINE_PROCESS_RESULT_API = `${API_BASE_URL}/api/process-results/line/engine`;
// const ENGINE_STAGE_MASTER_API = `${API_BASE_URL}/api/process-results/stages/line/engine`;
// const MODEL_MASTER_API = `${API_BASE_URL}/api/models`;

// const ProcessResultReport = () => {
//   const allowedStageTypes = ["TIGHTENING", "LEAK_TEST", "OIL_FILL"];

//   const [filters, setFilters] = useState({
//     vin: "",
//     modelCode: "",
//     stageName: "",
//     result: "",
//     line_status: "",
//     startDate: "",
//     endDate: "",
//   });

//   const [page, setPage] = useState(1);
//   const [pageSize] = useState(50);

//   const updateFilters = (patch) => {
//     setFilters((prev) => ({ ...prev, ...patch }));
//     setPage(1);
//   };

//   const [viewRecord, setViewRecord] = useState(null);
//   const [limits, setLimits] = useState({ lsl: "-", usl: "-" });

//   const getStartDateTime = (date) => {
//     if (!date) return "";
//     return `${date} 00:00:00`;
//   };

//   const getEndDateTime = (date) => {
//     if (!date) return "";
//     return `${date} 23:59:59.999`;
//   };

//   const formatDateTime = (dateValue) => {
//     if (!dateValue) return "-";
//     const date = new Date(dateValue);
//     if (Number.isNaN(date.getTime())) return "-";
//     return date.toLocaleString();
//   };

//   const sanitizeFileNamePart = (value) => {
//     return String(value || "")
//       .trim()
//       .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
//       .replace(/\s+/g, "_");
//   };

//   const safeArray = (value) => {
//     if (!value) return [];
//     return Array.isArray(value) ? value : [value];
//   };

//   const getPayloadObject = (payload) => {
//     if (!payload) return {};

//     if (typeof payload === "string") {
//       try {
//         return JSON.parse(payload);
//       } catch {
//         return {};
//       }
//     }

//     return typeof payload === "object" ? payload : {};
//   };

//   const getRawAttemptsFromPayload = (payload) => {
//     if (!payload) return [];

//     let parsedPayload = payload;

//     if (typeof payload === "string") {
//       try {
//         parsedPayload = JSON.parse(payload);
//       } catch (error) {
//         console.error("Invalid JSON payload:", error);
//         return [];
//       }
//     }

//     if (Array.isArray(parsedPayload)) return parsedPayload;
//     if (Array.isArray(parsedPayload.attempts)) return parsedPayload.attempts;
//     if (typeof parsedPayload === "object") return [parsedPayload];

//     return [];
//   };

//   const getAttemptTimeGroupKey = (attempt) => {
//     const time = attempt?.timestamp || attempt?.created_at || attempt?.event_ts;

//     if (!time) return "no-time";

//     const date = new Date(time);
//     if (Number.isNaN(date.getTime())) return String(time);

//     return date.toISOString().slice(0, 16);
//   };

//   const getAttemptGroupKey = (attempt) => {
//     return [
//       attempt?.attempt_group_id ||
//         attempt?.cycle_id ||
//         attempt?.transaction_id ||
//         "",
//       attempt?.stage_no || attempt?.stage_id || "",
//       attempt?.stage_name || attempt?.stage_code || "",
//       getAttemptType(attempt),
//       attempt?.program_name || attempt?.program_no || attempt?.program_id || "",
//       getAttemptTimeGroupKey(attempt),
//     ].join("|");
//   };

//   const getGroupedBoltResult = (bolts, fallbackStatus) => {
//     const statuses = bolts.map((b) => String(b?.status || "").toUpperCase());

//     if (statuses.some((s) => s === "NOK" || s === "FAIL" || s === "NG")) {
//       return "NOK";
//     }

//     if (
//       statuses.length > 0 &&
//       statuses.every((s) => s === "OK" || s === "PASS")
//     ) {
//       return "OK";
//     }

//     return fallbackStatus || "-";
//   };

//   const getAttemptsFromPayload = (payload) => {
//     const rawAttempts = getRawAttemptsFromPayload(payload);

//     if (rawAttempts.length <= 1) return rawAttempts;

//     const normalizedAttempts = [];
//     const activeGroups = new Map();

//     const flushGroup = (key) => {
//       const group = activeGroups.get(key);
//       if (!group) return;

//       if (group.bolts.length > 1) {
//         const groupResult = getGroupedBoltResult(
//           group.bolts,
//           getAttemptStatus(group.base),
//         );

//         normalizedAttempts.push({
//           ...group.base,
//           _grouped_from_bolt_rows: true,
//           attempt_no: normalizedAttempts.length + 1,
//           status: groupResult,
//           result: groupResult,
//           attempt_result: groupResult,
//           bolts: [...group.bolts].sort((a, b) => {
//             const aNo = Number(a.boltNo);
//             const bNo = Number(b.boltNo);

//             if (Number.isNaN(aNo) || Number.isNaN(bNo)) {
//               return String(a.boltNo).localeCompare(String(b.boltNo));
//             }

//             return aNo - bNo;
//           }),
//         });
//       } else {
//         normalizedAttempts.push(group.base);
//       }

//       activeGroups.delete(key);
//     };

//     const flushAllGroups = () => {
//       Array.from(activeGroups.keys()).forEach(flushGroup);
//     };

//     rawAttempts.forEach((attempt, index) => {
//       const boltEntries = getBoltEntries(attempt);

//       const canGroupAsBoltRow =
//         isTorqueAttempt(attempt) && boltEntries.length === 1;

//       if (!canGroupAsBoltRow) {
//         flushAllGroups();
//         normalizedAttempts.push(attempt);
//         return;
//       }

//       const bolt = boltEntries[0];
//       const key = getAttemptGroupKey(attempt);
//       const boltNoKey = String(bolt?.boltNo ?? index + 1);

//       let group = activeGroups.get(key);

//       if (group && group.boltNoSet.has(boltNoKey)) {
//         flushGroup(key);
//         group = null;
//       }

//       if (!group) {
//         group = {
//           base: attempt,
//           bolts: [],
//           boltNoSet: new Set(),
//         };

//         activeGroups.set(key, group);
//       }

//       group.bolts.push({
//         ...bolt,
//         boltNo: bolt?.boltNo ?? group.bolts.length + 1,
//       });

//       group.boltNoSet.add(boltNoKey);
//     });

//     flushAllGroups();

//     return normalizedAttempts.map((attempt, index) => {
//       if (attempt?._grouped_from_bolt_rows) {
//         return {
//           ...attempt,
//           attempt_no: index + 1,
//         };
//       }

//       return attempt;
//     });
//   };

//   const getStageDisplay = (row) => {
//     const payload = getPayloadObject(row?.value_payload);
//     const attempts = getAttemptsFromPayload(row?.value_payload);
//     const attempt = attempts?.[0] || {};

//     return {
//       stageNo:
//         row?.stage_no ||
//         payload?.stage_no ||
//         attempt?.stage_no ||
//         row?.seq_no ||
//         "-",

//       stageName:
//         row?.stage_name ||
//         payload?.stage_name ||
//         attempt?.stage_name ||
//         row?.stage_code ||
//         payload?.stage_code ||
//         attempt?.stage_code ||
//         "-",

//       stageType:
//         row?.stage_type ||
//         payload?.stage_type ||
//         payload?.process_type ||
//         attempt?.stage_type ||
//         attempt?.process_type ||
//         "",
//     };
//   };

//   const getReworkAttemptsFromPayload = (payload) => {
//     const parsedPayload = getPayloadObject(payload);

//     if (
//       Array.isArray(parsedPayload?.rework_attempts) &&
//       parsedPayload.rework_attempts.length > 0
//     ) {
//       return parsedPayload.rework_attempts;
//     }

//     if (
//       parsedPayload?.is_reworked ||
//       parsedPayload?.rework ||
//       Number(parsedPayload?.rework_count || 0) > 0 ||
//       parsedPayload?.last_rework_values ||
//       parsedPayload?.current_values ||
//       parsedPayload?.entered_values
//     ) {
//       return [
//         {
//           type: parsedPayload?.rework_type || "REWORK",
//           reason: parsedPayload?.remark || "REWORK",
//           result: parsedPayload?.last_result || parsedPayload?.result || "-",
//           stage_no: parsedPayload?.stage_no,
//           stage_name: parsedPayload?.stage_name,
//           process_type: parsedPayload?.process_type,
//           operation_type: parsedPayload?.operation_type,
//           timestamp:
//             parsedPayload?.last_rework_at ||
//             parsedPayload?.reworked_at ||
//             parsedPayload?.saved_at ||
//             parsedPayload?.completed_at,
//           previous_values:
//             parsedPayload?.previous_values ||
//             parsedPayload?.original_values ||
//             [],
//           new_values:
//             parsedPayload?.last_rework_values ||
//             parsedPayload?.current_values ||
//             parsedPayload?.entered_values ||
//             [],
//           validation_errors: parsedPayload?.validation_errors || [],
//         },
//       ];
//     }

//     return [];
//   };

//   const isPayloadReworked = (payload) => {
//     const parsedPayload = getPayloadObject(payload);
//     const reworks = getReworkAttemptsFromPayload(payload);

//     return Boolean(
//       parsedPayload?.is_reworked ||
//       parsedPayload?.rework ||
//       Number(parsedPayload?.rework_count || 0) > 0 ||
//       reworks.length > 0,
//     );
//   };

//   const getReworkCount = (payload) => {
//     const parsedPayload = getPayloadObject(payload);
//     const reworks = getReworkAttemptsFromPayload(payload);

//     return Number(parsedPayload?.rework_count || reworks.length || 0);
//   };

//   const getReworkNewValues = (rework, payload) => {
//     const parsedPayload = getPayloadObject(payload);

//     return safeArray(
//       rework?.new_values ||
//         rework?.current_values ||
//         rework?.entered_values ||
//         rework?.last_rework_values ||
//         parsedPayload?.last_rework_values ||
//         parsedPayload?.current_values ||
//         parsedPayload?.entered_values ||
//         [],
//     );
//   };

//   const getReworkPreviousValues = (rework, payload) => {
//     const parsedPayload = getPayloadObject(payload);

//     return safeArray(
//       rework?.previous_values ||
//         parsedPayload?.previous_values ||
//         parsedPayload?.original_values ||
//         parsedPayload?.attempts ||
//         [],
//     );
//   };

//   const flattenReworkValueRows = (values, parent = {}) => {
//     const rows = [];

//     safeArray(values).forEach((item, itemIndex) => {
//       if (!item) return;

//       const boltEntries = getBoltEntries(item);

//       if (boltEntries.length > 0) {
//         boltEntries.forEach((bolt, boltIndex) => {
//           rows.push({
//             ...item,
//             ...bolt,
//             index: rows.length + 1,
//             attempt_no: item?.attempt_no || itemIndex + 1,
//             bolt_no: bolt?.boltNo ?? boltIndex + 1,
//             boltNo: bolt?.boltNo ?? boltIndex + 1,
//             torque: bolt?.torque ?? "-",
//             angle: bolt?.angle ?? "-",
//             status:
//               bolt?.status || item?.attempt_result || parent?.result || "-",
//             result:
//               bolt?.status || item?.attempt_result || parent?.result || "-",
//             process_type:
//               item?.process_type ||
//               parent?.process_type ||
//               parent?.operation_type ||
//               "-",
//             timestamp:
//               item?.timestamp ||
//               parent?.timestamp ||
//               parent?.last_rework_at ||
//               null,
//             lsl: bolt?.lsl ?? item?.lsl ?? parent?.lsl ?? "-",
//             usl: bolt?.usl ?? item?.usl ?? parent?.usl ?? "-",
//           });
//         });

//         return;
//       }

//       rows.push({
//         ...item,
//         index: rows.length + 1,
//         attempt_no: item?.attempt_no || itemIndex + 1,
//         process_type:
//           item?.process_type ||
//           parent?.process_type ||
//           parent?.operation_type ||
//           "-",
//         timestamp:
//           item?.timestamp ||
//           parent?.timestamp ||
//           parent?.last_rework_at ||
//           null,
//         status:
//           item?.status ||
//           item?.result ||
//           item?.attempt_result ||
//           parent?.result ||
//           "-",
//       });
//     });

//     return rows;
//   };

//   const getValueType = (item) => {
//     return (
//       item?.process_type ||
//       item?.tool_type ||
//       item?.type ||
//       item?.measurement_name ||
//       item?.parameter_name ||
//       "-"
//     );
//   };

//   const getValueNumber = (item) => {
//     return (
//       item?.value ??
//       item?.leak_value ??
//       item?.oil_level_value ??
//       item?.oil_value ??
//       item?.torque ??
//       item?.torque_value ??
//       item?.measurement_value ??
//       "-"
//     );
//   };

//   const getValueStatus = (item) => {
//     return (
//       item?.result ||
//       item?.status ||
//       item?.attempt_result ||
//       item?.leak_status ||
//       item?.oil_status ||
//       item?.bolt_status ||
//       "-"
//     );
//   };

//   const getValueTime = (item) => {
//     return item?.timestamp || item?.created_at || item?.event_ts || null;
//   };

//   const getInterlockStatus = (row) => {
//     const payload = getPayloadObject(row.value_payload);
//     return payload?.interlock || row.line_status || "-";
//   };

//   const getBadgeClass = (status) => {
//     const value = String(status || "").toUpperCase();

//     if (value === "OK" || value === "PASS") return "bg-success";
//     if (value === "NOK" || value === "FAIL" || value === "NG") {
//       return "bg-danger";
//     }

//     return "bg-secondary";
//   };

//   const getAttemptType = (attempt) => {
//     return String(
//       attempt?.process_type || attempt?.stage_type || "",
//     ).toUpperCase();
//   };

//   const getAttemptStatus = (attempt) => {
//     return (
//       attempt?.attempt_result ||
//       attempt?.leak_status ||
//       attempt?.oil_status ||
//       attempt?.status ||
//       attempt?.result ||
//       "-"
//     );
//   };

//   const isValidValue = (value) => {
//     return (
//       value !== undefined && value !== null && value !== "" && value !== "-"
//     );
//   };

//   const pickFirstValid = (...values) => {
//     const found = values.find(isValidValue);
//     return found ?? "-";
//   };

//   const findDeepLimitValue = (source, keys = []) => {
//     if (!source) return "-";

//     if (Array.isArray(source)) {
//       for (const item of source) {
//         const value = findDeepLimitValue(item, keys);
//         if (isValidValue(value)) return value;
//       }
//       return "-";
//     }

//     if (typeof source === "object") {
//       for (const key of keys) {
//         if (isValidValue(source?.[key])) return source[key];
//       }

//       for (const value of Object.values(source)) {
//         const found = findDeepLimitValue(value, keys);
//         if (isValidValue(found)) return found;
//       }
//     }

//     return "-";
//   };

//   const getGbdGbdnBoltLimit = (type, bolt, attempt, row, boltIndex = 0) => {
//     const text = [
//       row?.stage_name,
//       row?.program_name,
//       row?.tool_type,
//       row?.tool_code,
//       attempt?.stage_name,
//       attempt?.program_name,
//       attempt?.program_no,
//       attempt?.process_type,
//     ]
//       .join(" ")
//       .toUpperCase();

//     const boltNo = String(getBoltNo(bolt, boltIndex)).trim();

//     const isGbdGbdn =
//       text.includes("TIGHTENING") &&
//       (text.includes("GBD") || text.includes("GBDN"));

//     if (!isGbdGbdn) return null;

//     if (boltNo === "1") return type === "lsl" ? 60 : 70;
//     if (boltNo === "2") return type === "lsl" ? 130 : 140;

//     return null;
//   };

//   const getDisplayLimit = (type, bolt, attempt, row, boltIndex = 0) => {
//     const hardcodedLimit = getGbdGbdnBoltLimit(
//       type,
//       bolt,
//       attempt,
//       row,
//       boltIndex,
//     );

//     if (hardcodedLimit !== null) return hardcodedLimit;

//     const payload = getPayloadObject(row?.value_payload);

//     const keys =
//       type === "lsl"
//         ? ["lsl", "LSL", "lower_limit", "lowerLimit", "min_value", "minValue"]
//         : ["usl", "USL", "upper_limit", "upperLimit", "max_value", "maxValue"];

//     return pickFirstValid(
//       bolt?.[type],
//       bolt?.[type?.toUpperCase?.()],
//       attempt?.[type],
//       attempt?.[type?.toUpperCase?.()],
//       payload?.[type],
//       payload?.[type?.toUpperCase?.()],
//       row?.[type],
//       row?.[type?.toUpperCase?.()],
//       limits?.[type],
//       findDeepLimitValue(payload, keys),
//     );
//   };

//   const getMeasurementData = (attempt) => {
//     const type = getAttemptType(attempt);

//     if (type === "LEAK_TEST") {
//       return {
//         processType: "LEAK_TEST",
//         measurement: "Leak Value",
//         value: attempt?.leak_value ?? attempt?.value ?? "-",
//         statusType: "Leak Status",
//         status: attempt?.leak_status ?? attempt?.attempt_result ?? "-",
//       };
//     }

//     if (type === "OIL_FILL") {
//       return {
//         processType: "OIL_FILL",
//         measurement: "Oil Level",
//         value:
//           attempt?.oil_level_value ??
//           attempt?.oil_value ??
//           attempt?.value ??
//           "-",
//         statusType: "Oil Status",
//         status: attempt?.oil_status ?? attempt?.attempt_result ?? "-",
//       };
//     }

//     return {
//       processType: attempt?.process_type || "MEASUREMENT",
//       measurement:
//         attempt?.measurement_name ||
//         attempt?.parameter_name ||
//         attempt?.process_type ||
//         "Value",
//       value:
//         attempt?.value ??
//         attempt?.measurement_value ??
//         attempt?.leak_value ??
//         attempt?.oil_level_value ??
//         "-",
//       statusType: "Status",
//       status: getAttemptStatus(attempt),
//     };
//   };

//   const getBoltNo = (item, index = 0) => {
//     return (
//       item?.bolt_no ??
//       item?.boltNo ??
//       item?.bolt ??
//       item?.bolt_number ??
//       item?.boltNumber ??
//       item?.index ??
//       index + 1
//     );
//   };

//   const getBoltTypeText = (item, index = 0) => {
//     return (
//       item?.bolt_type ||
//       item?.boltType ||
//       item?.bolt_name ||
//       item?.boltName ||
//       item?.bolt_label ||
//       item?.boltLabel ||
//       item?.parameter_name ||
//       item?.measurement_name ||
//       `Bolt ${getBoltNo(item, index)}`
//     );
//   };

//   const getAngleValue = (item) => {
//     return item?.angle ?? item?.angle_value ?? item?.angleValue ?? "-";
//   };

//   const isTorqueAttempt = (attempt) => {
//     const type = getAttemptType(attempt);

//     if (type === "DC_TOOL" || type === "TORQUE" || type === "TIGHTENING") {
//       return true;
//     }

//     if (Array.isArray(attempt?.bolts) && attempt.bolts.length > 0) {
//       return true;
//     }

//     if (
//       attempt?.bolts &&
//       !Array.isArray(attempt.bolts) &&
//       typeof attempt.bolts === "object" &&
//       Object.keys(attempt.bolts).length > 0
//     ) {
//       return true;
//     }

//     const hasDirectBoltData =
//       attempt?.bolt_no !== undefined ||
//       attempt?.boltNo !== undefined ||
//       attempt?.bolt !== undefined ||
//       attempt?.torque !== undefined ||
//       attempt?.torque_value !== undefined ||
//       attempt?.angle !== undefined ||
//       attempt?.angle_value !== undefined;

//     return hasDirectBoltData;
//   };

//   const getBoltEntries = (attempt) => {
//     const mapBolt = (bolt, index, boltNoOverride = null) => ({
//       boltNo: boltNoOverride ?? getBoltNo(bolt, index),
//       boltType: getBoltTypeText(bolt, index),
//       torque: bolt?.torque ?? bolt?.torque_value ?? bolt?.value ?? "-",
//       angle: getAngleValue(bolt),
//       status: bolt?.status || bolt?.result || bolt?.bolt_status || "-",
//       lsl: bolt?.lsl ?? attempt?.lsl ?? "-",
//       usl: bolt?.usl ?? attempt?.usl ?? "-",
//     });

//     const boltsArray = Array.isArray(attempt?.bolts) ? attempt.bolts : [];

//     if (boltsArray.length > 0) {
//       return boltsArray.map((bolt, index) => mapBolt(bolt, index));
//     }

//     const boltsObject =
//       attempt?.bolts &&
//       !Array.isArray(attempt.bolts) &&
//       typeof attempt.bolts === "object"
//         ? attempt.bolts
//         : null;

//     if (boltsObject && Object.keys(boltsObject).length > 0) {
//       return Object.entries(boltsObject).map(([boltNo, bolt], index) =>
//         mapBolt(bolt, index, boltNo),
//       );
//     }

//     const hasDirectBoltData =
//       attempt?.bolt_no !== undefined ||
//       attempt?.boltNo !== undefined ||
//       attempt?.bolt !== undefined ||
//       attempt?.torque !== undefined ||
//       attempt?.torque_value !== undefined ||
//       attempt?.angle !== undefined ||
//       attempt?.angle_value !== undefined;

//     if (hasDirectBoltData) {
//       return [mapBolt(attempt, 0)];
//     }

//     return [];
//   };

//   const getExportFileName = () => {
//     const parts = ["Engine_Line_Process_Result_Report"];

//     if (filters.stageName) {
//       parts.push(sanitizeFileNamePart(filters.stageName));
//     }

//     if (filters.vin) {
//       parts.push(`VIN_${sanitizeFileNamePart(filters.vin)}`);
//     }

//     if (filters.modelCode) {
//       parts.push(`Model_${sanitizeFileNamePart(filters.modelCode)}`);
//     }

//     if (filters.result) {
//       parts.push(sanitizeFileNamePart(filters.result));
//     }

//     if (filters.line_status) {
//       parts.push(sanitizeFileNamePart(filters.line_status));
//     }

//     if (filters.startDate && filters.endDate) {
//       parts.push(`${filters.startDate}_to_${filters.endDate}`);
//     } else if (filters.startDate) {
//       parts.push(`from_${filters.startDate}`);
//     } else if (filters.endDate) {
//       parts.push(`upto_${filters.endDate}`);
//     } else {
//       parts.push(new Date().toISOString().slice(0, 10));
//     }

//     parts.push(`page${page}`);

//     return `${parts.filter(Boolean).join("_")}.csv`;
//   };

//   const convertToCSV = (rows) => {
//     if (!rows.length) return "";

//     const headers = Array.from(
//       rows.reduce((set, row) => {
//         Object.keys(row).forEach((key) => set.add(key));
//         return set;
//       }, new Set()),
//     );

//     const escapeCSVValue = (value) => {
//       if (value === null || value === undefined) return '""';
//       return `"${String(value).replace(/"/g, '""')}"`;
//     };

//     const csvRows = [
//       headers.map(escapeCSVValue).join(","),
//       ...rows.map((row) =>
//         headers.map((header) => escapeCSVValue(row[header])).join(","),
//       ),
//     ];

//     return csvRows.join("\n");
//   };

//   const renderReworkValueTable = (title, values, emptyText) => {
//     return (
//       <div className="mb-3">
//         <div className="fw-semibold mb-2">{title}</div>

//         {!values.length ? (
//           <div className="text-muted small border rounded-3 p-3 bg-white">
//             {emptyText}
//           </div>
//         ) : (
//           <div className="table-responsive">
//             <table className="table table-bordered table-sm mb-0 bg-white">
//               <thead>
//                 <tr>
//                   <th>#</th>
//                   <th>Type / Tool</th>
//                   <th>Program</th>
//                   <th>Value</th>
//                   <th>LSL</th>
//                   <th>USL</th>
//                   <th>Unit</th>
//                   <th>Status</th>
//                   <th>Time</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {values.map((item, index) => {
//                   const status = getValueStatus(item);

//                   return (
//                     <tr key={index}>
//                       <td>{item?.index || item?.attempt_no || index + 1}</td>

//                       <td>
//                         {getValueType(item)}
//                         {item?.tool_code ? ` - ${item.tool_code}` : ""}
//                       </td>

//                       <td>
//                         {item?.program_name ||
//                           item?.program_no ||
//                           item?.program_id ||
//                           "-"}
//                       </td>

//                       <td>{getValueNumber(item)}</td>
//                       <td>{item?.lsl ?? "-"}</td>
//                       <td>{item?.usl ?? "-"}</td>
//                       <td>{item?.unit || "-"}</td>

//                       <td>
//                         <span className={`badge ${getBadgeClass(status)}`}>
//                           {status}
//                         </span>
//                       </td>

//                       <td>{formatDateTime(getValueTime(item))}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>
//     );
//   };

//   const getReworkProcessType = (rework, values = [], viewRecord = null) => {
//     const stageInfo = viewRecord ? getStageDisplay(viewRecord) : {};
//     const firstValue = values?.[0] || {};

//     const text = [
//       rework?.process_type,
//       rework?.operation_type,
//       rework?.stage_type,
//       rework?.stage_name,
//       firstValue?.process_type,
//       firstValue?.operation_type,
//       firstValue?.stage_type,
//       firstValue?.type,
//       firstValue?.measurement_name,
//       firstValue?.parameter_name,
//       viewRecord?.stage_type,
//       viewRecord?.stage_name,
//       stageInfo?.stageType,
//       stageInfo?.stageName,
//     ]
//       .filter(Boolean)
//       .join(" ")
//       .toUpperCase();

//     const hasOilValue = values.some((item) => {
//       return (
//         item?.oil_level_value !== undefined || item?.oil_value !== undefined
//       );
//     });

//     const hasLeakValue = values.some((item) => {
//       return item?.leak_value !== undefined;
//     });

//     if (text.includes("OIL") || hasOilValue) return "OIL_FILL";
//     if (text.includes("LEAK") || hasLeakValue) return "LEAK_TEST";

//     return (
//       rework?.process_type ||
//       rework?.operation_type ||
//       firstValue?.process_type ||
//       firstValue?.type ||
//       "-"
//     );
//   };

//   const renderReworkMeasurementValueTable = (
//     title,
//     values,
//     emptyText,
//     rework,
//     viewRecord,
//   ) => {
//     const processType = getReworkProcessType(rework, values, viewRecord);

//     const valueLabel =
//       processType === "LEAK_TEST"
//         ? "Leak Value"
//         : processType === "OIL_FILL"
//           ? "Oil Level"
//           : "Value";

//     return (
//       <div className="mb-3">
//         <div className="fw-semibold mb-2">{title}</div>

//         <table className="table table-bordered table-sm mb-0 bg-white align-middle">
//           <thead>
//             <tr>
//               <th>Process Type</th>
//               <th>Program</th>
//               <th>LSL</th>
//               <th>USL</th>
//               <th>{valueLabel}</th>
//               <th>Status</th>
//               <th>Attempt Status</th>
//               <th>Time</th>
//             </tr>
//           </thead>

//           <tbody>
//             {values.length > 0 ? (
//               values.map((item, valueIndex) => {
//                 const status = getValueStatus(item);

//                 const lslValue =
//                   item?.lsl ??
//                   rework?.lsl ??
//                   viewRecord?.lsl ??
//                   limits.lsl ??
//                   "-";

//                 const uslValue =
//                   item?.usl ??
//                   rework?.usl ??
//                   viewRecord?.usl ??
//                   limits.usl ??
//                   "-";

//                 const programValue =
//                   item?.program_name ||
//                   item?.program_no ||
//                   item?.program_id ||
//                   rework?.program_name ||
//                   rework?.program_no ||
//                   viewRecord?.program_name ||
//                   "-";

//                 const value =
//                   processType === "LEAK_TEST"
//                     ? (item?.leak_value ?? item?.value ?? getValueNumber(item))
//                     : processType === "OIL_FILL"
//                       ? (item?.oil_level_value ??
//                         item?.oil_value ??
//                         item?.value ??
//                         getValueNumber(item))
//                       : getValueNumber(item);

//                 const timeValue =
//                   item?.timestamp ||
//                   item?.created_at ||
//                   item?.event_ts ||
//                   rework?.timestamp ||
//                   viewRecord?.created_at;

//                 const attemptStatus =
//                   item?.attempt_result ||
//                   item?.leak_status ||
//                   item?.oil_status ||
//                   rework?.result ||
//                   status;

//                 return (
//                   <tr key={valueIndex}>
//                     <td>{processType}</td>
//                     <td>{programValue}</td>
//                     <td>{lslValue}</td>
//                     <td>{uslValue}</td>
//                     <td>{value}</td>

//                     <td>
//                       <span className={`badge ${getBadgeClass(status)}`}>
//                         {status}
//                       </span>
//                     </td>

//                     <td>
//                       <span className={`badge ${getBadgeClass(attemptStatus)}`}>
//                         {attemptStatus}
//                       </span>
//                     </td>

//                     <td>{formatDateTime(timeValue)}</td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan="8" className="text-center text-muted">
//                   {emptyText}
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   const renderReworkBoltValueTable = (
//     title,
//     values,
//     emptyText,
//     rework,
//     viewRecord,
//   ) => {
//     return (
//       <div className="mb-3">
//         <div className="fw-semibold mb-2">{title}</div>

//         <table className="table table-bordered table-sm mb-0 bg-white align-middle">
//           <thead>
//             <tr>
//               <th>Bolt No</th>
//               <th>LSL</th>
//               <th>USL</th>
//               <th>Torque</th>
//               <th>Angle</th>
//               <th>Status</th>
//               <th>Time</th>
//             </tr>
//           </thead>

//           <tbody>
//             {values.length > 0 ? (
//               values.map((item, valueIndex) => {
//                 const status = getValueStatus(item);

//                 return (
//                   <tr key={valueIndex}>
//                     <td>
//                       {item?.bolt_no ||
//                         item?.boltNo ||
//                         item?.bolt ||
//                         getBoltNo(item, valueIndex)}
//                     </td>

//                     <td>
//                       {getDisplayLimit(
//                         "lsl",
//                         item,
//                         rework,
//                         viewRecord,
//                         valueIndex,
//                       )}
//                     </td>

//                     <td>
//                       {getDisplayLimit(
//                         "usl",
//                         item,
//                         rework,
//                         viewRecord,
//                         valueIndex,
//                       )}
//                     </td>

//                     <td>{getValueNumber(item)}</td>

//                     <td>{getAngleValue(item)}</td>

//                     <td>
//                       <span className={`badge ${getBadgeClass(status)}`}>
//                         {status}
//                       </span>
//                     </td>

//                     <td>{formatDateTime(getValueTime(item))}</td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan="10" className="text-center text-muted">
//                   {emptyText}
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   const { data: queryResult, isLoading, isFetching } = useQuery({
//     queryKey: [
//       "engineProcessResults",
//       filters.startDate,
//       filters.endDate,
//       filters.stageName,
//       filters.vin,
//       filters.modelCode,
//       filters.result,
//       filters.line_status,
//       page,
//       pageSize,
//     ],

//     queryFn: async () => {
//       const params = new URLSearchParams();

//       if (filters.startDate && filters.endDate) {
//         params.append("startDate", getStartDateTime(filters.startDate));
//         params.append("endDate", getEndDateTime(filters.endDate));
//       }

//       if (filters.stageName) {
//         params.append("stage_name", filters.stageName);
//       }

//       if (filters.vin && filters.vin.trim()) {
//         params.append("vin_no", filters.vin.trim());
//       }

//       if (filters.modelCode) {
//         params.append("model_code", filters.modelCode);
//       }

//       if (filters.result) {
//         params.append("result", filters.result);
//       }

//       if (filters.line_status) {
//         params.append("line_status", filters.line_status);
//       }

//       params.append("page", page);
//       params.append("pageSize", pageSize);

//       const queryString = params.toString();

//       const url = queryString
//         ? `${ENGINE_PROCESS_RESULT_API}?${queryString}`
//         : ENGINE_PROCESS_RESULT_API;

//       console.log("Engine Process Result API URL:", url);

//       const res = await axios.get(url);

//       if (Array.isArray(res.data)) {
//         return { rows: res.data, pagination: null };
//       }

//       return {
//         rows: res.data?.data || [],
//         pagination: res.data?.pagination || null,
//       };
//     },
//     placeholderData: keepPreviousData,
//   });

//   const processResults = queryResult?.rows ?? [];
//   const paginationInfo = queryResult?.pagination;

//   const { data: allStages = [], isLoading: isStagesLoading } = useQuery({
//     queryKey: ["engineAllStages"],
//     queryFn: async () => {
//       const res = await axios.get(ENGINE_STAGE_MASTER_API);
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   const { data: modelMasterRows = [], isLoading: isModelsLoading } = useQuery({
//     queryKey: ["modelMasterForProcessReport"],

//     queryFn: async () => {
//       const res = await axios.get(MODEL_MASTER_API);

//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },

//     staleTime: 5 * 60 * 1000,
//   });

//   const modelOptions = useMemo(() => {
//     const map = new Map();

//     modelMasterRows.forEach((model) => {
//       if (!model?.model_code) return;

//       if (model.is_active !== undefined && model.is_active !== true) {
//         return;
//       }

//       if (!map.has(model.model_code)) {
//         map.set(model.model_code, {
//           model_id: model.model_id || model.id,
//           model_code: model.model_code,
//           model_name: model.model_name || model.model_code,
//         });
//       }
//     });

//     return Array.from(map.values()).sort((a, b) =>
//       String(a.model_name).localeCompare(String(b.model_name)),
//     );
//   }, [modelMasterRows]);

//   const stageOptions = useMemo(() => {
//     const map = new Map();

//     allStages.forEach((stage) => {
//       const stageType = String(stage.stage_type || "").toUpperCase();

//       if (stageType && !allowedStageTypes.includes(stageType)) return;
//       if (!stage.stage_name || stage.stage_name === "-") return;

//       const key = stage.stage_id || `${stage.stage_no}-${stage.stage_name}`;

//       if (!map.has(key)) {
//         map.set(key, {
//           stage_id: stage.stage_id,
//           stage_no: stage.stage_no,
//           stage_code: stage.stage_code,
//           stage_name: stage.stage_name,
//           stage_type: stageType,
//         });
//       }
//     });

//     return Array.from(map.values()).sort(
//       (a, b) => Number(a.stage_no || 0) - Number(b.stage_no || 0),
//     );
//   }, [allStages]);

//   const filteredData = useMemo(() => {
//     return processResults.filter((row) => {
//       const stageInfo = getStageDisplay(row);

//       const vinMatch = filters.vin
//         ? row.vin_no?.toLowerCase().includes(filters.vin.toLowerCase())
//         : true;

//       const modelMatch = filters.modelCode
//         ? String(row.model_code) === String(filters.modelCode)
//         : true;

//       const stageMatch = filters.stageName
//         ? stageInfo.stageName === filters.stageName
//         : true;

//       const resultMatch = filters.result ? row.result === filters.result : true;

//       const rowStatus = String(row.line_status || "").toUpperCase();
//       const selectedStatus = String(filters.line_status || "").toUpperCase();

//       const lineStatusMatch = selectedStatus
//         ? rowStatus === selectedStatus ||
//           (selectedStatus === "INTERLOCK" && rowStatus === "INTERLOCKED") ||
//           (selectedStatus === "BYPASS" && rowStatus === "BYPASSED")
//         : true;

//       return (
//         vinMatch && modelMatch && stageMatch && resultMatch && lineStatusMatch
//       );
//     });
//   }, [processResults, filters]);

//   const getMaxBoltCount = () => {
//     let maxCount = 0;

//     filteredData.forEach((row) => {
//       const attempts = getAttemptsFromPayload(row.value_payload);

//       attempts.forEach((attempt) => {
//         const boltEntries = getBoltEntries(attempt);
//         if (boltEntries.length > maxCount) {
//           maxCount = boltEntries.length;
//         }
//       });
//     });

//     return maxCount;
//   };

//   const buildDetailedExportRows = () => {
//     const rows = [];
//     const maxBoltCount = getMaxBoltCount();

//     filteredData.forEach((row, rowIndex) => {
//       const attempts = getAttemptsFromPayload(row.value_payload);
//       const reworkAttempts = getReworkAttemptsFromPayload(row.value_payload);
//       const reworkCount = getReworkCount(row.value_payload);

//       const stageInfo = getStageDisplay(row);
//       const baseStageNo = stageInfo.stageNo;
//       const baseStageName = stageInfo.stageName;

//       if (!attempts.length) {
//         const emptyBoltColumns = {};

//         for (let i = 1; i <= maxBoltCount; i++) {
//           emptyBoltColumns[`Bolt ${i}`] = "-";
//           emptyBoltColumns[`Torque ${i}`] = "-";
//           emptyBoltColumns[`Angle ${i}`] = "-";
//           emptyBoltColumns[`Status ${i}`] = "-";
//         }

//         rows.push({
//           "Sr No.": rowIndex + 1,
//           "Line Name": row.line_name || "-",
//           "Model Name": row.model_name || "-",
//           "Engine No": row.vin_no || "-",
//           "Stage No": baseStageNo,
//           "Stage Name": baseStageName,
//           "Program Name": row.program_name || "-",
//           Tool: row.tool_type || row.tool_code || "-",
//           Result: row.result || "-",
//           "Line Status": row.line_status || "-",
//           Shift: row.shift_no || "-",
//           "Attempt Count": 0,
//           "Is Reworked": reworkAttempts.length ? "YES" : "NO",
//           "Rework Count": reworkCount,
//           "Created At": formatDateTime(row.created_at),
//           "Attempt No": "-",
//           "Attempt Time": "-",
//           "Attempt Result": "-",
//           "Process Type": "-",
//           Measurement: "-",
//           Value: "-",
//           "Status Type": "-",
//           Status: "-",
//           LSL: row.lsl ?? "-",
//           USL: row.usl ?? "-",
//           ...emptyBoltColumns,
//         });
//       }

//       attempts.forEach((attempt, attemptIndex) => {
//         const attemptStatus = getAttemptStatus(attempt);
//         const processType = getAttemptType(attempt);
//         const measurementData = getMeasurementData(attempt);
//         const boltEntries = getBoltEntries(attempt);

//         const boltColumns = {};

//         for (let i = 1; i <= maxBoltCount; i++) {
//           const bolt = boltEntries[i - 1];

//           boltColumns[`Bolt ${i}`] = bolt?.boltNo ?? "-";
//           boltColumns[`Torque ${i}`] = bolt?.torque ?? "-";
//           boltColumns[`Angle ${i}`] = bolt?.angle ?? "-";
//           boltColumns[`Status ${i}`] = bolt?.status ?? "-";
//         }

//         rows.push({
//           "Sr No.": rowIndex + 1,
//           "Line Name": row.line_name || "-",
//           "Model Name": row.model_name || "-",
//           "Engine No": row.vin_no || "-",
//           "Stage No": attempt?.stage_no || baseStageNo,
//           "Stage Name":
//             attempt?.stage_name || attempt?.stage_code || baseStageName,
//           "Program Name": row.program_name || "-",
//           Tool: row.tool_type || row.tool_code || "-",
//           Result: row.result || "-",
//           "Line Status": row.line_status || "-",
//           Shift: row.shift_no || "-",
//           "Attempt Count": attempts.length,
//           "Is Reworked": reworkAttempts.length ? "YES" : "NO",
//           "Rework Count": reworkCount,
//           "Created At": formatDateTime(row.created_at),
//           "Attempt No": attempt?.attempt_no || attemptIndex + 1,
//           "Attempt Time": formatDateTime(attempt?.timestamp),
//           "Attempt Result": attemptStatus,
//           "Process Type": processType || measurementData.processType,
//           Measurement: boltEntries.length ? "-" : measurementData.measurement,
//           Value: boltEntries.length ? "-" : measurementData.value,
//           "Status Type": boltEntries.length ? "-" : measurementData.statusType,
//           Status: boltEntries.length ? "-" : measurementData.status,
//           LSL: attempt?.lsl ?? row.lsl ?? "-",
//           USL: attempt?.usl ?? row.usl ?? "-",
//           ...boltColumns,
//         });
//       });

//       reworkAttempts.forEach((rework, reworkIndex) => {
//         const previousValues = flattenReworkValueRows(
//           getReworkPreviousValues(rework, row.value_payload),
//           rework,
//         );

//         const newValues = flattenReworkValueRows(
//           getReworkNewValues(rework, row.value_payload),
//           rework,
//         );

//         rows.push({
//           "Sr No.": rowIndex + 1,
//           "Line Name": row.line_name || "-",
//           "Model Name": row.model_name || "-",
//           "Engine No": row.vin_no || "-",
//           "Stage No": rework?.stage_no || baseStageNo,
//           "Stage Name": rework?.stage_name || baseStageName,
//           "Program Name": row.program_name || "-",
//           Tool: row.tool_type || row.tool_code || "-",
//           Result: rework?.result || row.result || "-",
//           "Line Status": row.line_status || "-",
//           Shift: row.shift_no || "-",
//           "Attempt Count": attempts.length,
//           "Is Reworked": "YES",
//           "Rework Count": reworkCount,
//           "Created At": formatDateTime(row.created_at),
//           "Attempt No": `REWORK-${reworkIndex + 1}`,
//           "Attempt Time": formatDateTime(rework?.timestamp),
//           "Attempt Result": rework?.result || "-",
//           "Process Type": rework?.process_type || rework?.operation_type || "-",
//           Measurement: "REWORK",
//           Value: JSON.stringify(newValues),
//           "Status Type": "Rework Status",
//           Status: rework?.result || "-",
//           LSL: "-",
//           USL: "-",
//           "Previous Values": JSON.stringify(previousValues),
//           "New Rework Values": JSON.stringify(newValues),
//           "Rework Reason": rework?.reason || rework?.type || "-",
//         });
//       });
//     });

//     return rows;
//   };

//   const handleExportCSV = () => {
//     if (!filteredData.length) {
//       alert("No data available to export.");
//       return;
//     }

//     const exportRows = buildDetailedExportRows();

//     if (!exportRows.length) {
//       alert("No detailed data available to export.");
//       return;
//     }

//     const csvContent = convertToCSV(exportRows);

//     const blob = new Blob([csvContent], {
//       type: "text/csv;charset=utf-8;",
//     });

//     const url = window.URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.setAttribute("download", getExportFileName());
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     window.URL.revokeObjectURL(url);
//   };

//   const resetFilters = () => {
//     setFilters({
//       vin: "",
//       modelCode: "",
//       stageName: "",
//       result: "",
//       line_status: "",
//       startDate: "",
//       endDate: "",
//     });
//     setPage(1);
//   };

//   return (
//     <div
//       className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
//       style={{ maxHeight: "900px", overflowY: "auto" }}
//     >
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <h4 className="fw-bold mb-1">Engine Line Process Report</h4>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.startDate}
//               onChange={(e) => updateFilters({ startDate: e.target.value })}
//             />

//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.endDate}
//               onChange={(e) => updateFilters({ endDate: e.target.value })}
//             />

//             <input
//               className="form-control"
//               placeholder="Engine No"
//               style={{ width: 120 }}
//               value={filters.vin}
//               onChange={(e) => updateFilters({ vin: e.target.value })}
//             />

//             <select
//               className="form-control"
//               style={{ width: 120 }}
//               value={filters.modelCode}
//               onChange={(e) => updateFilters({ modelCode: e.target.value })}
//               disabled={isModelsLoading}
//             >
//               <option value="">
//                 {isModelsLoading ? "Loading Models..." : "All Models"}
//               </option>

//               {modelOptions.map((model) => (
//                 <option
//                   key={model.model_id || model.model_code}
//                   value={model.model_code}
//                 >
//                   {model.model_name}
//                   {model.model_name !== model.model_code
//                     ? ` (${model.model_code})`
//                     : ""}
//                 </option>
//               ))}
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 240 }}
//               value={filters.stageName}
//               onChange={(e) => updateFilters({ stageName: e.target.value })}
//             >
//               <option value="">All Engine Process Stages</option>

//               {stageOptions.map((stage) => (
//                 <option
//                   key={stage.stage_id || stage.stage_no || stage.stage_name}
//                   value={stage.stage_name}
//                 >
//                   {stage.stage_name}
//                   {stage.stage_no ? ` - ST${stage.stage_no}` : ""}
//                   {stage.stage_type ? ` (${stage.stage_type})` : ""}
//                 </option>
//               ))}
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 100 }}
//               value={filters.result}
//               onChange={(e) => updateFilters({ result: e.target.value })}
//             >
//               <option value="">All Result</option>
//               <option value="OK">OK</option>
//               <option value="NOK">NOK</option>
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 140 }}
//               value={filters.line_status}
//               onChange={(e) => updateFilters({ line_status: e.target.value })}
//             >
//               <option value="">Stage Status</option>
//               <option value="INTERLOCK">INTERLOCKED</option>
//               <option value="BYPASS">BYPASSED</option>
//             </select>

//             <button
//               className="btn btn-success btn-sm d-flex align-items-center justify-content-center gap-1"
//               style={{
//                 height: 38,
//                 minWidth: 95,
//               }}
//               onClick={handleExportCSV}
//               title="Download detailed report (current page only)"
//             >
//               <Download size={14} />
//               Export
//             </button>

//             <button
//               className="btn btn-sm d-flex align-items-center justify-content-center"
//               style={{
//                 background: "#d3e7f3",
//                 width: 38,
//                 height: 38,
//               }}
//               onClick={resetFilters}
//               title="Reset Filters"
//             >
//               <RotateCcw size={14} />
//             </button>
//           </div>
//         </div>
//       </div>

//       <div
//         className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
//         style={{
//           maxHeight: "860px",
//           overflowY: "auto",
//           overflowX: "auto",
//         }}
//       >
//         <table className="table table-bordered align-middle mb-0">
//           <thead
//             className="border-bottom"
//             style={{
//               position: "sticky",
//               top: 0,
//               zIndex: 10,
//               background: "#0e0e0e",
//             }}
//           >
//             <tr className="text-muted">
//               <th>Sr No.</th>
//               <th>Line Name</th>
//               <th>Model Name</th>
//               <th>Engine No</th>
//               <th>Stage No</th>
//               <th>Stage Name</th>
       
            
//               <th>Result</th>
//               <th>Stage Status</th>
//               <th>Shift</th>
//               <th>Attempt Count</th>
//               <th>Rework</th>
//               <th>View</th>
//               <th>Created At</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="15" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading && filteredData.length === 0 && (
//               <tr>
//                 <td colSpan="15" className="text-center py-4 text-muted">
//                   No engine process records found
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               filteredData.map((row, i) => {
//                 const attempts = getAttemptsFromPayload(row.value_payload);
//                 const isReworked = isPayloadReworked(row.value_payload);
//                 const reworkCount = getReworkCount(row.value_payload);

//                 const stageInfo = getStageDisplay(row);
//                 const stageNo = stageInfo.stageNo;
//                 const stageName = stageInfo.stageName;

//                 return (
//                   <tr key={row.result_id || i}>
//                     <td>{i + 1}</td>

//                     <td>{row.line_name || "-"}</td>
//                     <td>{row.model_name || "-"}</td>
//                     <td>{row.vin_no || "-"}</td>
//                     <td>{stageNo}</td>
//                     <td>{stageName}</td>
                 
                    

//                     <td>
//                       <span className={`badge ${getBadgeClass(row.result)}`}>
//                         {row.result || "-"}
//                       </span>
//                     </td>

//                     <td>
//                       {(() => {
//                         const status = String(
//                           getInterlockStatus(row) || "",
//                         ).toUpperCase();

//                         const isInterlocked =
//                           status === "INTERLOCKED" || status === "INTERLOCK";

//                         const isBypassed =
//                           status === "BYPASSED" || status === "BYPASS";

//                         return (
//                           <span
//                             className={`badge ${
//                               isInterlocked
//                                 ? "bg-success"
//                                 : isBypassed
//                                   ? "bg-warning text-dark"
//                                   : "bg-secondary"
//                             }`}
//                           >
//                             {isInterlocked
//                               ? "INTERLOCKED"
//                               : isBypassed
//                                 ? "BYPASSED"
//                                 : status || "-"}
//                           </span>
//                         );
//                       })()}
//                     </td>

//                     <td>{row.shift_no ? row.shift_no : "-"}</td>

//                     <td>{attempts.length}</td>

//                     <td>
//                       <span
//                         className={`badge ${
//                           isReworked ? "bg-success" : "bg-secondary"
//                         }`}
//                       >
//                         {isReworked ? "YES" : "NO"}
//                       </span>
//                     </td>

//                     <td>
//                       <button
//                         className="btn btn-outline-primary btn-sm"
//                         onClick={() => {
//                           setViewRecord(row);
//                           setLimits({
//                             lsl: row.lsl ?? "-",
//                             usl: row.usl ?? "-",
//                           });
//                         }}
//                       >
//                         <Eye size={14} />
//                       </button>
//                     </td>

//                     <td>
//                       {row.created_at
//                         ? new Date(row.created_at).toLocaleString()
//                         : "-"}
//                     </td>
//                   </tr>
//                 );
//               })}
//           </tbody>
//         </table>

//         {paginationInfo && (
//           <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
//             <div className="text-muted small">
//               Showing{" "}
//               {paginationInfo.totalCount === 0
//                 ? 0
//                 : (paginationInfo.page - 1) * paginationInfo.pageSize + 1}
//               –
//               {Math.min(
//                 paginationInfo.page * paginationInfo.pageSize,
//                 paginationInfo.totalCount,
//               )}{" "}
//               of {paginationInfo.totalCount} records
//               {isFetching ? " (refreshing...)" : ""}
//             </div>

//             <div className="d-flex align-items-center gap-2">
//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 disabled={page <= 1 || isFetching}
//                 onClick={() => setPage((p) => Math.max(1, p - 1))}
//               >
//                 Previous
//               </button>

//               <span className="small">
//                 Page {paginationInfo.page} of {paginationInfo.totalPages || 1}
//               </span>

//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 disabled={
//                   page >= (paginationInfo.totalPages || 1) || isFetching
//                 }
//                 onClick={() => setPage((p) => p + 1)}
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {viewRecord &&
//         (() => {
//           const attempts = getAttemptsFromPayload(viewRecord.value_payload);
//           const reworkAttempts = getReworkAttemptsFromPayload(
//             viewRecord.value_payload,
//           );
//           const viewStageInfo = getStageDisplay(viewRecord);

//           return (
//             <div
//               style={{
//                 position: "fixed",
//                 inset: 0,
//                 background: "rgba(0,0,0,0.5)",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 zIndex: 1050,
//                 padding: 16,
//               }}
//             >
//               <div
//                 className="bg-white rounded-4 shadow p-4"
//                 style={{
//                   width: 1050,
//                   maxWidth: "96vw",
//                   maxHeight: "88vh",
//                   overflowY: "auto",
//                 }}
//               >
//                 <div className="d-flex justify-content-between align-items-center mb-3">
//                   <div>
//                     <h5 className="mb-0 fw-semibold">
//                       Process Attempts & Rework Details
//                     </h5>
//                     <div className="text-muted small">
//                       Engine No: {viewRecord.vin_no || "-"} | Stage:{" "}
//                       {viewStageInfo.stageName}
//                     </div>
//                   </div>

//                   <button
//                     className="btn btn-secondary btn-sm"
//                     onClick={() => setViewRecord(null)}
//                   >
//                     Close
//                   </button>
//                 </div>

//                 <div className="mb-4">
//                   <h6 className="fw-bold mb-3">Original Process Attempts</h6>

//                   {attempts.length === 0 && (
//                     <div className="text-center text-muted py-4 border rounded-3">
//                       No attempt data found
//                     </div>
//                   )}

//                   {attempts.map((attempt, index) => {
//                     const attemptStatus = getAttemptStatus(attempt);
//                     const processType = getAttemptType(attempt);

//                     const boltsArray = Array.isArray(attempt?.bolts)
//                       ? attempt.bolts
//                       : [];

//                     const boltsObject =
//                       attempt?.bolts &&
//                       !Array.isArray(attempt.bolts) &&
//                       typeof attempt.bolts === "object"
//                         ? attempt.bolts
//                         : null;

//                     const hasBoltsArray = boltsArray.length > 0;

//                     const hasBoltsObject =
//                       boltsObject && Object.keys(boltsObject).length > 0;

//                     const measurementData = getMeasurementData(attempt);

//                     return (
//                       <div
//                         key={index}
//                         className="mb-4 p-3 rounded-3"
//                         style={{
//                           border: "1px solid #dee2e6",
//                           background: "#fafafa",
//                         }}
//                       >
//                         <div className="d-flex justify-content-between align-items-start mb-3">
//                           <div>
//                             <strong>
//                               Attempt {attempt?.attempt_no || index + 1}
//                             </strong>

//                             <div style={{ fontSize: 12, color: "#6c757d" }}>
//                               {attempt?.timestamp
//                                 ? new Date(attempt.timestamp).toLocaleString()
//                                 : "-"}
//                             </div>

//                             <div style={{ fontSize: 12, color: "#6c757d" }}>
//                               Stage No:{" "}
//                               {attempt?.stage_no || viewStageInfo.stageNo}
//                               {processType ? ` | Process: ${processType}` : ""}
//                             </div>
//                           </div>

//                           <span
//                             className={`badge ${getBadgeClass(attemptStatus)}`}
//                           >
//                             {attemptStatus}
//                           </span>
//                         </div>

//                         {isTorqueAttempt(attempt) && hasBoltsArray ? (
//                           <table className="table table-bordered table-sm mb-0 bg-white">
//                             <thead>
//                               <tr>
//                                 <th>Bolt No</th>
//                                 <th>LSL</th>
//                                 <th>USL</th>
//                                 <th>Torque</th>
//                                 <th>Angle</th>
//                                 <th>Status</th>
//                               </tr>
//                             </thead>

//                             <tbody>
//                               {boltsArray.map((bolt, boltIndex) => {
//                                 const boltStatus =
//                                   bolt?.status ||
//                                   bolt?.result ||
//                                   bolt?.bolt_status ||
//                                   "-";

//                                 return (
//                                   <tr key={boltIndex}>
//                                     <td>
//                                       {bolt?.bolt_no ||
//                                         bolt?.boltNo ||
//                                         bolt?.bolt ||
//                                         boltIndex + 1}
//                                     </td>

//                                     <td>
//                                       {getDisplayLimit(
//                                         "lsl",
//                                         bolt,
//                                         attempt,
//                                         viewRecord,
//                                         boltIndex,
//                                       )}
//                                     </td>
//                                     <td>
//                                       {getDisplayLimit(
//                                         "usl",
//                                         bolt,
//                                         attempt,
//                                         viewRecord,
//                                         boltIndex,
//                                       )}
//                                     </td>

//                                     <td>
//                                       {bolt?.torque ??
//                                         bolt?.torque_value ??
//                                         bolt?.value ??
//                                         "-"}
//                                     </td>

//                                     <td>
//                                       {bolt?.angle ?? bolt?.angle_value ?? "-"}
//                                     </td>

//                                     <td>
//                                       <span
//                                         className={`badge ${getBadgeClass(
//                                           boltStatus,
//                                         )}`}
//                                       >
//                                         {boltStatus}
//                                       </span>
//                                     </td>
//                                   </tr>
//                                 );
//                               })}
//                             </tbody>
//                           </table>
//                         ) : isTorqueAttempt(attempt) && hasBoltsObject ? (
//                           <table className="table table-bordered table-sm mb-0 bg-white">
//                             <thead>
//                               <tr>
//                                 <th>Bolt No</th>
//                                 <th>LSL</th>
//                                 <th>USL</th>
//                                 <th>Torque</th>
//                                 <th>Angle</th>
//                                 <th>Status</th>
//                               </tr>
//                             </thead>

//                             <tbody>
//                               {Object.entries(boltsObject).map(
//                                 ([boltNo, bolt], boltIndex) => {
//                                   const boltStatus =
//                                     bolt?.status ||
//                                     bolt?.result ||
//                                     bolt?.bolt_status ||
//                                     "-";

//                                   return (
//                                     <tr key={boltNo}>
//                                       <td>{boltNo}</td>

//                                       <td>
//                                         {getDisplayLimit(
//                                           "lsl",
//                                           { ...bolt, boltNo },
//                                           attempt,
//                                           viewRecord,
//                                           boltIndex,
//                                         )}
//                                       </td>
//                                       <td>
//                                         {getDisplayLimit(
//                                           "usl",
//                                           { ...bolt, boltNo },
//                                           attempt,
//                                           viewRecord,
//                                           boltIndex,
//                                         )}
//                                       </td>

//                                       <td>
//                                         {bolt?.torque ??
//                                           bolt?.torque_value ??
//                                           bolt?.value ??
//                                           "-"}
//                                       </td>

//                                       <td>
//                                         {bolt?.angle ??
//                                           bolt?.angle_value ??
//                                           "-"}
//                                       </td>

//                                       <td>
//                                         <span
//                                           className={`badge ${getBadgeClass(
//                                             boltStatus,
//                                           )}`}
//                                         >
//                                           {boltStatus}
//                                         </span>
//                                       </td>
//                                     </tr>
//                                   );
//                                 },
//                               )}
//                             </tbody>
//                           </table>
//                         ) : (
//                           (() => {
//                             const valueLabel =
//                               processType === "LEAK_TEST"
//                                 ? "Leak Value"
//                                 : processType === "OIL_FILL"
//                                   ? "Oil Level"
//                                   : measurementData.measurement || "Value";

//                             const lslValue =
//                               attempt?.lsl ??
//                               viewRecord?.lsl ??
//                               limits.lsl ??
//                               "-";
//                             const uslValue =
//                               attempt?.usl ??
//                               viewRecord?.usl ??
//                               limits.usl ??
//                               "-";

//                             const programValue =
//                               attempt?.program_name ||
//                               attempt?.program_no ||
//                               attempt?.program_id ||
//                               viewRecord?.program_name ||
//                               "-";

//                             const timeValue =
//                               attempt?.timestamp ||
//                               attempt?.created_at ||
//                               attempt?.event_ts ||
//                               viewRecord?.created_at;

//                             return (
//                               <table className="table table-bordered table-sm mb-0 bg-white align-middle">
//                                 <thead>
//                                   <tr>
//                                     <th>Process Type</th>
//                                     <th>Program</th>
//                                     <th>LSL</th>
//                                     <th>USL</th>
//                                     <th>{valueLabel}</th>
//                                     <th>Status</th>
//                                     <th>Attempt Status</th>
//                                     <th>Time</th>
//                                   </tr>
//                                 </thead>

//                                 <tbody>
//                                   <tr>
//                                     <td>{measurementData.processType}</td>
//                                     <td>{programValue}</td>
//                                     <td>{lslValue}</td>
//                                     <td>{uslValue}</td>
//                                     <td>{measurementData.value}</td>

//                                     <td>
//                                       <span
//                                         className={`badge ${getBadgeClass(measurementData.status)}`}
//                                       >
//                                         {measurementData.status}
//                                       </span>
//                                     </td>

//                                     <td>
//                                       <span
//                                         className={`badge ${getBadgeClass(attemptStatus)}`}
//                                       >
//                                         {attemptStatus}
//                                       </span>
//                                     </td>

//                                     <td>{formatDateTime(timeValue)}</td>
//                                   </tr>
//                                 </tbody>
//                               </table>
//                             );
//                           })()
//                         )}
//                       </div>
//                     );
//                   })}
//                 </div>

//                 {reworkAttempts.length > 0 && (
//                   <div className="mb-4">
//                     <h6 className="fw-bold mb-3">Rework Details</h6>

//                     {reworkAttempts.map((rework, index) => {
//                       const rawNewValues = getReworkNewValues(
//                         rework,
//                         viewRecord.value_payload,
//                       );

//                       const rawPreviousValues = getReworkPreviousValues(
//                         rework,
//                         viewRecord.value_payload,
//                       );

//                       const newValues = flattenReworkValueRows(
//                         rawNewValues,
//                         rework,
//                       );
//                       const previousValues = flattenReworkValueRows(
//                         rawPreviousValues,
//                         rework,
//                       );

//                       const validationErrors = safeArray(
//                         rework?.validation_errors || [],
//                       );

//                       return (
//                         <div
//                           key={index}
//                           className="mb-4 p-3 rounded-3"
//                           style={{
//                             border: "1px solid #dee2e6",
//                             background: "#fafafa",
//                           }}
//                         >
//                           <div className="d-flex justify-content-between align-items-start mb-3">
//                             <div>
//                               <strong>
//                                 Rework {index + 1}
//                                 {rework?.stage_name
//                                   ? ` - ${rework.stage_name}`
//                                   : viewStageInfo.stageName
//                                     ? ` - ${viewStageInfo.stageName}`
//                                     : ""}
//                               </strong>

//                               <div style={{ fontSize: 12, color: "#6c757d" }}>
//                                 Stage No:{" "}
//                                 {rework?.stage_no ||
//                                   viewStageInfo.stageNo ||
//                                   "-"}
//                                 {" | "}
//                                 Process:{" "}
//                                 {rework?.process_type ||
//                                   rework?.operation_type ||
//                                   "-"}
//                               </div>

//                               <div style={{ fontSize: 12, color: "#6c757d" }}>
//                                 Reason: {rework?.reason || rework?.type || "-"}
//                                 {" | "}
//                                 Type: {rework?.rework_type || "MANUAL"}
//                                 {" | "}
//                                 Time: {formatDateTime(rework?.timestamp)}
//                               </div>
//                             </div>

//                             <span
//                               className={`badge ${getBadgeClass(rework?.result || "-")}`}
//                             >
//                               {rework?.result || "-"}
//                             </span>
//                           </div>

//                           {(() => {
//                             const reworkProcessType = getReworkProcessType(
//                               rework,
//                               newValues,
//                               viewRecord,
//                             );

//                             const hasActualBoltData = newValues.some((item) => {
//                               return (
//                                 item?.bolt_no !== undefined ||
//                                 item?.boltNo !== undefined ||
//                                 item?.bolt !== undefined ||
//                                 item?.torque !== undefined ||
//                                 item?.torque_value !== undefined ||
//                                 item?.angle !== undefined ||
//                                 item?.angle_value !== undefined ||
//                                 (Array.isArray(item?.bolts) &&
//                                   item.bolts.length > 0)
//                               );
//                             });

//                             const isMeasurementRework =
//                               reworkProcessType === "LEAK_TEST" ||
//                               reworkProcessType === "OIL_FILL";

//                             return isMeasurementRework && !hasActualBoltData
//                               ? renderReworkMeasurementValueTable(
//                                   "New Rework Values",
//                                   newValues,
//                                   "No new rework value found",
//                                   rework,
//                                   viewRecord,
//                                 )
//                               : renderReworkBoltValueTable(
//                                   "New Rework Values",
//                                   newValues,
//                                   "No new rework value found",
//                                   rework,
//                                   viewRecord,
//                                 );
//                           })()}

//                           {validationErrors.length > 0 && (
//                             <div className="alert alert-warning py-2 mb-0">
//                               <strong>Validation Errors:</strong>{" "}
//                               {validationErrors.join(", ")}
//                             </div>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>
//             </div>
//           );
//         })()}
//     </div>
//   );
// };

// export default ProcessResultReport;




// code with pagination + export all functionality
import { useState, useMemo } from "react";
import axios from "axios";
import { RotateCcw, Eye, Download } from "lucide-react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import API_BASE_URL from "../../config";

const ENGINE_PROCESS_RESULT_API = `${API_BASE_URL}/api/process-results/line/engine`;
const ENGINE_STAGE_MASTER_API = `${API_BASE_URL}/api/process-results/stages/line/engine`;
const MODEL_MASTER_API = `${API_BASE_URL}/api/models`;

const ProcessResultReport = () => {
  const allowedStageTypes = ["TIGHTENING", "LEAK_TEST", "OIL_FILL"];

  const [filters, setFilters] = useState({
    vin: "",
    modelCode: "",
    stageName: "",
    result: "",
    line_status: "",
    startDate: "",
    endDate: "",
  });

  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const [viewRecord, setViewRecord] = useState(null);
  const [limits, setLimits] = useState({ lsl: "-", usl: "-" });

  const getStartDateTime = (date) => {
    if (!date) return "";
    return `${date} 00:00:00`;
  };

  const getEndDateTime = (date) => {
    if (!date) return "";
    return `${date} 23:59:59.999`;
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "-";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleString();
  };

  const sanitizeFileNamePart = (value) => {
    return String(value || "")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "_");
  };

  const safeArray = (value) => {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  };

  const getPayloadObject = (payload) => {
    if (!payload) return {};

    if (typeof payload === "string") {
      try {
        return JSON.parse(payload);
      } catch {
        return {};
      }
    }

    return typeof payload === "object" ? payload : {};
  };

  const getRawAttemptsFromPayload = (payload) => {
    if (!payload) return [];

    let parsedPayload = payload;

    if (typeof payload === "string") {
      try {
        parsedPayload = JSON.parse(payload);
      } catch (error) {
        console.error("Invalid JSON payload:", error);
        return [];
      }
    }

    if (Array.isArray(parsedPayload)) return parsedPayload;
    if (Array.isArray(parsedPayload.attempts)) return parsedPayload.attempts;
    if (typeof parsedPayload === "object") return [parsedPayload];

    return [];
  };

  const getAttemptTimeGroupKey = (attempt) => {
    const time = attempt?.timestamp || attempt?.created_at || attempt?.event_ts;

    if (!time) return "no-time";

    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return String(time);

    return date.toISOString().slice(0, 16);
  };

  const getAttemptGroupKey = (attempt) => {
    return [
      attempt?.attempt_group_id ||
        attempt?.cycle_id ||
        attempt?.transaction_id ||
        "",
      attempt?.stage_no || attempt?.stage_id || "",
      attempt?.stage_name || attempt?.stage_code || "",
      getAttemptType(attempt),
      attempt?.program_name || attempt?.program_no || attempt?.program_id || "",
      getAttemptTimeGroupKey(attempt),
    ].join("|");
  };

  const getGroupedBoltResult = (bolts, fallbackStatus) => {
    const statuses = bolts.map((b) => String(b?.status || "").toUpperCase());

    if (statuses.some((s) => s === "NOK" || s === "FAIL" || s === "NG")) {
      return "NOK";
    }

    if (
      statuses.length > 0 &&
      statuses.every((s) => s === "OK" || s === "PASS")
    ) {
      return "OK";
    }

    return fallbackStatus || "-";
  };

  const getAttemptsFromPayload = (payload) => {
    const rawAttempts = getRawAttemptsFromPayload(payload);

    if (rawAttempts.length <= 1) return rawAttempts;

    const normalizedAttempts = [];
    const activeGroups = new Map();

    const flushGroup = (key) => {
      const group = activeGroups.get(key);
      if (!group) return;

      if (group.bolts.length > 1) {
        const groupResult = getGroupedBoltResult(
          group.bolts,
          getAttemptStatus(group.base),
        );

        normalizedAttempts.push({
          ...group.base,
          _grouped_from_bolt_rows: true,
          attempt_no: normalizedAttempts.length + 1,
          status: groupResult,
          result: groupResult,
          attempt_result: groupResult,
          bolts: [...group.bolts].sort((a, b) => {
            const aNo = Number(a.boltNo);
            const bNo = Number(b.boltNo);

            if (Number.isNaN(aNo) || Number.isNaN(bNo)) {
              return String(a.boltNo).localeCompare(String(b.boltNo));
            }

            return aNo - bNo;
          }),
        });
      } else {
        normalizedAttempts.push(group.base);
      }

      activeGroups.delete(key);
    };

    const flushAllGroups = () => {
      Array.from(activeGroups.keys()).forEach(flushGroup);
    };

    rawAttempts.forEach((attempt, index) => {
      const boltEntries = getBoltEntries(attempt);

      const canGroupAsBoltRow =
        isTorqueAttempt(attempt) && boltEntries.length === 1;

      if (!canGroupAsBoltRow) {
        flushAllGroups();
        normalizedAttempts.push(attempt);
        return;
      }

      const bolt = boltEntries[0];
      const key = getAttemptGroupKey(attempt);
      const boltNoKey = String(bolt?.boltNo ?? index + 1);

      let group = activeGroups.get(key);

      if (group && group.boltNoSet.has(boltNoKey)) {
        flushGroup(key);
        group = null;
      }

      if (!group) {
        group = {
          base: attempt,
          bolts: [],
          boltNoSet: new Set(),
        };

        activeGroups.set(key, group);
      }

      group.bolts.push({
        ...bolt,
        boltNo: bolt?.boltNo ?? group.bolts.length + 1,
      });

      group.boltNoSet.add(boltNoKey);
    });

    flushAllGroups();

    return normalizedAttempts.map((attempt, index) => {
      if (attempt?._grouped_from_bolt_rows) {
        return {
          ...attempt,
          attempt_no: index + 1,
        };
      }

      return attempt;
    });
  };

  const getStageDisplay = (row) => {
    const payload = getPayloadObject(row?.value_payload);
    const attempts = getAttemptsFromPayload(row?.value_payload);
    const attempt = attempts?.[0] || {};

    return {
      stageNo:
        row?.stage_no ||
        payload?.stage_no ||
        attempt?.stage_no ||
        row?.seq_no ||
        "-",

      stageName:
        row?.stage_name ||
        payload?.stage_name ||
        attempt?.stage_name ||
        row?.stage_code ||
        payload?.stage_code ||
        attempt?.stage_code ||
        "-",

      stageType:
        row?.stage_type ||
        payload?.stage_type ||
        payload?.process_type ||
        attempt?.stage_type ||
        attempt?.process_type ||
        "",
    };
  };

  const getReworkAttemptsFromPayload = (payload) => {
    const parsedPayload = getPayloadObject(payload);

    if (
      Array.isArray(parsedPayload?.rework_attempts) &&
      parsedPayload.rework_attempts.length > 0
    ) {
      return parsedPayload.rework_attempts;
    }

    if (
      parsedPayload?.is_reworked ||
      parsedPayload?.rework ||
      Number(parsedPayload?.rework_count || 0) > 0 ||
      parsedPayload?.last_rework_values ||
      parsedPayload?.current_values ||
      parsedPayload?.entered_values
    ) {
      return [
        {
          type: parsedPayload?.rework_type || "REWORK",
          reason: parsedPayload?.remark || "REWORK",
          result: parsedPayload?.last_result || parsedPayload?.result || "-",
          stage_no: parsedPayload?.stage_no,
          stage_name: parsedPayload?.stage_name,
          process_type: parsedPayload?.process_type,
          operation_type: parsedPayload?.operation_type,
          timestamp:
            parsedPayload?.last_rework_at ||
            parsedPayload?.reworked_at ||
            parsedPayload?.saved_at ||
            parsedPayload?.completed_at,
          previous_values:
            parsedPayload?.previous_values ||
            parsedPayload?.original_values ||
            [],
          new_values:
            parsedPayload?.last_rework_values ||
            parsedPayload?.current_values ||
            parsedPayload?.entered_values ||
            [],
          validation_errors: parsedPayload?.validation_errors || [],
        },
      ];
    }

    return [];
  };

  const isPayloadReworked = (payload) => {
    const parsedPayload = getPayloadObject(payload);
    const reworks = getReworkAttemptsFromPayload(payload);

    return Boolean(
      parsedPayload?.is_reworked ||
      parsedPayload?.rework ||
      Number(parsedPayload?.rework_count || 0) > 0 ||
      reworks.length > 0,
    );
  };

  const getReworkCount = (payload) => {
    const parsedPayload = getPayloadObject(payload);
    const reworks = getReworkAttemptsFromPayload(payload);

    return Number(parsedPayload?.rework_count || reworks.length || 0);
  };

  const getReworkNewValues = (rework, payload) => {
    const parsedPayload = getPayloadObject(payload);

    return safeArray(
      rework?.new_values ||
        rework?.current_values ||
        rework?.entered_values ||
        rework?.last_rework_values ||
        parsedPayload?.last_rework_values ||
        parsedPayload?.current_values ||
        parsedPayload?.entered_values ||
        [],
    );
  };

  const getReworkPreviousValues = (rework, payload) => {
    const parsedPayload = getPayloadObject(payload);

    return safeArray(
      rework?.previous_values ||
        parsedPayload?.previous_values ||
        parsedPayload?.original_values ||
        parsedPayload?.attempts ||
        [],
    );
  };

  const flattenReworkValueRows = (values, parent = {}) => {
    const rows = [];

    safeArray(values).forEach((item, itemIndex) => {
      if (!item) return;

      const boltEntries = getBoltEntries(item);

      if (boltEntries.length > 0) {
        boltEntries.forEach((bolt, boltIndex) => {
          rows.push({
            ...item,
            ...bolt,
            index: rows.length + 1,
            attempt_no: item?.attempt_no || itemIndex + 1,
            bolt_no: bolt?.boltNo ?? boltIndex + 1,
            boltNo: bolt?.boltNo ?? boltIndex + 1,
            torque: bolt?.torque ?? "-",
            angle: bolt?.angle ?? "-",
            status:
              bolt?.status || item?.attempt_result || parent?.result || "-",
            result:
              bolt?.status || item?.attempt_result || parent?.result || "-",
            process_type:
              item?.process_type ||
              parent?.process_type ||
              parent?.operation_type ||
              "-",
            timestamp:
              item?.timestamp ||
              parent?.timestamp ||
              parent?.last_rework_at ||
              null,
            lsl: bolt?.lsl ?? item?.lsl ?? parent?.lsl ?? "-",
            usl: bolt?.usl ?? item?.usl ?? parent?.usl ?? "-",
          });
        });

        return;
      }

      rows.push({
        ...item,
        index: rows.length + 1,
        attempt_no: item?.attempt_no || itemIndex + 1,
        process_type:
          item?.process_type ||
          parent?.process_type ||
          parent?.operation_type ||
          "-",
        timestamp:
          item?.timestamp ||
          parent?.timestamp ||
          parent?.last_rework_at ||
          null,
        status:
          item?.status ||
          item?.result ||
          item?.attempt_result ||
          parent?.result ||
          "-",
      });
    });

    return rows;
  };

  const getValueType = (item) => {
    return (
      item?.process_type ||
      item?.tool_type ||
      item?.type ||
      item?.measurement_name ||
      item?.parameter_name ||
      "-"
    );
  };

  const getValueNumber = (item) => {
    return (
      item?.value ??
      item?.leak_value ??
      item?.oil_level_value ??
      item?.oil_value ??
      item?.torque ??
      item?.torque_value ??
      item?.measurement_value ??
      "-"
    );
  };

  const getValueStatus = (item) => {
    return (
      item?.result ||
      item?.status ||
      item?.attempt_result ||
      item?.leak_status ||
      item?.oil_status ||
      item?.bolt_status ||
      "-"
    );
  };

  const getValueTime = (item) => {
    return item?.timestamp || item?.created_at || item?.event_ts || null;
  };

  const getInterlockStatus = (row) => {
    const payload = getPayloadObject(row.value_payload);
    return payload?.interlock || row.line_status || "-";
  };

  const getBadgeClass = (status) => {
    const value = String(status || "").toUpperCase();

    if (value === "OK" || value === "PASS") return "bg-success";
    if (value === "NOK" || value === "FAIL" || value === "NG") {
      return "bg-danger";
    }

    return "bg-secondary";
  };

  const getAttemptType = (attempt) => {
    return String(
      attempt?.process_type || attempt?.stage_type || "",
    ).toUpperCase();
  };

  const getAttemptStatus = (attempt) => {
    return (
      attempt?.attempt_result ||
      attempt?.leak_status ||
      attempt?.oil_status ||
      attempt?.status ||
      attempt?.result ||
      "-"
    );
  };

  const isValidValue = (value) => {
    return (
      value !== undefined && value !== null && value !== "" && value !== "-"
    );
  };

  const pickFirstValid = (...values) => {
    const found = values.find(isValidValue);
    return found ?? "-";
  };

  const findDeepLimitValue = (source, keys = []) => {
    if (!source) return "-";

    if (Array.isArray(source)) {
      for (const item of source) {
        const value = findDeepLimitValue(item, keys);
        if (isValidValue(value)) return value;
      }
      return "-";
    }

    if (typeof source === "object") {
      for (const key of keys) {
        if (isValidValue(source?.[key])) return source[key];
      }

      for (const value of Object.values(source)) {
        const found = findDeepLimitValue(value, keys);
        if (isValidValue(found)) return found;
      }
    }

    return "-";
  };

  const getGbdGbdnBoltLimit = (type, bolt, attempt, row, boltIndex = 0) => {
    const text = [
      row?.stage_name,
      row?.program_name,
      row?.tool_type,
      row?.tool_code,
      attempt?.stage_name,
      attempt?.program_name,
      attempt?.program_no,
      attempt?.process_type,
    ]
      .join(" ")
      .toUpperCase();

    const boltNo = String(getBoltNo(bolt, boltIndex)).trim();

    const isGbdGbdn =
      text.includes("TIGHTENING") &&
      (text.includes("GBD") || text.includes("GBDN"));

    if (!isGbdGbdn) return null;

    if (boltNo === "1") return type === "lsl" ? 60 : 70;
    if (boltNo === "2") return type === "lsl" ? 130 : 140;

    return null;
  };

  const getDisplayLimit = (type, bolt, attempt, row, boltIndex = 0) => {
    const hardcodedLimit = getGbdGbdnBoltLimit(
      type,
      bolt,
      attempt,
      row,
      boltIndex,
    );

    if (hardcodedLimit !== null) return hardcodedLimit;

    const payload = getPayloadObject(row?.value_payload);

    const keys =
      type === "lsl"
        ? ["lsl", "LSL", "lower_limit", "lowerLimit", "min_value", "minValue"]
        : ["usl", "USL", "upper_limit", "upperLimit", "max_value", "maxValue"];

    return pickFirstValid(
      bolt?.[type],
      bolt?.[type?.toUpperCase?.()],
      attempt?.[type],
      attempt?.[type?.toUpperCase?.()],
      payload?.[type],
      payload?.[type?.toUpperCase?.()],
      row?.[type],
      row?.[type?.toUpperCase?.()],
      limits?.[type],
      findDeepLimitValue(payload, keys),
    );
  };

  const getMeasurementData = (attempt) => {
    const type = getAttemptType(attempt);

    if (type === "LEAK_TEST") {
      return {
        processType: "LEAK_TEST",
        measurement: "Leak Value",
        value: attempt?.leak_value ?? attempt?.value ?? "-",
        statusType: "Leak Status",
        status: attempt?.leak_status ?? attempt?.attempt_result ?? "-",
      };
    }

    if (type === "OIL_FILL") {
      return {
        processType: "OIL_FILL",
        measurement: "Oil Level",
        value:
          attempt?.oil_level_value ??
          attempt?.oil_value ??
          attempt?.value ??
          "-",
        statusType: "Oil Status",
        status: attempt?.oil_status ?? attempt?.attempt_result ?? "-",
      };
    }

    return {
      processType: attempt?.process_type || "MEASUREMENT",
      measurement:
        attempt?.measurement_name ||
        attempt?.parameter_name ||
        attempt?.process_type ||
        "Value",
      value:
        attempt?.value ??
        attempt?.measurement_value ??
        attempt?.leak_value ??
        attempt?.oil_level_value ??
        "-",
      statusType: "Status",
      status: getAttemptStatus(attempt),
    };
  };

  const getBoltNo = (item, index = 0) => {
    return (
      item?.bolt_no ??
      item?.boltNo ??
      item?.bolt ??
      item?.bolt_number ??
      item?.boltNumber ??
      item?.index ??
      index + 1
    );
  };

  const getBoltTypeText = (item, index = 0) => {
    return (
      item?.bolt_type ||
      item?.boltType ||
      item?.bolt_name ||
      item?.boltName ||
      item?.bolt_label ||
      item?.boltLabel ||
      item?.parameter_name ||
      item?.measurement_name ||
      `Bolt ${getBoltNo(item, index)}`
    );
  };

  const getAngleValue = (item) => {
    return item?.angle ?? item?.angle_value ?? item?.angleValue ?? "-";
  };

  const isTorqueAttempt = (attempt) => {
    const type = getAttemptType(attempt);

    if (type === "DC_TOOL" || type === "TORQUE" || type === "TIGHTENING") {
      return true;
    }

    if (Array.isArray(attempt?.bolts) && attempt.bolts.length > 0) {
      return true;
    }

    if (
      attempt?.bolts &&
      !Array.isArray(attempt.bolts) &&
      typeof attempt.bolts === "object" &&
      Object.keys(attempt.bolts).length > 0
    ) {
      return true;
    }

    const hasDirectBoltData =
      attempt?.bolt_no !== undefined ||
      attempt?.boltNo !== undefined ||
      attempt?.bolt !== undefined ||
      attempt?.torque !== undefined ||
      attempt?.torque_value !== undefined ||
      attempt?.angle !== undefined ||
      attempt?.angle_value !== undefined;

    return hasDirectBoltData;
  };

  const getBoltEntries = (attempt) => {
    const mapBolt = (bolt, index, boltNoOverride = null) => ({
      boltNo: boltNoOverride ?? getBoltNo(bolt, index),
      boltType: getBoltTypeText(bolt, index),
      torque: bolt?.torque ?? bolt?.torque_value ?? bolt?.value ?? "-",
      angle: getAngleValue(bolt),
      status: bolt?.status || bolt?.result || bolt?.bolt_status || "-",
      lsl: bolt?.lsl ?? attempt?.lsl ?? "-",
      usl: bolt?.usl ?? attempt?.usl ?? "-",
    });

    const boltsArray = Array.isArray(attempt?.bolts) ? attempt.bolts : [];

    if (boltsArray.length > 0) {
      return boltsArray.map((bolt, index) => mapBolt(bolt, index));
    }

    const boltsObject =
      attempt?.bolts &&
      !Array.isArray(attempt.bolts) &&
      typeof attempt.bolts === "object"
        ? attempt.bolts
        : null;

    if (boltsObject && Object.keys(boltsObject).length > 0) {
      return Object.entries(boltsObject).map(([boltNo, bolt], index) =>
        mapBolt(bolt, index, boltNo),
      );
    }

    const hasDirectBoltData =
      attempt?.bolt_no !== undefined ||
      attempt?.boltNo !== undefined ||
      attempt?.bolt !== undefined ||
      attempt?.torque !== undefined ||
      attempt?.torque_value !== undefined ||
      attempt?.angle !== undefined ||
      attempt?.angle_value !== undefined;

    if (hasDirectBoltData) {
      return [mapBolt(attempt, 0)];
    }

    return [];
  };

  const getExportFileName = () => {
    const parts = ["Engine_Line_Process_Result_Report"];

    if (filters.stageName) {
      parts.push(sanitizeFileNamePart(filters.stageName));
    }

    if (filters.vin) {
      parts.push(`VIN_${sanitizeFileNamePart(filters.vin)}`);
    }

    if (filters.modelCode) {
      parts.push(`Model_${sanitizeFileNamePart(filters.modelCode)}`);
    }

    if (filters.result) {
      parts.push(sanitizeFileNamePart(filters.result));
    }

    if (filters.line_status) {
      parts.push(sanitizeFileNamePart(filters.line_status));
    }

    if (filters.startDate && filters.endDate) {
      parts.push(`${filters.startDate}_to_${filters.endDate}`);
    } else if (filters.startDate) {
      parts.push(`from_${filters.startDate}`);
    } else if (filters.endDate) {
      parts.push(`upto_${filters.endDate}`);
    } else {
      parts.push(new Date().toISOString().slice(0, 10));
    }

  

    return `${parts.filter(Boolean).join("_")}.csv`;
  };

  const convertToCSV = (rows) => {
    if (!rows.length) return "";

    const headers = Array.from(
      rows.reduce((set, row) => {
        Object.keys(row).forEach((key) => set.add(key));
        return set;
      }, new Set()),
    );

    const escapeCSVValue = (value) => {
      if (value === null || value === undefined) return '""';
      return `"${String(value).replace(/"/g, '""')}"`;
    };

    const csvRows = [
      headers.map(escapeCSVValue).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCSVValue(row[header])).join(","),
      ),
    ];

    return csvRows.join("\n");
  };

  const renderReworkValueTable = (title, values, emptyText) => {
    return (
      <div className="mb-3">
        <div className="fw-semibold mb-2">{title}</div>

        {!values.length ? (
          <div className="text-muted small border rounded-3 p-3 bg-white">
            {emptyText}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-sm mb-0 bg-white">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Type / Tool</th>
                  <th>Program</th>
                  <th>Value</th>
                  <th>LSL</th>
                  <th>USL</th>
                  <th>Unit</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>

              <tbody>
                {values.map((item, index) => {
                  const status = getValueStatus(item);

                  return (
                    <tr key={index}>
                      <td>{item?.index || item?.attempt_no || index + 1}</td>

                      <td>
                        {getValueType(item)}
                        {item?.tool_code ? ` - ${item.tool_code}` : ""}
                      </td>

                      <td>
                        {item?.program_name ||
                          item?.program_no ||
                          item?.program_id ||
                          "-"}
                      </td>

                      <td>{getValueNumber(item)}</td>
                      <td>{item?.lsl ?? "-"}</td>
                      <td>{item?.usl ?? "-"}</td>
                      <td>{item?.unit || "-"}</td>

                      <td>
                        <span className={`badge ${getBadgeClass(status)}`}>
                          {status}
                        </span>
                      </td>

                      <td>{formatDateTime(getValueTime(item))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const getReworkProcessType = (rework, values = [], viewRecord = null) => {
    const stageInfo = viewRecord ? getStageDisplay(viewRecord) : {};
    const firstValue = values?.[0] || {};

    const text = [
      rework?.process_type,
      rework?.operation_type,
      rework?.stage_type,
      rework?.stage_name,
      firstValue?.process_type,
      firstValue?.operation_type,
      firstValue?.stage_type,
      firstValue?.type,
      firstValue?.measurement_name,
      firstValue?.parameter_name,
      viewRecord?.stage_type,
      viewRecord?.stage_name,
      stageInfo?.stageType,
      stageInfo?.stageName,
    ]
      .filter(Boolean)
      .join(" ")
      .toUpperCase();

    const hasOilValue = values.some((item) => {
      return (
        item?.oil_level_value !== undefined || item?.oil_value !== undefined
      );
    });

    const hasLeakValue = values.some((item) => {
      return item?.leak_value !== undefined;
    });

    if (text.includes("OIL") || hasOilValue) return "OIL_FILL";
    if (text.includes("LEAK") || hasLeakValue) return "LEAK_TEST";

    return (
      rework?.process_type ||
      rework?.operation_type ||
      firstValue?.process_type ||
      firstValue?.type ||
      "-"
    );
  };

  const renderReworkMeasurementValueTable = (
    title,
    values,
    emptyText,
    rework,
    viewRecord,
  ) => {
    const processType = getReworkProcessType(rework, values, viewRecord);

    const valueLabel =
      processType === "LEAK_TEST"
        ? "Leak Value"
        : processType === "OIL_FILL"
          ? "Oil Level"
          : "Value";

    return (
      <div className="mb-3">
        <div className="fw-semibold mb-2">{title}</div>

        <table className="table table-bordered table-sm mb-0 bg-white align-middle">
          <thead>
            <tr>
              <th>Process Type</th>
              <th>Program</th>
              <th>LSL</th>
              <th>USL</th>
              <th>{valueLabel}</th>
              <th>Status</th>
              <th>Attempt Status</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {values.length > 0 ? (
              values.map((item, valueIndex) => {
                const status = getValueStatus(item);

                const lslValue =
                  item?.lsl ??
                  rework?.lsl ??
                  viewRecord?.lsl ??
                  limits.lsl ??
                  "-";

                const uslValue =
                  item?.usl ??
                  rework?.usl ??
                  viewRecord?.usl ??
                  limits.usl ??
                  "-";

                const programValue =
                  item?.program_name ||
                  item?.program_no ||
                  item?.program_id ||
                  rework?.program_name ||
                  rework?.program_no ||
                  viewRecord?.program_name ||
                  "-";

                const value =
                  processType === "LEAK_TEST"
                    ? (item?.leak_value ?? item?.value ?? getValueNumber(item))
                    : processType === "OIL_FILL"
                      ? (item?.oil_level_value ??
                        item?.oil_value ??
                        item?.value ??
                        getValueNumber(item))
                      : getValueNumber(item);

                const timeValue =
                  item?.timestamp ||
                  item?.created_at ||
                  item?.event_ts ||
                  rework?.timestamp ||
                  viewRecord?.created_at;

                const attemptStatus =
                  item?.attempt_result ||
                  item?.leak_status ||
                  item?.oil_status ||
                  rework?.result ||
                  status;

                return (
                  <tr key={valueIndex}>
                    <td>{processType}</td>
                    <td>{programValue}</td>
                    <td>{lslValue}</td>
                    <td>{uslValue}</td>
                    <td>{value}</td>

                    <td>
                      <span className={`badge ${getBadgeClass(status)}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      <span className={`badge ${getBadgeClass(attemptStatus)}`}>
                        {attemptStatus}
                      </span>
                    </td>

                    <td>{formatDateTime(timeValue)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="text-center text-muted">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const renderReworkBoltValueTable = (
    title,
    values,
    emptyText,
    rework,
    viewRecord,
  ) => {
    return (
      <div className="mb-3">
        <div className="fw-semibold mb-2">{title}</div>

        <table className="table table-bordered table-sm mb-0 bg-white align-middle">
          <thead>
            <tr>
              <th>Bolt No</th>
              <th>LSL</th>
              <th>USL</th>
              <th>Torque</th>
              <th>Angle</th>
              <th>Status</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {values.length > 0 ? (
              values.map((item, valueIndex) => {
                const status = getValueStatus(item);

                return (
                  <tr key={valueIndex}>
                    <td>
                      {item?.bolt_no ||
                        item?.boltNo ||
                        item?.bolt ||
                        getBoltNo(item, valueIndex)}
                    </td>

                    <td>
                      {getDisplayLimit(
                        "lsl",
                        item,
                        rework,
                        viewRecord,
                        valueIndex,
                      )}
                    </td>

                    <td>
                      {getDisplayLimit(
                        "usl",
                        item,
                        rework,
                        viewRecord,
                        valueIndex,
                      )}
                    </td>

                    <td>{getValueNumber(item)}</td>

                    <td>{getAngleValue(item)}</td>

                    <td>
                      <span className={`badge ${getBadgeClass(status)}`}>
                        {status}
                      </span>
                    </td>

                    <td>{formatDateTime(getValueTime(item))}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="10" className="text-center text-muted">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const { data: queryResult, isLoading, isFetching } = useQuery({
    queryKey: [
      "engineProcessResults",
      filters.startDate,
      filters.endDate,
      filters.stageName,
      filters.vin,
      filters.modelCode,
      filters.result,
      filters.line_status,
      page,
      pageSize,
    ],

    queryFn: async () => {
      const params = new URLSearchParams();

      if (filters.startDate && filters.endDate) {
        params.append("startDate", getStartDateTime(filters.startDate));
        params.append("endDate", getEndDateTime(filters.endDate));
      }

      if (filters.stageName) {
        params.append("stage_name", filters.stageName);
      }

      if (filters.vin && filters.vin.trim()) {
        params.append("vin_no", filters.vin.trim());
      }

      if (filters.modelCode) {
        params.append("model_code", filters.modelCode);
      }

      if (filters.result) {
        params.append("result", filters.result);
      }

      if (filters.line_status) {
        params.append("line_status", filters.line_status);
      }

      params.append("page", page);
      params.append("pageSize", pageSize);

      const queryString = params.toString();

      const url = queryString
        ? `${ENGINE_PROCESS_RESULT_API}?${queryString}`
        : ENGINE_PROCESS_RESULT_API;

      console.log("Engine Process Result API URL:", url);

      const res = await axios.get(url);

      if (Array.isArray(res.data)) {
        return { rows: res.data, pagination: null };
      }

      return {
        rows: res.data?.data || [],
        pagination: res.data?.pagination || null,
      };
    },
    placeholderData: keepPreviousData,
  });

  const processResults = queryResult?.rows ?? [];
  const paginationInfo = queryResult?.pagination;

  const { data: allStages = [], isLoading: isStagesLoading } = useQuery({
    queryKey: ["engineAllStages"],
    queryFn: async () => {
      const res = await axios.get(ENGINE_STAGE_MASTER_API);
      return Array.isArray(res.data) ? res.data : res.data?.data || [];
    },
  });

  const { data: modelMasterRows = [], isLoading: isModelsLoading } = useQuery({
    queryKey: ["modelMasterForProcessReport"],

    queryFn: async () => {
      const res = await axios.get(MODEL_MASTER_API);

      return Array.isArray(res.data) ? res.data : res.data?.data || [];
    },

    staleTime: 5 * 60 * 1000,
  });

  const modelOptions = useMemo(() => {
    const map = new Map();

    modelMasterRows.forEach((model) => {
      if (!model?.model_code) return;

      if (model.is_active !== undefined && model.is_active !== true) {
        return;
      }

      if (!map.has(model.model_code)) {
        map.set(model.model_code, {
          model_id: model.model_id || model.id,
          model_code: model.model_code,
          model_name: model.model_name || model.model_code,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      String(a.model_name).localeCompare(String(b.model_name)),
    );
  }, [modelMasterRows]);

  const stageOptions = useMemo(() => {
    const map = new Map();

    allStages.forEach((stage) => {
      const stageType = String(stage.stage_type || "").toUpperCase();

      if (stageType && !allowedStageTypes.includes(stageType)) return;
      if (!stage.stage_name || stage.stage_name === "-") return;

      const key = stage.stage_id || `${stage.stage_no}-${stage.stage_name}`;

      if (!map.has(key)) {
        map.set(key, {
          stage_id: stage.stage_id,
          stage_no: stage.stage_no,
          stage_code: stage.stage_code,
          stage_name: stage.stage_name,
          stage_type: stageType,
        });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => Number(a.stage_no || 0) - Number(b.stage_no || 0),
    );
  }, [allStages]);

  const filteredData = useMemo(() => {
    return processResults.filter((row) => {
      const stageInfo = getStageDisplay(row);

      const vinMatch = filters.vin
        ? row.vin_no?.toLowerCase().includes(filters.vin.toLowerCase())
        : true;

      const modelMatch = filters.modelCode
        ? String(row.model_code) === String(filters.modelCode)
        : true;

      const stageMatch = filters.stageName
        ? stageInfo.stageName === filters.stageName
        : true;

      const resultMatch = filters.result ? row.result === filters.result : true;

      const rowStatus = String(row.line_status || "").toUpperCase();
      const selectedStatus = String(filters.line_status || "").toUpperCase();

      const lineStatusMatch = selectedStatus
        ? rowStatus === selectedStatus ||
          (selectedStatus === "INTERLOCK" && rowStatus === "INTERLOCKED") ||
          (selectedStatus === "BYPASS" && rowStatus === "BYPASSED")
        : true;

      return (
        vinMatch && modelMatch && stageMatch && resultMatch && lineStatusMatch
      );
    });
  }, [processResults, filters]);

  const getMaxBoltCount = (data) => {
  let maxCount = 0;

  data.forEach((row) => {
    const attempts = getAttemptsFromPayload(row.value_payload);

    attempts.forEach((attempt) => {
      const boltEntries = getBoltEntries(attempt);

      if (boltEntries.length > maxCount) {
        maxCount = boltEntries.length;
      }
    });
  });

  return maxCount;
};

  const buildDetailedExportRows = (data) => {
  const rows = [];

  const maxBoltCount =
    getMaxBoltCount(data);

  data.forEach((row, rowIndex) => {
      const attempts = getAttemptsFromPayload(row.value_payload);
      const reworkAttempts = getReworkAttemptsFromPayload(row.value_payload);
      const reworkCount = getReworkCount(row.value_payload);

      const stageInfo = getStageDisplay(row);
      const baseStageNo = stageInfo.stageNo;
      const baseStageName = stageInfo.stageName;

      if (!attempts.length) {
        const emptyBoltColumns = {};

        for (let i = 1; i <= maxBoltCount; i++) {
          emptyBoltColumns[`Bolt ${i}`] = "-";
          emptyBoltColumns[`Torque ${i}`] = "-";
          emptyBoltColumns[`Angle ${i}`] = "-";
          emptyBoltColumns[`Status ${i}`] = "-";
        }

        rows.push({
          "Sr No.": rowIndex + 1,
          "Line Name": row.line_name || "-",
          "Model Name": row.model_name || "-",
          "Engine No": row.vin_no || "-",
          "Stage No": baseStageNo,
          "Stage Name": baseStageName,
        
       
          Result: row.result || "-",
          "Line Status": row.line_status || "-",
          Shift: row.shift_no || "-",
          "Attempt Count": 0,
          "Is Reworked": reworkAttempts.length ? "YES" : "NO",
          "Rework Count": reworkCount,
          "Created At": formatDateTime(row.created_at),
          "Attempt No": "-",
          "Attempt Time": "-",
          "Attempt Result": "-",
    
      
          Value: "-",
        
          Status: "-",
          LSL: row.lsl ?? "-",
          USL: row.usl ?? "-",
          ...emptyBoltColumns,
        });
      }

      attempts.forEach((attempt, attemptIndex) => {
        const attemptStatus = getAttemptStatus(attempt);
        const processType = getAttemptType(attempt);
        const measurementData = getMeasurementData(attempt);
        const boltEntries = getBoltEntries(attempt);

        const boltColumns = {};

        for (let i = 1; i <= maxBoltCount; i++) {
          const bolt = boltEntries[i - 1];

          boltColumns[`Bolt ${i}`] = bolt?.boltNo ?? "-";
          boltColumns[`Torque ${i}`] = bolt?.torque ?? "-";
          boltColumns[`Angle ${i}`] = bolt?.angle ?? "-";
          boltColumns[`Status ${i}`] = bolt?.status ?? "-";
        }

        rows.push({
          "Sr No.": rowIndex + 1,
          "Line Name": row.line_name || "-",
          "Model Name": row.model_name || "-",
          "Engine No": row.vin_no || "-",
          "Stage No": attempt?.stage_no || baseStageNo,
          "Stage Name":
            attempt?.stage_name || attempt?.stage_code || baseStageName,
    
          Result: row.result || "-",
          "Line Status": row.line_status || "-",
          Shift: row.shift_no || "-",
          "Attempt Count": attempts.length,
          "Is Reworked": reworkAttempts.length ? "YES" : "NO",
          "Rework Count": reworkCount,
          "Created At": formatDateTime(row.created_at),
          "Attempt No": attempt?.attempt_no || attemptIndex + 1,
          "Attempt Time": formatDateTime(attempt?.timestamp),
          "Attempt Result": attemptStatus,
      
          Measurement: boltEntries.length ? "-" : measurementData.measurement,
          Value: boltEntries.length ? "-" : measurementData.value,
          "Status Type": boltEntries.length ? "-" : measurementData.statusType,
          Status: boltEntries.length ? "-" : measurementData.status,
          LSL: attempt?.lsl ?? row.lsl ?? "-",
          USL: attempt?.usl ?? row.usl ?? "-",
          ...boltColumns,
        });
      });

      reworkAttempts.forEach((rework, reworkIndex) => {
        const previousValues = flattenReworkValueRows(
          getReworkPreviousValues(rework, row.value_payload),
          rework,
        );

        const newValues = flattenReworkValueRows(
          getReworkNewValues(rework, row.value_payload),
          rework,
        );

        rows.push({
          "Sr No.": rowIndex + 1,
          "Line Name": row.line_name || "-",
          "Model Name": row.model_name || "-",
          "Engine No": row.vin_no || "-",
          "Stage No": rework?.stage_no || baseStageNo,
          "Stage Name": rework?.stage_name || baseStageName,
          "Program Name": row.program_name || "-",
          Tool: row.tool_type || row.tool_code || "-",
          Result: rework?.result || row.result || "-",
          "Line Status": row.line_status || "-",
          Shift: row.shift_no || "-",
          "Attempt Count": attempts.length,
          "Is Reworked": "YES",
          "Rework Count": reworkCount,
          "Created At": formatDateTime(row.created_at),
          "Attempt No": `REWORK-${reworkIndex + 1}`,
          "Attempt Time": formatDateTime(rework?.timestamp),
          "Attempt Result": rework?.result || "-",
          "Process Type": rework?.process_type || rework?.operation_type || "-",
      
          Value: JSON.stringify(newValues),
          "Status Type": "Rework Status",
          Status: rework?.result || "-",
          LSL: "-",
          USL: "-",
          "Previous Values": JSON.stringify(previousValues),
          "New Rework Values": JSON.stringify(newValues),
          "Rework Reason": rework?.reason || rework?.type || "-",
        });
      });
    });

    return rows;
  };

const handleExportCSV = async () => {
  try {
    const params = new URLSearchParams();

    // ==========================================
    // SAME FILTERS AS TABLE
    // ==========================================

    if (filters.startDate && filters.endDate) {
      params.append(
        "startDate",
        getStartDateTime(filters.startDate)
      );

      params.append(
        "endDate",
        getEndDateTime(filters.endDate)
      );
    }

    if (filters.stageName) {
      params.append(
        "stage_name",
        filters.stageName
      );
    }

    if (
      filters.vin &&
      filters.vin.trim()
    ) {
      params.append(
        "vin_no",
        filters.vin.trim()
      );
    }

    if (filters.modelCode) {
      params.append(
        "model_code",
        filters.modelCode
      );
    }

    if (filters.result) {
      params.append(
        "result",
        filters.result
      );
    }

    if (filters.line_status) {
      params.append(
        "line_status",
        filters.line_status
      );
    }

    // ==========================================
    // IMPORTANT:
    // BACKEND WILL SKIP LIMIT / OFFSET
    // ==========================================
    params.append(
      "exportAll",
      "true"
    );

    const queryString =
      params.toString();

    const url =
      queryString
        ? `${ENGINE_PROCESS_RESULT_API}?${queryString}`
        : ENGINE_PROCESS_RESULT_API;

    console.log(
      "Export API URL:",
      url
    );

    // ==========================================
    // FETCH ALL FILTERED RECORDS
    // ==========================================
    const res =
      await axios.get(url);

    const allData =
      Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

    if (!allData.length) {
      alert(
        "No data available to export."
      );
      return;
    }

    // ==========================================
    // BUILD EXPORT FROM ALL DATA
    // NOT CURRENT PAGE
    // ==========================================
    const exportRows =
      buildDetailedExportRows(
        allData
      );

    if (!exportRows.length) {
      alert(
        "No detailed data available to export."
      );
      return;
    }

    const csvContent =
      convertToCSV(exportRows);

    const blob =
      new Blob(
        [csvContent],
        {
          type:
            "text/csv;charset=utf-8;",
        }
      );

    const urlObject =
      window.URL.createObjectURL(
        blob
      );

    const link =
      document.createElement("a");

    link.href = urlObject;

    link.setAttribute(
      "download",
      getExportFileName()
    );

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    window.URL.revokeObjectURL(
      urlObject
    );
  } catch (error) {
    console.error(
      "Export failed:",
      error
    );

    alert(
      "Failed to export report."
    );
  }
};

  const resetFilters = () => {
    setFilters({
      vin: "",
      modelCode: "",
      stageName: "",
      result: "",
      line_status: "",
      startDate: "",
      endDate: "",
    });
    setPage(1);
  };

  return (
    <div
      className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
      style={{ maxHeight: "900px", overflowY: "auto" }}
    >
      <div
        className="card shadow-sm rounded-4 mb-2 mx-2"
        style={{
          borderLeft: "5px solid #dc3545",
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <h4 className="fw-bold mb-1">Engine Line Process Report</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={filters.startDate}
              onChange={(e) => updateFilters({ startDate: e.target.value })}
            />

            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={filters.endDate}
              onChange={(e) => updateFilters({ endDate: e.target.value })}
            />

            <input
              className="form-control"
              placeholder="Engine No"
              style={{ width: 120 }}
              value={filters.vin}
              onChange={(e) => updateFilters({ vin: e.target.value })}
            />

            <select
              className="form-control"
              style={{ width: 120 }}
              value={filters.modelCode}
              onChange={(e) => updateFilters({ modelCode: e.target.value })}
              disabled={isModelsLoading}
            >
              <option value="">
                {isModelsLoading ? "Loading Models..." : "All Models"}
              </option>

              {modelOptions.map((model) => (
                <option
                  key={model.model_id || model.model_code}
                  value={model.model_code}
                >
                  {model.model_name}
                  {model.model_name !== model.model_code
                    ? ` (${model.model_code})`
                    : ""}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 240 }}
              value={filters.stageName}
              onChange={(e) => updateFilters({ stageName: e.target.value })}
            >
              <option value="">All Engine Process Stages</option>

              {stageOptions.map((stage) => (
                <option
                  key={stage.stage_id || stage.stage_no || stage.stage_name}
                  value={stage.stage_name}
                >
                  {stage.stage_name}
                  {stage.stage_no ? ` - ST${stage.stage_no}` : ""}
                  {stage.stage_type ? ` (${stage.stage_type})` : ""}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 100 }}
              value={filters.result}
              onChange={(e) => updateFilters({ result: e.target.value })}
            >
              <option value="">All Result</option>
              <option value="OK">OK</option>
              <option value="NOK">NOK</option>
            </select>

            <select
              className="form-control"
              style={{ width: 140 }}
              value={filters.line_status}
              onChange={(e) => updateFilters({ line_status: e.target.value })}
            >
              <option value="">Stage Status</option>
              <option value="INTERLOCK">INTERLOCKED</option>
              <option value="BYPASS">BYPASSED</option>
            </select>

            <button
              className="btn btn-success btn-sm d-flex align-items-center justify-content-center gap-1"
              style={{
                height: 38,
                minWidth: 95,
              }}
              onClick={handleExportCSV}
              title="Export all matching records"
            >
              <Download size={14} />
              Export
            </button>

            <button
              className="btn btn-sm d-flex align-items-center justify-content-center"
              style={{
                background: "#d3e7f3",
                width: 38,
                height: 38,
              }}
              onClick={resetFilters}
              title="Reset Filters"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </div>

      <div
        className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
        style={{
          maxHeight: "860px",
          overflowY: "auto",
          overflowX: "auto",
        }}
      >
        <table className="table table-bordered align-middle mb-0">
          <thead
            className="border-bottom"
            style={{
              position: "sticky",
              top: 0,
              zIndex: 10,
              background: "#0e0e0e",
            }}
          >
            <tr className="text-muted">
              <th>Sr No.</th>
              <th>Line Name</th>
              <th>Model Name</th>
              <th>Engine No</th>
              <th>Stage No</th>
              <th>Stage Name</th>
       
            
              <th>Result</th>
              <th>Stage Status</th>
              <th>Shift</th>
              <th>Attempt Count</th>
              <th>Rework</th>
              <th>View</th>
              <th>Created At</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="15" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="15" className="text-center py-4 text-muted">
                  No engine process records found
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredData.map((row, i) => {
                const attempts = getAttemptsFromPayload(row.value_payload);
                const isReworked = isPayloadReworked(row.value_payload);
                const reworkCount = getReworkCount(row.value_payload);

                const stageInfo = getStageDisplay(row);
                const stageNo = stageInfo.stageNo;
                const stageName = stageInfo.stageName;

                return (
                  <tr key={row.result_id || i}>
                    <td>{i + 1}</td>

                    <td>{row.line_name || "-"}</td>
                    <td>{row.model_name || "-"}</td>
                    <td>{row.vin_no || "-"}</td>
                    <td>{stageNo}</td>
                    <td>{stageName}</td>
                 
                    

                    <td>
                      <span className={`badge ${getBadgeClass(row.result)}`}>
                        {row.result || "-"}
                      </span>
                    </td>

                    <td>
                      {(() => {
                        const status = String(
                          getInterlockStatus(row) || "",
                        ).toUpperCase();

                        const isInterlocked =
                          status === "INTERLOCKED" || status === "INTERLOCK";

                        const isBypassed =
                          status === "BYPASSED" || status === "BYPASS";

                        return (
                          <span
                            className={`badge ${
                              isInterlocked
                                ? "bg-success"
                                : isBypassed
                                  ? "bg-warning text-dark"
                                  : "bg-secondary"
                            }`}
                          >
                            {isInterlocked
                              ? "INTERLOCKED"
                              : isBypassed
                                ? "BYPASSED"
                                : status || "-"}
                          </span>
                        );
                      })()}
                    </td>

                    <td>{row.shift_no ? row.shift_no : "-"}</td>

                    <td>{attempts.length}</td>

                    <td>
                      <span
                        className={`badge ${
                          isReworked ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {isReworked ? "YES" : "NO"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => {
                          setViewRecord(row);
                          setLimits({
                            lsl: row.lsl ?? "-",
                            usl: row.usl ?? "-",
                          });
                        }}
                      >
                        <Eye size={14} />
                      </button>
                    </td>

                    <td>
                      {row.created_at
                        ? new Date(row.created_at).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        {paginationInfo && (
          <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
            <div className="text-muted small">
              Showing{" "}
              {paginationInfo.totalCount === 0
                ? 0
                : (paginationInfo.page - 1) * paginationInfo.pageSize + 1}
              –
              {Math.min(
                paginationInfo.page * paginationInfo.pageSize,
                paginationInfo.totalCount,
              )}{" "}
              of {paginationInfo.totalCount} records
              {isFetching ? " (refreshing...)" : ""}
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>

              <span className="small">
                Page {paginationInfo.page} of {paginationInfo.totalPages || 1}
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={
                  page >= (paginationInfo.totalPages || 1) || isFetching
                }
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {viewRecord &&
        (() => {
          const attempts = getAttemptsFromPayload(viewRecord.value_payload);
          const reworkAttempts = getReworkAttemptsFromPayload(
            viewRecord.value_payload,
          );
          const viewStageInfo = getStageDisplay(viewRecord);

          return (
            <div
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1050,
                padding: 16,
              }}
            >
              <div
                className="bg-white rounded-4 shadow p-4"
                style={{
                  width: 1050,
                  maxWidth: "96vw",
                  maxHeight: "88vh",
                  overflowY: "auto",
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="mb-0 fw-semibold">
                      Process Attempts & Rework Details
                    </h5>
                    <div className="text-muted small">
                      Engine No: {viewRecord.vin_no || "-"} | Stage:{" "}
                      {viewStageInfo.stageName}
                    </div>
                  </div>

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setViewRecord(null)}
                  >
                    Close
                  </button>
                </div>

                <div className="mb-4">
                  <h6 className="fw-bold mb-3">Original Process Attempts</h6>

                  {attempts.length === 0 && (
                    <div className="text-center text-muted py-4 border rounded-3">
                      No attempt data found
                    </div>
                  )}

                  {attempts.map((attempt, index) => {
                    const attemptStatus = getAttemptStatus(attempt);
                    const processType = getAttemptType(attempt);

                    const boltsArray = Array.isArray(attempt?.bolts)
                      ? attempt.bolts
                      : [];

                    const boltsObject =
                      attempt?.bolts &&
                      !Array.isArray(attempt.bolts) &&
                      typeof attempt.bolts === "object"
                        ? attempt.bolts
                        : null;

                    const hasBoltsArray = boltsArray.length > 0;

                    const hasBoltsObject =
                      boltsObject && Object.keys(boltsObject).length > 0;

                    const measurementData = getMeasurementData(attempt);

                    return (
                      <div
                        key={index}
                        className="mb-4 p-3 rounded-3"
                        style={{
                          border: "1px solid #dee2e6",
                          background: "#fafafa",
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div>
                            <strong>
                              Attempt {attempt?.attempt_no || index + 1}
                            </strong>

                            <div style={{ fontSize: 12, color: "#6c757d" }}>
                              {attempt?.timestamp
                                ? new Date(attempt.timestamp).toLocaleString()
                                : "-"}
                            </div>

                            <div style={{ fontSize: 12, color: "#6c757d" }}>
                              Stage No:{" "}
                              {attempt?.stage_no || viewStageInfo.stageNo}
                              {processType ? ` | Process: ${processType}` : ""}
                            </div>
                          </div>

                          <span
                            className={`badge ${getBadgeClass(attemptStatus)}`}
                          >
                            {attemptStatus}
                          </span>
                        </div>

                        {isTorqueAttempt(attempt) && hasBoltsArray ? (
                          <table className="table table-bordered table-sm mb-0 bg-white">
                            <thead>
                              <tr>
                                <th>Bolt No</th>
                                <th>LSL</th>
                                <th>USL</th>
                                <th>Torque</th>
                                <th>Angle</th>
                                <th>Status</th>
                              </tr>
                            </thead>

                            <tbody>
                              {boltsArray.map((bolt, boltIndex) => {
                                const boltStatus =
                                  bolt?.status ||
                                  bolt?.result ||
                                  bolt?.bolt_status ||
                                  "-";

                                return (
                                  <tr key={boltIndex}>
                                    <td>
                                      {bolt?.bolt_no ||
                                        bolt?.boltNo ||
                                        bolt?.bolt ||
                                        boltIndex + 1}
                                    </td>

                                    <td>
                                      {getDisplayLimit(
                                        "lsl",
                                        bolt,
                                        attempt,
                                        viewRecord,
                                        boltIndex,
                                      )}
                                    </td>
                                    <td>
                                      {getDisplayLimit(
                                        "usl",
                                        bolt,
                                        attempt,
                                        viewRecord,
                                        boltIndex,
                                      )}
                                    </td>

                                    <td>
                                      {bolt?.torque ??
                                        bolt?.torque_value ??
                                        bolt?.value ??
                                        "-"}
                                    </td>

                                    <td>
                                      {bolt?.angle ?? bolt?.angle_value ?? "-"}
                                    </td>

                                    <td>
                                      <span
                                        className={`badge ${getBadgeClass(
                                          boltStatus,
                                        )}`}
                                      >
                                        {boltStatus}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        ) : isTorqueAttempt(attempt) && hasBoltsObject ? (
                          <table className="table table-bordered table-sm mb-0 bg-white">
                            <thead>
                              <tr>
                                <th>Bolt No</th>
                                <th>LSL</th>
                                <th>USL</th>
                                <th>Torque</th>
                                <th>Angle</th>
                                <th>Status</th>
                              </tr>
                            </thead>

                            <tbody>
                              {Object.entries(boltsObject).map(
                                ([boltNo, bolt], boltIndex) => {
                                  const boltStatus =
                                    bolt?.status ||
                                    bolt?.result ||
                                    bolt?.bolt_status ||
                                    "-";

                                  return (
                                    <tr key={boltNo}>
                                      <td>{boltNo}</td>

                                      <td>
                                        {getDisplayLimit(
                                          "lsl",
                                          { ...bolt, boltNo },
                                          attempt,
                                          viewRecord,
                                          boltIndex,
                                        )}
                                      </td>
                                      <td>
                                        {getDisplayLimit(
                                          "usl",
                                          { ...bolt, boltNo },
                                          attempt,
                                          viewRecord,
                                          boltIndex,
                                        )}
                                      </td>

                                      <td>
                                        {bolt?.torque ??
                                          bolt?.torque_value ??
                                          bolt?.value ??
                                          "-"}
                                      </td>

                                      <td>
                                        {bolt?.angle ??
                                          bolt?.angle_value ??
                                          "-"}
                                      </td>

                                      <td>
                                        <span
                                          className={`badge ${getBadgeClass(
                                            boltStatus,
                                          )}`}
                                        >
                                          {boltStatus}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                },
                              )}
                            </tbody>
                          </table>
                        ) : (
                          (() => {
                            const valueLabel =
                              processType === "LEAK_TEST"
                                ? "Leak Value"
                                : processType === "OIL_FILL"
                                  ? "Oil Level"
                                  : measurementData.measurement || "Value";

                            const lslValue =
                              attempt?.lsl ??
                              viewRecord?.lsl ??
                              limits.lsl ??
                              "-";
                            const uslValue =
                              attempt?.usl ??
                              viewRecord?.usl ??
                              limits.usl ??
                              "-";

                            const programValue =
                              attempt?.program_name ||
                              attempt?.program_no ||
                              attempt?.program_id ||
                              viewRecord?.program_name ||
                              "-";

                            const timeValue =
                              attempt?.timestamp ||
                              attempt?.created_at ||
                              attempt?.event_ts ||
                              viewRecord?.created_at;

                            return (
                              <table className="table table-bordered table-sm mb-0 bg-white align-middle">
                                <thead>
                                  <tr>
                                    <th>Process Type</th>
                                    <th>Program</th>
                                    <th>LSL</th>
                                    <th>USL</th>
                                    <th>{valueLabel}</th>
                                    <th>Status</th>
                                    <th>Attempt Status</th>
                                    <th>Time</th>
                                  </tr>
                                </thead>

                                <tbody>
                                  <tr>
                                    <td>{measurementData.processType}</td>
                                    <td>{programValue}</td>
                                    <td>{lslValue}</td>
                                    <td>{uslValue}</td>
                                    <td>{measurementData.value}</td>

                                    <td>
                                      <span
                                        className={`badge ${getBadgeClass(measurementData.status)}`}
                                      >
                                        {measurementData.status}
                                      </span>
                                    </td>

                                    <td>
                                      <span
                                        className={`badge ${getBadgeClass(attemptStatus)}`}
                                      >
                                        {attemptStatus}
                                      </span>
                                    </td>

                                    <td>{formatDateTime(timeValue)}</td>
                                  </tr>
                                </tbody>
                              </table>
                            );
                          })()
                        )}
                      </div>
                    );
                  })}
                </div>

                {reworkAttempts.length > 0 && (
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3">Rework Details</h6>

                    {reworkAttempts.map((rework, index) => {
                      const rawNewValues = getReworkNewValues(
                        rework,
                        viewRecord.value_payload,
                      );

                      const rawPreviousValues = getReworkPreviousValues(
                        rework,
                        viewRecord.value_payload,
                      );

                      const newValues = flattenReworkValueRows(
                        rawNewValues,
                        rework,
                      );
                      const previousValues = flattenReworkValueRows(
                        rawPreviousValues,
                        rework,
                      );

                      const validationErrors = safeArray(
                        rework?.validation_errors || [],
                      );

                      return (
                        <div
                          key={index}
                          className="mb-4 p-3 rounded-3"
                          style={{
                            border: "1px solid #dee2e6",
                            background: "#fafafa",
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-start mb-3">
                            <div>
                              <strong>
                                Rework {index + 1}
                                {rework?.stage_name
                                  ? ` - ${rework.stage_name}`
                                  : viewStageInfo.stageName
                                    ? ` - ${viewStageInfo.stageName}`
                                    : ""}
                              </strong>

                              <div style={{ fontSize: 12, color: "#6c757d" }}>
                                Stage No:{" "}
                                {rework?.stage_no ||
                                  viewStageInfo.stageNo ||
                                  "-"}
                                {" | "}
                                Process:{" "}
                                {rework?.process_type ||
                                  rework?.operation_type ||
                                  "-"}
                              </div>

                              <div style={{ fontSize: 12, color: "#6c757d" }}>
                                Reason: {rework?.reason || rework?.type || "-"}
                                {" | "}
                                Type: {rework?.rework_type || "MANUAL"}
                                {" | "}
                                Time: {formatDateTime(rework?.timestamp)}
                              </div>
                            </div>

                            <span
                              className={`badge ${getBadgeClass(rework?.result || "-")}`}
                            >
                              {rework?.result || "-"}
                            </span>
                          </div>

                          {(() => {
                            const reworkProcessType = getReworkProcessType(
                              rework,
                              newValues,
                              viewRecord,
                            );

                            const hasActualBoltData = newValues.some((item) => {
                              return (
                                item?.bolt_no !== undefined ||
                                item?.boltNo !== undefined ||
                                item?.bolt !== undefined ||
                                item?.torque !== undefined ||
                                item?.torque_value !== undefined ||
                                item?.angle !== undefined ||
                                item?.angle_value !== undefined ||
                                (Array.isArray(item?.bolts) &&
                                  item.bolts.length > 0)
                              );
                            });

                            const isMeasurementRework =
                              reworkProcessType === "LEAK_TEST" ||
                              reworkProcessType === "OIL_FILL";

                            return isMeasurementRework && !hasActualBoltData
                              ? renderReworkMeasurementValueTable(
                                  "New Rework Values",
                                  newValues,
                                  "No new rework value found",
                                  rework,
                                  viewRecord,
                                )
                              : renderReworkBoltValueTable(
                                  "New Rework Values",
                                  newValues,
                                  "No new rework value found",
                                  rework,
                                  viewRecord,
                                );
                          })()}

                          {validationErrors.length > 0 && (
                            <div className="alert alert-warning py-2 mb-0">
                              <strong>Validation Errors:</strong>{" "}
                              {validationErrors.join(", ")}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
};

export default ProcessResultReport;
