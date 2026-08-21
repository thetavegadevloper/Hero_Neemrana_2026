// // controllers/engineReportController.js

// const db = require("../db");

// /* =========================
//    BASIC HELPERS
// ========================= */

// function safeJson(value) {
//   if (!value) return null;

//   if (typeof value === "object") return value;

//   try {
//     return JSON.parse(value);
//   } catch {
//     return null;
//   }
// }

// function firstValue(...values) {
//   for (const value of values) {
//     if (value !== null && value !== undefined && value !== "") {
//       return value;
//     }
//   }

//   return "-";
// }

// function formatDateTime(value) {
//   if (!value) return "-";

//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return "-";

//   return date.toLocaleString();
// }

// function getStageSort(stageNo) {
//   const value = Number(stageNo);
//   return Number.isFinite(value) ? value : 999999;
// }

// /* =========================
//    CSV HELPERS
// ========================= */

// function sanitizeFileName(value) {
//   return String(value || "")
//     .trim()
//     .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
//     .replace(/\s+/g, "_");
// }

// function escapeCsvValue(value) {
//   if (value === null || value === undefined) return '""';

//   let str = typeof value === "object" ? JSON.stringify(value) : String(value);

//   if (/^[=+\-@]/.test(str)) {
//     str = `'${str}`;
//   }

//   return `"${str.replace(/"/g, '""')}"`;
// }

// function convertToCSV(rows) {
//   if (!rows.length) return "No data found\n";

//   const headers = Object.keys(rows[0]);

//   const csvRows = [
//     headers.map(escapeCsvValue).join(","),
//     ...rows.map((row) =>
//       headers.map((header) => escapeCsvValue(row[header])).join(",")
//     ),
//   ];

//   return csvRows.join("\n");
// }

// /* =========================
//    PROCESS PAYLOAD FORMATTER
// ========================= */

// function getAttempts(payload) {
//   const parsed = safeJson(payload);

//   if (!parsed) return [];

//   if (Array.isArray(parsed)) return parsed;

//   if (Array.isArray(parsed.attempts)) return parsed.attempts;

//   if (typeof parsed === "object") return [parsed];

//   return [];
// }

// function getBoltData(attempt) {
//   if (!attempt) return [];

//   if (Array.isArray(attempt.bolts)) {
//     return attempt.bolts.map((bolt, index) => {
//       return `Bolt ${firstValue(
//         bolt.bolt_no,
//         bolt.boltNo,
//         bolt.bolt,
//         index + 1
//       )}: Torque=${firstValue(
//         bolt.torque,
//         bolt.torque_value,
//         bolt.value
//       )}, Angle=${firstValue(
//         bolt.angle,
//         bolt.angle_value
//       )}, Status=${firstValue(
//         bolt.status,
//         bolt.result,
//         bolt.bolt_status
//       )}`;
//     });
//   }

//   if (
//     attempt.bolts &&
//     typeof attempt.bolts === "object" &&
//     !Array.isArray(attempt.bolts)
//   ) {
//     return Object.entries(attempt.bolts).map(([boltNo, bolt]) => {
//       return `Bolt ${boltNo}: Torque=${firstValue(
//         bolt.torque,
//         bolt.torque_value,
//         bolt.value
//       )}, Angle=${firstValue(
//         bolt.angle,
//         bolt.angle_value
//       )}, Status=${firstValue(
//         bolt.status,
//         bolt.result,
//         bolt.bolt_status
//       )}`;
//     });
//   }

//   return [];
// }

// function getProcessDataText(row) {
//   const attempts = getAttempts(row.value_payload);

//   if (!attempts.length) {
//     const payload = safeJson(row.value_payload);

//     if (!payload) return "-";

//     return JSON.stringify(payload);
//   }

//   return attempts
//     .map((attempt, index) => {
//       const processType = firstValue(
//         attempt.process_type,
//         attempt.stage_type,
//         row.stage_type,
//         "PROCESS"
//       );

//       const result = firstValue(
//         attempt.attempt_result,
//         attempt.result,
//         attempt.status,
//         attempt.leak_status,
//         attempt.oil_status,
//         row.result
//       );

//       const boltData = getBoltData(attempt);

//       if (boltData.length) {
//         return `Attempt ${attempt.attempt_no || index + 1} | ${processType} | ${boltData.join(
//           " | "
//         )}`;
//       }

//       const value = firstValue(
//         attempt.value,
//         attempt.measurement_value,
//         attempt.leak_value,
//         attempt.oil_level_value,
//         attempt.oil_value
//       );

//       const measurement = firstValue(
//         attempt.measurement_name,
//         attempt.parameter_name,
//         attempt.process_type,
//         "Value"
//       );

//       return `Attempt ${
//         attempt.attempt_no || index + 1
//       } | ${processType} | ${measurement}=${value} | Status=${result}`;
//     })
//     .join(" || ");
// }

// /* =========================
//    PART SCAN PAYLOAD FORMATTER
// ========================= */

// function getPartScanBarcodeText(row) {
//   const payload = safeJson(row.payload);

//   const barcodes = [];

//   if (row.barcode_value && row.barcode_value !== "-") {
//     barcodes.push(row.barcode_value);
//   }

//   const parts = payload?.parts || [];

//   parts.forEach((part) => {
//     const partNo = firstValue(part.part_no, part.part_code, part.part_name);

//     const scans = part.scans || [];

//     scans.forEach((scan) => {
//       const barcode = firstValue(scan.barcode, scan.barcode_value);

//       if (barcode && barcode !== "-") {
//         barcodes.push(`${partNo}: ${barcode}`);
//       }
//     });
//   });

//   return barcodes.length ? barcodes.join(" | ") : "-";
// }

// function getPartNameText(row) {
//   const payload = safeJson(row.payload);
//   const parts = payload?.parts || [];

//   if (!parts.length) return "-";

//   return parts
//     .map((part) =>
//       firstValue(
//         part.part_name,
//         part.name,
//         part.description,
//         part.part_no,
//         part.part_code
//       )
//     )
//     .filter((x) => x && x !== "-")
//     .join(", ");
// }

// /* =========================
//    MAIN DATA FUNCTION
// ========================= */

// async function getEngineReportData(engineNo) {
//   const processQuery = `
//     SELECT
//       pr.result_id,
//       pr.event_ts,
//       pr.created_at,
//       pr.vin_no,
//       pr.route_step_id,
//       pr.program_no,
//       pr.result::text AS result,
//       pr.value_payload,
//       pr.lsl,
//       pr.usl,
//       pr.line_status,
//       pr.shift_no,

//       rs.seq_no,

//       st.stage_no,
//       st.stage_name,
//       st.stage_code,
//       st.stage_type

//     FROM public.t_process_result pr

//     LEFT JOIN public.m_route_step rs
//       ON rs.route_step_id = pr.route_step_id

//     LEFT JOIN public.m_stage st
//       ON st.stage_id = rs.stage_id

//     WHERE LOWER(TRIM(pr.vin_no)) = LOWER(TRIM($1))

//     ORDER BY
//       COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
//       pr.event_ts ASC,
//       pr.result_id ASC;
//   `;

//   const partScanQuery = `
//     SELECT
//       ps.scan_id,
//       ps.event_ts,
//       ps.created_at,
//       ps.vin_no,
//       ps.route_step_id,
//       ps.barcode_value,
//       ps.result::text AS result,
//       ps.reason,
//       ps.payload,
//       ps.line_status,
//       ps.shift_no,

//       rs.seq_no,

//       st.stage_no,
//       st.stage_name,
//       st.stage_code,
//       st.stage_type

//     FROM public.t_part_scan ps

//     LEFT JOIN public.m_route_step rs
//       ON rs.route_step_id = ps.route_step_id

//     LEFT JOIN public.m_stage st
//       ON st.stage_id = rs.stage_id

//     WHERE LOWER(TRIM(ps.vin_no)) = LOWER(TRIM($1))

//     ORDER BY
//       COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
//       ps.event_ts ASC,
//       ps.scan_id ASC;
//   `;

//   const [processResult, partScanResult] = await Promise.all([
//     db.query(processQuery, [engineNo]),
//     db.query(partScanQuery, [engineNo]),
//   ]);

//   const processRows = processResult.rows.map((row) => {
//     const attempts = getAttempts(row.value_payload);
//     const firstAttempt = attempts[0] || {};

//     const stageNo = firstValue(
//       row.stage_no,
//       firstAttempt.stage_no,
//       row.seq_no
//     );

//     const stageName = firstValue(
//       row.stage_name,
//       firstAttempt.stage_name,
//       row.stage_code
//     );

//     const operation = firstValue(
//       firstAttempt.process_type,
//       firstAttempt.stage_type,
//       row.stage_type,
//       "PROCESS"
//     );

//     return {
//       id: `PROCESS_${row.result_id}`,
//       type: "PROCESS",
//       engine_no: row.vin_no,
//       stage_no: stageNo,
//       stage_name: stageName,
//       operation,
//       data: getProcessDataText(row),
//       barcode_value: "-",
//       lsl: row.lsl ?? "-",
//       usl: row.usl ?? "-",
//       result: row.result || "-",
//       line_status: row.line_status || "-",
//       shift_no: row.shift_no || "-",
//       created_at: row.created_at,
//       event_ts: row.event_ts,
//       sort_stage: getStageSort(stageNo),
//       raw: row,
//     };
//   });

// //   const partScanRows = partScanResult.rows.map((row) => {
// //     const payload = safeJson(row.payload);

// //     const stageNo = firstValue(row.stage_no, payload?.stage_no, row.seq_no);

// //     const stageName = firstValue(
// //       row.stage_name,
// //       payload?.stage_name,
// //       row.stage_code
// //     );

// //     return {
// //       id: `PART_${row.scan_id}`,
// //       type: "PART_SCAN",
// //       engine_no: row.vin_no,
// //       stage_no: stageNo,
// //       stage_name: stageName,
// //       operation: "PART_SCAN",
// //       data: getPartNameText(row),
// //       barcode_value: getPartScanBarcodeText(row),
// //       lsl: "-",
// //       usl: "-",
// //       result: row.result || "-",
// //       line_status: row.line_status || "-",
// //       shift_no: row.shift_no || "-",
// //       created_at: row.created_at,
// //       event_ts: row.event_ts,
// //       sort_stage: getStageSort(stageNo),
// //       raw: row,
// //     };
// //   });
// const partScanRows = partScanResult.rows.map((row) => {
//   const payload = safeJson(row.payload);

//   const stageNo = firstValue(row.stage_no, payload?.stage_no, row.seq_no);

//   const stageName = firstValue(
//     row.stage_name,
//     payload?.stage_name,
//     row.stage_code
//   );

//   const barcodeText = getPartScanBarcodeText(row);

//   return {
//     id: `PART_${row.scan_id}`,
//     type: "PART_SCAN",
//     engine_no: row.vin_no,
//     stage_no: stageNo,
//     stage_name: stageName,
//     operation: "PART_SCAN",

//     // For PART_SCAN, show scanned barcode in Process Data column
//     data: barcodeText,

//     // Keep same value here also, useful for CSV/export
//     barcode_value: barcodeText,

//     lsl: "-",
//     usl: "-",
//     result: row.result || "-",
//     line_status: row.line_status || "-",
//     shift_no: row.shift_no || "-",
//     created_at: row.created_at,
//     event_ts: row.event_ts,
//     sort_stage: getStageSort(stageNo),
//     raw: row,
//   };
// });



//   const records = [...processRows, ...partScanRows].sort((a, b) => {
//     if (a.sort_stage !== b.sort_stage) {
//       return a.sort_stage - b.sort_stage;
//     }

//     return new Date(a.created_at || 0) - new Date(b.created_at || 0);
//   });

//   const okCount = records.filter(
//     (x) => String(x.result).toUpperCase() === "OK"
//   ).length;

//   const nokCount = records.filter(
//     (x) => String(x.result).toUpperCase() === "NOK"
//   ).length;

//   return {
//     success: true,
//     engineNo,
//     summary: {
//       totalRecords: records.length,
//       totalProcess: processRows.length,
//       totalPartScan: partScanRows.length,
//       okCount,
//       nokCount,
//     },
//     records,
//   };
// }

// /* =========================
//    GET REPORT API
// ========================= */

// exports.getEngineReport = async (req, res) => {
//   const { engineNo } = req.params;

//   if (!engineNo || !engineNo.trim()) {
//     return res.status(400).json({
//       success: false,
//       message: "Engine No is required",
//     });
//   }

//   try {
//     const report = await getEngineReportData(engineNo.trim());

//     return res.status(200).json(report);
//   } catch (error) {
//     console.error("Error fetching engine report:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch engine report",
//       error: error.message,
//     });
//   }
// };

// /* =========================
//    CSV DOWNLOAD API
// ========================= */

// exports.downloadEngineReportCsv = async (req, res) => {
//   const { engineNo } = req.params;

//   if (!engineNo || !engineNo.trim()) {
//     return res.status(400).json({
//       success: false,
//       message: "Engine No is required",
//     });
//   }

//   try {
//     const report = await getEngineReportData(engineNo.trim());

//     const csvRows = report.records.map((row, index) => ({
//       "Sr No": index + 1,
//       "Engine No": row.engine_no || "-",
//       "Stage No": row.stage_no || "-",
//       "Stage Name": row.stage_name || "-",
  
      
//       "Process Data / Part Name": row.data || "-",
    
    
//       "Result": row.result || "-",
      
//       "Shift": row.shift_no || "-",
//       "Time": formatDateTime(row.created_at),
//     }));

//     const csv = convertToCSV(csvRows);

//     const today = new Date().toISOString().slice(0, 10);
//     const safeEngineNo = sanitizeFileName(engineNo);

//     res.setHeader("Content-Type", "text/csv; charset=utf-8");
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=Engine_Report_${safeEngineNo}_${today}.csv`
//     );

//     return res.status(200).send(csv);
//   } catch (error) {
//     console.error("Error downloading engine report CSV:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to download CSV",
//       error: error.message,
//     });
//   }
// };





// // controllers/engineReportController.js

// const db = require("../db");

// /* =========================
//    BASIC HELPERS
// ========================= */

// function safeJson(value) {
//   if (!value) return null;

//   if (typeof value === "object") return value;

//   try {
//     return JSON.parse(value);
//   } catch {
//     return null;
//   }
// }

// function firstValue(...values) {
//   for (const value of values) {
//     if (value !== null && value !== undefined && value !== "") {
//       return value;
//     }
//   }

//   return "-";
// }

// function formatDateTime(value) {
//   if (!value) return "-";

//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return "-";

//   return date.toLocaleString();
// }

// function getStageSort(stageNo) {
//   const value = Number(stageNo);
//   return Number.isFinite(value) ? value : 999999;
// }

// /* =========================
//    CSV HELPERS
// ========================= */

// function sanitizeFileName(value) {
//   return String(value || "")
//     .trim()
//     .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
//     .replace(/\s+/g, "_");
// }

// function escapeCsvValue(value) {
//   if (value === null || value === undefined) return '""';

//   let str = typeof value === "object" ? JSON.stringify(value) : String(value);

//   if (/^[=+\-@]/.test(str)) {
//     str = `'${str}`;
//   }

//   return `"${str.replace(/"/g, '""')}"`;
// }

// function convertToCSV(rows) {
//   if (!rows.length) return "No data found\n";

//   const headers = Object.keys(rows[0]);

//   const csvRows = [
//     headers.map(escapeCsvValue).join(","),
//     ...rows.map((row) =>
//       headers.map((header) => escapeCsvValue(row[header])).join(",")
//     ),
//   ];

//   return csvRows.join("\n");
// }

// /* =========================
//    PROCESS PAYLOAD FORMATTER
// ========================= */

// function getAttempts(payload) {
//   const parsed = safeJson(payload);

//   if (!parsed) return [];

//   if (Array.isArray(parsed)) return parsed;

//   if (Array.isArray(parsed.attempts)) return parsed.attempts;

//   if (typeof parsed === "object") return [parsed];

//   return [];
// }

// function getBoltData(attempt) {
//   if (!attempt) return [];

//   if (Array.isArray(attempt.bolts)) {
//     return attempt.bolts.map((bolt, index) => {
//       return `Bolt ${firstValue(
//         bolt.bolt_no,
//         bolt.boltNo,
//         bolt.bolt,
//         index + 1
//       )}: Torque=${firstValue(
//         bolt.torque,
//         bolt.torque_value,
//         bolt.value
//       )}, Angle=${firstValue(
//         bolt.angle,
//         bolt.angle_value
//       )}, Status=${firstValue(
//         bolt.status,
//         bolt.result,
//         bolt.bolt_status
//       )}`;
//     });
//   }

//   if (
//     attempt.bolts &&
//     typeof attempt.bolts === "object" &&
//     !Array.isArray(attempt.bolts)
//   ) {
//     return Object.entries(attempt.bolts).map(([boltNo, bolt]) => {
//       return `Bolt ${boltNo}: Torque=${firstValue(
//         bolt.torque,
//         bolt.torque_value,
//         bolt.value
//       )}, Angle=${firstValue(
//         bolt.angle,
//         bolt.angle_value
//       )}, Status=${firstValue(
//         bolt.status,
//         bolt.result,
//         bolt.bolt_status
//       )}`;
//     });
//   }

//   return [];
// }

// function getProcessDataText(row) {
//   const attempts = getAttempts(row.value_payload);

//   if (!attempts.length) {
//     const payload = safeJson(row.value_payload);

//     if (!payload) return "-";

//     return JSON.stringify(payload);
//   }

//   return attempts
//     .map((attempt, index) => {
//       const processType = firstValue(
//         attempt.process_type,
//         attempt.stage_type,
//         row.stage_type,
//         "PROCESS"
//       );

//       const result = firstValue(
//         attempt.attempt_result,
//         attempt.result,
//         attempt.status,
//         attempt.leak_status,
//         attempt.oil_status,
//         row.result
//       );

//       const boltData = getBoltData(attempt);

//       if (boltData.length) {
//         return `Attempt ${attempt.attempt_no || index + 1} | ${processType} | ${boltData.join(
//           " | "
//         )}`;
//       }

//       const value = firstValue(
//         attempt.value,
//         attempt.measurement_value,
//         attempt.leak_value,
//         attempt.oil_level_value,
//         attempt.oil_value
//       );

//       const measurement = firstValue(
//         attempt.measurement_name,
//         attempt.parameter_name,
//         attempt.process_type,
//         "Value"
//       );

//       return `Attempt ${
//         attempt.attempt_no || index + 1
//       } | ${processType} | ${measurement}=${value} | Status=${result}`;
//     })
//     .join(" || ");
// }

// /* =========================
//    PART SCAN PAYLOAD FORMATTER
// ========================= */

// function getPartScanBarcodeText(row) {
//   const payload = safeJson(row.payload);

//   const barcodes = [];

//   if (row.barcode_value && row.barcode_value !== "-") {
//     barcodes.push(row.barcode_value);
//   }

//   const parts = payload?.parts || [];

//   parts.forEach((part) => {
//     const partNo = firstValue(part.part_no, part.part_code, part.part_name);

//     const scans = part.scans || [];

//     scans.forEach((scan) => {
//       const barcode = firstValue(scan.barcode, scan.barcode_value);

//       if (barcode && barcode !== "-") {
//         barcodes.push(`${partNo}: ${barcode}`);
//       }
//     });
//   });

//   return barcodes.length ? barcodes.join(" | ") : "-";
// }

// /* =========================
//    DYNAMIC TABLE HELPERS
//    For t_engine_scan and t_vin_scan
// ========================= */

// async function getTableColumns(tableName) {
//   const result = await db.query(
//     `
//       SELECT column_name
//       FROM information_schema.columns
//       WHERE table_schema = 'public'
//         AND table_name = $1
//     `,
//     [tableName]
//   );

//   return result.rows.map((row) => row.column_name);
// }

// function pickColumn(columns, possibleNames) {
//   return possibleNames.find((name) => columns.includes(name));
// }

// function quoteIdent(name) {
//   return `"${String(name).replace(/"/g, '""')}"`;
// }

// function selectOptionalColumn(alias, columns, possibleNames, outputName, fallback = "NULL") {
//   const column = pickColumn(columns, possibleNames);

//   if (!column) {
//     return `${fallback} AS ${quoteIdent(outputName)}`;
//   }

//   return `${alias}.${quoteIdent(column)} AS ${quoteIdent(outputName)}`;
// }

// function selectOptionalTextColumn(
//   alias,
//   columns,
//   possibleNames,
//   outputName,
//   fallback = "NULL"
// ) {
//   const column = pickColumn(columns, possibleNames);

//   if (!column) {
//     return `${fallback} AS ${quoteIdent(outputName)}`;
//   }

//   return `${alias}.${quoteIdent(column)}::text AS ${quoteIdent(outputName)}`;
// }

// function buildSearchWhere(alias, columns) {
//   const searchableColumns = [
//     "engine_no",
//     "engine_number",
//     "eng_no",
//     "engnumber",
//     "ein",
//     "vin_no",
//     "vin",
//     "vinno",
//     "barcode_value",
//     "scan_value",
//     "scanned_value",
//     "scanned_engine_no",
//     "scanned_vin_no",
//   ].filter((column) => columns.includes(column));

//   if (!searchableColumns.length) {
//     return "1 = 0";
//   }

//   return searchableColumns
//     .map(
//       (column) =>
//         `LOWER(TRIM(${alias}.${quoteIdent(column)}::text)) = LOWER(TRIM($1))`
//     )
//     .join(" OR ");
// }

// async function getGenericScanRows({
//   tableName,
//   alias,
//   type,
//   searchValue,
//   fallbackStageNo,
//   fallbackStageName,
// }) {
//   const columns = await getTableColumns(tableName);

//   if (!columns.length) {
//     console.warn(`Table public.${tableName} not found, skipping ${type}`);
//     return [];
//   }

//   const idColumn =
//     pickColumn(columns, [
//       `${tableName}_id`,
//       "engine_scan_id",
//       "vin_scan_id",
//       "scan_id",
//       "id",
//     ]) || null;

//   const hasRouteStepId = columns.includes("route_step_id");
//   const hasStageId = columns.includes("stage_id");

//   const joins = [];

//   if (hasRouteStepId) {
//     joins.push(`
//       LEFT JOIN public.m_route_step rs
//         ON rs.route_step_id = ${alias}.route_step_id
//     `);
//   }

//   if (hasStageId) {
//     joins.push(`
//       LEFT JOIN public.m_stage st
//         ON st.stage_id = ${alias}.stage_id
//     `);
//   } else if (hasRouteStepId) {
//     joins.push(`
//       LEFT JOIN public.m_stage st
//         ON st.stage_id = rs.stage_id
//     `);
//   } else {
//     joins.push(`
//       LEFT JOIN public.m_stage st
//         ON 1 = 0
//     `);
//   }

//   const selectId = idColumn
//     ? `${alias}.${quoteIdent(idColumn)}::text AS scan_pk`
//     : `gen_random_uuid()::text AS scan_pk`;

//   const directStageNo = selectOptionalTextColumn(
//     alias,
//     columns,
//     ["stage_no", "stage_number"],
//     "direct_stage_no"
//   );

//   const directStageName = selectOptionalTextColumn(
//     alias,
//     columns,
//     ["stage_name", "station_name", "process_name"],
//     "direct_stage_name"
//   );

//   const query = `
//     SELECT
//       ${selectId},

//       ${selectOptionalColumn(alias, columns, ["created_at", "createdon", "created_date"], "created_at")},
//       ${selectOptionalColumn(alias, columns, ["event_ts", "event_time", "scan_time", "scanned_at", "updated_at"], "event_ts")},

//       ${selectOptionalTextColumn(alias, columns, ["engine_no", "engine_number", "eng_no", "engnumber", "ein", "scanned_engine_no"], "engine_no")},
//       ${selectOptionalTextColumn(alias, columns, ["vin_no", "vin", "vinno", "scanned_vin_no"], "vin_no")},

//       ${selectOptionalTextColumn(alias, columns, ["barcode_value", "scan_value", "scanned_value"], "barcode_value")},
//       ${selectOptionalTextColumn(alias, columns, ["result", "scan_result", "status"], "result")},
//       ${selectOptionalTextColumn(alias, columns, ["line_status", "stage_status", "interlock_status"], "line_status")},
//       ${selectOptionalTextColumn(alias, columns, ["shift_no", "shift"], "shift_no")},

//       ${selectOptionalColumn(alias, columns, ["payload", "raw_payload", "data"], "payload")},

//       ${directStageNo},
//       ${directStageName},

//       ${hasRouteStepId ? "rs.seq_no AS seq_no" : "NULL AS seq_no"},
//       st.stage_no AS mapped_stage_no,
//       st.stage_name AS mapped_stage_name,
//       st.stage_code AS mapped_stage_code,
//       st.stage_type AS mapped_stage_type

//     FROM public.${quoteIdent(tableName)} ${alias}

//     ${joins.join("\n")}

//     WHERE ${buildSearchWhere(alias, columns)}
//   `;

//   const result = await db.query(query, [searchValue]);

//   return result.rows.map((row) => {
//     const payload = safeJson(row.payload);

//     const stageNo = firstValue(
//       row.mapped_stage_no,
//       row.direct_stage_no,
//       payload?.stage_no,
//       payload?.stageNo,
//       row.seq_no,
//       fallbackStageNo
//     );

//     const stageName = firstValue(
//       row.mapped_stage_name,
//       row.direct_stage_name,
//       payload?.stage_name,
//       payload?.stageName,
//       row.mapped_stage_code,
//       fallbackStageName
//     );

//     const engineNo = firstValue(
//       row.engine_no,
//       payload?.engine_no,
//       payload?.engineNo,
//       payload?.ENGNUMBER,
//       searchValue
//     );

//     const vinNo = firstValue(
//       row.vin_no,
//       payload?.vin_no,
//       payload?.vinNo,
//       payload?.VINNO
//     );

//     let data = "-";

//     if (type === "ENGINE_SCAN") {
//       data = `Engine Scan: ${engineNo}`;
//     }

//     if (type === "VIN_SCAN") {
//       data = `VIN Scan: ${vinNo}`;
//     }

//     if (row.barcode_value && row.barcode_value !== "-") {
//       data = `${data} | Barcode: ${row.barcode_value}`;
//     }

//     return {
//       id: `${type}_${row.scan_pk}`,
//       type,
//       engine_no: engineNo,
//       vin_no: vinNo,
//       stage_no: stageNo,
//       stage_name: stageName,
//       operation: type,
//       data,
//       barcode_value: row.barcode_value || "-",
//       lsl: "-",
//       usl: "-",
//       result: firstValue(row.result, "OK"),
//       line_status: firstValue(row.line_status, "INTERLOCK"),
//       shift_no: firstValue(row.shift_no, "-"),
//       created_at: firstValue(row.created_at, row.event_ts, new Date()),
//       event_ts: firstValue(row.event_ts, row.created_at),
//       sort_stage: getStageSort(stageNo),
//       raw: row,
//     };
//   });
// }

// /* =========================
//    MAIN DATA FUNCTION
// ========================= */

// async function getEngineReportData(engineNo) {
//   const processQuery = `
//     SELECT
//       pr.result_id,
//       pr.event_ts,
//       pr.created_at,
//       pr.vin_no,
//       pr.route_step_id,
//       pr.program_no,
//       pr.result::text AS result,
//       pr.value_payload,
//       pr.lsl,
//       pr.usl,
//       pr.line_status,
//       pr.shift_no,

//       rs.seq_no,

//       st.stage_no,
//       st.stage_name,
//       st.stage_code,
//       st.stage_type

//     FROM public.t_process_result pr

//     LEFT JOIN public.m_route_step rs
//       ON rs.route_step_id = pr.route_step_id

//     LEFT JOIN public.m_stage st
//       ON st.stage_id = rs.stage_id

//     WHERE LOWER(TRIM(pr.vin_no)) = LOWER(TRIM($1))

//     ORDER BY
//       COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
//       pr.event_ts ASC,
//       pr.result_id ASC;
//   `;

//   const partScanQuery = `
//     SELECT
//       ps.scan_id,
//       ps.event_ts,
//       ps.created_at,
//       ps.vin_no,
//       ps.route_step_id,
//       ps.barcode_value,
//       ps.result::text AS result,
//       ps.reason,
//       ps.payload,
//       ps.line_status,
//       ps.shift_no,

//       rs.seq_no,

//       st.stage_no,
//       st.stage_name,
//       st.stage_code,
//       st.stage_type

//     FROM public.t_part_scan ps

//     LEFT JOIN public.m_route_step rs
//       ON rs.route_step_id = ps.route_step_id

//     LEFT JOIN public.m_stage st
//       ON st.stage_id = rs.stage_id

//     WHERE LOWER(TRIM(ps.vin_no)) = LOWER(TRIM($1))

//     ORDER BY
//       COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
//       ps.event_ts ASC,
//       ps.scan_id ASC;
//   `;

//   const [
//     processResult,
//     partScanResult,
//     engineScanRows,
//     vinScanRows,
//   ] = await Promise.all([
//     db.query(processQuery, [engineNo]),
//     db.query(partScanQuery, [engineNo]),

//     // Engine scanning table
//     getGenericScanRows({
//       tableName: "t_engine_scan",
//       alias: "es",
//       type: "ENGINE_SCAN",
//       searchValue: engineNo,
//       fallbackStageNo: 10,
//       fallbackStageName: "Engine Scanning",
//     }),

//     // VIN scanning table
//     getGenericScanRows({
//       tableName: "t_vin_scan",
//       alias: "vs",
//       type: "VIN_SCAN",
//       searchValue: engineNo,
//       fallbackStageNo: 2010,
//       fallbackStageName: "VIN Scanning",
//     }),
//   ]);

//   const processRows = processResult.rows.map((row) => {
//     const attempts = getAttempts(row.value_payload);
//     const firstAttempt = attempts[0] || {};

//     const stageNo = firstValue(
//       row.stage_no,
//       firstAttempt.stage_no,
//       row.seq_no
//     );

//     const stageName = firstValue(
//       row.stage_name,
//       firstAttempt.stage_name,
//       row.stage_code
//     );

//     const operation = firstValue(
//       firstAttempt.process_type,
//       firstAttempt.stage_type,
//       row.stage_type,
//       "PROCESS"
//     );

//     return {
//       id: `PROCESS_${row.result_id}`,
//       type: "PROCESS",
//       engine_no: row.vin_no,
//       vin_no: row.vin_no,
//       stage_no: stageNo,
//       stage_name: stageName,
//       operation,
//       data: getProcessDataText(row),
//       barcode_value: "-",
//       lsl: row.lsl ?? "-",
//       usl: row.usl ?? "-",
//       result: row.result || "-",
//       line_status: row.line_status || "-",
//       shift_no: row.shift_no || "-",
//       created_at: row.created_at,
//       event_ts: row.event_ts,
//       sort_stage: getStageSort(stageNo),
//       raw: row,
//     };
//   });

//   const partScanRows = partScanResult.rows.map((row) => {
//     const payload = safeJson(row.payload);

//     const stageNo = firstValue(row.stage_no, payload?.stage_no, row.seq_no);

//     const stageName = firstValue(
//       row.stage_name,
//       payload?.stage_name,
//       row.stage_code
//     );

//     const barcodeText = getPartScanBarcodeText(row);

//     return {
//       id: `PART_${row.scan_id}`,
//       type: "PART_SCAN",
//       engine_no: row.vin_no,
//       vin_no: row.vin_no,
//       stage_no: stageNo,
//       stage_name: stageName,
//       operation: "PART_SCAN",
//       data: barcodeText,
//       barcode_value: barcodeText,
//       lsl: "-",
//       usl: "-",
//       result: row.result || "-",
//       line_status: row.line_status || "INTERLOCK",
//       shift_no: row.shift_no || "-",
//       created_at: row.created_at,
//       event_ts: row.event_ts,
//       sort_stage: getStageSort(stageNo),
//       raw: row,
//     };
//   });

//   const records = [
//     ...engineScanRows,
//     ...processRows,
//     ...partScanRows,
//     ...vinScanRows,
//   ].sort((a, b) => {
//     if (a.sort_stage !== b.sort_stage) {
//       return a.sort_stage - b.sort_stage;
//     }

//     return new Date(a.created_at || 0) - new Date(b.created_at || 0);
//   });

//   const okCount = records.filter(
//     (x) => String(x.result).toUpperCase() === "OK"
//   ).length;

//   const nokCount = records.filter(
//     (x) => String(x.result).toUpperCase() === "NOK"
//   ).length;

//   return {
//     success: true,
//     engineNo,
//     summary: {
//       totalRecords: records.length,
//       totalProcess: processRows.length,
//       totalPartScan: partScanRows.length,
//       totalEngineScan: engineScanRows.length,
//       totalVinScan: vinScanRows.length,
//       okCount,
//       nokCount,
//     },
//     records,
//   };
// }

// /* =========================
//    GET REPORT API
// ========================= */

// exports.getEngineReport = async (req, res) => {
//   const { engineNo } = req.params;

//   if (!engineNo || !engineNo.trim()) {
//     return res.status(400).json({
//       success: false,
//       message: "Engine No is required",
//     });
//   }

//   try {
//     const report = await getEngineReportData(engineNo.trim());

//     return res.status(200).json(report);
//   } catch (error) {
//     console.error("Error fetching engine report:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch engine report",
//       error: error.message,
//     });
//   }
// };

// /* =========================
//    CSV DOWNLOAD API
// ========================= */

// exports.downloadEngineReportCsv = async (req, res) => {
//   const { engineNo } = req.params;

//   if (!engineNo || !engineNo.trim()) {
//     return res.status(400).json({
//       success: false,
//       message: "Engine No is required",
//     });
//   }

//   try {
//     const report = await getEngineReportData(engineNo.trim());

//     const csvRows = report.records.map((row, index) => ({
//       "Sr No": index + 1,
//       "Type": row.type || "-",
//       "Engine No": row.engine_no || "-",
     
//       "Stage No": row.stage_no || "-",
//       "Stage Name": row.stage_name || "-",
//       "Process Data / Barcode": row.data || "-",
//       "LSL": row.lsl || "-",
//       "USL": row.usl || "-",
//       "Result": row.result || "-",
      
      
//       "Time": formatDateTime(row.created_at),
//     }));

//     const csv = convertToCSV(csvRows);

//     const today = new Date().toISOString().slice(0, 10);
//     const safeEngineNo = sanitizeFileName(engineNo);

//     res.setHeader("Content-Type", "text/csv; charset=utf-8");
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=Engine_Report_${safeEngineNo}_${today}.csv`
//     );

//     return res.status(200).send(csv);
//   } catch (error) {
//     console.error("Error downloading engine report CSV:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to download CSV",
//       error: error.message,
//     });
//   }
// };






// controllers/engineReportController.js

const db = require("../db");

/* =========================
   BASIC HELPERS
========================= */

function safeJson(value) {
  if (!value) return null;

  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function firstValue(...values) {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }

  return "-";
}

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString();
}

function getStageSort(stageNo) {
  const value = Number(stageNo);
  return Number.isFinite(value) ? value : 999999;
}

function isSpecialPartScanStage(stageNo) {
  return [10, 2010].includes(Number(stageNo));
}

/* =========================
   SHIFT HELPERS
========================= */

async function getShiftMasterRows() {
  try {
    const result = await db.query(`
      SELECT 
        shift_no,
        shift_start_time,
        shift_end_time
      FROM public.m_shift_master
      ORDER BY shift_no ASC
    `);

    return result.rows || [];
  } catch (error) {
    console.error("Error fetching shift master:", error.message);
    return [];
  }
}

function timeToMinutes(value) {
  if (!value) return null;

  const str = String(value);
  const match = str.match(/(\d{1,2}):(\d{2})/);

  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;

  return hours * 60 + minutes;
}

function timestampToIndiaMinutes(value) {
  if (!value || value === "-") return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const hour = Number(parts.find((x) => x.type === "hour")?.value);
  const minute = Number(parts.find((x) => x.type === "minute")?.value);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;

  return hour * 60 + minute;
}

function resolveShiftNo(existingShiftNo, timestamp, shiftRows = []) {
  if (
    existingShiftNo !== null &&
    existingShiftNo !== undefined &&
    existingShiftNo !== "" &&
    existingShiftNo !== "-"
  ) {
    return existingShiftNo;
  }

  const scanMinutes = timestampToIndiaMinutes(timestamp);

  if (scanMinutes === null) return "-";

  for (const shift of shiftRows) {
    const startMinutes = timeToMinutes(shift.shift_start_time);
    const endMinutes = timeToMinutes(shift.shift_end_time);

    if (startMinutes === null || endMinutes === null) continue;

    let isInShift = false;

    // Normal shift, example: 07:00 to 15:30
    if (startMinutes <= endMinutes) {
      isInShift = scanMinutes >= startMinutes && scanMinutes < endMinutes;
    }

    // Overnight shift, example: 23:00 to 07:00
    if (startMinutes > endMinutes) {
      isInShift = scanMinutes >= startMinutes || scanMinutes < endMinutes;
    }

    if (isInShift) {
      return shift.shift_no;
    }
  }

  return "-";
}

/* =========================
   CSV HELPERS
========================= */

function sanitizeFileName(value) {
  return String(value || "")
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "_");
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '""';

  let str = typeof value === "object" ? JSON.stringify(value) : String(value);

  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  return `"${str.replace(/"/g, '""')}"`;
}

function convertToCSV(rows) {
  if (!rows.length) return "No data found\n";

  const headers = Object.keys(rows[0]);

  const csvRows = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCsvValue(row[header])).join(",")
    ),
  ];

  return csvRows.join("\n");
}

/* =========================
   PROCESS PAYLOAD FORMATTER
========================= */

function getAttempts(payload) {
  const parsed = safeJson(payload);

  if (!parsed) return [];

  if (Array.isArray(parsed)) return parsed;

  if (Array.isArray(parsed.attempts)) return parsed.attempts;

  if (typeof parsed === "object") return [parsed];

  return [];
}

function getBoltData(attempt) {
  if (!attempt) return [];

  if (Array.isArray(attempt.bolts)) {
    return attempt.bolts.map((bolt, index) => {
      return `Bolt ${firstValue(
        bolt.bolt_no,
        bolt.boltNo,
        bolt.bolt,
        index + 1
      )}: Torque=${firstValue(
        bolt.torque,
        bolt.torque_value,
        bolt.value
      )}, Angle=${firstValue(
        bolt.angle,
        bolt.angle_value
      )}, Status=${firstValue(
        bolt.status,
        bolt.result,
        bolt.bolt_status
      )}`;
    });
  }

  if (
    attempt.bolts &&
    typeof attempt.bolts === "object" &&
    !Array.isArray(attempt.bolts)
  ) {
    return Object.entries(attempt.bolts).map(([boltNo, bolt]) => {
      return `Bolt ${boltNo}: Torque=${firstValue(
        bolt.torque,
        bolt.torque_value,
        bolt.value
      )}, Angle=${firstValue(
        bolt.angle,
        bolt.angle_value
      )}, Status=${firstValue(
        bolt.status,
        bolt.result,
        bolt.bolt_status
      )}`;
    });
  }

  return [];
}

function getProcessDataText(row) {
  const attempts = getAttempts(row.value_payload);

  if (!attempts.length) {
    const payload = safeJson(row.value_payload);

    if (!payload) return "-";

    return JSON.stringify(payload);
  }

  return attempts
    .map((attempt, index) => {
      const processType = firstValue(
        attempt.process_type,
        attempt.stage_type,
        row.stage_type,
        "PROCESS"
      );

      const result = firstValue(
        attempt.attempt_result,
        attempt.result,
        attempt.status,
        attempt.leak_status,
        attempt.oil_status,
        row.result
      );

      const boltData = getBoltData(attempt);

      if (boltData.length) {
        return `Attempt ${attempt.attempt_no || index + 1} | ${processType} | ${boltData.join(
          " | "
        )}`;
      }

      const value = firstValue(
        attempt.value,
        attempt.measurement_value,
        attempt.leak_value,
        attempt.oil_level_value,
        attempt.oil_value
      );

      const measurement = firstValue(
        attempt.measurement_name,
        attempt.parameter_name,
        attempt.process_type,
        "Value"
      );

      return `Attempt ${
        attempt.attempt_no || index + 1
      } | ${processType} | ${measurement}=${value} | Status=${result}`;
    })
    .join(" || ");
}

/* =========================
   PART SCAN PAYLOAD FORMATTER
========================= */

function getPartScanBarcodeText(row) {
  const payload = safeJson(row.payload);

  const barcodes = [];

  if (row.barcode_value && row.barcode_value !== "-") {
    barcodes.push(row.barcode_value);
  }

  const parts = payload?.parts || [];

  parts.forEach((part) => {
    const partNo = firstValue(part.part_no, part.part_code, part.part_name);

    const scans = part.scans || [];

    scans.forEach((scan) => {
      const barcode = firstValue(scan.barcode, scan.barcode_value);

      if (barcode && barcode !== "-") {
        barcodes.push(`${partNo}: ${barcode}`);
      }
    });
  });

  return barcodes.length ? barcodes.join(" | ") : "-";
}

/* =========================
   DYNAMIC TABLE HELPERS
   For t_engine_scan and t_vin_scan
========================= */

async function getTableColumns(tableName) {
  const result = await db.query(
    `
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = $1
    `,
    [tableName]
  );

  return result.rows.map((row) => row.column_name);
}

function pickColumn(columns, possibleNames) {
  return possibleNames.find((name) => columns.includes(name));
}

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function selectOptionalColumn(
  alias,
  columns,
  possibleNames,
  outputName,
  fallback = "NULL"
) {
  const column = pickColumn(columns, possibleNames);

  if (!column) {
    return `${fallback} AS ${quoteIdent(outputName)}`;
  }

  return `${alias}.${quoteIdent(column)} AS ${quoteIdent(outputName)}`;
}

function selectOptionalTextColumn(
  alias,
  columns,
  possibleNames,
  outputName,
  fallback = "NULL"
) {
  const column = pickColumn(columns, possibleNames);

  if (!column) {
    return `${fallback} AS ${quoteIdent(outputName)}`;
  }

  return `${alias}.${quoteIdent(column)}::text AS ${quoteIdent(outputName)}`;
}

function buildSearchWhere(alias, columns) {
  const searchableColumns = [
    "engine_no",
    "engine_number",
    "eng_no",
    "engnumber",
    "ein",
    "vin_no",
    "vin",
    "vinno",
    "barcode_value",
    "scan_value",
    "scanned_value",
    "scanned_engine_no",
    "scanned_vin_no",
  ].filter((column) => columns.includes(column));

  if (!searchableColumns.length) {
    return "1 = 0";
  }

  return searchableColumns
    .map(
      (column) =>
        `LOWER(TRIM(${alias}.${quoteIdent(column)}::text)) = LOWER(TRIM($1))`
    )
    .join(" OR ");
}

async function getGenericScanRows({
  tableName,
  alias,
  type,
  searchValue,
  fallbackStageNo,
  fallbackStageName,
  shiftRows,
}) {
  const columns = await getTableColumns(tableName);

  if (!columns.length) {
    console.warn(`Table public.${tableName} not found, skipping ${type}`);
    return [];
  }

  const idColumn =
    pickColumn(columns, [
      `${tableName}_id`,
      "engine_scan_id",
      "vin_scan_id",
      "scan_id",
      "id",
    ]) || null;

  const hasRouteStepId = columns.includes("route_step_id");
  const hasStageId = columns.includes("stage_id");

  const joins = [];

  if (hasRouteStepId) {
    joins.push(`
      LEFT JOIN public.m_route_step rs
        ON rs.route_step_id = ${alias}.route_step_id
    `);
  }

  if (hasStageId) {
    joins.push(`
      LEFT JOIN public.m_stage st
        ON st.stage_id = ${alias}.stage_id
    `);
  } else if (hasRouteStepId) {
    joins.push(`
      LEFT JOIN public.m_stage st
        ON st.stage_id = rs.stage_id
    `);
  } else {
    joins.push(`
      LEFT JOIN public.m_stage st
        ON 1 = 0
    `);
  }

  const selectId = idColumn
    ? `${alias}.${quoteIdent(idColumn)}::text AS scan_pk`
    : `md5(random()::text || clock_timestamp()::text) AS scan_pk`;

  const directStageNo = selectOptionalTextColumn(
    alias,
    columns,
    ["stage_no", "stage_number"],
    "direct_stage_no"
  );

  const directStageName = selectOptionalTextColumn(
    alias,
    columns,
    ["stage_name", "station_name", "process_name"],
    "direct_stage_name"
  );

  const query = `
    SELECT
      ${selectId},

      ${selectOptionalColumn(
        alias,
        columns,
        ["created_at", "createdon", "created_date"],
        "created_at"
      )},

      ${selectOptionalColumn(
        alias,
        columns,
        ["event_ts", "event_time", "scan_time", "scanned_at", "updated_at"],
        "event_ts"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        [
          "engine_no",
          "engine_number",
          "eng_no",
          "engnumber",
          "ein",
          "scanned_engine_no",
        ],
        "engine_no"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        ["vin_no", "vin", "vinno", "scanned_vin_no"],
        "vin_no"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        ["barcode_value", "scan_value", "scanned_value"],
        "barcode_value"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        ["result", "scan_result", "status"],
        "result"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        ["line_status", "stage_status", "interlock_status"],
        "line_status"
      )},

      ${selectOptionalTextColumn(
        alias,
        columns,
        ["shift_no", "shift", "shift_number"],
        "shift_no"
      )},

      ${selectOptionalColumn(
        alias,
        columns,
        ["payload", "raw_payload", "data"],
        "payload"
      )},

      ${directStageNo},
      ${directStageName},

      ${hasRouteStepId ? "rs.seq_no AS seq_no" : "NULL AS seq_no"},
      st.stage_no AS mapped_stage_no,
      st.stage_name AS mapped_stage_name,
      st.stage_code AS mapped_stage_code,
      st.stage_type AS mapped_stage_type

    FROM public.${quoteIdent(tableName)} ${alias}

    ${joins.join("\n")}

    WHERE ${buildSearchWhere(alias, columns)}
  `;

  const result = await db.query(query, [searchValue]);

  return result.rows.map((row) => {
    const payload = safeJson(row.payload);

    const stageNo = firstValue(
      row.mapped_stage_no,
      row.direct_stage_no,
      payload?.stage_no,
      payload?.stageNo,
      row.seq_no,
      fallbackStageNo
    );

    const stageName = firstValue(
      row.mapped_stage_name,
      row.direct_stage_name,
      payload?.stage_name,
      payload?.stageName,
      row.mapped_stage_code,
      fallbackStageName
    );

    const engineNo = firstValue(
      row.engine_no,
      payload?.engine_no,
      payload?.engineNo,
      payload?.ENGNUMBER,
      searchValue
    );

    const vinNo = firstValue(
      row.vin_no,
      payload?.vin_no,
      payload?.vinNo,
      payload?.VINNO
    );

    const timestamp = firstValue(
      row.created_at,
      row.event_ts,
      payload?.created_at,
      payload?.timestamp,
      payload?.scanned_at,
      new Date()
    );

    let data = "-";

    if (type === "ENGINE_SCAN") {
      data = `Engine Scan: ${engineNo}`;
    }

    if (type === "VIN_SCAN") {
      data = `VIN Scan: ${vinNo}`;
    }

    if (row.barcode_value && row.barcode_value !== "-") {
      data = `${data} | Barcode: ${row.barcode_value}`;
    }

    return {
      id: `${type}_${row.scan_pk}`,

      // Stage 10 and 2010 will be shown as PART_SCAN in table
      type: isSpecialPartScanStage(stageNo) ? "PART_SCAN" : type,

      engine_no: engineNo,
      vin_no: vinNo,
      stage_no: stageNo,
      stage_name: stageName,
      operation: isSpecialPartScanStage(stageNo) ? "PART_SCAN" : type,
      data,
      barcode_value: row.barcode_value || "-",
      lsl: "-",
      usl: "-",
      result: firstValue(row.result, "OK"),
      line_status: firstValue(row.line_status, "INTERLOCK"),
      shift_no: resolveShiftNo(
        firstValue(row.shift_no, payload?.shift_no, payload?.shiftNo),
        timestamp,
        shiftRows
      ),
      created_at: timestamp,
      event_ts: firstValue(row.event_ts, row.created_at),
      sort_stage: getStageSort(stageNo),
      raw: row,
    };
  });
}

/* =========================
   MAIN DATA FUNCTION
========================= */

async function getEngineReportData(engineNo) {
  const shiftRows = await getShiftMasterRows();

  const processQuery = `
    SELECT
      pr.result_id,
      pr.event_ts,
      pr.created_at,
      pr.vin_no,
      pr.route_step_id,
      pr.program_no,
      pr.result::text AS result,
      pr.value_payload,
      pr.lsl,
      pr.usl,
      pr.line_status,
      pr.shift_no,

      rs.seq_no,

      st.stage_no,
      st.stage_name,
      st.stage_code,
      st.stage_type

    FROM public.t_process_result pr

    LEFT JOIN public.m_route_step rs
      ON rs.route_step_id = pr.route_step_id

    LEFT JOIN public.m_stage st
      ON st.stage_id = rs.stage_id

    WHERE LOWER(TRIM(pr.vin_no)) = LOWER(TRIM($1))

    ORDER BY
      COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
      pr.event_ts ASC,
      pr.result_id ASC;
  `;

  const partScanQuery = `
    SELECT
      ps.scan_id,
      ps.event_ts,
      ps.created_at,
      ps.vin_no,
      ps.route_step_id,
      ps.barcode_value,
      ps.result::text AS result,
      ps.reason,
      ps.payload,
      ps.line_status,
      ps.shift_no,

      rs.seq_no,

      st.stage_no,
      st.stage_name,
      st.stage_code,
      st.stage_type

    FROM public.t_part_scan ps

    LEFT JOIN public.m_route_step rs
      ON rs.route_step_id = ps.route_step_id

    LEFT JOIN public.m_stage st
      ON st.stage_id = rs.stage_id

    WHERE LOWER(TRIM(ps.vin_no)) = LOWER(TRIM($1))

    ORDER BY
      COALESCE(st.stage_no, rs.seq_no, 999999) ASC,
      ps.event_ts ASC,
      ps.scan_id ASC;
  `;

  const [processResult, partScanResult, engineScanRows, vinScanRows] =
    await Promise.all([
      db.query(processQuery, [engineNo]),

      db.query(partScanQuery, [engineNo]),

      getGenericScanRows({
        tableName: "t_engine_scan",
        alias: "es",
        type: "ENGINE_SCAN",
        searchValue: engineNo,
        fallbackStageNo: 10,
        fallbackStageName: "Engine Scanning",
        shiftRows,
      }),

      getGenericScanRows({
        tableName: "t_vin_scan",
        alias: "vs",
        type: "VIN_SCAN",
        searchValue: engineNo,
        fallbackStageNo: 2010,
        fallbackStageName: "VIN Scanning",
        shiftRows,
      }),
    ]);

  const processRows = processResult.rows.map((row) => {
    const attempts = getAttempts(row.value_payload);
    const firstAttempt = attempts[0] || {};

    const stageNo = firstValue(
      row.stage_no,
      firstAttempt.stage_no,
      row.seq_no
    );

    const stageName = firstValue(
      row.stage_name,
      firstAttempt.stage_name,
      row.stage_code
    );

    const operation = firstValue(
      firstAttempt.process_type,
      firstAttempt.stage_type,
      row.stage_type,
      "PROCESS"
    );

    const timestamp = firstValue(row.created_at, row.event_ts, new Date());

    return {
      id: `PROCESS_${row.result_id}`,
      type: "PROCESS",
      engine_no: row.vin_no,
      vin_no: row.vin_no,
      stage_no: stageNo,
      stage_name: stageName,
      operation,
      data: getProcessDataText(row),
      barcode_value: "-",
      lsl: row.lsl ?? "-",
      usl: row.usl ?? "-",
      result: row.result || "-",
      line_status: row.line_status || "-",
      shift_no: resolveShiftNo(row.shift_no, timestamp, shiftRows),
      created_at: timestamp,
      event_ts: row.event_ts,
      sort_stage: getStageSort(stageNo),
      raw: row,
    };
  });

  const partScanRows = partScanResult.rows.map((row) => {
    const payload = safeJson(row.payload);

    const stageNo = firstValue(row.stage_no, payload?.stage_no, row.seq_no);

    const stageName = firstValue(
      row.stage_name,
      payload?.stage_name,
      row.stage_code
    );

    const barcodeText = getPartScanBarcodeText(row);

    const timestamp = firstValue(
      row.created_at,
      row.event_ts,
      payload?.created_at,
      payload?.timestamp,
      payload?.scanned_at,
      new Date()
    );

    return {
      id: `PART_${row.scan_id}`,
      type: "PART_SCAN",
      engine_no: row.vin_no,
      vin_no: row.vin_no,
      stage_no: stageNo,
      stage_name: stageName,
      operation: "PART_SCAN",
      data: barcodeText,
      barcode_value: barcodeText,
      lsl: "-",
      usl: "-",
      result: row.result || "-",
      line_status: row.line_status || "INTERLOCK",
      shift_no: resolveShiftNo(
        firstValue(row.shift_no, payload?.shift_no, payload?.shiftNo),
        timestamp,
        shiftRows
      ),
      created_at: timestamp,
      event_ts: row.event_ts,
      sort_stage: getStageSort(stageNo),
      raw: row,
    };
  });

  const records = [
    ...engineScanRows,
    ...processRows,
    ...partScanRows,
    ...vinScanRows,
  ].sort((a, b) => {
    if (a.sort_stage !== b.sort_stage) {
      return a.sort_stage - b.sort_stage;
    }

    return new Date(a.created_at || 0) - new Date(b.created_at || 0);
  });

  const okCount = records.filter(
    (x) => String(x.result).toUpperCase() === "OK"
  ).length;

  const nokCount = records.filter(
    (x) => String(x.result).toUpperCase() === "NOK"
  ).length;

  return {
    success: true,
    engineNo,
    summary: {
      totalRecords: records.length,
      totalProcess: processRows.length,

      // Actual part scan rows + stage 10 engine scan + stage 2010 VIN scan
      totalPartScan:
        partScanRows.length +
        engineScanRows.filter((row) =>
          isSpecialPartScanStage(row.stage_no)
        ).length +
        vinScanRows.filter((row) =>
          isSpecialPartScanStage(row.stage_no)
        ).length,

      totalEngineScan: engineScanRows.length,
      totalVinScan: vinScanRows.length,
      okCount,
      nokCount,
    },
    records,
  };
}

/* =========================
   GET REPORT API
========================= */

exports.getEngineReport = async (req, res) => {
  const { engineNo } = req.params;

  if (!engineNo || !engineNo.trim()) {
    return res.status(400).json({
      success: false,
      message: "Engine No is required",
    });
  }

  try {
    const report = await getEngineReportData(engineNo.trim());

    return res.status(200).json(report);
  } catch (error) {
    console.error("Error fetching engine report:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch engine report",
      error: error.message,
    });
  }
};

/* =========================
   CSV DOWNLOAD API
========================= */

exports.downloadEngineReportCsv = async (req, res) => {
  const { engineNo } = req.params;

  if (!engineNo || !engineNo.trim()) {
    return res.status(400).json({
      success: false,
      message: "Engine No is required",
    });
  }

  try {
    const report = await getEngineReportData(engineNo.trim());

    const csvRows = report.records.map((row, index) => ({
      "Sr No": index + 1,
    
      "Engine No": row.engine_no || "-",
     
      "Stage No": row.stage_no || "-",
      "Stage Name": row.stage_name || "-",
      "Process Data / Barcode": row.data || "-",
      LSL: row.lsl || "-",
      USL: row.usl || "-",
      Result: row.result || "-",
      
     
      Time: formatDateTime(row.created_at),
    }));

    const csv = convertToCSV(csvRows);

    const today = new Date().toISOString().slice(0, 10);
    const safeEngineNo = sanitizeFileName(engineNo);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Engine_Report_${safeEngineNo}_${today}.csv`
    );

    return res.status(200).send(csv);
  } catch (error) {
    console.error("Error downloading engine report CSV:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to download CSV",
      error: error.message,
    });
  }
};