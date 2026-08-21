
// const db = require("../db");

// /* =========================================
//    BASIC SPC HELPERS
// ========================================= */
// function calculateMean(values) {
//   if (!values.length) return null;
//   const sum = values.reduce((a, b) => a + b, 0);
//   return sum / values.length;
// }

// function calculateSampleSD(values, mean) {
//   if (values.length < 2) return 0;

//   const squaredDiffSum = values.reduce((sum, value) => {
//     return sum + Math.pow(value - mean, 2);
//   }, 0);

//   return Math.sqrt(squaredDiffSum / (values.length - 1));
// }

// function calculateCp(usl, lsl, sd) {
//   if (!sd || sd <= 0) return null;
//   return (usl - lsl) / (6 * sd);
// }

// function calculateCpk(usl, lsl, mean, sd) {
//   if (!sd || sd <= 0) return null;

//   const cpu = (usl - mean) / (3 * sd);
//   const cpl = (mean - lsl) / (3 * sd);

//   return Math.min(cpu, cpl);
// }

// function round(value, digits = 3) {
//   if (value === null || value === undefined || Number.isNaN(Number(value))) {
//     return null;
//   }

//   return Number(Number(value).toFixed(digits));
// }



// function getStatusFromCpk(cpk) {
//   if (cpk === null || cpk === undefined || Number.isNaN(Number(cpk))) {
//     return "In Process";
//   }

//   return Number(cpk) >= 1.33 ? "OK" : "Not OK";
// }


// /* =========================================
//    REQUIRED PARTS HELPERS
//    route_step_id -> m_route_part_requirement -> m_part
// ========================================= */

// function safeJson(value, fallback = null) {
//   if (!value) return fallback;

//   if (typeof value === "object") return value;

//   try {
//     return JSON.parse(value);
//   } catch {
//     return fallback;
//   }
// }

// function normalizeText(value) {
//   return String(value || "")
//     .trim()
//     .toLowerCase();
// }

// function getPartDisplayFields(partMaster = {}) {
//   return {
//     part_no:
//       partMaster.part_no ||
//       partMaster.part_code ||
//       partMaster.part_number ||
//       partMaster.code ||
//       null,

//     part_name:
//       partMaster.part_name ||
//       partMaster.name ||
//       partMaster.description ||
//       null,

//     regex_pattern:
//       partMaster.regex_pattern ||
//       partMaster.barcode_regex ||
//       partMaster.barcode_rule ||
//       partMaster.regex ||
//       null,

//     min_len:
//       partMaster.min_len ||
//       partMaster.min_length ||
//       partMaster.barcode_min_length ||
//       null,

//     max_len:
//       partMaster.max_len ||
//       partMaster.max_length ||
//       partMaster.barcode_max_length ||
//       null,
//   };
// }

// function buildRequiredPartsWithScanStatus(requiredParts, currentPartScanPayload) {
//   const requiredList = Array.isArray(requiredParts)
//     ? requiredParts
//     : safeJson(requiredParts, []);

//   const payload = safeJson(currentPartScanPayload, {});
//   const scannedParts = Array.isArray(payload?.parts) ? payload.parts : [];

//   return requiredList.map((req) => {
//     const partMaster = req.part_master || {};
//     const display = getPartDisplayFields(partMaster);

//     const masterCandidates = [
//       req.part_id,
//       display.part_no,
//       partMaster.part_no,
//       partMaster.part_code,
//       partMaster.part_number,
//       partMaster.code,
//       display.part_name,
//       partMaster.part_name,
//       partMaster.name,
//     ]
//       .filter(Boolean)
//       .map(normalizeText);

//     const scannedPart = scannedParts.find((scanPart) => {
//       const scanCandidates = [
//         scanPart.part_id,
//         scanPart.part_no,
//         scanPart.part_code,
//         scanPart.part_number,
//         scanPart.part_name,
//         scanPart.name,
//       ]
//         .filter(Boolean)
//         .map(normalizeText);

//       return scanCandidates.some((x) => masterCandidates.includes(x));
//     });

//     const requiredQty = Number(req.qty_required || 1);
//     const scannedQty = Number(scannedPart?.scanned_qty || 0);
//     const scans = Array.isArray(scannedPart?.scans) ? scannedPart.scans : [];

//     const okScans = scans.filter(
//       (x) => normalizeText(x.result).toUpperCase() === "OK"
//     ).length;

//     const nokScans = scans.filter(
//       (x) => normalizeText(x.result).toUpperCase() === "NOK"
//     ).length;

//     const completed = scannedQty >= requiredQty;

//     return {
//       req_id: req.req_id,
//       route_step_id: req.route_step_id,
//       part_id: req.part_id,

//       part_no: display.part_no,
//       part_name: display.part_name,
//       regex_pattern: display.regex_pattern,
//       min_len: display.min_len,
//       max_len: display.max_len,

//       qty_required: requiredQty,
//       scanned_qty: scannedQty,
//       pending_qty: Math.max(requiredQty - scannedQty, 0),

//       scan_policy: req.scan_policy,
//       mandatory: req.mandatory,

//       status: completed
//         ? "Completed"
//         : scannedQty > 0
//         ? "Partial"
//         : "Pending",

//       completed,
//       ok_scans: okScans,
//       nok_scans: nokScans,

//       scans,
//       scanned_part_payload: scannedPart || null,

//       // full m_part row, useful if frontend needs extra fields
//       part_master: partMaster,
//     };
//   });
// }

// /* =========================================
//    VALUE EXTRACTION FROM value_payload
//    Supports:
//    - DC Tool: attempts[].bolts[].torque
//    - Direct torque payload
//    - Oil filling / Leak test direct value fields
// ========================================= */



// function extractMeasurementsFromPayload(payload, row) {
//   const measurements = [];

//   if (!payload || typeof payload !== "object") {
//     return measurements;
//   }

//   const toNumber = (value) => {
//     if (value === undefined || value === null || value === "") return null;

//     const num = Number(value);
//     return Number.isNaN(num) ? null : num;
//   };

//   const formatName = (key) => {
//     return String(key)
//       .replace(/_/g, " ")
//       .replace(/\b\w/g, (char) => char.toUpperCase());
//   };

//   const pushMeasurement = ({
//     measurement_key,
//     measurement_name,
//     value,
//     angle = null,
//     value_type,
//     process_type = null,
//   }) => {
//     const numericValue = toNumber(value);

//     if (numericValue === null) return;

//     measurements.push({
//       measurement_key,
//       measurement_name,
//       value: numericValue,
//       angle,
//       value_type,
//       process_type,
//       tool_code: row.tool_code || null,
//       tool_type: row.tool_type || null,
//       program_no: row.program_no || null,
//       program_name: row.program_name || null,
//     });
//   };

//   const processValueFields = [
//     // Oil filling
//     "oil_level_value",
//     "oil_value",
//     "oil_qty",
//     "fill_qty",
//     "filled_qty",
//     "quantity",
//     "disvol",
//     "actual_volume",
//     "measured_volume",

//     // Leak test
//     "leak_value",
//     "leak_rate",
//     "leakage_value",
//     "pressure",
//     "pressure_drop",
//     "vacuum",
//     "flow",

//     // Generic
//     "value",
//     "actual_value",
//     "measured_value",
//     "reading",
//     "result_value",
//   ];

//   const extractProcessValues = (source, processType = null) => {
//     if (!source || typeof source !== "object") return;

//     processValueFields.forEach((field) => {
//       if (source[field] !== undefined && source[field] !== null) {
//         const key = field.toUpperCase();

//         pushMeasurement({
//           measurement_key: key,
//           measurement_name: formatName(field),
//           value: source[field],
//           angle: null,
//           value_type: key,
//           process_type: processType,
//         });
//       }
//     });
//   };

//   const extractBoltValues = (attemptOrPayload) => {
//     const bolts = attemptOrPayload?.bolts;

//     if (!bolts) return false;

//     if (Array.isArray(bolts)) {
//       bolts.forEach((boltData, index) => {
//         pushMeasurement({
//           measurement_key: `BOLT_${boltData?.bolt_no || index + 1}`,
//           measurement_name: `Bolt ${boltData?.bolt_no || index + 1}`,
//           value: boltData?.torque,
//           angle: boltData?.angle ?? null,
//           value_type: "TORQUE",
//           process_type: attemptOrPayload?.process_type || "TIGHTENING",
//         });
//       });

//       return true;
//     }

//     if (typeof bolts === "object") {
//       Object.keys(bolts).forEach((boltKey) => {
//         const boltData = bolts[boltKey];

//         pushMeasurement({
//           measurement_key: `BOLT_${boltKey}`,
//           measurement_name: `Bolt ${boltKey}`,
//           value: boltData?.torque,
//           angle: boltData?.angle ?? null,
//           value_type: "TORQUE",
//           process_type: attemptOrPayload?.process_type || "TIGHTENING",
//         });
//       });

//       return true;
//     }

//     return false;
//   };

//   const attempts = Array.isArray(payload.attempts) ? payload.attempts : [];

//   if (attempts.length > 0) {
//     const finalAttempt = attempts[attempts.length - 1];

//     const hasBoltData = extractBoltValues(finalAttempt);

//     if (!hasBoltData) {
//       extractProcessValues(
//         finalAttempt,
//         finalAttempt?.process_type || payload?.process_type || null
//       );
//     }

//     return measurements;
//   }

//   if (payload.torque !== undefined && payload.torque !== null) {
//     pushMeasurement({
//       measurement_key: `BOLT_${payload.bolt_no || "1"}`,
//       measurement_name: `Bolt ${payload.bolt_no || "1"}`,
//       value: payload.torque,
//       angle: payload.angle ?? null,
//       value_type: "TORQUE",
//       process_type: payload.process_type || "TIGHTENING",
//     });

//     return measurements;
//   }

//   extractProcessValues(payload, payload.process_type || null);

//   return measurements;
// }

// /* =========================================
//    CALCULATE CP / CPK FOR ONE ROUTE STEP
// ========================================= */
// async function calculateCpCpkForRouteStep(routeStepId, limit = 300) {
//   if (!routeStepId) {
//     return {
//       cp: null,
//       cpk: null,
//       mean: null,
//       sd: null,
//       count: 0,
//       status: "In Process",
//       groups: [],
//     };
//   }

//   const query = `
//     SELECT
//       pr.result_id,
//       pr.event_ts,
//       pr.vin_no,
//       pr.route_step_id,
//       pr.result,
//       pr.lsl,
//       pr.usl,
//       pr.value_payload,
//       pr.program_no,
//       pr.tool_id,

//       t.tool_code,
//       t.tool_type,

//       prog.program_name
//     FROM public.t_process_result pr
//     LEFT JOIN public.m_tool t
//       ON pr.tool_id = t.tool_id
//     LEFT JOIN public.m_tool_program prog
//       ON pr.program_no = prog.program_no
//      AND pr.tool_id = prog.tool_id
//     WHERE pr.route_step_id = $1
//       AND pr.lsl IS NOT NULL
//       AND pr.usl IS NOT NULL
//       AND pr.value_payload IS NOT NULL
//     ORDER BY pr.result_id DESC
//     LIMIT $2
//   `;

// const [result, sampleResult] = await Promise.all([
//   db.query(query, [routeStepId, Number(limit)]),

//   db.query(
//     `
//     SELECT COUNT(DISTINCT TRIM(vin_no)) AS total_samples
//     FROM public.t_process_result
//     WHERE route_step_id = $1
//       AND vin_no IS NOT NULL
//       AND TRIM(vin_no) <> ''
//     `,
//     [routeStepId]
//   ),
// ]);

// const rows = result.rows || [];

// const engineCount = Number(
//   sampleResult.rows?.[0]?.total_samples || 0
// );

//   if (!rows.length) {
//     return {
//       cp: null,
//       cpk: null,
//       mean: null,
//       sd: null,
//       count: 0,
//       status: "In Process",
//       groups: [],
//     };
//   }

//   const groups = {};

//   rows.reverse().forEach((row) => {
//     const lsl = Number(row.lsl);
//     const usl = Number(row.usl);

//     if (Number.isNaN(lsl) || Number.isNaN(usl)) return;

//     const measurements = extractMeasurementsFromPayload(row.value_payload, row);

//     measurements.forEach((m) => {
//       const key = [
//         row.route_step_id,
//         m.program_no || "NO_PROGRAM",
//         m.tool_code || "NO_TOOL",
//         m.measurement_key,
//       ].join("_");

//       if (!groups[key]) {
//         groups[key] = {
//           route_step_id: row.route_step_id,
//           measurement_key: m.measurement_key,
//           measurement_name: m.measurement_name,
//           value_type: m.value_type,
//           tool_code: m.tool_code,
//           tool_type: m.tool_type,
//           program_no: m.program_no,
//           program_name: m.program_name,
//           lsl,
//           usl,
//           records: [],
//         };
//       }

//       groups[key].records.push({
//         result_id: row.result_id,
//         event_ts: row.event_ts,
//         vin_no: row.vin_no,
//         value: m.value,
//         angle: m.angle,
//         result: row.result,
//       });
//     });
//   });

//   const calculatedGroups = Object.values(groups).map((group) => {
//     const values = group.records
//       .map((x) => Number(x.value))
//       .filter((x) => !Number.isNaN(x));

//     if (values.length < 2) {
//       return {
//         ...group,
//         calculation: {
//           count: values.length,
//           mean: values.length ? round(values[0]) : null,
//           sd: null,
//           cp: null,
//           cpk: null,
//           status: "In Process",
//           message: "Minimum 2 records required",
//         },
//       };
//     }

//     const mean = calculateMean(values);
//     const sd = calculateSampleSD(values, mean);

//     if (!sd || sd <= 0) {
//       return {
//         ...group,
//         calculation: {
//           count: values.length,
//           mean: round(mean),
//           sd: round(sd),
//           cp: null,
//           cpk: null,
//           status: "In Process",
//           message: "SD is zero, Cp/Cpk cannot be calculated",
//         },
//       };
//     }

//     const cp = calculateCp(group.usl, group.lsl, sd);
//     const cpk = calculateCpk(group.usl, group.lsl, mean, sd);

//     return {
//       ...group,
//       calculation: {
//         count: values.length,
//         mean: round(mean),
//         sd: round(sd),
//         cp: round(cp),
//         cpk: round(cpk),
//         status: getStatusFromCpk(cpk),
//       },
//     };
//   });

//   const validCp = calculatedGroups
//     .map((x) => x.calculation.cp)
//     .filter((x) => x !== null && x !== undefined && !Number.isNaN(Number(x)));

//   const validCpk = calculatedGroups
//     .map((x) => x.calculation.cpk)
//     .filter((x) => x !== null && x !== undefined && !Number.isNaN(Number(x)));

//   const validMean = calculatedGroups
//     .map((x) => x.calculation.mean)
//     .filter((x) => x !== null && x !== undefined && !Number.isNaN(Number(x)));

//   const validSd = calculatedGroups
//     .map((x) => x.calculation.sd)
//     .filter((x) => x !== null && x !== undefined && !Number.isNaN(Number(x)));

//   const avgCp =
//     validCp.length > 0
//       ? validCp.reduce((a, b) => a + Number(b), 0) / validCp.length
//       : null;

//   const avgCpk =
//     validCpk.length > 0
//       ? validCpk.reduce((a, b) => a + Number(b), 0) / validCpk.length
//       : null;

//   const avgMean =
//     validMean.length > 0
//       ? validMean.reduce((a, b) => a + Number(b), 0) / validMean.length
//       : null;

//   const avgSd =
//     validSd.length > 0
//       ? validSd.reduce((a, b) => a + Number(b), 0) / validSd.length
//       : null;

//   return {
//    cp:
//   validCp.length > 0
//     ? round(Math.min(...validCp), 2)
//     : null,

// cpk:
//   validCpk.length > 0
//     ? round(Math.min(...validCpk), 2)
//     : null,
//     mean: round(avgMean, 3),
//     sd: round(avgSd, 3),
//    count: engineCount,
// measurement_count: calculatedGroups.reduce(
//   (sum, x) => sum + Number(x.calculation.count || 0),
//   0
// ),
//     status: getStatusFromCpk(avgCpk),
//     groups: calculatedGroups,
//   };
// }




// async function getTrendRecordsForStage(stageId) {
//   if (!stageId) {
//     return [];
//   }

//   const query = `
//     SELECT
//       pr.result_id,
//       pr.event_ts,
//       pr.vin_no,
//       pr.route_step_id,
//       pr.result,
//       pr.lsl,
//       pr.usl,
//       pr.value_payload,
//       pr.program_no,
//       pr.tool_id,

//       rs.stage_id,
//       rs.seq_no,

//       t.tool_code,
//       t.tool_type,

//       prog.program_name
//     FROM public.t_process_result pr
//     INNER JOIN public.m_route_step rs
//       ON pr.route_step_id = rs.route_step_id
//     LEFT JOIN public.m_tool t
//       ON pr.tool_id = t.tool_id
//     LEFT JOIN public.m_tool_program prog
//       ON pr.program_no = prog.program_no
//      AND pr.tool_id = prog.tool_id
//     WHERE rs.stage_id = $1
//       AND pr.value_payload IS NOT NULL
//     ORDER BY pr.result_id ASC
//   `;

//   const result = await db.query(query, [stageId]);

//   const rows = result.rows || [];

//   const records = [];

//   rows.forEach((row) => {
//     const measurements = extractMeasurementsFromPayload(
//       row.value_payload,
//       row
//     );

//     measurements.forEach((m) => {
//       records.push({
//         resultId: row.result_id,
//         time: row.event_ts,
//         engine: row.vin_no,

//         routeStepId: row.route_step_id,
//         stageId: row.stage_id,

//         torque: m.value,
//         angle: m.angle,

//         result: row.result,

//         measurementName: m.measurement_name,

//         machine: m.tool_code || "-",

//         program:
//           row.program_name ||
//           row.program_no ||
//           "-",

//         lsl: row.lsl,
//         usl: row.usl,
//       });
//     });
//   });

//   return records;
// }

// async function getPartScanStatsForRouteStep(
//   routeStepId,
//   engineNo,
//   limit = 300
// ) {
//   if (!routeStepId) {
//     return {
//       count: 0,
//       status: "In Process",
//       has_current_engine: false,
//       latest_result: null,
//       latest_line_status: null,
//       latest_scan_time: null,
//       records: [],
//     };
//   }

//   const query = `
//     WITH latest_samples AS (
//       SELECT DISTINCT ON (TRIM(tps.vin_no))
//         tps.scan_id,
//         tps.event_ts,
//         tps.vin_no,
//         tps.route_step_id,
//         tps.result,
//         tps.line_status,
//         tps.barcode_value,
//         tps.reason,
//         tps.shift_no,
//         tps.payload
//       FROM public.t_part_scan tps
//       WHERE tps.route_step_id = $1
//         AND tps.vin_no IS NOT NULL
//         AND TRIM(tps.vin_no) <> ''
//       ORDER BY TRIM(tps.vin_no), tps.scan_id DESC
//     ),

//     limited_samples AS (
//       SELECT *
//       FROM latest_samples
//       ORDER BY scan_id DESC
//       LIMIT $2
//     ),

//     current_engine AS (
//       SELECT
//         tps.scan_id,
//         tps.event_ts,
//         tps.vin_no,
//         tps.result,
//         tps.line_status
//       FROM public.t_part_scan tps
//       WHERE tps.route_step_id = $1
//         AND (
//           $3::text IS NULL
//           OR LOWER(TRIM(tps.vin_no)) =
//              LOWER(TRIM($3::text))
//         )
//       ORDER BY tps.scan_id DESC
//       LIMIT 1
//     )

// SELECT json_build_object(
//   'count',
//   (
//     SELECT COUNT(DISTINCT TRIM(tps.vin_no))
//     FROM public.t_part_scan tps
//     WHERE tps.route_step_id = $1
//       AND tps.vin_no IS NOT NULL
//       AND TRIM(tps.vin_no) <> ''
//   ),

//   'has_current_engine',
//   EXISTS(SELECT 1 FROM current_engine),

//   'latest_result',
//   (SELECT result::text FROM current_engine LIMIT 1),

//   'latest_line_status',
//   (SELECT line_status::text FROM current_engine LIMIT 1),

//   'latest_scan_time',
//   (SELECT event_ts FROM current_engine LIMIT 1),

//   'records',
//   COALESCE(
//     (
//       SELECT json_agg(
//         json_build_object(
//           'scan_id', ls.scan_id,
//           'event_ts', ls.event_ts,
//           'vin_no', ls.vin_no,
//           'route_step_id', ls.route_step_id,
//           'barcode_value', ls.barcode_value,
//           'result', ls.result,
//           'line_status', ls.line_status,
//           'reason', ls.reason,
//           'shift_no', ls.shift_no,
//           'payload', ls.payload
//         )
//         ORDER BY ls.scan_id DESC
//       )
//       FROM limited_samples ls
//     ),
//     '[]'::json
//   )
// ) AS data
//   `;

//   const result = await db.query(query, [
//     routeStepId,
//     Number(limit),
//     engineNo || null,
//   ]);

//   const data = result.rows?.[0]?.data || {};

//   return {
//     count: Number(data.count || 0),
//     status: data.has_current_engine
//       ? "Completed"
//       : "In Process",

//     has_current_engine: Boolean(
//       data.has_current_engine
//     ),

//     latest_result: data.latest_result || null,

//     latest_line_status:
//       data.latest_line_status || null,

//     latest_scan_time:
//       data.latest_scan_time || null,

//     records: Array.isArray(data.records)
//       ? data.records
//       : [],
//   };
// }


// /* =========================================
//    GET FULL DATA WITH STAGE-WISE CP / CPK
//    STAGE → CURRENT ENGINE → MODEL → ROUTE → OPERATION → CP/CPK
// ========================================= */
// exports.getFullStageFlow = async (req, res) => {
//   try {
//     const {
//       line_id,
//       stage_id,
//       engine_no,
//       model_sku,
//       limit = 300,
//     } = req.query;

//     const filters = [];
//     const values = [];

//     if (line_id) {
//       values.push(line_id);
//       filters.push(`s.line_id = $${values.length}`);
//     }

//     if (stage_id) {
//       values.push(stage_id);
//       filters.push(`s.stage_id = $${values.length}`);
//     }

//     if (engine_no) {
//       values.push(engine_no);
//       filters.push(`sei.engine_no = $${values.length}`);
//     }

//     if (model_sku) {
//       values.push(model_sku);
//       filters.push(`m.model_code = $${values.length}`);
//     }

//     const whereClause = filters.length
//       ? `WHERE ${filters.join(" AND ")}`
//       : "";

//     const query = `
//       SELECT DISTINCT
//         s.stage_id,
//         s.line_id,
//         s.stage_code,
//         s.stage_no,
//         s.stage_name,
//         s.stage_type,

//         sei.engine_no,
//         sei.updated_at AS engine_updated_at,

//        COALESCE(es.sku, vs.model_code) AS model_sku,

//         m.model_id,
//         m.model_code,
//         m.model_name,

//         r.route_id,
//         r.route_version,

//         rs.route_step_id,
//         rs.seq_no,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,

//         op.operation_id,
//         op.operation_name,

//        CASE 
//   WHEN pr.route_step_id IS NOT NULL THEN true
//   ELSE false
// END AS has_process_result,

// CASE 
//   WHEN ps.route_step_id IS NOT NULL THEN true
//   ELSE false
// END AS has_part_scan_result,

// current_pr.result::text AS current_process_result,

// CASE 
//   WHEN current_ps.vin_no IS NOT NULL THEN true
//   ELSE false
// END AS has_current_part_scan,

// current_ps.result::text AS current_part_scan_result,
// current_ps.line_status::text AS current_part_scan_line_status,

// req_parts.required_parts AS required_parts,
// current_ps.payload AS current_part_scan_payload,

// CASE
//   WHEN current_pr.result IS NOT NULL THEN current_pr.result::text
//   WHEN current_ps.vin_no IS NOT NULL THEN 'Completed'
//   ELSE 'In Process'
// END AS current_engine_status

//       FROM public.m_stage s

//       LEFT JOIN (
//         SELECT DISTINCT ON (stage_id)
//           stage_id,
//           engine_no,
//           updated_at
//         FROM public.t_stage_engine_index
//         ORDER BY stage_id, updated_at DESC
//       ) sei
//         ON s.stage_id = sei.stage_id

//       LEFT JOIN public.t_engine_scan es
//         ON sei.engine_no = es.engine_no

//       LEFT JOIN public.m_model m
//         ON es.sku = m.model_code

//       LEFT JOIN public.m_route r
//         ON m.model_id = r.model_id

//       LEFT JOIN public.m_route_step rs
//         ON r.route_id = rs.route_id
//        AND rs.stage_id = s.stage_id

//       LEFT JOIN public.m_operation op
//         ON rs.operation_id = op.operation_id

//      LEFT JOIN LATERAL (
//   SELECT latest_result.result
//   FROM (
    
//     -- Process result
//     SELECT
//       tpr.result::text AS result,
//       tpr.event_ts
//     FROM public.t_process_result tpr
//     WHERE tpr.vin_no = sei.engine_no
//       AND tpr.route_step_id = rs.route_step_id

//     UNION ALL

//     -- Part scan result
//     SELECT
//       tps.result::text AS result,
//       tps.event_ts
//     FROM public.t_part_scan tps
//     WHERE tps.vin_no = sei.engine_no
//       AND tps.route_step_id = rs.route_step_id

//   ) latest_result
//   ORDER BY latest_result.event_ts DESC
//   LIMIT 1
// ) current_pr
//   ON true

// LEFT JOIN LATERAL (
//   SELECT
//     tps.vin_no,
//     tps.result,
//     tps.line_status,
//     tps.payload::jsonb AS payload
//   FROM public.t_part_scan tps
//   WHERE tps.vin_no = sei.engine_no
//     AND tps.route_step_id = rs.route_step_id
//   ORDER BY tps.scan_id DESC
//   LIMIT 1
// ) current_ps
//   ON true


//   LEFT JOIN LATERAL (
//   SELECT
//     COALESCE(
//       jsonb_agg(
//         jsonb_build_object(
//           'req_id', rpr.req_id,
//           'route_step_id', rpr.route_step_id,
//           'part_id', rpr.part_id,
//           'qty_required', rpr.qty_required,
//           'scan_policy', rpr.scan_policy::text,
//           'mandatory', rpr.mandatory,
//           'part_master', to_jsonb(p)
//         )
//         ORDER BY rpr.mandatory DESC, rpr.req_id
//       ),
//       '[]'::jsonb
//     ) AS required_parts
//   FROM public.m_route_part_requirement rpr
//   INNER JOIN public.m_part p
//     ON p.part_id = rpr.part_id
//   WHERE rpr.route_step_id = rs.route_step_id
// ) req_parts
//   ON true


//       LEFT JOIN (
//         SELECT DISTINCT route_step_id
//         FROM public.t_process_result
//         WHERE lsl IS NOT NULL
//           AND usl IS NOT NULL
//           AND value_payload IS NOT NULL
//       ) pr
//         ON pr.route_step_id = rs.route_step_id


//         LEFT JOIN (
//   SELECT DISTINCT route_step_id
//   FROM public.t_part_scan
//   WHERE vin_no IS NOT NULL
//     AND TRIM(vin_no) <> ''
// ) ps
//   ON ps.route_step_id = rs.route_step_id

//       ${whereClause}

//       ORDER BY s.stage_no, rs.seq_no
//     `;

//     const result = await db.query(query, values);
//     const rows = result.rows || [];

//     const finalRows = await Promise.all(
//   rows.map(async (row) => {
//     let capability = {
//       cp: null,
//       cpk: null,
//       mean: null,
//       sd: null,
//       count: 0,
//       measurement_count: 0,
//       status: "In Process",
//       groups: [],
//     };

//     let partScanStats = {
//       count: 0,
//       status: "In Process",
//       has_current_engine: false,
//       latest_result: null,
//       latest_line_status: null,
//       latest_scan_time: null,
//     };

//     let trendRecords = [];

//     if (row.route_step_id && row.has_process_result) {
//       capability = await calculateCpCpkForRouteStep(
//         row.route_step_id,
//         Number(limit)
//       );
//     }
    
// if (row.stage_id && row.has_process_result) {
//   trendRecords = await getTrendRecordsForStage(row.stage_id);
// }


//     if (row.route_step_id && row.has_part_scan_result) {
//       partScanStats = await getPartScanStatsForRouteStep(
//         row.route_step_id,
//         row.engine_no,
//         Number(limit)
//       );
//     }

//     const isPartScanStage =
//       String(row.stage_type || "").toUpperCase() === "PART_SCAN";

//     const usePartScanSample =
//       row.has_part_scan_result && (isPartScanStage || !row.has_process_result);
      
//       const requiredParts = buildRequiredPartsWithScanStatus(
//   row.required_parts,
//   row.current_part_scan_payload
// );

// const requiredPartsCompletedCount = requiredParts.filter(
//   (x) => x.completed
// ).length;

// const requiredPartsPendingCount = requiredParts.filter(
//   (x) => !x.completed
// ).length;

//     return {
//       ...row,

//       current_engine_status:
//         row.current_engine_status ||
//         (usePartScanSample ? partScanStats.status : "In Process"),

//       cp: usePartScanSample ? null : capability.cp,
//       cpk: usePartScanSample ? null : capability.cpk,
//       mean: usePartScanSample ? null : capability.mean,
//       sd: usePartScanSample ? null : capability.sd,

//       sample_count: usePartScanSample ? partScanStats.count : capability.count,
//       measurement_count: usePartScanSample ? 0 : capability.measurement_count,

//       capability_status: usePartScanSample
//         ? partScanStats.status
//         : capability.status,

//       part_scan_sample_count: partScanStats.count,
//       part_scan_status: partScanStats.status,
//       part_scan_completed: partScanStats.has_current_engine,
//       part_scan_result: partScanStats.latest_result,
//       part_scan_line_status: partScanStats.latest_line_status,
//       part_scan_time: partScanStats.latest_scan_time,

//       part_scan_records: partScanStats.records,

//       required_parts: requiredParts,
// required_parts_count: requiredParts.length,
// required_parts_completed_count: requiredPartsCompletedCount,
// required_parts_pending_count: requiredPartsPendingCount,


//       cp_groups: usePartScanSample ? [] : capability.groups,
//       trend_records: trendRecords,
//         trend_records_count: Array.isArray(trendRecords)
//     ? trendRecords.length
//     : 0,
//     };
//   })
// );

// // =========================================
// // INDUSTRIAL SPC SUMMARY LOGIC
// // =========================================

// // Only statistically stable rows
// const statisticallyValidRows = finalRows.filter(
//   (x) =>
//     x.cpk !== null &&
//     x.cpk !== undefined &&
//     !Number.isNaN(Number(x.cpk)) &&
//     Number(x.measurement_count || 0) >= 30
// );

// // Valid Cp/Cpk
// const validCp = statisticallyValidRows
//   .map((x) => Number(x.cp))
//   .filter((x) => !Number.isNaN(x));

// const validCpk = statisticallyValidRows
//   .map((x) => Number(x.cpk))
//   .filter((x) => !Number.isNaN(x));

// // Worst-case capability
// const worstCp =
//   validCp.length > 0
//     ? Math.min(...validCp)
//     : null;

// const worstCpk =
//   validCpk.length > 0
//     ? Math.min(...validCpk)
//     : null;

// // Weighted averages
// const totalMeasurements = statisticallyValidRows.reduce(
//   (sum, row) => sum + Number(row.measurement_count || 0),
//   0
// );

// const weightedCp =
//   totalMeasurements > 0
//     ? statisticallyValidRows.reduce((sum, row) => {
//         return (
//           sum +
//           Number(row.cp || 0) *
//             Number(row.measurement_count || 0)
//         );
//       }, 0) / totalMeasurements
//     : null;

// const weightedCpk =
//   totalMeasurements > 0
//     ? statisticallyValidRows.reduce((sum, row) => {
//         return (
//           sum +
//           Number(row.cpk || 0) *
//             Number(row.measurement_count || 0)
//         );
//       }, 0) / totalMeasurements
//     : null;

// // Unique critical stages
// const criticalStages = new Set(
//   statisticallyValidRows
//     .filter((x) => Number(x.cpk) < 1.33)
//     .map((x) => x.stage_id)
// );

// const criticalCount = criticalStages.size;

// // Best stable stage
// const bestStage = [...statisticallyValidRows]
//   .sort((a, b) => Number(b.cpk) - Number(a.cpk))[0];

// // Overall line status
// let overallStatus = "OK";

// if (
//   worstCpk !== null &&
//   worstCpk < 1.33
// ) {
//   overallStatus = "Critical";
// }

// // Final response
// res.json({
//   success: true,
//   count: finalRows.length,

//   summary: {
//     worst_cp: round(worstCp, 2),
//     worst_cpk: round(worstCpk, 2),

//     weighted_avg_cp: round(weightedCp, 2),
//     weighted_avg_cpk: round(weightedCpk, 2),

//     critical_stage_count: criticalCount,

//     statistically_valid_stages:
//       statisticallyValidRows.length,

//     total_measurements: totalMeasurements,

//     overall_status: overallStatus,

//     best_stage: bestStage
//       ? {
//           stage_no: bestStage.stage_no,
//           stage_code: bestStage.stage_code,
//           stage_name: bestStage.stage_name,
//           operation_name: bestStage.operation_name,

//           cp: round(bestStage.cp, 2),
//           cpk: round(bestStage.cpk, 2),

//           sample_count: bestStage.sample_count,
//           measurement_count:
//             bestStage.measurement_count,
//         }
//       : null,
//   },

//   data: finalRows,
// });

//   } catch (error) {
//     console.error("getFullStageFlow error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching full stage flow data",
//       error: error.message,
//     });
//   }
// };


// exports.getProcessStageDashboard = async (req, res) => {
//   try {
//     const {
//       stage_id,
//       shift_no,
//       model_id,

//       // Torque trend filters
//       from_date,
//       to_date,
//       from_time,
//       to_time,
//     } = req.query;

//     const date = req.query.date || getISTDateString();

//     // =========================================================
//     // 1. VALIDATION
//     // =========================================================
//     if (!stage_id) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id is required",
//       });
//     }

//     // =========================================================
//     // 2. RESOLVE SHIFT
//     //
//     // If shift_no is passed:
//     //   -> selected shift
//     //
//     // If shift_no is not passed:
//     //   -> current running shift
//     // =========================================================
//     const {
//       shift,
//       shiftStartTs,
//       shiftEndTs,
//     } = await resolveShift({
//       shiftNo: shift_no,
//       date,
//     });

//     // =========================================================
//     // 3. GET STAGE + CURRENT LIVE ENGINE + MODEL + ROUTE STEP
//     //
//     // Flow:
//     //
//     // m_stage
//     //   -> t_stage_engine_index
//     //   -> t_engine_scan
//     //   -> m_model
//     //   -> m_route
//     //   -> m_route_step
//     //   -> m_operation
//     //
//     // IMPORTANT:
//     // Route step here belongs to CURRENT LIVE ENGINE MODEL.
//     // This routeStepId is used ONLY for LIVE process info
//     // (tool / program / LSL / USL tile) and allow_bypass of the
//     // CURRENT engine. Historical/shift-level data uses
//     // allRouteStepIds (resolved separately below), so it does
//     // NOT depend on whether an engine is currently on the pitch.
//     // =========================================================
//     const stageResult = await db.query(
//       `
//       WITH latest_engine AS (
//         SELECT DISTINCT ON (sei.stage_id)
//           sei.stage_id,
//           TRIM(sei.engine_no) AS engine_no,
//           sei.updated_at

//         FROM public.t_stage_engine_index sei

//         WHERE sei.stage_id = $1

//         ORDER BY
//           sei.stage_id,
//           sei.updated_at DESC
//       )

//       SELECT
//         s.stage_id,
//         s.line_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,

//         le.engine_no AS live_engine,
//         le.updated_at AS engine_updated_at,

//         es.sku AS model_sku,

//         m.model_id,
//         m.model_code,
//         m.model_name,

//         r.route_id,
//         r.route_version,

//         rs.route_step_id,
//         rs.seq_no,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,

//         op.operation_id,
//         op.operation_name

//       FROM public.m_stage s

//       LEFT JOIN latest_engine le
//         ON le.stage_id = s.stage_id

//       LEFT JOIN public.t_engine_scan es
//         ON TRIM(es.engine_no) = le.engine_no

//       LEFT JOIN public.m_model m
//         ON m.model_code = es.sku

//       LEFT JOIN public.m_route r
//         ON r.model_id = m.model_id

//       LEFT JOIN public.m_route_step rs
//         ON rs.route_id = r.route_id
//        AND rs.stage_id = s.stage_id

//       LEFT JOIN public.m_operation op
//         ON op.operation_id = rs.operation_id

//       WHERE s.stage_id = $1

//       ORDER BY
//         r.route_version DESC NULLS LAST,
//         rs.seq_no ASC NULLS LAST

//       LIMIT 1
//       `,
//       [stage_id]
//     );

//     if (!stageResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage not found",
//       });
//     }

//     const stage = stageResult.rows[0];

//     // =========================================================
//     // ALL ROUTE STEPS FOR THIS STAGE (ACROSS ALL MODELS)
//     //
//     // Used for historical/shift-level data (OK/NOK, torque trend,
//     // model-wise, bypass/interlock) so these do NOT depend on
//     // whether a live engine currently sits on the pitch.
//     // =========================================================
//     const allRouteStepsResult = await db.query(
//       `
//       SELECT DISTINCT rs.route_step_id
//       FROM public.m_route_step rs
//       WHERE rs.stage_id = $1
//         AND rs.route_step_id IS NOT NULL
//       `,
//       [stage_id]
//     );

//     const allRouteStepIds = allRouteStepsResult.rows.map(
//       (row) => row.route_step_id
//     );

//     // =========================================================
//     // PROCESS STAGE VALIDATION
//     // =========================================================
//     const stageType = String(stage.stage_type || "")
//       .trim()
//       .toUpperCase();

//     if (stageType === "PART_SCAN") {
//       return res.status(400).json({
//         success: false,
//         message:
//           "This is a PART_SCAN stage. Use the part-scan dashboard API.",
//       });
//     }

//     const routeStepId = stage.route_step_id;
//     const rawLiveEngine = String(stage.live_engine || "").trim();

// const isBlankPitch =
//   !rawLiveEngine ||
//   ["BLANKPITCH", "BLANK PITCH", "BLANK_PITCH", "NULL", "-"].includes(
//     rawLiveEngine.toUpperCase()
//   );

// const liveEngine = isBlankPitch ? null : rawLiveEngine;

//     // =========================================================
//     // 4. MODEL FILTER FOR TORQUE TREND
//     //
//     // Default:
//     //   Current live engine model
//     //
//     // Selected:
//     //   model_id from frontend
//     // =========================================================
//     const selectedModelId =
//       model_id ||
//       stage.model_id ||
//       null;

//     // =========================================================
//     // 5. TORQUE TREND TIME WINDOW
//     //
//     // Default:
//     //   current selected/current shift
//     //
//     // Custom:
//     //   frontend date/time filters
//     // =========================================================
//     const trendStartTs = from_date
//       ? `${from_date} ${from_time || "00:00:00"}`
//       : shiftStartTs;

//     const trendEndTs = to_date
//       ? `${to_date} ${to_time || "23:59:59"}`
//       : shiftEndTs;

//     // =========================================================
//     // 6. RUN ALL INDEPENDENT DASHBOARD QUERIES IN PARALLEL
//     // =========================================================
//     const [
//       liveProcessResult,
//       routeStepRecipeResult,
//       shiftProcessResult,
//       reworkResult,
//       torqueTrendResult,
//       modelWiseResult,
//       bypassInterlockResult,
//     ] = await Promise.all([
//       // =======================================================
//       // A. CURRENT LIVE ENGINE PROCESS RESULT
//       //
//       // Used for:
//       // - engine status
//       // - tool
//       // - tool type
//       // - program
//       // - LSL
//       // - USL
//       //
//       // Tied to the CURRENT live engine's route step on purpose.
//       // =======================================================
//       routeStepId && liveEngine
//         ? db.query(
//             `
//             SELECT
//               pr.result_id,
//               pr.event_ts,
//               pr.vin_no,
//               pr.route_step_id,
//               pr.result,
//               pr.lsl,
//               pr.usl,
//               pr.program_no,
//               pr.tool_id,

//               t.tool_code,
//               t.tool_type,

//               prog.program_name

//             FROM public.t_process_result pr

//             LEFT JOIN public.m_tool t
//               ON t.tool_id = pr.tool_id

//             LEFT JOIN public.m_tool_program prog
//               ON prog.tool_id = pr.tool_id
//              AND prog.program_no = pr.program_no

//             WHERE pr.route_step_id = $1

//               AND LOWER(TRIM(pr.vin_no)) =
//                   LOWER(TRIM($2))

//             ORDER BY
//               pr.event_ts DESC NULLS LAST,
//               pr.result_id DESC

//             LIMIT 1
//             `,
//             [
//               routeStepId,
//               liveEngine,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // A2. FALLBACK ROUTE-STEP TOOL / PROGRAM / LIMITS
//       //
//       // Used when the live engine has no process result yet.
//       // =======================================================
//       routeStepId
//         ? db.query(
//             `
//             SELECT
//               rp.tool_id,
//               rp.program_id,
//               rp.lsl,
//               rp.usl,
//               t.tool_code,
//               t.tool_type,
//               tp.program_no,
//               tp.program_name
//             FROM public.m_route_step rs
//             LEFT JOIN public.m_recipe r
//               ON r.route_step_id = rs.route_step_id
//             LEFT JOIN public.m_recipe_process rp
//               ON rp.recipe_id = r.recipe_id
//             LEFT JOIN public.m_tool t
//               ON t.tool_id = rp.tool_id
//             LEFT JOIN public.m_tool_program tp
//               ON tp.program_id = rp.program_id
//             WHERE rs.route_step_id = $1
//             ORDER BY rp.created_at DESC NULLS LAST
//             LIMIT 1
//             `,
//             [routeStepId]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // B. PROCESS RECORDS FOR THIS STAGE + SELECTED SHIFT
//       //
//       // Used for:
//       // - OK
//       // - NOK
//       // - Cp
//       // - Cpk
//       // - hourly OK/NOK
//       //
//       // IMPORTANT:
//       // Uses ALL route steps for this stage (across every model),
//       // NOT just the current live engine's route step. This keeps
//       // shift-level data visible even when the pitch is blank.
//       // =======================================================
//       allRouteStepIds.length
//         ? db.query(
//             `
//             SELECT
//               pr.result_id,
//               pr.event_ts,
//               pr.vin_no,
//               pr.route_step_id,
//               pr.result,
//               pr.lsl,
//               pr.usl,
//               pr.value_payload,
//               pr.program_no,
//               pr.tool_id,

//               t.tool_code,
//               t.tool_type,

//               prog.program_name

//             FROM public.t_process_result pr

//             LEFT JOIN public.m_tool t
//               ON t.tool_id = pr.tool_id

//             LEFT JOIN public.m_tool_program prog
//               ON prog.tool_id = pr.tool_id
//              AND prog.program_no = pr.program_no

//             WHERE pr.route_step_id = ANY($1::uuid[])

//               AND pr.event_ts IS NOT NULL

//               AND (
//                 pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) >= $2::timestamp

//               AND (
//                 pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) < $3::timestamp

//               AND pr.vin_no IS NOT NULL

//               AND TRIM(pr.vin_no) <> ''

//             ORDER BY
//               pr.event_ts ASC,
//               pr.result_id ASC
//             `,
//             [
//               allRouteStepIds,
//               shiftStartTs,
//               shiftEndTs,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // C. REWORK FOR CURRENT STAGE + CURRENT SHIFT
//       //
//       // Match priority:
//       // 1. route_step_id
//       // 2. stage_code
//       // 3. stage_no
//       // =======================================================
//       db.query(
//         `
//         SELECT

//           COUNT(*) FILTER (
//             WHERE UPPER(TRIM(sr.rework_type::text)) = 'INLINE'
//           )::int AS inline_rework,

//           COUNT(*) FILTER (
//             WHERE UPPER(TRIM(sr.rework_type::text)) = 'OFFLINE'
//           )::int AS offline_rework

//         FROM public.t_stage_rework sr

//         WHERE
//           sr.rework_datetime IS NOT NULL

//           AND (
//             sr.rework_datetime AT TIME ZONE 'Asia/Kolkata'
//           ) >= $1::timestamp

//           AND (
//             sr.rework_datetime AT TIME ZONE 'Asia/Kolkata'
//           ) < $2::timestamp

//           AND (
//             (
//               $3::uuid IS NOT NULL
//               AND sr.route_step_id = $3::uuid
//             )

//             OR

//             UPPER(
//               REGEXP_REPLACE(
//                 COALESCE(sr.stage_code::text, ''),
//                 '[^A-Z0-9]',
//                 '',
//                 'g'
//               )
//             )
//             =
//             UPPER(
//               REGEXP_REPLACE(
//                 COALESCE($4::text, ''),
//                 '[^A-Z0-9]',
//                 '',
//                 'g'
//               )
//             )

//             OR

//             REGEXP_REPLACE(
//               COALESCE(sr.stage_code::text, ''),
//               '\\D',
//               '',
//               'g'
//             )
//             =
//             $5::text
//           )
//         `,
//         [
//           shiftStartTs,
//           shiftEndTs,
//           routeStepId || null,
//           stage.stage_code || "",
//           String(stage.stage_no || ""),
//         ]
//       ),

//       // =======================================================
//       // D. TORQUE TREND
//       //
//       // Filtered by:
//       // - stage route steps (ALL models, so it survives blank pitch)
//       // - model (optional filter from frontend)
//       // - date/time
//       //
//       // Default model:
//       // current live engine model (or none, meaning all models)
//       //
//       // Default time:
//       // current selected/current shift
//       // =======================================================
//       allRouteStepIds.length
//         ? db.query(
//             `
//             SELECT
//               pr.result_id,
//               pr.event_ts,
//               pr.vin_no,
//               pr.route_step_id,
//               pr.result,
//               pr.lsl,
//               pr.usl,
//               pr.value_payload,
//               pr.program_no,
//               pr.tool_id,

//               t.tool_code,
//               t.tool_type,

//               prog.program_name,

//               es.sku AS model_code,

//               m.model_id,
//               m.model_name

//             FROM public.t_process_result pr

//             LEFT JOIN public.m_tool t
//               ON t.tool_id = pr.tool_id

//             LEFT JOIN public.m_tool_program prog
//               ON prog.tool_id = pr.tool_id
//              AND prog.program_no = pr.program_no

//             LEFT JOIN public.t_engine_scan es
//               ON TRIM(es.engine_no) = TRIM(pr.vin_no)

//             LEFT JOIN public.m_model m
//               ON m.model_code = es.sku

//             WHERE pr.route_step_id = ANY($1::uuid[])

//               AND pr.event_ts IS NOT NULL

//               AND (
//                 $2::uuid IS NULL
//                 OR m.model_id = $2::uuid
//               )

//               AND (
//                 pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) >= $3::timestamp

//               AND (
//                 pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) < $4::timestamp

//               AND pr.value_payload IS NOT NULL

//             ORDER BY
//               pr.event_ts ASC,
//               pr.result_id ASC

//             LIMIT 1000
//             `,
//             [
//               allRouteStepIds,
//               selectedModelId,
//               trendStartTs,
//               trendEndTs,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // E. MODEL-WISE OK / NOK / TOTAL
//       //
//       // One FINAL process result per:
//       //   model + engine
//       //
//       // Selected shift only.
//       //
//       // Uses ALL route steps for this stage (across every model),
//       // so model-wise data survives a blank pitch.
//       // =======================================================
//       allRouteStepIds.length
//         ? db.query(
//             `
//             WITH latest_engine_result AS (
//               SELECT DISTINCT ON (
//                 COALESCE(
//                   m.model_id::text,
//                   es.sku,
//                   'UNKNOWN'
//                 ),
//                 TRIM(pr.vin_no)
//               )

//                 pr.vin_no,
//                 pr.result,
//                 pr.event_ts,
//                 pr.result_id,

//                 m.model_id,

//                 COALESCE(
//                   m.model_code,
//                   es.sku
//                 ) AS model_code,

//                 m.model_name

//               FROM public.t_process_result pr

//               LEFT JOIN public.t_engine_scan es
//                 ON TRIM(es.engine_no) =
//                    TRIM(pr.vin_no)

//               LEFT JOIN public.m_model m
//                 ON m.model_code = es.sku

//               WHERE pr.route_step_id = ANY($1::uuid[])

//                 AND pr.event_ts IS NOT NULL

//                 AND (
//                   pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//                 ) >= $2::timestamp

//                 AND (
//                   pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//                 ) < $3::timestamp

//                 AND pr.vin_no IS NOT NULL

//                 AND TRIM(pr.vin_no) <> ''

//               ORDER BY
//                 COALESCE(
//                   m.model_id::text,
//                   es.sku,
//                   'UNKNOWN'
//                 ),

//                 TRIM(pr.vin_no),

//                 pr.event_ts DESC,

//                 pr.result_id DESC
//             )

//             SELECT
//               model_id,
//               model_code,
//               model_name,

//               COUNT(*)::int AS total,

//               COUNT(*) FILTER (
//                 WHERE UPPER(TRIM(result::text))
//                   IN (
//                     'OK',
//                     'PASS',
//                     'PASSED'
//                   )
//               )::int AS ok,

//               COUNT(*) FILTER (
//                 WHERE UPPER(TRIM(result::text))
//                   IN (
//                     'NOK',
//                     'NOT OK',
//                     'NOT_OK',
//                     'FAIL',
//                     'FAILED',
//                     'NG'
//                   )
//               )::int AS nok

//             FROM latest_engine_result

//             GROUP BY
//               model_id,
//               model_code,
//               model_name

//             ORDER BY
//               (
//                 COUNT(*) FILTER (
//                   WHERE UPPER(TRIM(result::text))
//                     IN (
//                       'OK',
//                       'PASS',
//                       'PASSED',
//                       'NOK',
//                       'NOT OK',
//                       'NOT_OK',
//                       'FAIL',
//                       'FAILED',
//                       'NG'
//                     )
//                 )
//               ) DESC,

//               model_code ASC
//             `,
//             [
//               allRouteStepIds,
//               shiftStartTs,
//               shiftEndTs,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // F. BYPASS / INTERLOCK
//       //
//       // IMPORTANT:
//       // SAME LOGIC AS TRACEABILITY DASHBOARD.
//       //
//       // For every distinct engine that reached this stage
//       // during the selected shift:
//       //
//       // engine
//       //   -> t_engine_scan
//       //   -> model
//       //   -> model route
//       //   -> this stage route step
//       //   -> allow_bypass
//       //
//       // allow_bypass = true
//       //   => BYPASS
//       //
//       // allow_bypass = false
//       //   => INTERLOCKED
//       //
//       // This is MODEL-SPECIFIC.
//       //
//       // ENGINE SOURCE:
//       // - engines with a completed t_process_result at ANY of
//       //   this stage's route steps (all models) within the
//       //   shift window
//       // - PLUS the current live engine (may not have a
//       //   process result yet)
//       // NOT t_stage_engine_index (includes stale re-scans).
//       //
//       // Also survives blank pitch since it's based on
//       // allRouteStepIds, not the single live route step.
//       // =======================================================
//       allRouteStepIds.length
//         ? db.query(
//             `
//             WITH stage_engines AS (
//               SELECT DISTINCT
//                 TRIM(pr.vin_no) AS engine_no
//               FROM public.t_process_result pr
//               WHERE pr.route_step_id = ANY($1::uuid[])
//                 AND pr.vin_no IS NOT NULL
//                 AND TRIM(pr.vin_no) <> ''
//                 AND pr.event_ts IS NOT NULL
//                 AND (
//                   pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//                 ) >= $2::timestamp
//                 AND (
//                   pr.event_ts AT TIME ZONE 'Asia/Kolkata'
//                 ) < $3::timestamp

//               UNION

//               SELECT TRIM($4::text)
//               WHERE $4::text IS NOT NULL
//                 AND TRIM($4::text) <> ''
//             ),

//             engine_model AS (
//               SELECT
//                 se.engine_no,
//                 latest_scan.sku,
//                 model.model_id,
//                 model.model_code,
//                 model.model_name
//               FROM stage_engines se

//               LEFT JOIN LATERAL (
//                 SELECT
//                   tes.sku
//                 FROM public.t_engine_scan tes
//                 WHERE LOWER(TRIM(tes.engine_no)) =
//                       LOWER(TRIM(se.engine_no))
//                   AND tes.sku IS NOT NULL
//                   AND TRIM(tes.sku) <> ''
//                 ORDER BY tes.created_at DESC NULLS LAST
//                 LIMIT 1
//               ) latest_scan
//                 ON true

//               LEFT JOIN public.m_model model
//                 ON LOWER(TRIM(model.model_code)) =
//                    LOWER(TRIM(latest_scan.sku))
//             ),

//             engine_route AS (
//               SELECT
//                 em.engine_no,
//                 em.sku,
//                 em.model_id,
//                 em.model_code,
//                 em.model_name,
//                 latest_route.route_id,
//                 latest_route.route_version
//               FROM engine_model em

//               LEFT JOIN LATERAL (
//                 SELECT
//                   route.route_id,
//                   route.route_version
//                 FROM public.m_route route
//                 WHERE route.model_id = em.model_id
//                 ORDER BY
//                   route.route_version DESC NULLS LAST,
//                   route.route_id DESC
//                 LIMIT 1
//               ) latest_route
//                 ON true
//             ),

//             engine_stage_configuration AS (
//               SELECT
//                 er.engine_no,
//                 er.sku,
//                 er.model_id,
//                 er.model_code,
//                 er.model_name,
//                 er.route_id,
//                 er.route_version,
//                 route_step.route_step_id,
//                 route_step.allow_bypass,

//                 CASE
//                   WHEN er.sku IS NULL THEN 'ENGINE_SKU_NOT_FOUND'
//                   WHEN er.model_id IS NULL THEN 'MODEL_NOT_FOUND'
//                   WHEN er.route_id IS NULL THEN 'ROUTE_NOT_FOUND'
//                   WHEN route_step.route_step_id IS NULL THEN 'ROUTE_STEP_NOT_FOUND'
//                   WHEN route_step.allow_bypass = true THEN 'BYPASS'
//                   WHEN route_step.allow_bypass = false THEN 'INTERLOCKED'
//                   ELSE 'UNCONFIGURED'
//                 END AS calculated_status

//               FROM engine_route er

//               LEFT JOIN public.m_route_step route_step
//                 ON route_step.route_id = er.route_id
//                AND route_step.stage_id = $5
//             )

//             SELECT
//               COUNT(DISTINCT engine_no)::int AS total_engines,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'BYPASS'
//               )::int AS bypass_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'INTERLOCKED'
//               )::int AS interlock_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status NOT IN ('BYPASS', 'INTERLOCKED')
//               )::int AS unconfigured_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'ENGINE_SKU_NOT_FOUND'
//               )::int AS engine_sku_missing_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'MODEL_NOT_FOUND'
//               )::int AS model_missing_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'ROUTE_NOT_FOUND'
//               )::int AS route_missing_count,

//               COUNT(DISTINCT engine_no) FILTER (
//                 WHERE calculated_status = 'ROUTE_STEP_NOT_FOUND'
//               )::int AS route_step_missing_count,

//               COALESCE(
//                 json_agg(
//                   json_build_object(
//                     'engine_no', engine_no,
//                     'sku', sku,
//                     'model_id', model_id,
//                     'model_code', model_code,
//                     'route_id', route_id,
//                     'route_version', route_version,
//                     'route_step_id', route_step_id,
//                     'allow_bypass', allow_bypass,
//                     'status', calculated_status
//                   )
//                   ORDER BY engine_no
//                 ),
//                 '[]'::json
//               ) AS engine_details

//             FROM engine_stage_configuration
//             `,
//             [
//               allRouteStepIds,
//               shiftStartTs,
//               shiftEndTs,
//               liveEngine,
//               stage_id,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),
//     ]);

//     // =========================================================
//     // 7. STATUS NORMALIZATION
//     //
//     // Used for actual PROCESS RESULT:
//     // - engine status
//     // - OK / NOK counts
//     //
//     // NOT used for bypass/interlock.
//     // =========================================================
//     const normalizeDashboardStatus = (value) => {
//       const status = String(value || "")
//         .trim()
//         .toUpperCase()
//         .replace(/[\s-]+/g, "_");

//       if (
//         [
//           "OK",
//           "PASS",
//           "PASSED",
//         ].includes(status)
//       ) {
//         return "OK";
//       }

//       if (
//         [
//           "NOK",
//           "NOT_OK",
//           "FAIL",
//           "FAILED",
//           "NG",
//         ].includes(status)
//       ) {
//         return "NOK";
//       }

//       if (
//         [
//           "BYPASS",
//           "BYPASSED",
//           "BYPASS_MODE",
//         ].includes(status)
//       ) {
//         return "BYPASS";
//       }

//       if (
//         [
//           "INTERLOCK",
//           "INTERLOCKED",
//           "LOCKED",
//         ].includes(status)
//       ) {
//         return "INTERLOCKED";
//       }

//       if (
//         [
//           "IN_PROCESS",
//           "INPROCESS",
//           "RUNNING",
//           "PROCESS",
//         ].includes(status)
//       ) {
//         return "IN_PROCESS";
//       }

//       return "IN_PROCESS";
//     };

//     // =========================================================
//     // 8. CURRENT LIVE PROCESS INFORMATION
//     // =========================================================
//     const liveProcess =
//       liveProcessResult.rows?.[0] || {};
//     const routeStepRecipe =
//       routeStepRecipeResult.rows?.[0] || {};

//     const liveToolCode =
//       liveProcess.tool_code ||
//       routeStepRecipe.tool_code ||
//       null;

//     const liveToolType =
//       liveProcess.tool_type ||
//       routeStepRecipe.tool_type ||
//       null;

//     const liveProgramNo =
//       liveProcess.program_no ??
//       routeStepRecipe.program_no ??
//       null;

//     const liveProgramName =
//       liveProcess.program_name ||
//       routeStepRecipe.program_name ||
//       null;

//     const liveLsl =
//       liveProcess.lsl !== null &&
//       liveProcess.lsl !== undefined &&
//       liveProcess.lsl !== ""
//         ? Number(liveProcess.lsl)
//         : routeStepRecipe.lsl !== null &&
//           routeStepRecipe.lsl !== undefined &&
//           routeStepRecipe.lsl !== ""
//         ? Number(routeStepRecipe.lsl)
//         : null;

//     const liveUsl =
//       liveProcess.usl !== null &&
//       liveProcess.usl !== undefined &&
//       liveProcess.usl !== ""
//         ? Number(liveProcess.usl)
//         : routeStepRecipe.usl !== null &&
//           routeStepRecipe.usl !== undefined &&
//           routeStepRecipe.usl !== ""
//         ? Number(routeStepRecipe.usl)
//         : null;

//     // =========================================================
//     // CURRENT LIVE ENGINE STATUS
//     //
//     // Actual process result:
//     // OK / NOK / IN_PROCESS
//     // =========================================================
//     const engineStatus = liveProcess.result
//       ? normalizeDashboardStatus(
//           liveProcess.result
//         )
//       : "IN_PROCESS";

//     // =========================================================
//     // CURRENT STAGE STATUS
//     //
//     // SAME ALLOW_BYPASS LOGIC AS TRACEABILITY DASHBOARD.
//     //
//     // Current live engine
//     //   -> current model
//     //   -> route
//     //   -> route step
//     //   -> allow_bypass
//     //
//     // true  = BYPASS
//     // false = INTERLOCKED
//     // =========================================================
//     let stageStatus = "IN_PROCESS";

//     if (liveProcess.result) {
//       stageStatus = normalizeDashboardStatus(liveProcess.result);
//     } else if (!routeStepId) {
//       stageStatus = "UNCONFIGURED";
//     } else if (stage.allow_bypass === true) {
//       stageStatus = "BYPASS";
//     } else {
//       stageStatus = "INTERLOCKED";
//     }

//     // =========================================================
//     // 9. SHIFT PROCESS DATA
//     // =========================================================
//     const shiftRows =
//       shiftProcessResult.rows || [];

//     // =========================================================
//     // 10. FINAL RESULT PER ENGINE
//     //
//     // Latest process result wins.
//     //
//     // Prevents duplicate counting caused by:
//     // - retries
//     // - repeated records
//     // =========================================================
//     const latestByEngine = new Map();

//     for (const row of shiftRows) {
//       const engine = String(
//         row.vin_no || ""
//       ).trim();

//       if (!engine) {
//         continue;
//       }

//       const previous =
//         latestByEngine.get(engine);

//       const currentTime =
//         new Date(
//           row.event_ts
//         ).getTime();

//       const previousTime =
//         previous
//           ? new Date(
//               previous.event_ts
//             ).getTime()
//           : 0;

//       if (
//         !previous ||
//         currentTime >= previousTime
//       ) {
//         latestByEngine.set(
//           engine,
//           row
//         );
//       }
//     }

//     const finalEngineRows =
//       Array.from(
//         latestByEngine.values()
//       );

//     // =========================================================
//     // 11. OK / NOK
//     //
//     // ONLY process result is used here.
//     //
//     // Bypass/interlock is NOT calculated here.
//     // =========================================================
//     let okCount = 0;
//     let nokCount = 0;

//     for (
//       const row
//       of finalEngineRows
//     ) {
//       const status =
//         normalizeDashboardStatus(
//           row.result
//         );

//       if (status === "OK") {
//         okCount += 1;
//       }

//       if (status === "NOK") {
//         nokCount += 1;
//       }
//     }

//     // =========================================================
//     // 12. BYPASS / INTERLOCK COUNTS
//     //
//     // From model route -> allow_bypass.
//     // =========================================================
//     const bypassInterlockRow =
//       bypassInterlockResult.rows?.[0] || {};

//     const stageEngineCount = Number(
//       bypassInterlockRow.total_engines || 0
//     );

//     const bypassCount = Number(
//       bypassInterlockRow.bypass_count || 0
//     );

//     const interlockCount = Number(
//       bypassInterlockRow.interlock_count || 0
//     );

//     const unconfiguredCount = Number(
//       bypassInterlockRow.unconfigured_count || 0
//     );

//     const engineSkuMissingCount = Number(
//       bypassInterlockRow.engine_sku_missing_count || 0
//     );

//     const modelMissingCount = Number(
//       bypassInterlockRow.model_missing_count || 0
//     );

//     const routeMissingCount = Number(
//       bypassInterlockRow.route_missing_count || 0
//     );

//     const routeStepMissingCount = Number(
//       bypassInterlockRow.route_step_missing_count || 0
//     );

//     const bypassInterlockEngineDetails = Array.isArray(
//       bypassInterlockRow.engine_details
//     )
//       ? bypassInterlockRow.engine_details
//       : [];

//     // =========================================================
//     // 13. CP / CPK
//     //
//     // Uses existing:
//     // extractMeasurementsFromPayload()
//     // calculateMean()
//     // calculateSampleSD()
//     // calculateCp()
//     // calculateCpk()
//     //
//     // Current selected stage + shift only.
//     // =========================================================
//     const capabilityGroups =
//       new Map();

//     for (const row of shiftRows) {
//       if (
//         row.lsl === null ||
//         row.lsl === undefined ||
//         row.usl === null ||
//         row.usl === undefined ||
//         !row.value_payload
//       ) {
//         continue;
//       }

//       const measurements =
//         extractMeasurementsFromPayload(
//           row.value_payload,
//           row
//         );

//       for (
//         const measurement
//         of measurements
//       ) {
//         const value =
//           Number(
//             measurement.value
//           );

//         const lsl =
//           Number(row.lsl);

//         const usl =
//           Number(row.usl);

//         if (
//           !Number.isFinite(value) ||
//           !Number.isFinite(lsl) ||
//           !Number.isFinite(usl)
//         ) {
//           continue;
//         }

//         const groupKey = [
//           measurement.program_no ||
//             row.program_no ||
//             "NO_PROGRAM",

//           measurement.tool_code ||
//             row.tool_code ||
//             "NO_TOOL",

//           measurement.measurement_key ||
//             measurement.measurement_name ||
//             "VALUE",

//           lsl,
//           usl,
//         ].join("__");

//         if (
//           !capabilityGroups.has(
//             groupKey
//           )
//         ) {
//           capabilityGroups.set(
//             groupKey,
//             {
//               values: [],
//               lsl,
//               usl,
//             }
//           );
//         }

//         capabilityGroups
//           .get(groupKey)
//           .values.push(value);
//       }
//     }

//     const validCpValues = [];
//     const validCpkValues = [];

//     for (
//       const group
//       of capabilityGroups.values()
//     ) {
//       if (
//         group.values.length < 2
//       ) {
//         continue;
//       }

//       const mean =
//         calculateMean(
//           group.values
//         );

//       const sd =
//         calculateSampleSD(
//           group.values,
//           mean
//         );

//       if (
//         !sd ||
//         sd <= 0
//       ) {
//         continue;
//       }

//       const calculatedCp =
//         calculateCp(
//           group.usl,
//           group.lsl,
//           sd
//         );

//       const calculatedCpk =
//         calculateCpk(
//           group.usl,
//           group.lsl,
//           mean,
//           sd
//         );

//       if (
//         calculatedCp !== null &&
//         Number.isFinite(
//           Number(calculatedCp)
//         )
//       ) {
//         validCpValues.push(
//           Number(calculatedCp)
//         );
//       }

//       if (
//         calculatedCpk !== null &&
//         Number.isFinite(
//           Number(calculatedCpk)
//         )
//       ) {
//         validCpkValues.push(
//           Number(calculatedCpk)
//         );
//       }
//     }

//     // =========================================================
//     // WORST / CRITICAL CP & CPK
//     // =========================================================
//     const cp =
//       validCpValues.length
//         ? round(
//             Math.min(
//               ...validCpValues
//             ),
//             2
//           )
//         : null;

//     const cpk =
//       validCpkValues.length
//         ? round(
//             Math.min(
//               ...validCpkValues
//             ),
//             2
//           )
//         : null;

//     // =========================================================
//     // 14. REWORK
//     // =========================================================
//     const reworkRow =
//       reworkResult.rows?.[0] || {};

//     const inlineRework =
//       Number(
//         reworkRow.inline_rework ||
//           0
//       );

//     const offlineRework =
//       Number(
//         reworkRow.offline_rework ||
//           0
//       );

//     // =========================================================
//     // 15. HOURLY OK / NOK / TOTAL
//     //
//     // One FINAL result per engine.
//     // =========================================================
//     const hourlyMap =
//       new Map();

//     for (
//       const row
//       of finalEngineRows
//     ) {
//       if (!row.event_ts) {
//         continue;
//       }

//       const eventDate =
//         new Date(
//           row.event_ts
//         );

//       const istParts =
//         new Intl.DateTimeFormat(
//           "en-GB",
//           {
//             timeZone:
//               "Asia/Kolkata",

//             hour:
//               "2-digit",

//             hour12:
//               false,
//           }
//         ).formatToParts(
//           eventDate
//         );

//       const hourPart =
//         istParts.find(
//           (part) =>
//             part.type === "hour"
//         );

//       if (!hourPart) {
//         continue;
//       }

//       const startHour =
//         Number(
//           hourPart.value
//         );

//       const endHour =
//         (
//           startHour + 1
//         ) % 24;

//       const label =
//         `${String(
//           startHour
//         ).padStart(
//           2,
//           "0"
//         )}-${String(
//           endHour
//         ).padStart(
//           2,
//           "0"
//         )}`;

//       if (
//         !hourlyMap.has(label)
//       ) {
//         hourlyMap.set(
//           label,
//           {
//             hour: label,
//             total: 0,
//             ok: 0,
//             nok: 0,
//           }
//         );
//       }

//       hourlyMap.get(label).total += 1;

//       const status =
//         normalizeDashboardStatus(
//           row.result
//         );

//       if (status === "OK") {
//         hourlyMap.get(
//           label
//         ).ok += 1;
//       }

//       if (status === "NOK") {
//         hourlyMap.get(
//           label
//         ).nok += 1;
//       }
//     }

//     // =========================================================
//     // SORT HOURS FROM SHIFT START
//     //
//     // Supports overnight shift:
//     // 22-23
//     // 23-00
//     // 00-01
//     // ...
//     // =========================================================
//     const shiftStartHour =
//       Number(
//         String(
//           shift?.shift_start_time ||
//             shiftStartTs
//               .split(" ")[1] ||
//             "00:00:00"
//         ).split(":")[0]
//       ) || 0;

//     const hourly =
//       Array.from(
//         hourlyMap.values()
//       ).sort(
//         (a, b) => {
//           const hourA =
//             Number(
//               a.hour.split(
//                 "-"
//               )[0]
//             );

//           const hourB =
//             Number(
//               b.hour.split(
//                 "-"
//               )[0]
//             );

//           const orderA =
//             (
//               hourA -
//               shiftStartHour +
//               24
//             ) % 24;

//           const orderB =
//             (
//               hourB -
//               shiftStartHour +
//               24
//             ) % 24;

//           return (
//             orderA -
//             orderB
//           );
//         }
//       );

//     // =========================================================
//     // 16. TORQUE TREND
//     //
//     // Return ONLY what dashboard graph needs.
//     //
//     // NO raw value_payload.
//     // =========================================================
//     const torqueTrend = [];

//     for (
//       const row
//       of torqueTrendResult.rows || []
//     ) {
//       const measurements =
//         extractMeasurementsFromPayload(
//           row.value_payload,
//           row
//         );

//       for (
//         const measurement
//         of measurements
//       ) {
//         const value =
//           Number(
//             measurement.value
//           );

//         if (
//           !Number.isFinite(value)
//         ) {
//           continue;
//         }

//         torqueTrend.push({
//           time:
//             row.event_ts,

//           engine:
//             row.vin_no ||
//             null,

//           model_id:
//             row.model_id ||
//             null,

//           model_code:
//             row.model_code ||
//             null,

//           torque:
//             value,

//           angle:
//             measurement.angle !==
//               null &&
//             measurement.angle !==
//               undefined &&
//             Number.isFinite(
//               Number(
//                 measurement.angle
//               )
//             )
//               ? Number(
//                   measurement.angle
//                 )
//               : null,

//           lsl:
//             row.lsl !== null &&
//             row.lsl !== undefined
//               ? Number(
//                   row.lsl
//                 )
//               : null,

//           usl:
//             row.usl !== null &&
//             row.usl !== undefined
//               ? Number(
//                   row.usl
//                 )
//               : null,

//           result:
//             normalizeDashboardStatus(
//               row.result
//             ),
//         });
//       }
//     }

//     // =========================================================
//     // 17. MODEL-WISE OK / NOK / TOTAL
//     // =========================================================
//     const modelWise =
//       (
//         modelWiseResult.rows ||
//         []
//       ).map(
//         (row) => ({
//           model_id:
//             row.model_id ||
//             null,

//           model_code:
//             row.model_code ||
//             null,

//           model_name:
//             row.model_name ||
//             null,

//           total:
//             Number(
//               row.total || 0
//             ),

//           ok:
//             Number(
//               row.ok || 0
//             ),

//           nok:
//             Number(
//               row.nok || 0
//             ),
//         })
//       );

//     // =========================================================
//     // 18. FINAL LIGHTWEIGHT DASHBOARD RESPONSE
//     //
//     // Only fields actually required by Process Stage Dashboard.
//     // =========================================================
//     return res.json({
//       success: true,

//       stage: {
//         stage_id:
//           stage.stage_id,

//         stage_no:
//           stage.stage_no,

//         stage_code:
//           stage.stage_code,

//         stage_name:
//           stage.stage_name,

//         stage_type:
//           stage.stage_type,

//         live_engine:
//           liveEngine,

//         // Actual live engine process result
//         engine_status:
//           engineStatus,

//         // Model route status
//         // Same logic as traceability dashboard
//         stage_status:
//           stageStatus,

//         operation:
//           stage.operation_name ||
//           null,

//         model_id:
//           stage.model_id ||
//           null,

//         model_code:
//           stage.model_code ||
//           stage.model_sku ||
//           null,

//         model_name:
//           stage.model_name ||
//           null,

//         tool:
//           liveToolCode ||
//           null,

//         tool_type:
//           liveToolType ||
//           null,

//         program_no:
//           liveProgramNo ??
//           null,

//         program_name:
//           liveProgramName ||
//           null,

//         lsl:
//           liveLsl !== null
//             ? Number(liveLsl)
//             : null,

//         usl:
//           liveUsl !== null
//             ? Number(liveUsl)
//             : null,
//       },

//       shift: {
//         shift_no:
//           shift?.shift_no ??
//           shift_no ??
//           null,

//         shift_name:
//           shift?.shift_name ||
//           null,

//         window_start:
//           shiftStartTs,

//         window_end:
//           shiftEndTs,
//       },

//       kpi: {
//         ok:
//           okCount,

//         nok:
//           nokCount,

//        total_production: okCount + nokCount,


//         cp,

//         cpk,

//         rework: {
//           inline:
//             inlineRework,

//           offline:
//             offlineRework,
//         },

//         bypass:
//           bypassCount,

//         interlock:
//           interlockCount,
//       },

//       bypass_interlock: {
//         stage_engine_count: stageEngineCount,
//         bypass: bypassCount,
//         interlocked: interlockCount,
//         unconfigured: unconfiguredCount,
//       },

//       bypass_interlock_debug: {
//         total_engines: stageEngineCount,
//         bypass: bypassCount,
//         interlock: interlockCount,
//         unconfigured: unconfiguredCount,

//         engine_sku_missing: engineSkuMissingCount,
//         model_missing: modelMissingCount,
//         route_missing: routeMissingCount,
//         route_step_missing: routeStepMissingCount,

//         engines: bypassInterlockEngineDetails,
//       },

//       torque_trend:
//         torqueTrend,

//       hourly,

//       model_wise:
//         modelWise,
//     });
//   } catch (error) {
//     console.error(
//       "getProcessStageDashboard error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,

//       message:
//         "Error fetching process stage dashboard data",

//       error:
//         error.message,
//     });
//   }
// };

// // ============================================================
// // PART SCAN STAGE DASHBOARD
// // GET /api/stage-dashboard/part-scan
// //
// // Required:
// //   stage_id
// //
// // Optional:
// //   date
// //   shift_no
// //   model_id
// //
// // IMPORTANT:
// // - Uses t_part_scan only for production/result calculations.
// // - Does not use t_process_result.
// // - Does not return the records table.
// // - Existing table/filter API can continue separately.
// // ============================================================



// exports.getPartScanStageDashboard = async (req, res) => {
//   try {
//     const {
//       stage_id,
//       route_step_id,
//       shift_no,
//       model_id,
//     } = req.query;

//     const date = req.query.date || getISTDateString();

//     // =========================================================
//     // 1. VALIDATION
//     // =========================================================
//     if (!stage_id) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id is required",
//       });
//     }

//     // =========================================================
//     // 2. RESOLVE SELECTED/CURRENT SHIFT
//     // =========================================================
//     const {
//       shift,
//       isLive,
//       shiftStartTs,
//       shiftEndTs,
//     } = await resolveShift({
//       shiftNo: shift_no,
//       date,
//     });

//     // =========================================================
//     // 3. GET STAGE + LIVE ENGINE + ROUTE STEP
//     //
//     // Priority:
//     // 1. route_step_id from frontend
//     // 2. route step matching live-engine model
//     // 3. latest route step configured for stage
//     // =========================================================
//     const stageResult = await db.query(
//       `
//         WITH latest_engine AS (
//           SELECT DISTINCT ON (sei.stage_id)
//             sei.stage_id,
//             TRIM(sei.engine_no) AS engine_no,
//             sei.updated_at
//           FROM public.t_stage_engine_index sei
//           WHERE sei.stage_id = $1
//           ORDER BY
//             sei.stage_id,
//             sei.updated_at DESC
//         ),

//         live_engine_model AS (
//           SELECT
//             le.stage_id,
//             le.engine_no,
//             le.updated_at,

//             es.sku AS model_sku,

//             m.model_id AS live_model_id,
//             m.model_code AS live_model_code,
//             m.model_name AS live_model_name

//           FROM latest_engine le

//           LEFT JOIN public.t_engine_scan es
//             ON TRIM(es.engine_no) = le.engine_no

//           LEFT JOIN public.m_model m
//             ON m.model_code = es.sku
//         ),

//         selected_route_step AS (
//           SELECT
//             rs.route_step_id,
//             rs.route_id,
//             rs.stage_id,
//             rs.operation_id,
//             rs.seq_no,
//             rs.mandatory,
//             rs.allow_bypass,
//             rs.allow_repeat,
//             rs.max_retries,

//             r.route_version,
//             r.model_id,

//             route_model.model_code AS route_model_code,
//             route_model.model_name AS route_model_name,

//             op.operation_name

//           FROM public.m_route_step rs

//           INNER JOIN public.m_route r
//             ON r.route_id = rs.route_id

//           LEFT JOIN public.m_model route_model
//             ON route_model.model_id = r.model_id

//           LEFT JOIN public.m_operation op
//             ON op.operation_id = rs.operation_id

//           LEFT JOIN live_engine_model live_model
//             ON live_model.stage_id = rs.stage_id

//           WHERE rs.stage_id = $1

//           ORDER BY
//             CASE
//               WHEN $2::uuid IS NOT NULL
//                AND rs.route_step_id = $2::uuid
//               THEN 0
//               ELSE 1
//             END,

//             CASE
//               WHEN live_model.live_model_id IS NOT NULL
//                AND r.model_id = live_model.live_model_id
//               THEN 0
//               ELSE 1
//             END,

//             r.route_version DESC NULLS LAST,
//             rs.seq_no ASC NULLS LAST

//           LIMIT 1
//         )

//         SELECT
//           s.stage_id,
//           s.line_id,
//           s.stage_no,
//           s.stage_code,
//           s.stage_name,
//           s.stage_type,

//           live_model.engine_no AS live_engine,
//           live_model.updated_at AS engine_updated_at,
//           live_model.model_sku,

//          live_model.live_model_id AS live_model_id,
// live_model.live_model_code AS live_model_code,
// live_model.live_model_name AS live_model_name,

// selected_step.model_id AS route_model_id,
// selected_step.route_model_code AS route_model_code,
// selected_step.route_model_name AS route_model_name,

//           selected_step.route_id,
//           selected_step.route_version,
//           selected_step.route_step_id,
//           selected_step.seq_no,
//           selected_step.mandatory,
//           selected_step.allow_bypass,
//           selected_step.allow_repeat,
//           selected_step.max_retries,

//           selected_step.operation_id,
//           selected_step.operation_name

//         FROM public.m_stage s

//         LEFT JOIN live_engine_model live_model
//           ON live_model.stage_id = s.stage_id

//         LEFT JOIN selected_route_step selected_step
//           ON selected_step.stage_id = s.stage_id

//         WHERE s.stage_id = $1

//         LIMIT 1
//       `,
//       [
//         stage_id,
//         route_step_id || null,
//       ]
//     );

//     // =========================================================
//     // 4. STAGE NOT FOUND
//     // =========================================================
//     if (!stageResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage not found",
//         details: {
//           stage_id,
//         },
//       });
//     }

//     const stage = stageResult.rows[0];

//     // =========================================================
//     // 5. PART SCAN STAGE VALIDATION
//     // =========================================================
//     const stageType = String(stage.stage_type || "")
//       .trim()
//       .toUpperCase();

//     if (stageType !== "PART_SCAN") {
//       return res.status(400).json({
//         success: false,
//         message:
//           "This is not a PART_SCAN stage. Use the process dashboard API.",
//         details: {
//           stage_id: stage.stage_id,
//           stage_no: stage.stage_no,
//           stage_name: stage.stage_name,
//           stage_type: stage.stage_type,
//         },
//       });
//     }

//     const routeStepId = stage.route_step_id;
//     const liveEngine = stage.live_engine || null;

//     // =========================================================
//     // 6. ROUTE STEP VALIDATION
//     // =========================================================
//     if (!routeStepId) {
//       return res.status(404).json({
//         success: false,
//         message:
//           "No route step is configured for this Part Scan stage.",
//         details: {
//           stage_id,
//           requested_route_step_id: route_step_id || null,
//           live_engine: liveEngine,
//           model_sku: stage.model_sku || null,
//         },
//       });
//     }

//     const selectedModelId = model_id || null;

//         // =========================================================
//     // 7. RUN DASHBOARD QUERIES IN PARALLEL
//     // =========================================================
//     const [
//       currentEngineResult,
//       shiftPartScanResult,
//       hourlyResult,
//       modelWiseResult,
//       latestCompletedResult,
//       requiredPartsResult,
//       reworkResult,
//     ] = await Promise.all([
//       // =======================================================
//       // A. CURRENT LIVE ENGINE PART-SCAN RESULT
//       // =======================================================
//       liveEngine
//         ? db.query(
//             `
//               SELECT
//                 ps.scan_id,
//                 ps.event_ts,
//                 ps.vin_no,
//                 ps.route_step_id,
//                 ps.barcode_value,
//                 ps.result::text AS result,
//                 ps.line_status::text AS line_status,
//                 ps.reason,
//                 ps.shift_no,
//                 ps.payload

//               FROM public.t_part_scan ps

//               WHERE ps.route_step_id = $1

//                 AND LOWER(TRIM(ps.vin_no)) =
//                     LOWER(TRIM($2))

//               ORDER BY
//                 ps.event_ts DESC NULLS LAST,
//                 ps.scan_id DESC

//               LIMIT 1
//             `,
//             [
//               routeStepId,
//               liveEngine,
//             ]
//           )
//         : Promise.resolve({
//             rows: [],
//           }),

//       // =======================================================
//       // B. SHIFT PART-SCAN RECORDS
//       //
//       // Only the latest record of each engine is counted.
//       // Used for:
//       // - Total production
//       // - OK
//       // - NOK
//       // - In process
//       // - Quality
//       // =======================================================
//       db.query(
//         `
//           WITH filtered_scans AS (
//             SELECT
//               ps.scan_id,
//               ps.event_ts,
//               TRIM(ps.vin_no) AS vin_no,
//               ps.route_step_id,
//               ps.barcode_value,
//               ps.result::text AS result,
//               ps.line_status::text AS line_status,
//               ps.reason,
//               ps.shift_no,
//               ps.payload,

//               es.sku AS model_code,
//               m.model_id,
//               m.model_name

//             FROM public.t_part_scan ps

//             LEFT JOIN public.t_engine_scan es
//               ON TRIM(es.engine_no) =
//                  TRIM(ps.vin_no)

//             LEFT JOIN public.m_model m
//               ON m.model_code = es.sku

//             WHERE ps.route_step_id = $1

//               AND ps.event_ts IS NOT NULL

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) >= $2::timestamp

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) < $3::timestamp

//               AND ps.vin_no IS NOT NULL

//               AND TRIM(ps.vin_no) <> ''

//               AND (
//                 $4::uuid IS NULL
//                 OR m.model_id = $4::uuid
//               )
//           ),

//           latest_engine_scan AS (
//             SELECT DISTINCT ON (
//               LOWER(TRIM(vin_no))
//             )
//               *

//             FROM filtered_scans

//             ORDER BY
//               LOWER(TRIM(vin_no)),
//               event_ts DESC NULLS LAST,
//               scan_id DESC
//           )

//           SELECT *
//           FROM latest_engine_scan

//           ORDER BY
//             event_ts ASC,
//             scan_id ASC
//         `,
//         [
//           routeStepId,
//           shiftStartTs,
//           shiftEndTs,
//           selectedModelId,
//         ]
//       ),

//       // =======================================================
//       // C. HOURLY ACTUAL / OK / NOK
//       //
//       // Latest result per engine is considered.
//       // =======================================================
//       db.query(
//         `
//           WITH filtered_scans AS (
//             SELECT
//               ps.scan_id,
//               ps.event_ts,
//               TRIM(ps.vin_no) AS vin_no,
//               ps.result::text AS result,

//               m.model_id

//             FROM public.t_part_scan ps

//             LEFT JOIN public.t_engine_scan es
//               ON TRIM(es.engine_no) =
//                  TRIM(ps.vin_no)

//             LEFT JOIN public.m_model m
//               ON m.model_code = es.sku

//             WHERE ps.route_step_id = $1

//               AND ps.event_ts IS NOT NULL

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) >= $2::timestamp

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) < $3::timestamp

//               AND ps.vin_no IS NOT NULL

//               AND TRIM(ps.vin_no) <> ''

//               AND (
//                 $4::uuid IS NULL
//                 OR m.model_id = $4::uuid
//               )
//           ),

//           latest_engine_scan AS (
//             SELECT DISTINCT ON (
//               LOWER(TRIM(vin_no))
//             )
//               *

//             FROM filtered_scans

//             ORDER BY
//               LOWER(TRIM(vin_no)),
//               event_ts DESC NULLS LAST,
//               scan_id DESC
//           ),

//           hourly_data AS (
//             SELECT
//               DATE_TRUNC(
//                 'hour',
//                 event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) AS hour_start,

//               COUNT(*)::int AS actual,

//               COUNT(*) FILTER (
//                 WHERE UPPER(TRIM(result)) IN (
//                   'OK',
//                   'PASS',
//                   'PASSED',
//                   'COMPLETE',
//                   'COMPLETED'
//                 )
//               )::int AS ok,

//               COUNT(*) FILTER (
//                 WHERE UPPER(TRIM(result)) IN (
//                   'NOK',
//                   'NOT OK',
//                   'NOT_OK',
//                   'FAIL',
//                   'FAILED',
//                   'NG'
//                 )
//               )::int AS nok

//             FROM latest_engine_scan

//             GROUP BY
//               DATE_TRUNC(
//                 'hour',
//                 event_ts AT TIME ZONE 'Asia/Kolkata'
//               )
//           )

//           SELECT
//             TO_CHAR(
//               hour_start,
//               'HH24:MI'
//             ) AS hour_start,

//             TO_CHAR(
//               hour_start + INTERVAL '1 hour',
//               'HH24:MI'
//             ) AS hour_end,

//             TO_CHAR(
//               hour_start,
//               'HH24'
//             )
//             ||
//             '-'
//             ||
//             TO_CHAR(
//               hour_start + INTERVAL '1 hour',
//               'HH24'
//             ) AS hour,

//             actual,
//             ok,
//             nok

//           FROM hourly_data

//           ORDER BY hour_start
//         `,
//         [
//           routeStepId,
//           shiftStartTs,
//           shiftEndTs,
//           selectedModelId,
//         ]
//       ),

//             // =======================================================
//       // D. MODEL-WISE PRODUCTION
//       //
//       // One latest result per model + engine.
//       // =======================================================
//       db.query(
//         `
//           WITH filtered_scans AS (
//             SELECT
//               ps.scan_id,
//               ps.event_ts,
//               TRIM(ps.vin_no) AS vin_no,
//               ps.result::text AS result,

//               m.model_id,

//               COALESCE(
//                 m.model_code,
//                 es.sku,
//                 'UNKNOWN'
//               ) AS model_code,

//               COALESCE(
//                 m.model_name,
//                 m.model_code,
//                 es.sku,
//                 'Unknown Model'
//               ) AS model_name

//             FROM public.t_part_scan ps

//             LEFT JOIN public.t_engine_scan es
//               ON TRIM(es.engine_no) =
//                  TRIM(ps.vin_no)

//             LEFT JOIN public.m_model m
//               ON m.model_code = es.sku

//             WHERE ps.route_step_id = $1

//               AND ps.event_ts IS NOT NULL

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) >= $2::timestamp

//               AND (
//                 ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//               ) < $3::timestamp

//               AND ps.vin_no IS NOT NULL

//               AND TRIM(ps.vin_no) <> ''

//               AND (
//                 $4::uuid IS NULL
//                 OR m.model_id = $4::uuid
//               )
//           ),

//           latest_model_engine_scan AS (
//             SELECT DISTINCT ON (
//               COALESCE(
//                 model_id::text,
//                 model_code,
//                 'UNKNOWN'
//               ),
//               LOWER(TRIM(vin_no))
//             )
//               *

//             FROM filtered_scans

//             ORDER BY
//               COALESCE(
//                 model_id::text,
//                 model_code,
//                 'UNKNOWN'
//               ),
//               LOWER(TRIM(vin_no)),
//               event_ts DESC NULLS LAST,
//               scan_id DESC
//           )

//           SELECT
//             model_id,
//             model_code,
//             model_name,

//             COUNT(*)::int AS total,

//             COUNT(*) FILTER (
//               WHERE UPPER(TRIM(result)) IN (
//                 'OK',
//                 'PASS',
//                 'PASSED',
//                 'COMPLETE',
//                 'COMPLETED'
//               )
//             )::int AS ok,

//             COUNT(*) FILTER (
//               WHERE UPPER(TRIM(result)) IN (
//                 'NOK',
//                 'NOT OK',
//                 'NOT_OK',
//                 'FAIL',
//                 'FAILED',
//                 'NG'
//               )
//             )::int AS nok

//           FROM latest_model_engine_scan

//           GROUP BY
//             model_id,
//             model_code,
//             model_name

//           ORDER BY
//             COUNT(*) DESC,
//             model_code ASC
//         `,
//         [
//           routeStepId,
//           shiftStartTs,
//           shiftEndTs,
//           selectedModelId,
//         ]
//       ),

//       // =======================================================
//       // E. LATEST COMPLETED PART SCAN
//       // =======================================================
//       db.query(
//         `
//           SELECT
//             ps.scan_id,
//             ps.event_ts,
//             ps.vin_no,
//             ps.route_step_id,
//             ps.barcode_value,
//             ps.result::text AS result,
//             ps.line_status::text AS line_status,
//             ps.reason,
//             ps.shift_no,
//             ps.payload,

//             es.sku AS model_code,
//             m.model_id,
//             m.model_name

//           FROM public.t_part_scan ps

//           LEFT JOIN public.t_engine_scan es
//             ON TRIM(es.engine_no) =
//                TRIM(ps.vin_no)

//           LEFT JOIN public.m_model m
//             ON m.model_code = es.sku

//           WHERE ps.route_step_id = $1

//             AND ps.event_ts IS NOT NULL

//             AND (
//               ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//             ) >= $2::timestamp

//             AND (
//               ps.event_ts AT TIME ZONE 'Asia/Kolkata'
//             ) < $3::timestamp

//             AND ps.vin_no IS NOT NULL

//             AND TRIM(ps.vin_no) <> ''

//             AND (
//               $4::uuid IS NULL
//               OR m.model_id = $4::uuid
//             )

//           ORDER BY
//             ps.event_ts DESC NULLS LAST,
//             ps.scan_id DESC

//           LIMIT 1
//         `,
//         [
//           routeStepId,
//           shiftStartTs,
//           shiftEndTs,
//           selectedModelId,
//         ]
//       ),

//       // =======================================================
//       // F. REQUIRED PARTS CONFIGURED FOR ROUTE STEP
//       // =======================================================
//       db.query(
//         `
//           SELECT
//             rpr.req_id,
//             rpr.route_step_id,
//             rpr.part_id,
//             rpr.qty_required,
//             rpr.scan_policy::text AS scan_policy,
//             rpr.mandatory,

//             p.part_no,
//             p.part_name,

//             TO_JSONB(p) AS part_master

//           FROM public.m_route_part_requirement rpr

//           INNER JOIN public.m_part p
//             ON p.part_id = rpr.part_id

//           WHERE rpr.route_step_id = $1

//           ORDER BY
//             rpr.mandatory DESC,
//             rpr.req_id ASC
//         `,
//         [
//           routeStepId,
//         ]
//       ),

//       // =======================================================
//       // G. REWORK COUNTS FOR SELECTED SHIFT
//       // =======================================================
//       db.query(
//         `
//           SELECT
//             COUNT(*) FILTER (
//               WHERE UPPER(
//                 TRIM(sr.rework_type::text)
//               ) = 'INLINE'
//             )::int AS inline_rework,

//             COUNT(*) FILTER (
//               WHERE UPPER(
//                 TRIM(sr.rework_type::text)
//               ) IN (
//                 'OFFLINE',
//                 'MANUAL',
//                 'MI'
//               )
//             )::int AS offline_rework

//           FROM public.t_stage_rework sr

//           WHERE sr.rework_datetime IS NOT NULL

//             AND (
//               sr.rework_datetime
//               AT TIME ZONE 'Asia/Kolkata'
//             ) >= $1::timestamp

//             AND (
//               sr.rework_datetime
//               AT TIME ZONE 'Asia/Kolkata'
//             ) < $2::timestamp

//             AND (
//               (
//                 $3::uuid IS NOT NULL
//                 AND sr.route_step_id = $3::uuid
//               )

//               OR

//               UPPER(
//                 REGEXP_REPLACE(
//                   COALESCE(
//                     sr.stage_code::text,
//                     ''
//                   ),
//                   '[^A-Z0-9]',
//                   '',
//                   'g'
//                 )
//               )
//               =
//               UPPER(
//                 REGEXP_REPLACE(
//                   COALESCE(
//                     $4::text,
//                     ''
//                   ),
//                   '[^A-Z0-9]',
//                   '',
//                   'g'
//                 )
//               )

//               OR

//               REGEXP_REPLACE(
//                 COALESCE(
//                   sr.stage_code::text,
//                   ''
//                 ),
//                 '\\D',
//                 '',
//                 'g'
//               )
//               =
//               $5::text
//             )
//         `,
//         [
//           shiftStartTs,
//           shiftEndTs,
//           routeStepId,
//           stage.stage_code || "",
//           String(stage.stage_no || ""),
//         ]
//       ),
//     ]);

//         // =========================================================
//     // 8. NORMALIZE RESULT HELPERS
//     // =========================================================
//     const normalizeDashboardResult = (value) => {
//       const result = String(value || "")
//         .trim()
//         .toUpperCase();

//       if (
//         [
//           "OK",
//           "PASS",
//           "PASSED",
//           "COMPLETE",
//           "COMPLETED",
//         ].includes(result)
//       ) {
//         return "OK";
//       }

//       if (
//         [
//           "NOK",
//           "NOT OK",
//           "NOT_OK",
//           "FAIL",
//           "FAILED",
//           "NG",
//         ].includes(result)
//       ) {
//         return "NOK";
//       }

//       if (!result) {
//         return "IN PROCESS";
//       }

//       return result;
//     };

//     const parsePayload = (payload) => {
//       if (!payload) {
//         return {};
//       }

//       if (typeof payload === "object") {
//         return payload;
//       }

//       try {
//         return JSON.parse(payload);
//       } catch {
//         return {};
//       }
//     };

//     // =========================================================
//     // 9. KPI CALCULATIONS
//     // =========================================================
//     const shiftRows = shiftPartScanResult.rows || [];

//     const totalProduction = shiftRows.length;

//     const okCount = shiftRows.filter(
//       (row) =>
//         normalizeDashboardResult(row.result) === "OK"
//     ).length;

//     const nokCount = shiftRows.filter(
//       (row) =>
//         normalizeDashboardResult(row.result) === "NOK"
//     ).length;

//     const inProcessCount = Math.max(
//       totalProduction - okCount - nokCount,
//       0
//     );

//     const qualityPercent =
//       totalProduction > 0
//         ? Number(
//             (
//               (okCount / totalProduction) *
//               100
//             ).toFixed(2)
//           )
//         : 0;

//     const firstPassYield =
//       totalProduction > 0
//         ? Number(
//             (
//               (okCount / totalProduction) *
//               100
//             ).toFixed(2)
//           )
//         : 0;

//     // =========================================================
//     // 10. CURRENT LIVE ENGINE PART PROGRESS
//     // =========================================================
//     const currentPartScan =
//       currentEngineResult.rows?.[0] || null;

//     const currentPayload = parsePayload(
//       currentPartScan?.payload
//     );

//     const scannedPayloadParts = Array.isArray(
//       currentPayload?.parts
//     )
//       ? currentPayload.parts
//       : [];

//     const requiredParts =
//       requiredPartsResult.rows || [];

//     const currentParts = liveEngine
//   ? requiredParts.map((requiredPart) => {
//         const masterCandidates = [
//           requiredPart.part_id,
//           requiredPart.part_no,
//           requiredPart.part_name,
//         ]
//           .filter(Boolean)
//           .map((value) =>
//             String(value)
//               .trim()
//               .toLowerCase()
//           );

//         const scannedPart =
//           scannedPayloadParts.find(
//             (payloadPart) => {
//               const payloadCandidates = [
//                 payloadPart.part_id,
//                 payloadPart.part_no,
//                 payloadPart.part_code,
//                 payloadPart.part_number,
//                 payloadPart.part_name,
//                 payloadPart.name,
//               ]
//                 .filter(Boolean)
//                 .map((value) =>
//                   String(value)
//                     .trim()
//                     .toLowerCase()
//                 );

//               return payloadCandidates.some(
//                 (value) =>
//                   masterCandidates.includes(value)
//               );
//             }
//           );

//         const requiredQty = Number(
//           requiredPart.qty_required || 1
//         );

//         const scannedQty = Number(
//           scannedPart?.scanned_qty || 0
//         );

//         const pendingQty = Math.max(
//           requiredQty - scannedQty,
//           0
//         );

//         const scans = Array.isArray(
//           scannedPart?.scans
//         )
//           ? scannedPart.scans
//           : [];

//         const completed =
//           scannedQty >= requiredQty;

//         return {
//           req_id:
//             requiredPart.req_id,

//           route_step_id:
//             requiredPart.route_step_id,

//           part_id:
//             requiredPart.part_id,

//           part_no:
//             requiredPart.part_no,

//           part_name:
//             requiredPart.part_name,

//           qty_required:
//             requiredQty,

//           scanned_qty:
//             scannedQty,

//           pending_qty:
//             pendingQty,

//           mandatory:
//             requiredPart.mandatory,

//           scan_policy:
//             requiredPart.scan_policy,

//           status: completed
//             ? "COMPLETED"
//             : scannedQty > 0
//             ? "PARTIAL"
//             : "PENDING",

//           completed,
//           scans,
//         };
//           })
//   : [];

//     const totalRequiredQty =
//       currentParts.reduce(
//         (sum, part) =>
//           sum +
//           Number(
//             part.qty_required || 0
//           ),
//         0
//       );

//     const totalScannedQty =
//       currentParts.reduce(
//         (sum, part) =>
//           sum +
//           Number(
//             part.scanned_qty || 0
//           ),
//         0
//       );

//     const totalPendingQty =
//       currentParts.reduce(
//         (sum, part) =>
//           sum +
//           Number(
//             part.pending_qty || 0
//           ),
//         0
//       );

//     const completionPercent =
//       totalRequiredQty > 0
//         ? Number(
//             Math.min(
//               100,
//               (
//                 (
//                   totalScannedQty /
//                   totalRequiredQty
//                 ) *
//                 100
//               )
//             ).toFixed(2)
//           )
//         : 0;

//             // =========================================================
//     // 11. LATEST COMPLETED SCAN
//     // =========================================================
//     const latestCompleted =
//       latestCompletedResult.rows?.[0] || null;

//     const latestPayload = parsePayload(
//       latestCompleted?.payload
//     );

//     const latestParts = Array.isArray(
//       latestPayload?.parts
//     )
//       ? latestPayload.parts
//       : [];

//     const latestWrongAttempts = Array.isArray(
//       latestPayload?.wrong_attempts
//     )
//       ? latestPayload.wrong_attempts
//       : [];

//     // =========================================================
//     // 12. FORMAT HOURLY DATA
//     // =========================================================
//     const hourly = (
//       hourlyResult.rows || []
//     ).map((row) => ({
//       hour: row.hour,
//       hour_start: row.hour_start,
//       hour_end: row.hour_end,
//       actual: Number(row.actual || 0),
//       ok: Number(row.ok || 0),
//       nok: Number(row.nok || 0),
//     }));

//     // =========================================================
//     // 13. FORMAT MODEL-WISE DATA
//     // =========================================================
//     const modelWise = (
//       modelWiseResult.rows || []
//     ).map((row) => ({
//       model_id: row.model_id,
//       model_code: row.model_code,
//       model_name: row.model_name,

//       model:
//         row.model_name ||
//         row.model_code ||
//         "Unknown Model",

//       total: Number(row.total || 0),
//       ok: Number(row.ok || 0),
//       nok: Number(row.nok || 0),
//     }));

//     const rework =
//       reworkResult.rows?.[0] || {};

//     const inlineRework = Number(
//       rework.inline_rework || 0
//     );

//     const offlineRework = Number(
//       rework.offline_rework || 0
//     );

//     // =========================================================
//     // 14. FINAL RESPONSE
//     // =========================================================
//     return res.json({
//       success: true,

//       message:
//         "Part scan dashboard data fetched successfully",

//       filters: {
//         date,

//         shift_no: Number(
//           shift?.shift_no ||
//           shift_no ||
//           0
//         ),

//         model_id:
//           selectedModelId,

//         requested_route_step_id:
//           route_step_id || null,

//         resolved_route_step_id:
//           routeStepId,

//         shift_start:
//           shiftStartTs,

//         shift_end:
//           shiftEndTs,

//         is_live:
//           Boolean(isLive),
//       },

//       shift: shift
//         ? {
//             shift_id:
//               shift.shift_id || null,

//             shift_no: Number(
//               shift.shift_no || 0
//             ),

//             shift_name:
//               shift.shift_name ||
//               `Shift ${shift.shift_no}`,

//             start_time:
//               shift.start_time || null,

//             end_time:
//               shift.end_time || null,

//             is_live:
//               Boolean(isLive),
//           }
//         : null,

//       stage: {
//         stage_id:
//           stage.stage_id,

//         line_id:
//           stage.line_id,

//         stage_no:
//           stage.stage_no,

//         stage_code:
//           stage.stage_code,

//         stage_name:
//           stage.stage_name,

//         stage_type:
//           stage.stage_type,

//         route_id:
//           stage.route_id,

//         route_step_id:
//           routeStepId,

//         route_version:
//           stage.route_version,

//         seq_no:
//           stage.seq_no,

//         operation_id:
//           stage.operation_id,

//         operation_name:
//           stage.operation_name,

//         mandatory:
//           stage.mandatory,

//         allow_bypass:
//           stage.allow_bypass,

//         allow_repeat:
//           stage.allow_repeat,

//         max_retries:
//           stage.max_retries,
//       },

//       route_model: {
//   model_id:
//     stage.route_model_id || null,

//   model_code:
//     stage.route_model_code || null,

//   model_name:
//     stage.route_model_name || null,
// },

//       live_engine: {
//         engine_no:
//           liveEngine,

//         engine_updated_at:
//           stage.engine_updated_at,

//         model_id:
//   liveEngine
//     ? stage.live_model_id || null
//     : null,

// model_code:
//   liveEngine
//     ? stage.live_model_code || null
//     : null,

// model_name:
//   liveEngine
//     ? stage.live_model_name || null
//     : null,

// model_sku:
//   liveEngine
//     ? stage.model_sku || null
//     : null,

//         scan_id:
//           currentPartScan?.scan_id ||
//           null,

//         barcode_value:
//           currentPartScan?.barcode_value ||
//           null,

//         result: currentPartScan
//           ? normalizeDashboardResult(
//               currentPartScan.result
//             )
//           : "IN PROCESS",

//         line_status:
//           currentPartScan?.line_status ||
//           "IN PROCESS",

//         reason:
//           currentPartScan?.reason ||
//           null,

//         scan_time:
//           currentPartScan?.event_ts ||
//           null,

//         completed:
//           Boolean(currentPartScan),
//       },

//       kpis: {
//         total_production:
//           totalProduction,

//         ok:
//           okCount,

//         nok:
//           nokCount,

//         in_process:
//           inProcessCount,

//         first_pass_yield:
//           firstPassYield,

//         quality_percent:
//           qualityPercent,

//         inline_rework:
//           inlineRework,

//         offline_rework:
//           offlineRework,

//         total_rework:
//           inlineRework +
//           offlineRework,

//         required_parts:
//           currentParts.length,

//         completed_parts:
//           currentParts.filter(
//             (part) => part.completed
//           ).length,

//         pending_parts:
//           currentParts.filter(
//             (part) => !part.completed
//           ).length,

//         required_quantity:
//           totalRequiredQty,

//         scanned_quantity:
//           totalScannedQty,

//         pending_quantity:
//           totalPendingQty,

//         current_engine_completion_percent:
//           completionPercent,
//       },

//       current_engine_part_progress: {
//   engine_no:
//     liveEngine,

//   available:
//     Boolean(liveEngine),

//   result:
//     !liveEngine
//       ? "NO ENGINE"
//       : currentPartScan
//       ? normalizeDashboardResult(
//           currentPartScan.result
//         )
//       : "IN PROCESS",

//         total_required_quantity:
//           totalRequiredQty,

//         total_scanned_quantity:
//           totalScannedQty,

//         total_pending_quantity:
//           totalPendingQty,

//         completion_percent:
//           completionPercent,

//         completed:
//   Boolean(liveEngine) &&
//   totalRequiredQty > 0 &&
//   totalPendingQty === 0,

//         parts:
//           currentParts,
//       },

//       latest_completed_scan: latestCompleted
//         ? {
//             scan_id:
//               latestCompleted.scan_id,

//             event_ts:
//               latestCompleted.event_ts,

//             completed_at:
//               latestPayload.completed_at ||
//               latestCompleted.event_ts,

//             engine_no:
//               latestCompleted.vin_no,

//             route_step_id:
//               latestCompleted.route_step_id,

//             barcode_value:
//               latestCompleted.barcode_value,

//             result:
//               normalizeDashboardResult(
//                 latestCompleted.result
//               ),

//             line_status:
//               latestCompleted.line_status,

//             reason:
//               latestCompleted.reason,

//             shift_no:
//               latestCompleted.shift_no,

//             model_id:
//               latestCompleted.model_id,

//             model_code:
//               latestCompleted.model_code,

//             model_name:
//               latestCompleted.model_name,

//             parts:
//               latestParts,

//             wrong_attempts:
//               latestWrongAttempts,

//             wrong_attempts_count:
//               latestWrongAttempts.length,

//             payload:
//               latestPayload,
//           }
//         : null,

//       hourly,

//       model_wise:
//         modelWise,

//       gauges: {
//         quality:
//           qualityPercent,

//         completion:
//           completionPercent,

//         first_pass_yield:
//           firstPassYield,
//       },
//     });
//   } catch (error) {
//     console.error(
//       "getPartScanStageDashboard error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,

//       message:
//         "Error fetching part scan dashboard data",

//       error:
//         error.message,
//     });
//   }
// };

// /* =========================================
//    HOURLY PRODUCTION - LAST 7 HOURS
//    Returns:
//    [
//      { hour: "08-09", actual: 20, ok: 18, nok: 2 },
//      ...
//    ]

//    Supports optional filters:
//    - route_step_id
//    - stage_id
//    - line_id
// ========================================= */

// exports.getHourlyProductionShiftWise = async (req, res) => {
//   try {
//     const {
//       route_step_id,
//       stage_id,
//       line_id,
//       shift_no,
//     } = req.query;

//     const date =
//       req.query.date ||
//       getISTDateString();

//     if (!line_id) {
//       return res.status(400).json({
//         success: false,
//         message: "line_id is required",
//       });
//     }

//     // =====================================================
//     // 1. RESOLVE SELECTED OR CURRENT SHIFT
//     // =====================================================
//     const {
//       shift,
//       isLive,
//       shiftStartTs,
//       shiftEndTs,
//     } = await resolveShift({
//       shiftNo: shift_no,
//       date,
//     });

//     // =====================================================
//     // 2. GET SELECTED LINE
//     // =====================================================
//     const lineResult = await db.query(
//       `
//         SELECT
//           line_id,
//           line_code,
//           line_name
//         FROM public.m_line
//         WHERE line_id = $1
//         LIMIT 1
//       `,
//       [line_id]
//     );

//     const line = lineResult.rows?.[0];

//     if (!line) {
//       return res.status(404).json({
//         success: false,
//         message: "Line not found for given line_id",
//       });
//     }

//     if (
//       !line.line_code ||
//       !String(line.line_code).trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "line_code is not configured for the selected line",
//       });
//     }

//     /*
//       Parameters:

//       $1 = shiftStartTs
//       $2 = shiftEndTs
//       $3 = line_id
//       $4 = line_code

//       Additional parameters are added for:
//       - route_step_id
//       - stage_id
//     */
//     const values = [
//       shiftStartTs,
//       shiftEndTs,
//       line_id,
//       line.line_code,
//     ];

//     // =====================================================
//     // 3. SAP PRODUCTION FILTERS
//     // =====================================================
//     const productionFilters = [
//       `
//         UPPER(TRIM(t.line_code)) =
//         UPPER(TRIM($4::text))
//       `,
//     ];

//     // =====================================================
//     // 4. REWORK FILTERS
//     // =====================================================
//     const reworkFilters = [
//       `
//         COALESCE(
//           s_by_route.line_id,
//           s_by_code.line_id
//         ) = $3
//       `,
//     ];

//     // =====================================================
//     // 5. OPTIONAL ROUTE STEP FILTER
//     // =====================================================
//     if (route_step_id) {
//       values.push(route_step_id);
//       const paramNo = values.length;

//       productionFilters.push(`
//         t.sap_stage_no IN (
//           SELECT
//             NULLIF(
//               regexp_replace(
//                 s.stage_no::text,
//                 '\\D',
//                 '',
//                 'g'
//               ),
//               ''
//             )::int
//           FROM public.m_route_step rs
//           INNER JOIN public.m_stage s
//             ON s.stage_id = rs.stage_id
//           WHERE rs.route_step_id = $${paramNo}
//             AND s.line_id = $3
//         )
//       `);

//       reworkFilters.push(`
//         sr.route_step_id = $${paramNo}
//       `);
//     }

//     // =====================================================
//     // 6. OPTIONAL STAGE FILTER
//     // =====================================================
//     if (stage_id) {
//       values.push(stage_id);
//       const paramNo = values.length;

//       productionFilters.push(`
//         t.sap_stage_no IN (
//           SELECT
//             NULLIF(
//               regexp_replace(
//                 s.stage_no::text,
//                 '\\D',
//                 '',
//                 'g'
//               ),
//               ''
//             )::int
//           FROM public.m_stage s
//           WHERE s.stage_id = $${paramNo}
//             AND s.line_id = $3
//         )
//       `);

//       reworkFilters.push(`
//         COALESCE(
//           s_by_route.stage_id,
//           s_by_code.stage_id
//         ) = $${paramNo}
//       `);
//     }

//     const productionWhere =
//       productionFilters.length
//         ? `AND ${productionFilters.join(" AND ")}`
//         : "";

//     const reworkWhere =
//       reworkFilters.length
//         ? `AND ${reworkFilters.join(" AND ")}`
//         : "";

//     // =====================================================
//     // 7. HOURLY PRODUCTION QUERY
//     // =====================================================
//     const query = `
//       WITH bounds AS (
//         SELECT
//           $1::timestamp AS shift_start_ts,
//           $2::timestamp AS shift_end_ts
//       ),

//       hours AS (
//         SELECT generate_series(
//           date_trunc(
//             'hour',
//             (
//               SELECT shift_start_ts
//               FROM bounds
//             )
//           ),
//           date_trunc(
//             'hour',
//             (
//               SELECT shift_end_ts
//               FROM bounds
//             ) - INTERVAL '1 second'
//           ),
//           INTERVAL '1 hour'
//         ) AS hour_start
//       ),

//       /*
//         Same production source and filtering logic as
//         Traceability Dashboard.

//         Source:
//           t_sap_offline_engine_status

//         Selected line:
//           line_code

//         Identifier:
//           engine_no
//       */
//       filtered_sap_records AS (
//         SELECT
//           t.engine_no,
//           t.model_code,
//           t.line_code,
//           t.sap_stage_no,
//           t.overall_status,
//           t.checked_at,

//           t.checked_at AT TIME ZONE 'Asia/Kolkata'
//             AS local_checked_at,

//           date_trunc(
//             'hour',
//             t.checked_at AT TIME ZONE 'Asia/Kolkata'
//           ) AS hour_start

//         FROM public.t_sap_offline_engine_status t

//         WHERE t.engine_no IS NOT NULL
//           AND TRIM(t.engine_no) <> ''

//           AND t.checked_at IS NOT NULL

//           AND t.line_code IS NOT NULL
//           AND TRIM(t.line_code) <> ''

//           AND (
//             t.checked_at AT TIME ZONE 'Asia/Kolkata'
//           ) >= (
//             SELECT shift_start_ts
//             FROM bounds
//           )

//           AND (
//             t.checked_at AT TIME ZONE 'Asia/Kolkata'
//           ) < (
//             SELECT shift_end_ts
//             FROM bounds
//           )

//           ${productionWhere}
//       ),

//       /*
//         Keep the latest SAP record for each engine in each hour.

//         Example:
//           Same engine saved three times between 10:00 and 11:00
//           => count only its latest record for that hour.
//       */
//       latest_engine_hour_result AS (
//         SELECT DISTINCT ON (
//           hour_start,
//           TRIM(engine_no)
//         )
//           hour_start,
//           TRIM(engine_no) AS engine_no,
//           model_code,
//           line_code,
//           sap_stage_no,
//           local_checked_at,

//           CASE
//             WHEN UPPER(
//               TRIM(
//                 COALESCE(
//                   overall_status,
//                   ''
//                 )
//               )
//             ) IN (
//               'OK',
//               'PASS',
//               'PASSED'
//             )
//               THEN 'OK'

//             WHEN UPPER(
//               TRIM(
//                 COALESCE(
//                   overall_status,
//                   ''
//                 )
//               )
//             ) IN (
//               'NOK',
//               'NOT OK',
//               'NOT_OK',
//               'FAIL',
//               'FAILED',
//               'NG'
//             )
//               THEN 'NOK'

//             ELSE 'UNKNOWN'
//           END AS result_status

//         FROM filtered_sap_records

//         ORDER BY
//           hour_start,
//           TRIM(engine_no),
//           checked_at DESC
//       ),

//       hourly_production AS (
//         SELECT
//           hour_start,

//           COUNT(
//             DISTINCT engine_no
//           )::int AS actual,

//           COUNT(
//             DISTINCT engine_no
//           ) FILTER (
//             WHERE result_status = 'OK'
//           )::int AS ok,

//           COUNT(
//             DISTINCT engine_no
//           ) FILTER (
//             WHERE result_status = 'NOK'
//           )::int AS nok,

//           COUNT(
//             DISTINCT engine_no
//           ) FILTER (
//             WHERE result_status = 'UNKNOWN'
//           )::int AS unknown

//         FROM latest_engine_hour_result

//         GROUP BY hour_start
//       ),

//       // =====================================================
//       // REWORK
//       // =====================================================
//       rework_with_stage AS (
//         SELECT DISTINCT
//           sr.rework_id,
//           sr.engine_no,
//           sr.rework_datetime,
//           sr.route_step_id,
//           sr.stage_code,

//           COALESCE(
//             s_by_route.stage_id,
//             s_by_code.stage_id
//           ) AS stage_id,

//           COALESCE(
//             s_by_route.line_id,
//             s_by_code.line_id
//           ) AS line_id

//         FROM public.t_stage_rework sr

//         LEFT JOIN public.m_route_step rs_by_route
//           ON rs_by_route.route_step_id =
//              sr.route_step_id

//         LEFT JOIN public.m_stage s_by_route
//           ON s_by_route.stage_id =
//              rs_by_route.stage_id

//         LEFT JOIN public.m_stage s_by_code
//           ON (
//             UPPER(
//               REPLACE(
//                 s_by_code.stage_code::text,
//                 ' ',
//                 ''
//               )
//             ) =
//             CASE
//               WHEN sr.stage_code::text ~ '^[0-9]+$'
//                 THEN 'ST' || sr.stage_code::text
//               ELSE UPPER(
//                 REPLACE(
//                   sr.stage_code::text,
//                   ' ',
//                   ''
//                 )
//               )
//             END

//             OR

//             s_by_code.stage_no::text =
//             regexp_replace(
//               sr.stage_code::text,
//               '\\D',
//               '',
//               'g'
//             )
//           )

//         WHERE sr.rework_datetime IS NOT NULL

//           AND (
//             sr.rework_datetime
//             AT TIME ZONE 'Asia/Kolkata'
//           ) >= (
//             SELECT shift_start_ts
//             FROM bounds
//           )

//           AND (
//             sr.rework_datetime
//             AT TIME ZONE 'Asia/Kolkata'
//           ) < (
//             SELECT shift_end_ts
//             FROM bounds
//           )

//           ${reworkWhere}
//       ),

//       hourly_rework AS (
//         SELECT
//           date_trunc(
//             'hour',
//             rework_datetime
//             AT TIME ZONE 'Asia/Kolkata'
//           ) AS hour_start,

//           COUNT(
//             DISTINCT rework_id
//           )::int AS rework

//         FROM rework_with_stage

//         GROUP BY
//           date_trunc(
//             'hour',
//             rework_datetime
//             AT TIME ZONE 'Asia/Kolkata'
//           )
//       )

//       SELECT
//         TO_CHAR(
//           h.hour_start,
//           'HH24:00'
//         ) AS hour_start,

//         TO_CHAR(
//           h.hour_start + INTERVAL '1 hour',
//           'HH24:00'
//         ) AS hour_end,

//         TO_CHAR(
//           h.hour_start,
//           'HH24'
//         )
//         || '-'
//         ||
//         TO_CHAR(
//           h.hour_start + INTERVAL '1 hour',
//           'HH24'
//         ) AS hour,

//         COALESCE(
//           hp.actual,
//           0
//         )::int AS actual,

//         COALESCE(
//           hp.ok,
//           0
//         )::int AS ok,

//         COALESCE(
//           hp.nok,
//           0
//         )::int AS nok,

//         COALESCE(
//           hp.unknown,
//           0
//         )::int AS unknown,

//         COALESCE(
//           hr.rework,
//           0
//         )::int AS rework

//       FROM hours h

//       LEFT JOIN hourly_production hp
//         ON hp.hour_start = h.hour_start

//       LEFT JOIN hourly_rework hr
//         ON hr.hour_start = h.hour_start

//       ORDER BY h.hour_start;
//     `;

//     /*
//       JavaScript comments cannot be placed inside SQL.

//       Therefore remove the following lines from the query string
//       if copied directly:

//         // =====================================================
//         // REWORK
//         // =====================================================

//       Use SQL comments instead, as shown in the corrected query below.
//     */

//     const correctedQuery = query.replace(
//       `      // =====================================================
//       // REWORK
//       // =====================================================`,
//       `      /* =====================================================
//          REWORK
//          ===================================================== */`
//     );

//     const result = await db.query(
//       correctedQuery,
//       values
//     );

//     const rows = result.rows || [];

//     // =====================================================
//     // 8. TOTALS
//     // =====================================================
//     const totals = rows.reduce(
//       (accumulator, row) => {
//         accumulator.actual += Number(
//           row.actual || 0
//         );

//         accumulator.ok += Number(
//           row.ok || 0
//         );

//         accumulator.nok += Number(
//           row.nok || 0
//         );

//         accumulator.unknown += Number(
//           row.unknown || 0
//         );

//         accumulator.rework += Number(
//           row.rework || 0
//         );

//         return accumulator;
//       },
//       {
//         actual: 0,
//         ok: 0,
//         nok: 0,
//         unknown: 0,
//         rework: 0,
//       }
//     );

//     return res.json({
//       success: true,
//       count: rows.length,

//       filters: {
//         route_step_id:
//           route_step_id || null,

//         stage_id:
//           stage_id || null,

//         line_id,

//         line_code:
//           line.line_code,

//         date,

//         shift_no:
//           shift?.shift_no ??
//           shift_no ??
//           null,
//       },

//       line: {
//         line_id:
//           line.line_id,

//         line_code:
//           line.line_code,

//         line_name:
//           line.line_name || null,

//         live_label:
//           getLiveLabel(line),
//       },

//       shift: {
//         shift_id:
//           shift?.shift_id || null,

//         shift_no:
//           shift?.shift_no ??
//           shift_no ??
//           null,

//         shift_name:
//           shift?.shift_name || null,

//         shift_start_time:
//           shift?.shift_start_time || null,

//         shift_end_time:
//           shift?.shift_end_time || null,

//         is_overnight:
//           shift?.is_overnight ?? null,

//         is_live:
//           isLive,

//         window_start:
//           shiftStartTs,

//         window_end:
//           shiftEndTs,
//       },

//       source: {
//         production_table:
//           "public.t_sap_offline_engine_status",

//         production_column:
//           "engine_no",

//         line_filter_column:
//           "line_code",

//         selected_line_code:
//           line.line_code,
//       },

//       totals,

//       data: rows,
//     });
//   } catch (error) {
//     console.error(
//       "getHourlyProductionShiftWise error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Error fetching hourly shift production data",
//       error:
//         error.message,
//     });
//   }
// };



// /* =========================================================
//    TRACEABILITY DASHBOARD CONTROLLER
//    API: GET /api/traceabilitydasboarddata?line_id=<line_id>&date=YYYY-MM-DD&shift_no=1
//    ========================================================= */

// function num(value, fallback = 0) {
//   const n = Number(value);
//   return Number.isFinite(n) ? n : fallback;
// }

// function round(value, digits = 2) {
//   if (value === null || value === undefined || Number.isNaN(Number(value))) {
//     return 0;
//   }
//   return Number(Number(value).toFixed(digits));
// }

// function getISTDateString(date = new Date()) {
//   return new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).format(date);
// }

// function getISTTimeString(date = new Date()) {
//   // Returns 'HH:MM:SS' (24-hour), comparable lexically with Postgres `time` columns.
//   return new Intl.DateTimeFormat("en-GB", {
//     timeZone: "Asia/Kolkata",
//     hour: "2-digit",
//     minute: "2-digit",
//     second: "2-digit",
//     hour12: false,
//   }).format(date);
// }

// function addDaysToDateString(dateStr, days) {
//   const [y, m, d] = dateStr.split("-").map(Number);
//   const dt = new Date(Date.UTC(y, m - 1, d));
//   dt.setUTCDate(dt.getUTCDate() + days);
//   return dt.toISOString().slice(0, 10);
// }

// function isTimeWithinShift(nowTime, startTime, endTime, isOvernight) {
//   if (!isOvernight) {
//     return nowTime >= startTime && nowTime < endTime;
//   }
//   // Overnight shift wraps past midnight, e.g. 22:00:00 -> 06:00:00
//   return nowTime >= startTime || nowTime < endTime;
// }

// /**
//  * Resolves the shift to use for the dashboard:
//  * - If shift_no is passed explicitly, use that shift's master record.
//  * - Otherwise, auto-detect the LIVE (currently running) shift based on
//  *   the current IST time-of-day against m_shift_master boundaries.
//  *
//  * Returns { shift, isLive, shiftStartTs, shiftEndTs }. shift is null if
//  * no active shift configuration matched (falls back to a full-day window).
//  */
// async function resolveShift({ shiftNo, date }) {
//   const shiftsResult = await safeQuery(
//     `
//     SELECT shift_id, shift_no, shift_name, shift_start_time, shift_end_time,
//            is_overnight, is_active
//     FROM public.m_shift_master
//     WHERE is_active = true
//     ORDER BY shift_no
//     `,
//     [],
//     { rows: [] }
//   );
//   const shifts = shiftsResult.rows || [];

//   let shift = null;
//   let isLive = false;

//   if (shiftNo) {
//     shift = shifts.find((s) => String(s.shift_no) === String(shiftNo)) || null;
//   } else {
//     const nowTime = getISTTimeString();
//     shift =
//       shifts.find((s) =>
//         isTimeWithinShift(
//           nowTime,
//           s.shift_start_time,
//           s.shift_end_time,
//           s.is_overnight
//         )
//       ) || null;
//     isLive = true;
//   }

//   if (!shift) {
//     // No shift configured / matched -> fall back to full calendar day window.
//     return {
//       shift: null,
//       isLive,
//       shiftStartTs: `${date} 00:00:00`,
//       shiftEndTs: `${addDaysToDateString(date, 1)} 00:00:00`,
//     };
//   }

//   let startDate = date;
//   let endDate = date;

//   if (shift.is_overnight) {
//     if (isLive) {
//       const nowTime = getISTTimeString();
//       if (nowTime < shift.shift_end_time) {
//         // We're in the early-morning tail of a shift that started "yesterday".
//         startDate = addDaysToDateString(date, -1);
//         endDate = date;
//       } else {
//         // We're in the evening head of a shift that ends "tomorrow".
//         endDate = addDaysToDateString(date, 1);
//       }
//     } else {
//       // Explicit historical shift lookup: assume it starts on the given date.
//       endDate = addDaysToDateString(date, 1);
//     }
//   }

//   return {
//     shift,
//     isLive,
//     shiftStartTs: `${startDate} ${shift.shift_start_time}`,
//     shiftEndTs: `${endDate} ${shift.shift_end_time}`,
//   };
// }

// function getLiveLabel(line = {}) {
//   const lineText = [line.line_code, line.line_name]
//     .filter(Boolean)
//     .join(" ")
//     .toLowerCase();

//   if (lineText.includes("frame") || lineText.includes("vin")) {
//     return "VIN";
//   }
//   return "Engine No";
// }

// function normalizeResultStatus(value) {
//   const status = String(value || "")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");

//   if (["OK", "PASS", "PASSED"].includes(status)) return "OK";
//   if (["NOK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(status)) {
//     return "NOK";
//   }
//   if (["BYPASS", "BYPASSED", "BYPASS_MODE"].includes(status)) {
//     return "BYPASS";
//   }
//   if (["INTERLOCK", "INTERLOCKED", "LOCKED"].includes(status)) {
//     return "INTERLOCKED";
//   }
//   if (["IN_PROCESS", "INPROCESS", "RUNNING", "PROCESS"].includes(status)) {
//     return "IN_PROCESS";
//   }
//   return "NO_DATA";
// }

// function emptyDashboardResponse({ line_id, date, shift_no }) {
//   return {
//     success: true,
//     message: "Traceability dashboard data fetched successfully",
//     filters: {
//       line_id: line_id || null,
//       date: date || null,
//       shift_no: shift_no || null,
//     },
//     line: {
//       line_id: line_id || null,
//       line_code: null,
//       line_name: null,
//       live_label: "Engine No",
//     },
//     shift: {
//       shift_id: null,
//       shift_no: shift_no || null,
//       shift_name: null,
//       shift_start_time: null,
//       shift_end_time: null,
//       is_overnight: null,
//       is_live: false,
//       window_start: null,
//       window_end: null,
//     },
//     production: {
//       today: 0,
//       yesterday: 0,
//       thisWeek: 0,
//       thisMonth: 0,
//       lastMonth: 0,
//       // old frontend compatibility
//       actualToday: 0,
//       lastDay: 0,
//       totalProduction: 0,
//       plannedToday: 0,
//     },
//     efficiency: {
//       ole: 0,
//       availability: 0,
//       performance: 0,
//       quality: 0,
//       lastMonthOle: 0,
//     },
//     productionQuality: {
//       ok: 0,
//       nok: 0,
//       rework: 0,
//       rejection: 0,
//       bypass: 0,
//       interlock: 0,
//     },
//     fpy: {
//       value: 0,
//       rejectionCount: 0,
//       rejectionRate: 0,
//       inlineRework: 0,
//       offlineRework: 0,
//       ctqCompliance: 0,
//       bypass: 0,
//       interlock: 0,
//       bypassInterlockText: "0 / 0",
//     },
//     reworkSummary: {
//       total: 0,
//       inline: 0,
//       offline: 0,
//       pending: 0,
//       completed: 0,
//     },
//     stages: [],
//     defects: [],
//     losses: [],
//     uptime: [
//       { name: "Running", value: 0 },
//       { name: "Down Time", value: 0 },
//     ],
//     hourlyProduction: [],
//     meta: {
//       generated_at: new Date().toISOString(),
//       timezone: "Asia/Kolkata",
//       data_source: "traceability_dashboard_api",
//     },
//   };
// }

// async function safeQuery(query, params = [], fallback = { rows: [] }) {
//   try {
//     return await db.query(query, params);
//   } catch (error) {
//     console.error("[TraceabilityDashboard] Query failed:", error.message);
//     return fallback;
//   }
// }

// exports.getTraceabilityDashboardData = async (req, res) => {
//   try {
//     const { line_id, shift_no } = req.query;
//     const date = req.query.date || getISTDateString();

//     if (!line_id) {
//       return res.status(400).json({
//         success: false,
//         message: "line_id is required",
//       });
//     }

//     const empty = emptyDashboardResponse({ line_id, date, shift_no });

//     /* =====================================================
//        1. LINE MASTER
//        ===================================================== */
//     const lineResult = await safeQuery(
//       `
//       SELECT line_id, line_code, line_name
//       FROM public.m_line
//       WHERE line_id = $1
//       LIMIT 1
//       `,
//       [line_id],
//       { rows: [] }
//     );

//     const line = lineResult.rows?.[0];

//     if (!line) {
//       return res.status(404).json({
//         ...empty,
//         success: false,
//         message: "Line not found for given line_id",
//       });
//     }

//     const liveLabel = getLiveLabel(line);

//     /* =====================================================
//        1b. SHIFT RESOLUTION
//        If shift_no is passed, use that shift's configured window.
//        Otherwise auto-detect the LIVE (currently running) shift from
//        m_shift_master based on current IST time, handling overnight
//        shifts that cross midnight.
//        ===================================================== */
//     const { shift, isLive, shiftStartTs, shiftEndTs } = await resolveShift({
//       shiftNo: shift_no,
//       date,
//     });

// /* =====================================================
//    2. PRODUCTION FROM SAP OFFLINE TABLE
//    Same logic for Engine Line and Frame Line.
//    Only line_code will be different.
//    ===================================================== */

// const productionResult = await safeQuery(
//   `
//     WITH sap_events AS (
//       SELECT DISTINCT ON (
//         TRIM(t.engine_no),
//         (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date
//       )
//         TRIM(t.engine_no) AS engine_no,
//         t.model_code,
//         t.line_code,
//         UPPER(TRIM(t.overall_status)) AS overall_status,
//         t.checked_at AT TIME ZONE 'Asia/Kolkata' AS local_checked_at,
//         (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date AS local_date
//       FROM public.t_sap_offline_engine_status t
//       WHERE t.engine_no IS NOT NULL
//         AND TRIM(t.engine_no) <> ''
//         AND t.checked_at IS NOT NULL
//         AND t.line_code IS NOT NULL
//         AND UPPER(TRIM(t.line_code)) = UPPER(TRIM($4::text))
//       ORDER BY
//         TRIM(t.engine_no),
//         (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date,
//         t.checked_at DESC
//     )

//     SELECT
//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_date = $1::date
//       )::int AS today,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_date = ($1::date - INTERVAL '1 day')::date
//       )::int AS yesterday,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_date >= date_trunc('week', $1::date::timestamp)::date
//           AND local_date < (
//             date_trunc('week', $1::date::timestamp) + INTERVAL '7 days'
//           )::date
//       )::int AS this_week,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_date >= date_trunc('month', $1::date::timestamp)::date
//           AND local_date < (
//             date_trunc('month', $1::date::timestamp) + INTERVAL '1 month'
//           )::date
//       )::int AS this_month,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_date >= date_trunc(
//           'month',
//           ($1::date - INTERVAL '1 month')::timestamp
//         )::date
//         AND local_date < date_trunc('month', $1::date::timestamp)::date
//       )::int AS last_month,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_checked_at >= $2::timestamp
//           AND local_checked_at < $3::timestamp
//           AND overall_status = 'OK'
//       )::int AS ok_today,

//       COUNT(DISTINCT engine_no) FILTER (
//         WHERE local_checked_at >= $2::timestamp
//           AND local_checked_at < $3::timestamp
//           AND overall_status = 'NOK'
//       )::int AS nok_today

//     FROM sap_events
//   `,
//   [date, shiftStartTs, shiftEndTs, line.line_code || ""],
//   { rows: [{}] }
// );

// const productionRow = productionResult.rows?.[0] || {};

// const todayProduction = num(productionRow.today);
// const yesterdayProduction = num(productionRow.yesterday);
// const thisWeekProduction = num(productionRow.this_week);
// const thisMonthProduction = num(productionRow.this_month);
// const lastMonthProduction = num(productionRow.last_month);
// const okToday = num(productionRow.ok_today);
// const nokToday = num(productionRow.nok_today);
//     /* =====================================================
//        3. REWORK FROM t_stage_rework
//        Line-wise mapping: route_step_id -> m_route_step -> m_stage -> line_id
//        fallback: stage_code -> m_stage.stage_code / stage_no
//        ===================================================== */
//     const reworkResult = await safeQuery(
//       `
//       WITH rework_with_stage AS (
//         SELECT DISTINCT
//           sr.rework_id,
//           sr.engine_no,
//           sr.engine_sku,
//           sr.engine_model,
//           sr.stage_code,
//           sr.rework_datetime,
//           sr.rework_type,
//           sr.route_step_id,
//           sr.status,
//           sr.remarks,
//           COALESCE(s_by_route.stage_id, s_by_code.stage_id) AS stage_id,
//           COALESCE(s_by_route.line_id, s_by_code.line_id) AS line_id
//         FROM public.t_stage_rework sr
//         LEFT JOIN public.m_route_step rs ON sr.route_step_id = rs.route_step_id
//         LEFT JOIN public.m_stage s_by_route ON rs.stage_id = s_by_route.stage_id
//         LEFT JOIN public.m_stage s_by_code ON (
//           UPPER(REPLACE(s_by_code.stage_code::text, ' ', '')) = CASE
//             WHEN sr.stage_code::text ~ '^[0-9]+$'
//               THEN 'ST' || sr.stage_code::text
//             ELSE UPPER(REPLACE(sr.stage_code::text, ' ', ''))
//           END
//           OR s_by_code.stage_no::text = regexp_replace(sr.stage_code::text, '\\D', '', 'g')
//         )
//         WHERE (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//           AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//       )
//       SELECT
//         COUNT(*)::int AS rework_count,
//         COUNT(*) FILTER (
//           WHERE UPPER(TRIM(rework_type::text)) = 'INLINE'
//         )::int AS inline_rework,
//         COUNT(*) FILTER (
//           WHERE UPPER(TRIM(rework_type::text)) = 'OFFLINE'
//         )::int AS offline_rework,
//         COUNT(*) FILTER (
//           WHERE UPPER(TRIM(status::text)) = 'PENDING'
//         )::int AS pending_rework,
//         COUNT(*) FILTER (
//           WHERE UPPER(TRIM(status::text)) = 'COMPLETED'
//         )::int AS completed_rework
//         ,
// COALESCE(
//   jsonb_agg(
//     jsonb_build_object(
//       'rework_id', rework_id,
//       'engine_no', engine_no,
//       'engine_sku', engine_sku,
//       'engine_model', engine_model,
//       'stage_code', stage_code,
//       'rework_type', rework_type,
//       'status', status,
//       'remarks', remarks,
//       'rework_datetime', rework_datetime
//     )
//     ORDER BY rework_datetime DESC
//   ) FILTER (
//     WHERE engine_no IS NOT NULL
//       AND TRIM(engine_no::text) <> ''
//   ),
//   '[]'::jsonb
// ) AS rework_records
//       FROM rework_with_stage
//       WHERE line_id = $1
//       `,
//       [line_id, shiftStartTs, shiftEndTs],
//       { rows: [{}] }
//     );

//     const reworkRow = reworkResult.rows?.[0] || {};
//     const reworkCount = num(reworkRow.rework_count);
//     const inlineRework = num(reworkRow.inline_rework);
//     const offlineRework = num(reworkRow.offline_rework);
//     const pendingRework = num(reworkRow.pending_rework);
//     const completedRework = num(reworkRow.completed_rework);

//     const reworkRecords = Array.isArray(reworkRow.rework_records)
//   ? reworkRow.rework_records
//   : [];

//     /* =====================================================
//        4. STAGES
//        Same full-flow style: m_stage -> latest engine from
//        t_stage_engine_index -> t_engine_scan -> m_model -> m_route
//        -> m_route_step -> m_operation
//        Bypass / Interlock:
//          route_step.allow_bypass true  = BYPASS
//          route_step.allow_bypass false = INTERLOCKED
//        ===================================================== */
//     const stagesResult = await safeQuery(
//       `
//     WITH latest_live AS (
//   SELECT DISTINCT ON (stage_id)
//     stage_id,
//     live_value,
//     updated_at
//   FROM (
//     SELECT
//       sei.stage_id,
//       TRIM(sei.engine_no) AS live_value,
//       sei.updated_at
//     FROM public.t_stage_engine_index sei
//     WHERE $4::text = 'Engine No'

//     UNION ALL

//     SELECT
//       svi.stage_id,
//       TRIM(svi.vin_no) AS live_value,
//       svi.updated_at
//     FROM public.t_stage_vin_index svi
//     WHERE $4::text = 'VIN'
//   ) x
//   WHERE live_value IS NOT NULL
//     AND TRIM(live_value) <> ''
//   ORDER BY stage_id, updated_at DESC
// ),
//       stage_today_counts AS (
//         SELECT
//           stage_id,
//           COUNT(DISTINCT vin_no)::int AS actual,
//           COUNT(DISTINCT vin_no) FILTER (WHERE result_status = 'OK')::int AS ok,
//           COUNT(DISTINCT vin_no) FILTER (WHERE result_status = 'NOK')::int AS nok
//         FROM (
//           SELECT
//             s.stage_id,
//             TRIM(pr.vin_no) AS vin_no,
//             CASE
//               WHEN UPPER(TRIM(pr.result::text)) IN ('OK', 'PASS', 'PASSED') THEN 'OK'
//               WHEN UPPER(TRIM(pr.result::text)) IN ('NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG') THEN 'NOK'
//               ELSE 'UNKNOWN'
//             END AS result_status
//           FROM public.t_process_result pr
//           INNER JOIN public.m_route_step rs ON pr.route_step_id = rs.route_step_id
//           INNER JOIN public.m_stage s ON rs.stage_id = s.stage_id
//           WHERE s.line_id = $1
//             AND pr.event_ts IS NOT NULL
//             AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//             AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//             AND pr.vin_no IS NOT NULL
//             AND TRIM(pr.vin_no) <> ''

//           UNION ALL

//           SELECT
//             s.stage_id,
//             TRIM(tps.vin_no) AS vin_no,
//             CASE
//               WHEN UPPER(TRIM(tps.result::text)) IN ('OK', 'PASS', 'PASSED') THEN 'OK'
//               WHEN UPPER(TRIM(tps.result::text)) IN ('NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG') THEN 'NOK'
//               ELSE 'UNKNOWN'
//             END AS result_status
//           FROM public.t_part_scan tps
//           INNER JOIN public.m_route_step rs ON tps.route_step_id = rs.route_step_id
//           INNER JOIN public.m_stage s ON rs.stage_id = s.stage_id
//           WHERE s.line_id = $1
//             AND tps.event_ts IS NOT NULL
//             AND (tps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//             AND (tps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//             AND tps.vin_no IS NOT NULL
//             AND TRIM(tps.vin_no) <> ''
//         ) x
//         GROUP BY stage_id
//       )
//       SELECT DISTINCT
//         s.stage_id,
//         s.line_id,
//         s.stage_code,
//         s.stage_no,
//         s.stage_name,
//         s.stage_type,
//         ll.live_value,
// ll.updated_at AS live_updated_at,
//         COALESCE(es.sku, vs.model_code) AS model_sku,
//         m.model_id,
//         m.model_code,
//         m.model_name,
//         r.route_id,
//         r.route_version,
//         rs.route_step_id,
//         rs.seq_no,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,
//         op.operation_id,
//         op.operation_name,
//         latest_result.result AS live_engine_status,
//         latest_result.event_ts AS last_result_time,
//         COALESCE(stc.actual, 0)::int AS sample_count,
//         COALESCE(stc.ok, 0)::int AS ok,
//         COALESCE(stc.nok, 0)::int AS nok
//       FROM public.m_stage s
//       LEFT JOIN latest_live ll ON s.stage_id = ll.stage_id
//     LEFT JOIN public.t_engine_scan es
//   ON $4::text = 'Engine No'
//  AND ll.live_value = TRIM(es.engine_no)

// LEFT JOIN LATERAL (
//   SELECT tvs.model_code
//   FROM public.t_vin_scan tvs
//   WHERE $4::text = 'VIN'
//     AND TRIM(tvs.vin_no) = ll.live_value
//   ORDER BY tvs.created_at DESC
//   LIMIT 1
// ) vs ON true

// LEFT JOIN public.m_model m
//   ON m.model_code = COALESCE(es.sku, vs.model_code)
//       LEFT JOIN public.m_route r ON m.model_id = r.model_id
//       LEFT JOIN public.m_route_step rs
//         ON r.route_id = rs.route_id AND rs.stage_id = s.stage_id
//       LEFT JOIN public.m_operation op ON rs.operation_id = op.operation_id
//       LEFT JOIN LATERAL (
//         SELECT latest_data.result, latest_data.event_ts
//         FROM (
//           SELECT pr.result::text AS result, pr.event_ts
//           FROM public.t_process_result pr
//           WHERE pr.vin_no = ll.live_value
//   AND pr.route_step_id = rs.route_step_id

//           UNION ALL

//           SELECT tps.result::text AS result, tps.event_ts
//           FROM public.t_part_scan tps
//           WHERE tps.vin_no = ll.live_value
//   AND tps.route_step_id = rs.route_step_id
//         ) latest_data
//         ORDER BY latest_data.event_ts DESC
//         LIMIT 1
//       ) latest_result ON true
//       LEFT JOIN stage_today_counts stc ON stc.stage_id = s.stage_id
//       WHERE s.line_id = $1
//         AND COALESCE(UPPER(TRIM(s.stage_name)), '') <> 'UNRESERVED'
//         AND COALESCE(UPPER(TRIM(s.stage_type)), '') <> 'UNRESERVED'
//       ORDER BY s.stage_no, rs.seq_no
//       `,
//       [line_id, shiftStartTs, shiftEndTs, liveLabel],
//       { rows: [] }
//     );

//     const stages = (stagesResult.rows || []).map((row) => {
//   const liveValue = row.live_value || null;

//  const normalizedLiveValue = String(liveValue || "")
//   .trim()
//   .toUpperCase();

//  const isBlankPitch =
//   !normalizedLiveValue ||
//   normalizedLiveValue === "NULL" ||
//   normalizedLiveValue === "BLANKPITCH" ||
//   normalizedLiveValue === "BLANPITCH";

// const hasValidLiveValue =
//   normalizedLiveValue &&
//   normalizedLiveValue !== "NULL" &&
//   normalizedLiveValue !== "BLANKPITCH" &&
//   normalizedLiveValue !== "BLANPITCH";

// const liveEngineStatus = !hasValidLiveValue
//   ? "NO_DATA"
//   : row.live_engine_status
//     ? normalizeResultStatus(row.live_engine_status)
//     : "IN_PROCESS";

// let stageStatus = "NO_DATA";

// if (isBlankPitch) {
//   stageStatus = "BYPASS";
// } else if (row.route_step_id) {
//   stageStatus = row.allow_bypass === true ? "BYPASS" : "INTERLOCKED";
// }
//       return {
//         stage_id: row.stage_id || null,
//         route_step_id: row.route_step_id || null,
//         line_id: row.line_id || line_id,
//         stage_no: row.stage_no || null,
//         stage_code: row.stage_code || null,
//         stage_name: row.stage_name || null,
//         stage_type: row.stage_type || null,
//         operation_id: row.operation_id || null,
//         operation_name: row.operation_name || null,
//         engine_no: liveLabel === "Engine No" ? liveValue : null,
// vin_no: liveLabel === "VIN" ? liveValue : null,
// live_engine: liveValue, 
//         live_engine_status: liveEngineStatus,
//         stage_status: stageStatus,
//         model_id: row.model_id || null,
//         model_code: row.model_code || row.model_sku || null,
//         model_name: row.model_name || null,
//         mandatory: row.mandatory ?? null,
//         allow_bypass: row.allow_bypass ?? null,
//         allow_repeat: row.allow_repeat ?? null,
//         max_retries: row.max_retries ?? null,
//         ok: num(row.ok),
//         nok: num(row.nok),
//         rework: 0,
//         rejection: 0,
//         bypass: stageStatus === "BYPASS" ? 1 : 0,
//         interlock: stageStatus === "INTERLOCKED" ? 1 : 0,
//         cp: null,
//         cpk: null,
//         mean: null,
//         sd: null,
//         sample_count: num(row.sample_count),
//         last_result_time: row.last_result_time || null,
//       };
//     });

//     const bypassCount = stages.reduce((sum, item) => sum + num(item.bypass), 0);
//     const interlockCount = stages.reduce((sum, item) => sum + num(item.interlock), 0);

// /* =====================================================
//    5. TOP 5 DEFECTS
//    Logic:
//    1. Fetch all defects configured against selected line
//    2. Check current shift rework records
//    3. Match defect_master.defect_code inside t_stage_rework.remarks
//    4. Return top 5 defect codes by rework count
//    ===================================================== */


//    const defectDebugResult = await safeQuery(
//   `
//     SELECT
//       (
//         SELECT COUNT(*)::int
//         FROM public.defect_master dm
//         WHERE dm.line_id = $1::uuid
//       ) AS line_defect_count,

//       (
//         SELECT COUNT(*)::int
//         FROM public.defect_master dm
//         WHERE dm.line_id IS NULL
//       ) AS null_line_defect_count,

//       (
//         SELECT COUNT(*)::int
//         FROM public.t_stage_rework sr
//         WHERE sr.rework_datetime IS NOT NULL
//           AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//           AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//       ) AS shift_rework_count,

//       (
//         SELECT COUNT(*)::int
//         FROM public.t_stage_rework sr
//         WHERE sr.rework_datetime IS NOT NULL
//           AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//           AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//           AND sr.remarks IS NOT NULL
//           AND TRIM(sr.remarks) <> ''
//       ) AS shift_rework_with_remarks_count
//   `,
//   [line_id, shiftStartTs, shiftEndTs],
//   { rows: [{}] }
// );

// // console.log("[TraceabilityDashboard] Defect Debug:", {
// //   line_id,
// //   shiftStartTs,
// //   shiftEndTs,
// //   ...defectDebugResult.rows?.[0],
// // });


// const defectsResult = await safeQuery(
//   `
//     WITH line_defects AS (
//       SELECT
//         dm.defect_id,
//         dm.defect_code,
//         dm.description,
//         dm.category,
//         dm.line_id
//       FROM public.defect_master dm
//       WHERE dm.line_id = $1
//         AND dm.defect_code IS NOT NULL
//         AND TRIM(dm.defect_code) <> ''
//     ),
//     current_shift_rework AS (
//       SELECT
//         sr.rework_id,
//         sr.remarks,
//         sr.rework_datetime
//       FROM public.t_stage_rework sr
//       WHERE sr.rework_datetime IS NOT NULL
//         AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
//         AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
//         AND sr.remarks IS NOT NULL
//         AND TRIM(sr.remarks) <> ''
//     ),
//     defect_usage AS (
//       SELECT
//         ld.defect_id,
//         ld.defect_code,
//         ld.description,
//         ld.category,
//         ld.line_id,
//         COUNT(DISTINCT csr.rework_id)::int AS rework_count
//       FROM line_defects ld
//       INNER JOIN current_shift_rework csr
//         ON csr.remarks ILIKE '%' || ld.defect_code || '%'
//       GROUP BY
//         ld.defect_id,
//         ld.defect_code,
//         ld.description,
//         ld.category,
//         ld.line_id
//     )
//     SELECT
//       defect_id,
//       defect_code,
//       description AS name,
//       category,
//       line_id,
//       rework_count AS value
//     FROM defect_usage
//     WHERE rework_count > 0
//     ORDER BY rework_count DESC, defect_code ASC
//     LIMIT 5
//   `,
//   [line_id, shiftStartTs, shiftEndTs],
//   { rows: [] }
// );

// const defects = (defectsResult.rows || []).map((row) => ({
//   defect_id: row.defect_id,
//   defect_code: row.defect_code,
//   name: row.name || row.defect_code,
//   category: row.category,
//   value: num(row.value),
//   line_id: row.line_id,
// }));

//     /* =====================================================
//        6. HOURLY PRODUCTION - LAST 7 HOURS
//        Source: SAP offline table, because production is
//        finalized there.
//        ===================================================== */
//     const hourlyResult = await safeQuery(
//       `
//       WITH bounds AS (
//         SELECT date_trunc('hour', NOW() AT TIME ZONE 'Asia/Kolkata') AS current_hour
//       ),
//       hours AS (
//         SELECT generate_series(
//           (SELECT current_hour FROM bounds) - INTERVAL '6 hours',
//           (SELECT current_hour FROM bounds),
//           INTERVAL '1 hour'
//         ) AS hour_start
//       ),
//       raw_events AS (
//         SELECT DISTINCT ON (
//           date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata'),
//           TRIM(t.engine_no)
//         )
//           date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata') AS hour_start,
//           t.checked_at AT TIME ZONE 'Asia/Kolkata' AS local_checked_at,
//           TRIM(t.engine_no) AS engine_no,
//           CASE
//             WHEN UPPER(TRIM(t.overall_status)) = 'OK' THEN 'OK'
//             WHEN UPPER(TRIM(t.overall_status)) = 'NOK' THEN 'NOK'
//             ELSE 'UNKNOWN'
//           END AS result_status
//         FROM public.t_sap_offline_engine_status t
//         WHERE t.checked_at IS NOT NULL
//           AND t.engine_no IS NOT NULL
//           AND TRIM(t.engine_no) <> ''
//           AND (
//             UPPER(TRIM(t.line_code)) = UPPER(TRIM($1::text))
//             OR UPPER(TRIM(t.line_code)) = UPPER(TRIM($2::text))
//           )
//           AND (t.checked_at AT TIME ZONE 'Asia/Kolkata') >= (
//             SELECT current_hour - INTERVAL '6 hours' FROM bounds
//           )
//           AND (t.checked_at AT TIME ZONE 'Asia/Kolkata') < (
//             SELECT current_hour + INTERVAL '1 hour' FROM bounds
//           )
//         ORDER BY
//           date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata'),
//           TRIM(t.engine_no),
//           t.checked_at DESC
//       ),
//       hourly AS (
//         SELECT
//           hour_start,
//           COUNT(*)::int AS actual,
//           COUNT(*) FILTER (WHERE result_status = 'OK')::int AS ok,
//           COUNT(*) FILTER (WHERE result_status = 'NOK')::int AS nok
//         FROM raw_events
//         GROUP BY hour_start
//       )
//       SELECT
//         TO_CHAR(h.hour_start, 'HH24:00') AS hour_start,
//         TO_CHAR(h.hour_start + INTERVAL '1 hour', 'HH24:00') AS hour_end,
//         TO_CHAR(h.hour_start, 'HH24') || '-' || TO_CHAR(h.hour_start + INTERVAL '1 hour', 'HH24') AS hour,
//         COALESCE(hourly.actual, 0)::int AS actual,
//         COALESCE(hourly.ok, 0)::int AS ok,
//         COALESCE(hourly.nok, 0)::int AS nok
//       FROM hours h
//       LEFT JOIN hourly ON hourly.hour_start = h.hour_start
//       ORDER BY h.hour_start
//       `,
//       [line.line_code || "", line.line_name || ""],
//       { rows: [] }
//     );

//     const hourlyProduction = (hourlyResult.rows || []).map((row) => ({
//       hour_start: row.hour_start,
//       hour_end: row.hour_end,
//       hour: row.hour,
//       actual: num(row.actual),
//       ok: num(row.ok),
//       nok: num(row.nok),
//     }));

//     /* =====================================================
//        7. CALCULATED QUALITY + FPY
//        FPY formula used:
//        First Pass Yield = ((OK Today - Rework Today) / Total Today) * 100
//        If no production today: FPY = 0
//        ===================================================== */
//     const rejectionCount = 0;

//     const productionQuality = {
//       ok: okToday,
//       nok: nokToday,
//       rework: reworkCount,
//       rejection: rejectionCount,
//       bypass: bypassCount,
//       interlock: interlockCount,

//     };

//     const firstPassOk = Math.max(okToday - reworkCount, 0);
//     const fpyValue = todayProduction > 0 ? (firstPassOk / todayProduction) * 100 : 0;
//     const rejectionRate = todayProduction > 0 ? (rejectionCount / todayProduction) * 100 : 0;
//     const qualityPercent = todayProduction > 0 ? (okToday / todayProduction) * 100 : 0;



//     // =====================================================
// // THROUGHPUT
// // Formula: Throughput = Completed units / Time
// // Completed units = OK + NOK
// // Engine Line = EIN/hour
// // Frame Line = VIN/hour
// // =====================================================
// const throughputUnit = liveLabel === "VIN" ? "VIN/hour" : "EIN/hour";

// const nowIst = new Date(
//   new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
// );

// const shiftStartDate = new Date(shiftStartTs);
// const shiftEndDate = new Date(shiftEndTs);

// const throughputEndDate =
//   isLive && nowIst < shiftEndDate ? nowIst : shiftEndDate;

// const elapsedMs = Math.max(
//   throughputEndDate.getTime() - shiftStartDate.getTime(),
//   0
// );

// const elapsedHours = elapsedMs / (1000 * 60 * 60);

// const completedUnits = okToday + nokToday;

// const throughputPerHour =
//   elapsedHours > 0 ? completedUnits / elapsedHours : 0;

//     /* =====================================================
//        8. FINAL RESPONSE
//        ===================================================== */
//     return res.json({
//       success: true,
//       message: "Traceability dashboard data fetched successfully",
//       filters: {
//         line_id,
//         date,
//         shift_no: shift?.shift_no ?? (shift_no || null),
//       },
//       line: {
//         line_id: line.line_id,
//         line_code: line.line_code || null,
//         line_name: line.line_name || null,
//         live_label: liveLabel,
//       },
//       shift: {
//         shift_id: shift?.shift_id || null,
//         shift_no: shift?.shift_no ?? (shift_no || null),
//         shift_name: shift?.shift_name || null,
//         shift_start_time: shift?.shift_start_time || null,
//         shift_end_time: shift?.shift_end_time || null,
//         is_overnight: shift?.is_overnight ?? null,
//         is_live: isLive,
//         window_start: shiftStartTs,
//         window_end: shiftEndTs,
//       },
//       production: {
//         today: todayProduction,
//         yesterday: yesterdayProduction,
//         thisWeek: thisWeekProduction,
//         thisMonth: thisMonthProduction,
//         lastMonth: lastMonthProduction,
//         // old frontend compatibility
//         actualToday: todayProduction,
//         lastDay: yesterdayProduction,
//         totalProduction: thisMonthProduction,
//         plannedToday: 0,
//       },
//       efficiency: {
//         ole: 0,
//         availability: 0,
//         performance: 0,
//         quality: round(qualityPercent, 2),
//         lastMonthOle: 0,
//       },
//      productionQuality,

// throughput: {
//   value: round(throughputPerHour, 2),
//   unit: throughputUnit,
//   completedUnits,
//   ok: okToday,
//   nok: nokToday,
//   elapsedHours: round(elapsedHours, 2),
//   calculation: "Throughput = (OK + NOK) / elapsed hours",
// },

// fpy: {
//         value: round(fpyValue, 2),
//         rejectionCount,
//         rejectionRate: round(rejectionRate, 2),
//         inlineRework,
//         offlineRework,
//         ctqCompliance: 0,
//         bypass: bypassCount,
//         interlock: interlockCount,
//         bypassInterlockText: `${bypassCount} / ${interlockCount}`,
//       },
//       reworkSummary: {
//   total: reworkCount,
//   inline: inlineRework,
//   offline: offlineRework,
//   pending: pendingRework,
//   completed: completedRework,
//   records: reworkRecords,
// },
//       stages,
//       defects,
//       // Not available yet
//       losses: [],
//       // Not available yet
//       uptime: [
//         { name: "Running", value: 0 },
//         { name: "Down Time", value: 0 },
//       ],
//       hourlyProduction,
//       meta: {
//         generated_at: new Date().toISOString(),
//         timezone: "Asia/Kolkata",
//         data_source: "traceability_dashboard_api",
//       },
//     });
//   } catch (error) {
//     console.error("getTraceabilityDashboardData error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Error fetching traceability dashboard data",
//       error: error.message,
//     });
//   }
// };



const db = require("../db");

/* =========================================
   BASIC SPC HELPERS
========================================= */
function calculateMean(values) {
  if (!values.length) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  return sum / values.length;
}

function calculateSampleSD(values, mean) {
  if (values.length < 2) return 0;

  const squaredDiffSum = values.reduce((sum, value) => {
    return sum + Math.pow(value - mean, 2);
  }, 0);

  return Math.sqrt(squaredDiffSum / (values.length - 1));
}

function calculateCp(usl, lsl, sd) {
  if (!sd || sd <= 0) return null;
  return (usl - lsl) / (6 * sd);
}

function calculateCpk(usl, lsl, mean, sd) {
  if (!sd || sd <= 0) return null;

  const cpu = (usl - mean) / (3 * sd);
  const cpl = (mean - lsl) / (3 * sd);

  return Math.min(cpu, cpl);
}

function round(value, digits = 3) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return null;
  }

  return Number(Number(value).toFixed(digits));
}



const extractMeasurementsFromPayload = (
  valuePayload,
  row = {}
) => {
  if (!valuePayload) {
    return [];
  }

  let payload = valuePayload;

  if (typeof valuePayload === "string") {
    try {
      payload = JSON.parse(valuePayload);
    } catch (error) {
      console.error(
        "Invalid value_payload:",
        error
      );

      return [];
    }
  }

  const attempts = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.attempts)
    ? payload.attempts
    : payload &&
      typeof payload === "object"
    ? [payload]
    : [];

  const measurements = [];

  attempts.forEach((attempt) => {
    const boltArray =
      Array.isArray(attempt?.bolts)
        ? attempt.bolts
        : [];

    if (boltArray.length > 0) {
      boltArray.forEach(
        (bolt, boltIndex) => {
          const boltNo = String(
            bolt?.bolt_no ??
              bolt?.boltNo ??
              bolt?.bolt ??
              boltIndex + 1
          );

          measurements.push({
            bolt_no: boltNo,

            measurement_key:
              `BOLT_${boltNo}`,

            measurement_name:
              `Bolt ${boltNo}`,

            value:
              bolt?.torque ??
              bolt?.torque_value ??
              bolt?.value ??
              null,

            angle:
              bolt?.angle ??
              bolt?.angle_value ??
              null,

            result:
              bolt?.status ||
              bolt?.result ||
              attempt?.attempt_result ||
              row?.result ||
              null,

            program_no:
              attempt?.program_no ??
              row?.program_no ??
              null,

            tool_code:
              attempt?.tool_code ??
              row?.tool_code ??
              null,
          });
        }
      );

      return;
    }

    const boltObject =
      attempt?.bolts &&
      !Array.isArray(attempt.bolts) &&
      typeof attempt.bolts === "object"
        ? attempt.bolts
        : null;

    if (
      boltObject &&
      Object.keys(boltObject).length > 0
    ) {
      Object.entries(boltObject).forEach(
        ([boltNo, bolt]) => {
          measurements.push({
            bolt_no: String(boltNo),

            measurement_key:
              `BOLT_${boltNo}`,

            measurement_name:
              `Bolt ${boltNo}`,

            value:
              bolt?.torque ??
              bolt?.torque_value ??
              bolt?.value ??
              null,

            angle:
              bolt?.angle ??
              bolt?.angle_value ??
              null,

            result:
              bolt?.status ||
              bolt?.result ||
              attempt?.attempt_result ||
              row?.result ||
              null,

            program_no:
              attempt?.program_no ??
              row?.program_no ??
              null,

            tool_code:
              attempt?.tool_code ??
              row?.tool_code ??
              null,
          });
        }
      );

      return;
    }

    const value =
      attempt?.value ??
      attempt?.measurement_value ??
      attempt?.torque ??
      attempt?.torque_value ??
      attempt?.leak_value ??
      attempt?.oil_level_value ??
      null;

    measurements.push({
      bolt_no: null,

      measurement_key:
        attempt?.measurement_key ||
        attempt?.measurement_name ||
        attempt?.parameter_name ||
        attempt?.process_type ||
        "VALUE",

      measurement_name:
        attempt?.measurement_name ||
        attempt?.parameter_name ||
        attempt?.process_type ||
        "Value",

      value,

      angle:
        attempt?.angle ??
        attempt?.angle_value ??
        null,

      result:
        attempt?.attempt_result ||
        attempt?.status ||
        attempt?.result ||
        row?.result ||
        null,

      program_no:
        attempt?.program_no ??
        row?.program_no ??
        null,

      tool_code:
        attempt?.tool_code ??
        row?.tool_code ??
        null,
    });
  });

  return measurements;
};


const normalizeBoltNumber = (measurement = {}) => {
  const directBoltNo =
    measurement.bolt_no ??
    measurement.boltNo ??
    measurement.bolt;

  if (
    directBoltNo !== null &&
    directBoltNo !== undefined &&
    String(directBoltNo).trim() !== ""
  ) {
    return String(directBoltNo).trim();
  }

  const identity = String(
    measurement.measurement_key ||
      measurement.measurement_name ||
      ""
  ).trim();

  const match = identity.match(/BOLT[\s_-]*(\d+)/i);

  if (match) {
    return match[1];
  }

  const numberOnlyMatch = identity.match(/(\d+)/);

  return numberOnlyMatch
    ? numberOnlyMatch[1]
    : null;
};

const toFiniteNumberOrNull = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
};

const getMeasurementLimits = ({
  stageId,
  measurement,
  row,
}) => {
  const normalizedStageId = String(
    stageId || ""
  )
    .trim()
    .toLowerCase();

  const boltNo =
    normalizeBoltNumber(measurement);

  const stageConfig =
    STAGE_BOLT_LIMIT_CONFIG[
      normalizedStageId
    ];

  const configuredBoltLimits =
    stageConfig && boltNo
      ? stageConfig[boltNo]
      : null;

  /*
   * Special configured stage:
   * Bolt-wise configuration is authoritative.
   */
  if (configuredBoltLimits) {
    return {
      boltNo,
      lsl: Number(configuredBoltLimits.lsl),
      usl: Number(configuredBoltLimits.usl),
      source: "STAGE_BOLT_CONFIG",
    };
  }

  /*
   * Every other stage:
   * Continue using t_process_result limits.
   */
  return {
    boltNo,
    lsl: toFiniteNumberOrNull(row?.lsl),
    usl: toFiniteNumberOrNull(row?.usl),
    source: "PROCESS_RESULT",
  };
};


const STAGE_BOLT_LIMIT_CONFIG = {
  "7cf40657-603b-452f-a266-2af890ca181f": {
    "1": {
      lsl: 60,
      usl: 70,
    },
    "2": {
      lsl: 130,
      usl: 140,
    },
  },
};




exports.getProcessStageDashboard = async (req, res) => {
  try {
    const {
      stage_id,
      shift_no,
      model_id,

      // Torque trend filters
      from_date,
      to_date,
      from_time,
      to_time,
    } = req.query;

    const date = req.query.date || getISTDateString();

    // =========================================================
    // 1. VALIDATION
    // =========================================================
    if (!stage_id) {
      return res.status(400).json({
        success: false,
        message: "stage_id is required",
      });
    }

    // =========================================================
    // 2. RESOLVE SHIFT
    //
    // If shift_no is passed:
    //   -> selected shift
    //
    // If shift_no is not passed:
    //   -> current running shift
    // =========================================================
    const {
      shift,
      shiftStartTs,
      shiftEndTs,
    } = await resolveShift({
      shiftNo: shift_no,
      date,
    });

    // =========================================================
    // 3. GET STAGE + CURRENT LIVE ENGINE + MODEL + ROUTE STEP
    //
    // Flow:
    //
    // m_stage
    //   -> t_stage_engine_index
    //   -> t_engine_scan
    //   -> m_model
    //   -> m_route
    //   -> m_route_step
    //   -> m_operation
    //
    // IMPORTANT:
    // Route step here belongs to CURRENT LIVE ENGINE MODEL.
    // This routeStepId is used ONLY for LIVE process info
    // (tool / program / LSL / USL tile) and allow_bypass of the
    // CURRENT engine. Historical/shift-level data uses
    // allRouteStepIds (resolved separately below), so it does
    // NOT depend on whether an engine is currently on the pitch.
    // =========================================================
    const stageResult = await db.query(
      `
      WITH latest_engine AS (
        SELECT DISTINCT ON (unit_index.stage_id)
          unit_index.stage_id,
          unit_index.unit_no AS engine_no,
          unit_index.updated_at
        FROM (
          SELECT
            sei.stage_id,
            TRIM(sei.engine_no) AS unit_no,
            sei.updated_at
          FROM public.t_stage_engine_index sei
          WHERE sei.stage_id = $1

          UNION ALL

          SELECT
            svi.stage_id,
            TRIM(svi.vin_no) AS unit_no,
            svi.updated_at
          FROM public.t_stage_vin_index svi
          WHERE svi.stage_id = $1
        ) unit_index
        WHERE unit_index.unit_no IS NOT NULL
          AND TRIM(unit_index.unit_no) <> ''
        ORDER BY
          unit_index.stage_id,
          unit_index.updated_at DESC NULLS LAST
      ),

      live_engine_model AS (
        SELECT
          le.stage_id,
          le.engine_no,
          le.updated_at,
          unit_model.model_code AS model_sku,
          m.model_id,
          m.model_code,
          m.model_name
        FROM latest_engine le

        LEFT JOIN LATERAL (
          SELECT source.model_code
          FROM (
            SELECT
              es.sku AS model_code,
              es.created_at
            FROM public.t_engine_scan es
            WHERE LOWER(TRIM(es.engine_no)) =
                  LOWER(TRIM(le.engine_no))

            UNION ALL

            SELECT
              vs.model_code,
              vs.created_at
            FROM public.t_vin_scan vs
            WHERE LOWER(TRIM(vs.vin_no)) =
                  LOWER(TRIM(le.engine_no))
          ) source
          WHERE source.model_code IS NOT NULL
            AND TRIM(source.model_code) <> ''
          ORDER BY source.created_at DESC NULLS LAST
          LIMIT 1
        ) unit_model ON true

        LEFT JOIN public.m_model m
          ON LOWER(TRIM(m.model_code)) =
             LOWER(TRIM(unit_model.model_code))
      )

      SELECT
        s.stage_id,
        s.line_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,

        le.engine_no AS live_engine,
        le.updated_at AS engine_updated_at,

        le.model_sku,

        le.model_id,
        le.model_code,
        le.model_name,

        r.route_id,
        r.route_version,

        rs.route_step_id,
        rs.seq_no,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,

        op.operation_id,
        op.operation_name

      FROM public.m_stage s

      LEFT JOIN live_engine_model le
        ON le.stage_id = s.stage_id

      LEFT JOIN public.m_route r
        ON r.model_id = le.model_id

      LEFT JOIN public.m_route_step rs
        ON rs.route_id = r.route_id
       AND rs.stage_id = s.stage_id

      LEFT JOIN public.m_operation op
        ON op.operation_id = rs.operation_id

      WHERE s.stage_id = $1

      ORDER BY
        r.route_version DESC NULLS LAST,
        rs.seq_no ASC NULLS LAST

      LIMIT 1
      `,
      [stage_id]
    );

    if (!stageResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Stage not found",
      });
    }

    const stage = stageResult.rows[0];

    // =========================================================
    // ALL ROUTE STEPS FOR THIS STAGE (ACROSS ALL MODELS)
    //
    // Used for historical/shift-level data (OK/NOK, torque trend,
    // model-wise, bypass/interlock) so these do NOT depend on
    // whether a live engine currently sits on the pitch.
    // =========================================================
    const allRouteStepsResult = await db.query(
      `
      SELECT DISTINCT rs.route_step_id
      FROM public.m_route_step rs
      WHERE rs.stage_id = $1
        AND rs.route_step_id IS NOT NULL
      `,
      [stage_id]
    );

  const allRouteStepIds = allRouteStepsResult.rows.map(
  (row) => row.route_step_id
);

// =========================================================
// FIRST STAGE OF LINE (for stage_status fallback)
//
// Same semantics as traceability dashboard: when a stage has
// no configured route step (or is blank-pitch), the FIRST
// stage on the line falls back to INTERLOCKED, every other
// stage falls back to BYPASS.
// =========================================================
const firstStageResult = await db.query(
  `
  SELECT MIN(stage_no) AS min_stage_no
  FROM public.m_stage
  WHERE line_id = $1
    AND COALESCE(UPPER(TRIM(stage_name)), '') <> 'UNRESERVED'
    AND COALESCE(UPPER(TRIM(stage_type)), '') <> 'UNRESERVED'
  `,
  [stage.line_id]
);

const isFirstStage =
  Number(stage.stage_no) ===
  Number(firstStageResult.rows?.[0]?.min_stage_no);

    
    // =========================================================
    // PROCESS STAGE VALIDATION
    // =========================================================
    const stageType = String(stage.stage_type || "")
      .trim()
      .toUpperCase();

    if (stageType === "PART_SCAN") {
      return res.status(400).json({
        success: false,
        message:
          "This is a PART_SCAN stage. Use the part-scan dashboard API.",
      });
    }

    const routeStepId = stage.route_step_id;
    const rawLiveEngine = String(stage.live_engine || "").trim();

const isBlankPitch =
  !rawLiveEngine ||
  ["BLANKPITCH", "BLANK PITCH", "BLANK_PITCH", "NULL", "-"].includes(
    rawLiveEngine.toUpperCase()
  );

const liveEngine = isBlankPitch ? null : rawLiveEngine;

    // =========================================================
    // 4. MODEL FILTER FOR TORQUE TREND
    //
    // Default:
    //   Current live engine model
    //
    // Selected:
    //   model_id from frontend
    // =========================================================
    const selectedModelId =
      model_id ||
      stage.model_id ||
      null;

    // =========================================================
    // 5. TORQUE TREND TIME WINDOW
    //
    // Default:
    //   current selected/current shift
    //
    // Custom:
    //   frontend date/time filters
    // =========================================================
    const trendStartTs = from_date
      ? `${from_date} ${from_time || "00:00:00"}`
      : shiftStartTs;

    const trendEndTs = to_date
      ? `${to_date} ${to_time || "23:59:59"}`
      : shiftEndTs;

    // =========================================================
    // 6. RUN ALL INDEPENDENT DASHBOARD QUERIES IN PARALLEL
    // =========================================================
    const [
      liveProcessResult,
      routeStepRecipeResult,
      shiftProcessResult,
      reworkResult,
      torqueTrendResult,
      modelWiseResult,
      bypassInterlockResult,
    ] = await Promise.all([
      // =======================================================
      // A. CURRENT LIVE ENGINE PROCESS RESULT
      //
      // Used for:
      // - engine status
      // - tool
      // - tool type
      // - program
      // - LSL
      // - USL
      //
      // Tied to the CURRENT live engine's route step on purpose.
      // =======================================================
      routeStepId && liveEngine
        ? db.query(
            `
            SELECT
              pr.result_id,
              pr.event_ts,
              pr.vin_no,
              pr.route_step_id,
              pr.result,
              pr.lsl,
              pr.usl,
              pr.program_no,
              pr.tool_id,

              t.tool_code,
              t.tool_type,

              prog.program_name

            FROM public.t_process_result pr

            LEFT JOIN public.m_tool t
              ON t.tool_id = pr.tool_id

            LEFT JOIN public.m_tool_program prog
              ON prog.tool_id = pr.tool_id
             AND prog.program_no = pr.program_no

            WHERE pr.route_step_id = $1

              AND LOWER(TRIM(pr.vin_no)) =
                  LOWER(TRIM($2))

            ORDER BY
              pr.event_ts DESC NULLS LAST,
              pr.result_id DESC

            LIMIT 1
            `,
            [
              routeStepId,
              liveEngine,
            ]
          )
        : Promise.resolve({
            rows: [],
          }),

      // =======================================================
      // A2. FALLBACK ROUTE-STEP TOOL / PROGRAM / LIMITS
      //
      // Used when the live engine has no process result yet.
      // =======================================================
      routeStepId
        ? db.query(
            `
            SELECT
              rp.tool_id,
              rp.program_id,
              rp.lsl,
              rp.usl,
              t.tool_code,
              t.tool_type,
              tp.program_no,
              tp.program_name
            FROM public.m_route_step rs
            LEFT JOIN public.m_recipe r
              ON r.route_step_id = rs.route_step_id
            LEFT JOIN public.m_recipe_process rp
              ON rp.recipe_id = r.recipe_id
            LEFT JOIN public.m_tool t
              ON t.tool_id = rp.tool_id
            LEFT JOIN public.m_tool_program tp
              ON tp.program_id = rp.program_id
            WHERE rs.route_step_id = $1
            ORDER BY rp.created_at DESC NULLS LAST
            LIMIT 1
            `,
            [routeStepId]
          )
        : Promise.resolve({
            rows: [],
          }),

      // =======================================================
      // B. PROCESS RECORDS FOR THIS STAGE + SELECTED SHIFT
      //
      // Used for:
      // - OK
      // - NOK
      // - Cp
      // - Cpk
      // - hourly OK/NOK
      //
      // IMPORTANT:
      // Uses ALL route steps for this stage (across every model),
      // NOT just the current live engine's route step. This keeps
      // shift-level data visible even when the pitch is blank.
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
            SELECT
              pr.result_id,
              pr.event_ts,
              pr.vin_no,
              pr.route_step_id,
              pr.result,
              pr.lsl,
              pr.usl,
              pr.value_payload,
              pr.program_no,
              pr.tool_id,

              t.tool_code,
              t.tool_type,

              prog.program_name

            FROM public.t_process_result pr

            LEFT JOIN public.m_tool t
              ON t.tool_id = pr.tool_id

            LEFT JOIN public.m_tool_program prog
              ON prog.tool_id = pr.tool_id
             AND prog.program_no = pr.program_no

            WHERE pr.route_step_id = ANY($1::uuid[])

              AND pr.event_ts IS NOT NULL

              AND (
                pr.event_ts AT TIME ZONE 'Asia/Kolkata'
              ) >= $2::timestamp

              AND (
                pr.event_ts AT TIME ZONE 'Asia/Kolkata'
              ) < $3::timestamp

              AND pr.vin_no IS NOT NULL

              AND TRIM(pr.vin_no) <> ''

            ORDER BY
              pr.event_ts ASC,
              pr.result_id ASC
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
            ]
          )
        : Promise.resolve({
            rows: [],
          }),

// =======================================================
// C. REWORK — via t_process_result payload, classified
// using t_stage_rework.rework_type
//
// Step 1: engines that show a rework marker in
// value_payload for this stage's route steps, in the shift.
// Step 2: join those engine_no's into t_stage_rework to
// pull inline/offline classification.
// =======================================================
allRouteStepIds.length
  ? db.query(
      `
      WITH reworked_engines AS (
        SELECT DISTINCT TRIM(pr.vin_no) AS engine_no
        FROM public.t_process_result pr
        WHERE pr.route_step_id = ANY($1::uuid[])
          AND pr.event_ts IS NOT NULL
          AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
          AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
          AND pr.vin_no IS NOT NULL
          AND TRIM(pr.vin_no) <> ''
          AND (
            COALESCE((pr.value_payload->>'is_reworked')::boolean, false) = true
            OR jsonb_array_length(
                 COALESCE(pr.value_payload->'rework_attempts', '[]'::jsonb)
               ) > 0
          )
      )
      SELECT
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(sr.rework_type)) = 'INLINE'
        )::int AS inline_rework,

        COUNT(*) FILTER (
          WHERE UPPER(TRIM(sr.rework_type)) = 'OFFLINE'
        )::int AS offline_rework

      FROM public.t_stage_rework sr

      INNER JOIN reworked_engines re
        ON LOWER(TRIM(sr.engine_no)) = LOWER(TRIM(re.engine_no))

      WHERE
        sr.rework_datetime IS NOT NULL
        AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
        AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
        AND (
          (
            $4::uuid IS NOT NULL
            AND sr.route_step_id = $4::uuid
          )
          OR
          UPPER(REGEXP_REPLACE(COALESCE(sr.stage_code::text, ''), '[^A-Z0-9]', '', 'g'))
            = UPPER(REGEXP_REPLACE(COALESCE($5::text, ''), '[^A-Z0-9]', '', 'g'))
          OR
          REGEXP_REPLACE(COALESCE(sr.stage_code::text, ''), '\\D', '', 'g') = $6::text
        )
      `,
      [
        allRouteStepIds,
        shiftStartTs,
        shiftEndTs,
        routeStepId || null,
        stage.stage_code || "",
        String(stage.stage_no || ""),
      ]
    )
  : Promise.resolve({ rows: [] }),

      // =======================================================
      // D. TORQUE TREND
      //
      // Filtered by:
      // - stage route steps (ALL models, so it survives blank pitch)
      // - model (optional filter from frontend)
      // - date/time
      //
      // Default model:
      // current live engine model (or none, meaning all models)
      //
      // Default time:
      // current selected/current shift
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
            SELECT
              pr.result_id,
              pr.event_ts,
              pr.vin_no,
              pr.route_step_id,
              pr.result,
              pr.lsl,
              pr.usl,
              pr.value_payload,
              pr.program_no,
              pr.tool_id,

              t.tool_code,
              t.tool_type,

              prog.program_name,

              unit_model.model_code AS model_code,

              m.model_id,
              m.model_name

            FROM public.t_process_result pr

            LEFT JOIN public.m_tool t
              ON t.tool_id = pr.tool_id

            LEFT JOIN public.m_tool_program prog
              ON prog.tool_id = pr.tool_id
             AND prog.program_no = pr.program_no

            LEFT JOIN LATERAL (
              SELECT source.model_code
              FROM (
                SELECT
                  es.sku AS model_code,
                  es.created_at
                FROM public.t_engine_scan es
                WHERE LOWER(TRIM(es.engine_no)) =
                      LOWER(TRIM(pr.vin_no))

                UNION ALL

                SELECT
                  vs.model_code,
                  vs.created_at
                FROM public.t_vin_scan vs
                WHERE LOWER(TRIM(vs.vin_no)) =
                      LOWER(TRIM(pr.vin_no))
              ) source
              WHERE source.model_code IS NOT NULL
                AND TRIM(source.model_code) <> ''
              ORDER BY source.created_at DESC NULLS LAST
              LIMIT 1
            ) unit_model ON true

            LEFT JOIN public.m_model m
              ON LOWER(TRIM(m.model_code)) =
                 LOWER(TRIM(unit_model.model_code))

            WHERE pr.route_step_id = ANY($1::uuid[])

              AND pr.event_ts IS NOT NULL

              AND (
                $2::uuid IS NULL
                OR m.model_id = $2::uuid
              )

              AND (
                pr.event_ts AT TIME ZONE 'Asia/Kolkata'
              ) >= $3::timestamp

              AND (
                pr.event_ts AT TIME ZONE 'Asia/Kolkata'
              ) < $4::timestamp

              AND pr.value_payload IS NOT NULL

            ORDER BY
              pr.event_ts ASC,
              pr.result_id ASC

            LIMIT 1000
            `,
            [
              allRouteStepIds,
              selectedModelId,
              trendStartTs,
              trendEndTs,
            ]
          )
        : Promise.resolve({
            rows: [],
          }),

      // =======================================================
      // E. MODEL-WISE OK / NOK / TOTAL
      //
      // One FINAL process result per:
      //   model + engine
      //
      // Selected shift only.
      //
      // Uses ALL route steps for this stage (across every model),
      // so model-wise data survives a blank pitch.
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
            WITH latest_engine_result AS (
              SELECT DISTINCT ON (
                COALESCE(
                  m.model_id::text,
                  unit_model.model_code,
                  'UNKNOWN'
                ),
                TRIM(pr.vin_no)
              )

                pr.vin_no,
                pr.result,
                pr.event_ts,
                pr.result_id,

                m.model_id,

                COALESCE(
                  m.model_code,
                  unit_model.model_code
                ) AS model_code,

                m.model_name

              FROM public.t_process_result pr

              LEFT JOIN LATERAL (
                SELECT source.model_code
                FROM (
                  SELECT
                    es.sku AS model_code,
                    es.created_at
                  FROM public.t_engine_scan es
                  WHERE LOWER(TRIM(es.engine_no)) =
                        LOWER(TRIM(pr.vin_no))

                  UNION ALL

                  SELECT
                    vs.model_code,
                    vs.created_at
                  FROM public.t_vin_scan vs
                  WHERE LOWER(TRIM(vs.vin_no)) =
                        LOWER(TRIM(pr.vin_no))
                ) source
                WHERE source.model_code IS NOT NULL
                  AND TRIM(source.model_code) <> ''
                ORDER BY source.created_at DESC NULLS LAST
                LIMIT 1
              ) unit_model ON true

              LEFT JOIN public.m_model m
                ON LOWER(TRIM(m.model_code)) =
                   LOWER(TRIM(unit_model.model_code))

              WHERE pr.route_step_id = ANY($1::uuid[])

                AND pr.event_ts IS NOT NULL

                AND (
                  pr.event_ts AT TIME ZONE 'Asia/Kolkata'
                ) >= $2::timestamp

                AND (
                  pr.event_ts AT TIME ZONE 'Asia/Kolkata'
                ) < $3::timestamp

                AND pr.vin_no IS NOT NULL

                AND TRIM(pr.vin_no) <> ''

              ORDER BY
                COALESCE(
                  m.model_id::text,
                  unit_model.model_code,
                  'UNKNOWN'
                ),

                TRIM(pr.vin_no),

                pr.event_ts DESC,

                pr.result_id DESC
            )

            SELECT
              model_id,
              model_code,
              model_name,

              COUNT(*)::int AS total,

              COUNT(*) FILTER (
                WHERE UPPER(TRIM(result::text))
                  IN (
                    'OK',
                    'PASS',
                    'PASSED'
                  )
              )::int AS ok,

              COUNT(*) FILTER (
                WHERE UPPER(TRIM(result::text))
                  IN (
                    'NOK',
                    'NOT OK',
                    'NOT_OK',
                    'FAIL',
                    'FAILED',
                    'NG'
                  )
              )::int AS nok

            FROM latest_engine_result

            GROUP BY
              model_id,
              model_code,
              model_name

            ORDER BY
              (
                COUNT(*) FILTER (
                  WHERE UPPER(TRIM(result::text))
                    IN (
                      'OK',
                      'PASS',
                      'PASSED',
                      'NOK',
                      'NOT OK',
                      'NOT_OK',
                      'FAIL',
                      'FAILED',
                      'NG'
                    )
                )
              ) DESC,

              model_code ASC
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
            ]
          )
        : Promise.resolve({
            rows: [],
          }),

      // =======================================================
      // F. BYPASS / INTERLOCK
      //
      // IMPORTANT:
      // SAME LOGIC AS TRACEABILITY DASHBOARD.
      //
      // For every distinct engine that reached this stage
      // during the selected shift:
      //
      // engine
      //   -> t_engine_scan
      //   -> model
      //   -> model route
      //   -> this stage route step
      //   -> allow_bypass
      //
      // allow_bypass = true
      //   => BYPASS
      //
      // allow_bypass = false
      //   => INTERLOCKED
      //
      // This is MODEL-SPECIFIC.
      //
      // ENGINE SOURCE:
      // - engines with a completed t_process_result at ANY of
      //   this stage's route steps (all models) within the
      //   shift window
      // - PLUS the current live engine (may not have a
      //   process result yet)
      // NOT t_stage_engine_index (includes stale re-scans).
      //
      // Also survives blank pitch since it's based on
      // allRouteStepIds, not the single live route step.
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
            WITH stage_engines AS (
              SELECT DISTINCT
                TRIM(pr.vin_no) AS engine_no
              FROM public.t_process_result pr
              WHERE pr.route_step_id = ANY($1::uuid[])
                AND pr.vin_no IS NOT NULL
                AND TRIM(pr.vin_no) <> ''
                AND pr.event_ts IS NOT NULL
                AND (
                  pr.event_ts AT TIME ZONE 'Asia/Kolkata'
                ) >= $2::timestamp
                AND (
                  pr.event_ts AT TIME ZONE 'Asia/Kolkata'
                ) < $3::timestamp

              UNION

              SELECT TRIM($4::text)
              WHERE $4::text IS NOT NULL
                AND TRIM($4::text) <> ''
            ),

            engine_model AS (
              SELECT
                se.engine_no,
                latest_scan.sku,
                model.model_id,
                model.model_code,
                model.model_name
              FROM stage_engines se

              LEFT JOIN LATERAL (
                SELECT
                  source.model_code AS sku
                FROM (
                  SELECT
                    tes.sku AS model_code,
                    tes.created_at
                  FROM public.t_engine_scan tes
                  WHERE LOWER(TRIM(tes.engine_no)) =
                        LOWER(TRIM(se.engine_no))

                  UNION ALL

                  SELECT
                    tvs.model_code,
                    tvs.created_at
                  FROM public.t_vin_scan tvs
                  WHERE LOWER(TRIM(tvs.vin_no)) =
                        LOWER(TRIM(se.engine_no))
                ) source
                WHERE source.model_code IS NOT NULL
                  AND TRIM(source.model_code) <> ''
                ORDER BY source.created_at DESC NULLS LAST
                LIMIT 1
              ) latest_scan
                ON true

              LEFT JOIN public.m_model model
                ON LOWER(TRIM(model.model_code)) =
                   LOWER(TRIM(latest_scan.sku))
            ),

            engine_route AS (
              SELECT
                em.engine_no,
                em.sku,
                em.model_id,
                em.model_code,
                em.model_name,
                latest_route.route_id,
                latest_route.route_version
              FROM engine_model em

              LEFT JOIN LATERAL (
                SELECT
                  route.route_id,
                  route.route_version
                FROM public.m_route route
                WHERE route.model_id = em.model_id
                ORDER BY
                  route.route_version DESC NULLS LAST,
                  route.route_id DESC
                LIMIT 1
              ) latest_route
                ON true
            ),

            engine_stage_configuration AS (
              SELECT
                er.engine_no,
                er.sku,
                er.model_id,
                er.model_code,
                er.model_name,
                er.route_id,
                er.route_version,
                route_step.route_step_id,
                route_step.allow_bypass,

                CASE
                  WHEN er.sku IS NULL THEN 'ENGINE_SKU_NOT_FOUND'
                  WHEN er.model_id IS NULL THEN 'MODEL_NOT_FOUND'
                  WHEN er.route_id IS NULL THEN 'ROUTE_NOT_FOUND'
                  WHEN route_step.route_step_id IS NULL THEN 'ROUTE_STEP_NOT_FOUND'
                  WHEN route_step.allow_bypass = true THEN 'BYPASS'
                  WHEN route_step.allow_bypass = false THEN 'INTERLOCKED'
                  ELSE 'UNCONFIGURED'
                END AS calculated_status

              FROM engine_route er

              LEFT JOIN public.m_route_step route_step
                ON route_step.route_id = er.route_id
               AND route_step.stage_id = $5
            )

            SELECT
              COUNT(DISTINCT engine_no)::int AS total_engines,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'BYPASS'
              )::int AS bypass_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'INTERLOCKED'
              )::int AS interlock_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status NOT IN ('BYPASS', 'INTERLOCKED')
              )::int AS unconfigured_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'ENGINE_SKU_NOT_FOUND'
              )::int AS engine_sku_missing_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'MODEL_NOT_FOUND'
              )::int AS model_missing_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'ROUTE_NOT_FOUND'
              )::int AS route_missing_count,

              COUNT(DISTINCT engine_no) FILTER (
                WHERE calculated_status = 'ROUTE_STEP_NOT_FOUND'
              )::int AS route_step_missing_count,

              COALESCE(
                json_agg(
                  json_build_object(
                    'engine_no', engine_no,
                    'sku', sku,
                    'model_id', model_id,
                    'model_code', model_code,
                    'route_id', route_id,
                    'route_version', route_version,
                    'route_step_id', route_step_id,
                    'allow_bypass', allow_bypass,
                    'status', calculated_status
                  )
                  ORDER BY engine_no
                ),
                '[]'::json
              ) AS engine_details

            FROM engine_stage_configuration
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
              liveEngine,
              stage_id,
            ]
          )
        : Promise.resolve({
            rows: [],
          }),
    ]);

    // =========================================================
    // 7. STATUS NORMALIZATION
    //
    // Used for actual PROCESS RESULT:
    // - engine status
    // - OK / NOK counts
    //
    // NOT used for bypass/interlock.
    // =========================================================
    const normalizeDashboardStatus = (value) => {
      const status = String(value || "")
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_");

      if (
        [
          "OK",
          "PASS",
          "PASSED",
        ].includes(status)
      ) {
        return "OK";
      }

      if (
        [
          "NOK",
          "NOT_OK",
          "FAIL",
          "FAILED",
          "NG",
        ].includes(status)
      ) {
        return "NOK";
      }

      if (
        [
          "BYPASS",
          "BYPASSED",
          "BYPASS_MODE",
        ].includes(status)
      ) {
        return "BYPASS";
      }

      if (
        [
          "INTERLOCK",
          "INTERLOCKED",
          "LOCKED",
        ].includes(status)
      ) {
        return "INTERLOCKED";
      }

      if (
        [
          "IN_PROCESS",
          "INPROCESS",
          "RUNNING",
          "PROCESS",
        ].includes(status)
      ) {
        return "IN_PROCESS";
      }

      return "IN_PROCESS";
    };

    // =========================================================
    // 8. CURRENT LIVE PROCESS INFORMATION
    // =========================================================
    const liveProcess =
      liveProcessResult.rows?.[0] || {};
    const routeStepRecipe =
      routeStepRecipeResult.rows?.[0] || {};

    const liveToolCode =
      liveProcess.tool_code ||
      routeStepRecipe.tool_code ||
      null;

    const liveToolType =
      liveProcess.tool_type ||
      routeStepRecipe.tool_type ||
      null;

    const liveProgramNo =
      liveProcess.program_no ??
      routeStepRecipe.program_no ??
      null;

    const liveProgramName =
      liveProcess.program_name ||
      routeStepRecipe.program_name ||
      null;

    const liveLsl =
      liveProcess.lsl !== null &&
      liveProcess.lsl !== undefined &&
      liveProcess.lsl !== ""
        ? Number(liveProcess.lsl)
        : routeStepRecipe.lsl !== null &&
          routeStepRecipe.lsl !== undefined &&
          routeStepRecipe.lsl !== ""
        ? Number(routeStepRecipe.lsl)
        : null;

    const liveUsl =
      liveProcess.usl !== null &&
      liveProcess.usl !== undefined &&
      liveProcess.usl !== ""
        ? Number(liveProcess.usl)
        : routeStepRecipe.usl !== null &&
          routeStepRecipe.usl !== undefined &&
          routeStepRecipe.usl !== ""
        ? Number(routeStepRecipe.usl)
        : null;

    // =========================================================
    // CURRENT LIVE ENGINE STATUS
    //
    // Actual process result:
    // OK / NOK / IN_PROCESS
    // =========================================================
    const engineStatus = liveProcess.result
      ? normalizeDashboardStatus(
          liveProcess.result
        )
      : "IN_PROCESS";

    // =========================================================
    // CURRENT STAGE STATUS
    //
    // SAME ALLOW_BYPASS LOGIC AS TRACEABILITY DASHBOARD.
    //
    // Current live engine
    //   -> current model
    //   -> route
    //   -> route step
    //   -> allow_bypass
    //
    // true  = BYPASS
    // false = INTERLOCKED
    // =========================================================
// =========================================================
    // CURRENT STAGE STATUS
    //
    // SAME LOGIC AS TRACEABILITY DASHBOARD.
    //
    // stage_status is a config-only property of the stage
    // (BYPASS / INTERLOCKED), independent of the live process
    // result. The actual OK/NOK/IN_PROCESS result lives
    // separately in `engineStatus` — it never overrides
    // stage_status here.
    //
    // Blank pitch (no live value) or missing route step:
    //   -> first stage of line  = INTERLOCKED
    //   -> any other stage      = BYPASS
    //
    // Configured route step:
    //   allow_bypass = true  -> BYPASS
    //   allow_bypass = false -> INTERLOCKED
    // =========================================================
    let stageStatus;

    if (isBlankPitch) {
      stageStatus = isFirstStage ? "INTERLOCKED" : "BYPASS";
    } else if (routeStepId) {
      stageStatus = stage.allow_bypass === true ? "BYPASS" : "INTERLOCKED";
    } else {
      stageStatus = isFirstStage ? "INTERLOCKED" : "BYPASS";
    }
    // =========================================================
    // 9. SHIFT PROCESS DATA
    // =========================================================
    const shiftRows =
      shiftProcessResult.rows || [];

    // =========================================================
    // 10. FINAL RESULT PER ENGINE
    //
    // Latest process result wins.
    //
    // Prevents duplicate counting caused by:
    // - retries
    // - repeated records
    // =========================================================
    const latestByEngine = new Map();

    for (const row of shiftRows) {
      const engine = String(
        row.vin_no || ""
      ).trim();

      if (!engine) {
        continue;
      }

      const previous =
        latestByEngine.get(engine);

      const currentTime =
        new Date(
          row.event_ts
        ).getTime();

      const previousTime =
        previous
          ? new Date(
              previous.event_ts
            ).getTime()
          : 0;

      if (
        !previous ||
        currentTime >= previousTime
      ) {
        latestByEngine.set(
          engine,
          row
        );
      }
    }

    const finalEngineRows =
      Array.from(
        latestByEngine.values()
      );

    // =========================================================
    // 11. OK / NOK
    //
    // ONLY process result is used here.
    //
    // Bypass/interlock is NOT calculated here.
    // =========================================================
    let okCount = 0;
    let nokCount = 0;

    for (
      const row
      of finalEngineRows
    ) {
      const status =
        normalizeDashboardStatus(
          row.result
        );

      if (status === "OK") {
        okCount += 1;
      }

      if (status === "NOK") {
        nokCount += 1;
      }
    }

    // =========================================================
    // 12. BYPASS / INTERLOCK COUNTS
    //
    // From model route -> allow_bypass.
    // =========================================================
    const bypassInterlockRow =
      bypassInterlockResult.rows?.[0] || {};

    const stageEngineCount = Number(
      bypassInterlockRow.total_engines || 0
    );

    const bypassCount = Number(
      bypassInterlockRow.bypass_count || 0
    );

    const interlockCount = Number(
      bypassInterlockRow.interlock_count || 0
    );

    const unconfiguredCount = Number(
      bypassInterlockRow.unconfigured_count || 0
    );

    const engineSkuMissingCount = Number(
      bypassInterlockRow.engine_sku_missing_count || 0
    );

    const modelMissingCount = Number(
      bypassInterlockRow.model_missing_count || 0
    );

    const routeMissingCount = Number(
      bypassInterlockRow.route_missing_count || 0
    );

    const routeStepMissingCount = Number(
      bypassInterlockRow.route_step_missing_count || 0
    );

    const bypassInterlockEngineDetails = Array.isArray(
      bypassInterlockRow.engine_details
    )
      ? bypassInterlockRow.engine_details
      : [];

    // =========================================================
// =========================================================
// 13. CP / CPK
//
// Capability is calculated independently for each:
// - bolt / measurement
// - tool
// - program
// - LSL / USL combination
//
// Special stage:
// 7cf40657-603b-452f-a266-2af890ca181f
//
// Bolt 1: 60–70
// Bolt 2: 130–140
// =========================================================
const capabilityGroups = new Map();

for (const row of shiftRows) {
  if (!row.value_payload) {
    continue;
  }

  const measurements =
    extractMeasurementsFromPayload(
      row.value_payload,
      row
    );

  for (const measurement of measurements) {
    const value =
      Number(measurement.value);

    const {
      boltNo,
      lsl,
      usl,
      source,
    } = getMeasurementLimits({
      stageId: stage_id,
      measurement,
      row,
    });

    if (
      !Number.isFinite(value) ||
      !Number.isFinite(lsl) ||
      !Number.isFinite(usl) ||
      usl <= lsl
    ) {
      continue;
    }

    const measurementKey =
      measurement.measurement_key ||
      measurement.measurement_name ||
      (boltNo
        ? `BOLT_${boltNo}`
        : "VALUE");

    const programNo =
      measurement.program_no ||
      row.program_no ||
      "NO_PROGRAM";

    const toolCode =
      measurement.tool_code ||
      row.tool_code ||
      "NO_TOOL";

    const groupKey = [
      programNo,
      toolCode,
      measurementKey,
      lsl,
      usl,
    ].join("__");

    if (!capabilityGroups.has(groupKey)) {
      capabilityGroups.set(groupKey, {
        measurementKey,
        measurementName:
          measurement.measurement_name ||
          measurementKey,

        boltNo,
        programNo,
        toolCode,
        source,
        lsl,
        usl,
        values: [],
      });
    }

    capabilityGroups
      .get(groupKey)
      .values.push(value);
  }
}

const validCpValues = [];
const validCpkValues = [];
const capabilityDetails = [];

for (const group of capabilityGroups.values()) {
  const sampleCount =
    group.values.length;

  const mean =
    sampleCount > 0
      ? calculateMean(group.values)
      : null;

  if (sampleCount < 2) {
    capabilityDetails.push({
      measurement_key:
        group.measurementKey,

      measurement_name:
        group.measurementName,

      bolt_no:
        group.boltNo,

      program_no:
        group.programNo,

      tool_code:
        group.toolCode,

      limit_source:
        group.source,

      sample_count:
        sampleCount,

      lsl:
        group.lsl,

      usl:
        group.usl,

      mean:
        mean !== null
          ? round(mean, 3)
          : null,

      standard_deviation:
        null,

      cp:
        null,

      cpk:
        null,
    });

    continue;
  }

  const sd =
    calculateSampleSD(
      group.values,
      mean
    );

  if (
    !Number.isFinite(sd) ||
    sd <= 0
  ) {
    capabilityDetails.push({
      measurement_key:
        group.measurementKey,

      measurement_name:
        group.measurementName,

      bolt_no:
        group.boltNo,

      program_no:
        group.programNo,

      tool_code:
        group.toolCode,

      limit_source:
        group.source,

      sample_count:
        sampleCount,

      lsl:
        group.lsl,

      usl:
        group.usl,

      mean:
        round(mean, 3),

      standard_deviation:
        Number.isFinite(sd)
          ? round(sd, 3)
          : null,

      cp:
        null,

      cpk:
        null,
    });

    continue;
  }

  const calculatedCp =
    calculateCp(
      group.usl,
      group.lsl,
      sd
    );

  const calculatedCpk =
    calculateCpk(
      group.usl,
      group.lsl,
      mean,
      sd
    );

  const cpValue =
    calculatedCp !== null &&
    Number.isFinite(
      Number(calculatedCp)
    )
      ? Number(calculatedCp)
      : null;

  const cpkValue =
    calculatedCpk !== null &&
    Number.isFinite(
      Number(calculatedCpk)
    )
      ? Number(calculatedCpk)
      : null;

  if (cpValue !== null) {
    validCpValues.push(cpValue);
  }

  if (cpkValue !== null) {
    validCpkValues.push(cpkValue);
  }

  capabilityDetails.push({
    measurement_key:
      group.measurementKey,

    measurement_name:
      group.measurementName,

    bolt_no:
      group.boltNo,

    program_no:
      group.programNo,

    tool_code:
      group.toolCode,

    limit_source:
      group.source,

    sample_count:
      sampleCount,

    lsl:
      group.lsl,

    usl:
      group.usl,

    mean:
      round(mean, 3),

    standard_deviation:
      round(sd, 3),

    cp:
      cpValue !== null
        ? round(cpValue, 2)
        : null,

    cpk:
      cpkValue !== null
        ? round(cpkValue, 2)
        : null,
  });
}

// Dashboard-level Cp/Cpk shows the worst/critical group.
const cp =
  validCpValues.length
    ? round(
        Math.min(...validCpValues),
        2
      )
    : null;

const cpk =
  validCpkValues.length
    ? round(
        Math.min(...validCpkValues),
        2
      )
    : null;

    // =========================================================
    // 14. REWORK
    // =========================================================
    const reworkRow =
      reworkResult.rows?.[0] || {};

    const inlineRework =
      Number(
        reworkRow.inline_rework ||
          0
      );

    const offlineRework =
      Number(
        reworkRow.offline_rework ||
          0
      );

    // =========================================================
    // 15. HOURLY OK / NOK / TOTAL
    //
    // One FINAL result per engine.
    // =========================================================
    const hourlyMap =
      new Map();

    for (
      const row
      of finalEngineRows
    ) {
      if (!row.event_ts) {
        continue;
      }

      const eventDate =
        new Date(
          row.event_ts
        );

      const istParts =
        new Intl.DateTimeFormat(
          "en-GB",
          {
            timeZone:
              "Asia/Kolkata",

            hour:
              "2-digit",

            hour12:
              false,
          }
        ).formatToParts(
          eventDate
        );

      const hourPart =
        istParts.find(
          (part) =>
            part.type === "hour"
        );

      if (!hourPart) {
        continue;
      }

      const startHour =
        Number(
          hourPart.value
        );

      const endHour =
        (
          startHour + 1
        ) % 24;

      const label =
        `${String(
          startHour
        ).padStart(
          2,
          "0"
        )}-${String(
          endHour
        ).padStart(
          2,
          "0"
        )}`;

      if (
        !hourlyMap.has(label)
      ) {
        hourlyMap.set(
          label,
          {
            hour: label,
            total: 0,
            ok: 0,
            nok: 0,
          }
        );
      }

      hourlyMap.get(label).total += 1;

      const status =
        normalizeDashboardStatus(
          row.result
        );

      if (status === "OK") {
        hourlyMap.get(
          label
        ).ok += 1;
      }

      if (status === "NOK") {
        hourlyMap.get(
          label
        ).nok += 1;
      }
    }

    // =========================================================
    // SORT HOURS FROM SHIFT START
    //
    // Supports overnight shift:
    // 22-23
    // 23-00
    // 00-01
    // ...
    // =========================================================
    const shiftStartHour =
      Number(
        String(
          shift?.shift_start_time ||
            shiftStartTs
              .split(" ")[1] ||
            "00:00:00"
        ).split(":")[0]
      ) || 0;

    const hourly =
      Array.from(
        hourlyMap.values()
      ).sort(
        (a, b) => {
          const hourA =
            Number(
              a.hour.split(
                "-"
              )[0]
            );

          const hourB =
            Number(
              b.hour.split(
                "-"
              )[0]
            );

          const orderA =
            (
              hourA -
              shiftStartHour +
              24
            ) % 24;

          const orderB =
            (
              hourB -
              shiftStartHour +
              24
            ) % 24;

          return (
            orderA -
            orderB
          );
        }
      );

    // =========================================================
    // 16. TORQUE TREND
    //
    // Return ONLY what dashboard graph needs.
    //
    // NO raw value_payload.
    // =========================================================
const torqueTrend = [];

for (
  const row
  of torqueTrendResult.rows || []
) {
  const measurements =
    extractMeasurementsFromPayload(
      row.value_payload,
      row
    );

  for (const measurement of measurements) {
    const value =
      Number(measurement.value);

    if (!Number.isFinite(value)) {
      continue;
    }

    const {
      boltNo,
      lsl,
      usl,
      source,
    } = getMeasurementLimits({
      stageId: stage_id,
      measurement,
      row,
    });

    const measurementKey =
      measurement.measurement_key ||
      measurement.measurement_name ||
      (boltNo
        ? `BOLT_${boltNo}`
        : "VALUE");

    torqueTrend.push({
      result_id:
        row.result_id,

      time:
        row.event_ts,

      engine:
        row.vin_no ||
        null,

      model_id:
        row.model_id ||
        null,

      model_code:
        row.model_code ||
        null,

      model_name:
        row.model_name ||
        null,

      tool_code:
        row.tool_code ||
        measurement.tool_code ||
        null,

      program_no:
        row.program_no ??
        measurement.program_no ??
        null,

      program_name:
        row.program_name ||
        null,

      measurement_key:
        measurementKey,

      measurement_name:
        measurement.measurement_name ||
        (boltNo
          ? `Bolt ${boltNo}`
          : measurementKey),

      bolt_no:
        boltNo,

      torque:
        value,

      angle:
        measurement.angle !== null &&
        measurement.angle !== undefined &&
        Number.isFinite(
          Number(measurement.angle)
        )
          ? Number(measurement.angle)
          : null,

      lsl:
        Number.isFinite(lsl)
          ? lsl
          : null,

      usl:
        Number.isFinite(usl)
          ? usl
          : null,

      limit_source:
        source,

      result:
        normalizeDashboardStatus(
          measurement.result ||
          row.result
        ),
    });
  }
}

    // =========================================================
    // 17. MODEL-WISE OK / NOK / TOTAL
    // =========================================================
    const modelWise =
      (
        modelWiseResult.rows ||
        []
      ).map(
        (row) => ({
          model_id:
            row.model_id ||
            null,

          model_code:
            row.model_code ||
            null,

          model_name:
            row.model_name ||
            null,

          total:
            Number(
              row.total || 0
            ),

          ok:
            Number(
              row.ok || 0
            ),

          nok:
            Number(
              row.nok || 0
            ),
        })
      );

    // =========================================================
    // 18. FINAL LIGHTWEIGHT DASHBOARD RESPONSE
    //
    // Only fields actually required by Process Stage Dashboard.
    // =========================================================
    return res.json({
      success: true,

      stage: {
        stage_id:
          stage.stage_id,

        stage_no:
          stage.stage_no,

        stage_code:
          stage.stage_code,

        stage_name:
          stage.stage_name,

        stage_type:
          stage.stage_type,

        live_engine:
          liveEngine,

        // Actual live engine process result
        engine_status:
          engineStatus,

        // Model route status
        // Same logic as traceability dashboard
        stage_status:
          stageStatus,

        operation:
          stage.operation_name ||
          null,

        model_id:
          stage.model_id ||
          null,

        model_code:
          stage.model_code ||
          stage.model_sku ||
          null,

        model_name:
          stage.model_name ||
          null,

        tool:
          liveToolCode ||
          null,

        tool_type:
          liveToolType ||
          null,

        program_no:
          liveProgramNo ??
          null,

        program_name:
          liveProgramName ||
          null,

        lsl:
          liveLsl !== null
            ? Number(liveLsl)
            : null,

        usl:
          liveUsl !== null
            ? Number(liveUsl)
            : null,
      },

      shift: {
        shift_no:
          shift?.shift_no ??
          shift_no ??
          null,

        shift_name:
          shift?.shift_name ||
          null,

        window_start:
          shiftStartTs,

        window_end:
          shiftEndTs,
      },

    kpi: {
  ok:
    okCount,

  nok:
    nokCount,

  total_production:
    okCount + nokCount,

  /*
   * Worst/critical capability among all
   * bolts or measurements.
   */
  cp,
  cpk,

  /*
   * Individual bolt/measurement capability.
   */
  capability_details:
    capabilityDetails,

  rework: {
    inline:
      inlineRework,

    offline:
      offlineRework,
  },

  bypass:
    bypassCount,

  interlock:
    interlockCount,
},

      bypass_interlock: {
        stage_engine_count: stageEngineCount,
        bypass: bypassCount,
        interlocked: interlockCount,
        unconfigured: unconfiguredCount,
      },

      bypass_interlock_debug: {
        total_engines: stageEngineCount,
        bypass: bypassCount,
        interlock: interlockCount,
        unconfigured: unconfiguredCount,

        engine_sku_missing: engineSkuMissingCount,
        model_missing: modelMissingCount,
        route_missing: routeMissingCount,
        route_step_missing: routeStepMissingCount,

        engines: bypassInterlockEngineDetails,
      },

      torque_trend:
        torqueTrend,

      hourly,

      model_wise:
        modelWise,
    });
  } catch (error) {
    console.error(
      "getProcessStageDashboard error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error fetching process stage dashboard data",

      error:
        error.message,
    });
  }
};


exports.getPartScanStageDashboard = async (req, res) => {
  try {
    const {
      stage_id,
      route_step_id,
      shift_no,
      model_id,
    } = req.query;

    const date = req.query.date || getISTDateString();

    // =========================================================
    // 1. VALIDATION
    // =========================================================
    if (!stage_id) {
      return res.status(400).json({
        success: false,
        message: "stage_id is required",
      });
    }

    // =========================================================
    // 2. RESOLVE SELECTED/CURRENT SHIFT
    // =========================================================
    const {
      shift,
      isLive,
      shiftStartTs,
      shiftEndTs,
    } = await resolveShift({
      shiftNo: shift_no,
      date,
    });

    // =========================================================
    // 3. GET STAGE + LIVE ENGINE + ROUTE STEP
    //
    // Priority:
    // 1. route_step_id from frontend
    // 2. route step matching live-engine model
    // 3. latest route step configured for stage
    // =========================================================
    const stageResult = await db.query(
      `
        WITH latest_engine AS (
          SELECT DISTINCT ON (unit_index.stage_id)
            unit_index.stage_id,
            unit_index.unit_no AS engine_no,
            unit_index.updated_at
          FROM (
            SELECT
              sei.stage_id,
              TRIM(sei.engine_no) AS unit_no,
              sei.updated_at
            FROM public.t_stage_engine_index sei
            WHERE sei.stage_id = $1

            UNION ALL

            SELECT
              svi.stage_id,
              TRIM(svi.vin_no) AS unit_no,
              svi.updated_at
            FROM public.t_stage_vin_index svi
            WHERE svi.stage_id = $1
          ) unit_index
          WHERE unit_index.unit_no IS NOT NULL
            AND TRIM(unit_index.unit_no) <> ''
          ORDER BY
            unit_index.stage_id,
            unit_index.updated_at DESC NULLS LAST
        ),

        live_engine_model AS (
          SELECT
            le.stage_id,
            le.engine_no,
            le.updated_at,

            unit_model.model_code AS model_sku,

            m.model_id AS live_model_id,
            m.model_code AS live_model_code,
            m.model_name AS live_model_name

          FROM latest_engine le

          LEFT JOIN LATERAL (
            SELECT source.model_code
            FROM (
              SELECT
                es.sku AS model_code,
                es.created_at
              FROM public.t_engine_scan es
              WHERE LOWER(TRIM(es.engine_no)) =
                    LOWER(TRIM(le.engine_no))

              UNION ALL

              SELECT
                vs.model_code,
                vs.created_at
              FROM public.t_vin_scan vs
              WHERE LOWER(TRIM(vs.vin_no)) =
                    LOWER(TRIM(le.engine_no))
            ) source
            WHERE source.model_code IS NOT NULL
              AND TRIM(source.model_code) <> ''
            ORDER BY source.created_at DESC NULLS LAST
            LIMIT 1
          ) unit_model ON true

          LEFT JOIN public.m_model m
            ON LOWER(TRIM(m.model_code)) =
               LOWER(TRIM(unit_model.model_code))
        ),

        selected_route_step AS (
          SELECT
            rs.route_step_id,
            rs.route_id,
            rs.stage_id,
            rs.operation_id,
            rs.seq_no,
            rs.mandatory,
            rs.allow_bypass,
            rs.allow_repeat,
            rs.max_retries,

            r.route_version,
            r.model_id,

            route_model.model_code AS route_model_code,
            route_model.model_name AS route_model_name,

            op.operation_name

          FROM public.m_route_step rs

          INNER JOIN public.m_route r
            ON r.route_id = rs.route_id

          LEFT JOIN public.m_model route_model
            ON route_model.model_id = r.model_id

          LEFT JOIN public.m_operation op
            ON op.operation_id = rs.operation_id

          LEFT JOIN live_engine_model live_model
            ON live_model.stage_id = rs.stage_id

          WHERE rs.stage_id = $1

          ORDER BY
            CASE
              WHEN $2::uuid IS NOT NULL
               AND rs.route_step_id = $2::uuid
              THEN 0
              ELSE 1
            END,

            CASE
              WHEN live_model.live_model_id IS NOT NULL
               AND r.model_id = live_model.live_model_id
              THEN 0
              ELSE 1
            END,

            r.route_version DESC NULLS LAST,
            rs.seq_no ASC NULLS LAST

          LIMIT 1
        )

        SELECT
          s.stage_id,
          s.line_id,
          s.stage_no,
          s.stage_code,
          s.stage_name,
          s.stage_type,

          live_model.engine_no AS live_engine,
          live_model.updated_at AS engine_updated_at,
          live_model.model_sku,

         live_model.live_model_id AS live_model_id,
live_model.live_model_code AS live_model_code,
live_model.live_model_name AS live_model_name,

selected_step.model_id AS route_model_id,
selected_step.route_model_code AS route_model_code,
selected_step.route_model_name AS route_model_name,

          selected_step.route_id,
          selected_step.route_version,
          selected_step.route_step_id,
          selected_step.seq_no,
          selected_step.mandatory,
          selected_step.allow_bypass,
          selected_step.allow_repeat,
          selected_step.max_retries,

          selected_step.operation_id,
          selected_step.operation_name

        FROM public.m_stage s

        LEFT JOIN live_engine_model live_model
          ON live_model.stage_id = s.stage_id

        LEFT JOIN selected_route_step selected_step
          ON selected_step.stage_id = s.stage_id

        WHERE s.stage_id = $1

        LIMIT 1
      `,
      [
        stage_id,
        route_step_id || null,
      ]
    );

    // =========================================================
    // 4. STAGE NOT FOUND
    // =========================================================
    if (!stageResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Stage not found",
        details: {
          stage_id,
        },
      });
    }

    const stage = stageResult.rows[0];

    // =========================================================
    // 5. PART SCAN STAGE VALIDATION
    // =========================================================
    const stageType = String(stage.stage_type || "")
      .trim()
      .toUpperCase();

    if (stageType !== "PART_SCAN") {
      return res.status(400).json({
        success: false,
        message:
          "This is not a PART_SCAN stage. Use the process dashboard API.",
        details: {
          stage_id: stage.stage_id,
          stage_no: stage.stage_no,
          stage_name: stage.stage_name,
          stage_type: stage.stage_type,
        },
      });
    }

    const routeStepId = stage.route_step_id;
    const liveEngine = stage.live_engine || null;

    // =========================================================
    // 6. ROUTE STEP VALIDATION
    // =========================================================
    if (!routeStepId) {
      return res.status(404).json({
        success: false,
        message:
          "No route step is configured for this Part Scan stage.",
        details: {
          stage_id,
          requested_route_step_id: route_step_id || null,
          live_engine: liveEngine,
          model_sku: stage.model_sku || null,
        },
      });
    }

    // =========================================================
    // ALL ROUTE STEPS FOR THIS STAGE (ACROSS ALL MODELS)
    //
    // Used for historical/shift-level data (production, hourly,
    // model-wise, latest scan) so these do NOT depend on which
    // model's route step is currently live / selected.
    // =========================================================
    const allRouteStepsResult = await db.query(
      `
      SELECT DISTINCT rs.route_step_id
      FROM public.m_route_step rs
      WHERE rs.stage_id = $1
        AND rs.route_step_id IS NOT NULL
      `,
      [stage_id]
    );

    const allRouteStepIds = allRouteStepsResult.rows.map(
      (row) => row.route_step_id
    );

    const selectedModelId = model_id || null;

        // =========================================================
    // 7. RUN DASHBOARD QUERIES IN PARALLEL
    // =========================================================
    const [
      currentEngineResult,
      shiftPartScanResult,
      hourlyResult,
      modelWiseResult,
      latestCompletedResult,
      requiredPartsResult,
      reworkResult,
    ] = await Promise.all([
// =======================================================
// A. CURRENT LIVE ENGINE PART-SCAN RESULT
// =======================================================
liveEngine && allRouteStepIds.length
  ? db.query(
      `
        SELECT
          ps.scan_id,
          ps.event_ts,
          ps.vin_no,
          ps.route_step_id,
          ps.barcode_value,
          ps.result::text AS result,
          ps.line_status::text AS line_status,
          ps.reason,
          ps.shift_no,
          ps.payload

        FROM public.t_part_scan ps

        WHERE ps.route_step_id = ANY($1::uuid[])

          AND LOWER(TRIM(ps.vin_no)) =
              LOWER(TRIM($2))

        ORDER BY
          ps.event_ts DESC NULLS LAST,
          ps.scan_id DESC

        LIMIT 1
      `,
      [
        allRouteStepIds,
        liveEngine,
      ]
    )
  : Promise.resolve({
      rows: [],
    }),
      // =======================================================
      // B. SHIFT PART-SCAN RECORDS
      //
      // Only the latest record of each engine is counted.
      // Used for:
      // - Total production
      // - OK
      // - NOK
      // - In process
      // - Quality
      //
      // Uses ALL route steps for this stage (across every model),
      // so production survives blank pitch / model switches.
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
              WITH filtered_scans AS (
                SELECT
                  ps.scan_id,
                  ps.event_ts,
                  TRIM(ps.vin_no) AS vin_no,
                  ps.route_step_id,
                  ps.barcode_value,
                  ps.result::text AS result,
                  ps.line_status::text AS line_status,
                  ps.reason,
                  ps.shift_no,
                  ps.payload,

                  unit_model.model_code AS model_code,
                  m.model_id,
                  m.model_name

                FROM public.t_part_scan ps

                LEFT JOIN LATERAL (
                  SELECT source.model_code
                  FROM (
                    SELECT
                      es.sku AS model_code,
                      es.created_at
                    FROM public.t_engine_scan es
                    WHERE LOWER(TRIM(es.engine_no)) =
                          LOWER(TRIM(ps.vin_no))

                    UNION ALL

                    SELECT
                      vs.model_code,
                      vs.created_at
                    FROM public.t_vin_scan vs
                    WHERE LOWER(TRIM(vs.vin_no)) =
                          LOWER(TRIM(ps.vin_no))
                  ) source
                  WHERE source.model_code IS NOT NULL
                    AND TRIM(source.model_code) <> ''
                  ORDER BY source.created_at DESC NULLS LAST
                  LIMIT 1
                ) unit_model ON true

                LEFT JOIN public.m_model m
                  ON LOWER(TRIM(m.model_code)) =
                     LOWER(TRIM(unit_model.model_code))

                WHERE ps.route_step_id = ANY($1::uuid[])
                  AND ps.event_ts IS NOT NULL
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
                  AND ps.vin_no IS NOT NULL
                  AND TRIM(ps.vin_no) <> ''
                  AND ($4::uuid IS NULL OR m.model_id = $4::uuid)
              ),

              latest_engine_scan AS (
                SELECT DISTINCT ON (LOWER(TRIM(vin_no))) *
                FROM filtered_scans
                ORDER BY LOWER(TRIM(vin_no)), event_ts DESC NULLS LAST, scan_id DESC
              )

              SELECT * FROM latest_engine_scan
              ORDER BY event_ts ASC, scan_id ASC
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
              selectedModelId,
            ]
          )
        : Promise.resolve({ rows: [] }),

      // =======================================================
      // C. HOURLY ACTUAL / OK / NOK
      //
      // Latest result per engine is considered.
      //
      // Uses ALL route steps for this stage (across every model).
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
              WITH filtered_scans AS (
                SELECT
                  ps.scan_id,
                  ps.event_ts,
                  TRIM(ps.vin_no) AS vin_no,
                  ps.result::text AS result,

                  m.model_id

                FROM public.t_part_scan ps

                LEFT JOIN LATERAL (
                  SELECT source.model_code
                  FROM (
                    SELECT
                      es.sku AS model_code,
                      es.created_at
                    FROM public.t_engine_scan es
                    WHERE LOWER(TRIM(es.engine_no)) =
                          LOWER(TRIM(ps.vin_no))

                    UNION ALL

                    SELECT
                      vs.model_code,
                      vs.created_at
                    FROM public.t_vin_scan vs
                    WHERE LOWER(TRIM(vs.vin_no)) =
                          LOWER(TRIM(ps.vin_no))
                  ) source
                  WHERE source.model_code IS NOT NULL
                    AND TRIM(source.model_code) <> ''
                  ORDER BY source.created_at DESC NULLS LAST
                  LIMIT 1
                ) unit_model ON true

                LEFT JOIN public.m_model m
                  ON LOWER(TRIM(m.model_code)) =
                     LOWER(TRIM(unit_model.model_code))

                WHERE ps.route_step_id = ANY($1::uuid[])
                  AND ps.event_ts IS NOT NULL
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
                  AND ps.vin_no IS NOT NULL
                  AND TRIM(ps.vin_no) <> ''
                  AND ($4::uuid IS NULL OR m.model_id = $4::uuid)
              ),

              latest_engine_scan AS (
                SELECT DISTINCT ON (LOWER(TRIM(vin_no))) *
                FROM filtered_scans
                ORDER BY LOWER(TRIM(vin_no)), event_ts DESC NULLS LAST, scan_id DESC
              ),

              hourly_data AS (
                SELECT
                  DATE_TRUNC('hour', event_ts AT TIME ZONE 'Asia/Kolkata') AS hour_start,

                  COUNT(*)::int AS actual,

                  COUNT(*) FILTER (
                    WHERE UPPER(TRIM(result)) IN (
                      'OK', 'PASS', 'PASSED', 'COMPLETE', 'COMPLETED'
                    )
                  )::int AS ok,

                  COUNT(*) FILTER (
                    WHERE UPPER(TRIM(result)) IN (
                      'NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG'
                    )
                  )::int AS nok

                FROM latest_engine_scan

                GROUP BY DATE_TRUNC('hour', event_ts AT TIME ZONE 'Asia/Kolkata')
              )

              SELECT
                TO_CHAR(hour_start, 'HH24:MI') AS hour_start,
                TO_CHAR(hour_start + INTERVAL '1 hour', 'HH24:MI') AS hour_end,
                TO_CHAR(hour_start, 'HH24') || '-' || TO_CHAR(hour_start + INTERVAL '1 hour', 'HH24') AS hour,
                actual,
                ok,
                nok

              FROM hourly_data

              ORDER BY hour_start
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
              selectedModelId,
            ]
          )
        : Promise.resolve({ rows: [] }),

      // =======================================================
      // D. MODEL-WISE PRODUCTION
      //
      // One latest result per model + engine.
      //
      // Uses ALL route steps for this stage (across every model).
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
              WITH filtered_scans AS (
                SELECT
                  ps.scan_id,
                  ps.event_ts,
                  TRIM(ps.vin_no) AS vin_no,
                  ps.result::text AS result,

                  m.model_id,

                  COALESCE(m.model_code, unit_model.model_code, 'UNKNOWN') AS model_code,

                  COALESCE(m.model_name, m.model_code, unit_model.model_code, 'Unknown Model') AS model_name

                FROM public.t_part_scan ps

                LEFT JOIN LATERAL (
                  SELECT source.model_code
                  FROM (
                    SELECT
                      es.sku AS model_code,
                      es.created_at
                    FROM public.t_engine_scan es
                    WHERE LOWER(TRIM(es.engine_no)) =
                          LOWER(TRIM(ps.vin_no))

                    UNION ALL

                    SELECT
                      vs.model_code,
                      vs.created_at
                    FROM public.t_vin_scan vs
                    WHERE LOWER(TRIM(vs.vin_no)) =
                          LOWER(TRIM(ps.vin_no))
                  ) source
                  WHERE source.model_code IS NOT NULL
                    AND TRIM(source.model_code) <> ''
                  ORDER BY source.created_at DESC NULLS LAST
                  LIMIT 1
                ) unit_model ON true

                LEFT JOIN public.m_model m
                  ON LOWER(TRIM(m.model_code)) =
                     LOWER(TRIM(unit_model.model_code))

                WHERE ps.route_step_id = ANY($1::uuid[])
                  AND ps.event_ts IS NOT NULL
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
                  AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
                  AND ps.vin_no IS NOT NULL
                  AND TRIM(ps.vin_no) <> ''
                  AND ($4::uuid IS NULL OR m.model_id = $4::uuid)
              ),

              latest_model_engine_scan AS (
                SELECT DISTINCT ON (
                  COALESCE(model_id::text, model_code, 'UNKNOWN'),
                  LOWER(TRIM(vin_no))
                ) *
                FROM filtered_scans
                ORDER BY
                  COALESCE(model_id::text, model_code, 'UNKNOWN'),
                  LOWER(TRIM(vin_no)),
                  event_ts DESC NULLS LAST,
                  scan_id DESC
              )

              SELECT
                model_id,
                model_code,
                model_name,

                COUNT(*)::int AS total,

                COUNT(*) FILTER (
                  WHERE UPPER(TRIM(result)) IN (
                    'OK', 'PASS', 'PASSED', 'COMPLETE', 'COMPLETED'
                  )
                )::int AS ok,

                COUNT(*) FILTER (
                  WHERE UPPER(TRIM(result)) IN (
                    'NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG'
                  )
                )::int AS nok

              FROM latest_model_engine_scan

              GROUP BY model_id, model_code, model_name

              ORDER BY COUNT(*) DESC, model_code ASC
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
              selectedModelId,
            ]
          )
        : Promise.resolve({ rows: [] }),

      // =======================================================
      // E. LATEST COMPLETED PART SCAN
      //
      // Uses ALL route steps for this stage (across every model).
      // =======================================================
      allRouteStepIds.length
        ? db.query(
            `
              SELECT
                ps.scan_id,
                ps.event_ts,
                ps.vin_no,
                ps.route_step_id,
                ps.barcode_value,
                ps.result::text AS result,
                ps.line_status::text AS line_status,
                ps.reason,
                ps.shift_no,
                ps.payload,

                unit_model.model_code AS model_code,
                m.model_id,
                m.model_name

              FROM public.t_part_scan ps

              LEFT JOIN LATERAL (
                SELECT source.model_code
                FROM (
                  SELECT
                    es.sku AS model_code,
                    es.created_at
                  FROM public.t_engine_scan es
                  WHERE LOWER(TRIM(es.engine_no)) =
                        LOWER(TRIM(ps.vin_no))

                  UNION ALL

                  SELECT
                    vs.model_code,
                    vs.created_at
                  FROM public.t_vin_scan vs
                  WHERE LOWER(TRIM(vs.vin_no)) =
                        LOWER(TRIM(ps.vin_no))
                ) source
                WHERE source.model_code IS NOT NULL
                  AND TRIM(source.model_code) <> ''
                ORDER BY source.created_at DESC NULLS LAST
                LIMIT 1
              ) unit_model ON true

              LEFT JOIN public.m_model m
                ON LOWER(TRIM(m.model_code)) =
                   LOWER(TRIM(unit_model.model_code))

              WHERE ps.route_step_id = ANY($1::uuid[])
                AND ps.event_ts IS NOT NULL
                AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
                AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
                AND ps.vin_no IS NOT NULL
                AND TRIM(ps.vin_no) <> ''
                AND ($4::uuid IS NULL OR m.model_id = $4::uuid)

              ORDER BY ps.event_ts DESC NULLS LAST, ps.scan_id DESC

              LIMIT 1
            `,
            [
              allRouteStepIds,
              shiftStartTs,
              shiftEndTs,
              selectedModelId,
            ]
          )
        : Promise.resolve({ rows: [] }),

      // =======================================================
      // F. REQUIRED PARTS CONFIGURED FOR ROUTE STEP
      // =======================================================
      db.query(
        `
          SELECT
            rpr.req_id,
            rpr.route_step_id,
            rpr.part_id,
            rpr.qty_required,
            rpr.scan_policy::text AS scan_policy,
            rpr.mandatory,

            p.part_no,
            p.part_name,

            TO_JSONB(p) AS part_master

          FROM public.m_route_part_requirement rpr

          INNER JOIN public.m_part p
            ON p.part_id = rpr.part_id

          WHERE rpr.route_step_id = $1

          ORDER BY
            rpr.mandatory DESC,
            rpr.req_id ASC
        `,
        [
          routeStepId,
        ]
      ),

      // =======================================================
      // G. REWORK COUNTS FOR SELECTED SHIFT
      // =======================================================
    // =======================================================
// G. REWORK — via t_part_scan payload, classified using
// t_stage_rework.rework_type
// =======================================================
allRouteStepIds.length
  ? db.query(
      `
      WITH reworked_engines AS (
        SELECT DISTINCT TRIM(ps.vin_no) AS engine_no
        FROM public.t_part_scan ps
        WHERE ps.route_step_id = ANY($1::uuid[])
          AND ps.event_ts IS NOT NULL
          AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
          AND (ps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
          AND ps.vin_no IS NOT NULL
          AND TRIM(ps.vin_no) <> ''
          AND (
            COALESCE((ps.payload->>'is_reworked')::boolean, false) = true
            OR jsonb_array_length(
                 COALESCE(ps.payload->'rework_attempts', '[]'::jsonb)
               ) > 0
          )
      )
      SELECT
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(sr.rework_type)) = 'INLINE'
        )::int AS inline_rework,

        COUNT(*) FILTER (
          WHERE UPPER(TRIM(sr.rework_type)) IN ('OFFLINE', 'MANUAL', 'MI')
        )::int AS offline_rework

      FROM public.t_stage_rework sr

      INNER JOIN reworked_engines re
        ON LOWER(TRIM(sr.engine_no)) = LOWER(TRIM(re.engine_no))

      WHERE sr.rework_datetime IS NOT NULL
        AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
        AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
        AND (
          (
            $4::uuid IS NOT NULL
            AND sr.route_step_id = $4::uuid
          )
          OR
          UPPER(REGEXP_REPLACE(COALESCE(sr.stage_code::text, ''), '[^A-Z0-9]', '', 'g'))
            = UPPER(REGEXP_REPLACE(COALESCE($5::text, ''), '[^A-Z0-9]', '', 'g'))
          OR
          REGEXP_REPLACE(COALESCE(sr.stage_code::text, ''), '\\D', '', 'g') = $6::text
        )
      `,
      [
        allRouteStepIds,
        shiftStartTs,
        shiftEndTs,
        routeStepId,
        stage.stage_code || "",
        String(stage.stage_no || ""),
      ]
    )
  : Promise.resolve({ rows: [] }),
    ]);

        // =========================================================
    // 8. NORMALIZE RESULT HELPERS
    // =========================================================
    const normalizeDashboardResult = (value) => {
      const result = String(value || "")
        .trim()
        .toUpperCase();

      if (
        [
          "OK",
          "PASS",
          "PASSED",
          "COMPLETE",
          "COMPLETED",
        ].includes(result)
      ) {
        return "OK";
      }

      if (
        [
          "NOK",
          "NOT OK",
          "NOT_OK",
          "FAIL",
          "FAILED",
          "NG",
        ].includes(result)
      ) {
        return "NOK";
      }

      if (!result) {
        return "IN PROCESS";
      }

      return result;
    };

    const parsePayload = (payload) => {
      if (!payload) {
        return {};
      }

      if (typeof payload === "object") {
        return payload;
      }

      try {
        return JSON.parse(payload);
      } catch {
        return {};
      }
    };

    // =========================================================
    // 9. KPI CALCULATIONS
    // =========================================================
    const shiftRows = shiftPartScanResult.rows || [];

    const totalProduction = shiftRows.length;

    const okCount = shiftRows.filter(
      (row) =>
        normalizeDashboardResult(row.result) === "OK"
    ).length;

    const nokCount = shiftRows.filter(
      (row) =>
        normalizeDashboardResult(row.result) === "NOK"
    ).length;

    const inProcessCount = Math.max(
      totalProduction - okCount - nokCount,
      0
    );

    const qualityPercent =
      totalProduction > 0
        ? Number(
            (
              (okCount / totalProduction) *
              100
            ).toFixed(2)
          )
        : 0;

    const firstPassYield =
      totalProduction > 0
        ? Number(
            (
              (okCount / totalProduction) *
              100
            ).toFixed(2)
          )
        : 0;

    // =========================================================
    // 10. CURRENT LIVE ENGINE PART PROGRESS
    // =========================================================
    const currentPartScan =
      currentEngineResult.rows?.[0] || null;

      // =========================================================
// 10b. STAGE STATUS
//
// Same logic as Traceability dashboard: stage_status reflects
// the route step configuration only (BYPASS/INTERLOCKED),
// independent of the live scan result. Result is tracked
// separately via live_engine.result / current_engine_part_progress.result.
// =========================================================
let stageStatus = "UNCONFIGURED";

if (routeStepId) {
  stageStatus = stage.allow_bypass === true ? "BYPASS" : "INTERLOCKED";
}

const bypassFlag = stageStatus === "BYPASS" ? 1 : 0;
const interlockFlag = stageStatus === "INTERLOCKED" ? 1 : 0;

    const currentPayload = parsePayload(
      currentPartScan?.payload
    );

    const scannedPayloadParts = Array.isArray(
      currentPayload?.parts
    )
      ? currentPayload.parts
      : [];

    const requiredParts =
      requiredPartsResult.rows || [];

    const currentParts = liveEngine
  ? requiredParts.map((requiredPart) => {
        const masterCandidates = [
          requiredPart.part_id,
          requiredPart.part_no,
          requiredPart.part_name,
        ]
          .filter(Boolean)
          .map((value) =>
            String(value)
              .trim()
              .toLowerCase()
          );

        const scannedPart =
          scannedPayloadParts.find(
            (payloadPart) => {
              const payloadCandidates = [
                payloadPart.part_id,
                payloadPart.part_no,
                payloadPart.part_code,
                payloadPart.part_number,
                payloadPart.part_name,
                payloadPart.name,
              ]
                .filter(Boolean)
                .map((value) =>
                  String(value)
                    .trim()
                    .toLowerCase()
                );

              return payloadCandidates.some(
                (value) =>
                  masterCandidates.includes(value)
              );
            }
          );

        const requiredQty = Number(
          requiredPart.qty_required || 1
        );

  const scans = Array.isArray(
  scannedPart?.scans
)
  ? scannedPart.scans
  : [];

const savedScannedQty = Number(
  scannedPart?.scanned_qty ?? 0
);

const scannedQty = Math.max(
  savedScannedQty,
  scans.length
);

const pendingQty = Math.max(
  requiredQty - scannedQty,
  0
);

        const completed =
          scannedQty >= requiredQty;

        return {
          req_id:
            requiredPart.req_id,

          route_step_id:
            requiredPart.route_step_id,

          part_id:
            requiredPart.part_id,

          part_no:
            requiredPart.part_no,

          part_name:
            requiredPart.part_name,

          qty_required:
            requiredQty,

          scanned_qty:
            scannedQty,

          pending_qty:
            pendingQty,

          mandatory:
            requiredPart.mandatory,

          scan_policy:
            requiredPart.scan_policy,

          status: completed
            ? "COMPLETED"
            : scannedQty > 0
            ? "PARTIAL"
            : "PENDING",

          completed,
          scans,
        };
          })
  : [];

    const totalRequiredQty =
      currentParts.reduce(
        (sum, part) =>
          sum +
          Number(
            part.qty_required || 0
          ),
        0
      );

    const totalScannedQty =
      currentParts.reduce(
        (sum, part) =>
          sum +
          Number(
            part.scanned_qty || 0
          ),
        0
      );

    const totalPendingQty =
      currentParts.reduce(
        (sum, part) =>
          sum +
          Number(
            part.pending_qty || 0
          ),
        0
      );

    const completionPercent =
      totalRequiredQty > 0
        ? Number(
            Math.min(
              100,
              (
                (
                  totalScannedQty /
                  totalRequiredQty
                ) *
                100
              )
            ).toFixed(2)
          )
        : 0;

            // =========================================================
    // 11. LATEST COMPLETED SCAN
    // =========================================================
    const latestCompleted =
      latestCompletedResult.rows?.[0] || null;

    const latestPayload = parsePayload(
      latestCompleted?.payload
    );

    const latestParts = Array.isArray(
      latestPayload?.parts
    )
      ? latestPayload.parts
      : [];

    const latestWrongAttempts = Array.isArray(
      latestPayload?.wrong_attempts
    )
      ? latestPayload.wrong_attempts
      : [];

    // =========================================================
    // 12. FORMAT HOURLY DATA
    // =========================================================
    const hourly = (
      hourlyResult.rows || []
    ).map((row) => ({
      hour: row.hour,
      hour_start: row.hour_start,
      hour_end: row.hour_end,
      actual: Number(row.actual || 0),
      ok: Number(row.ok || 0),
      nok: Number(row.nok || 0),
    }));

    // =========================================================
    // 13. FORMAT MODEL-WISE DATA
    // =========================================================
    const modelWise = (
      modelWiseResult.rows || []
    ).map((row) => ({
      model_id: row.model_id,
      model_code: row.model_code,
      model_name: row.model_name,

      model:
        row.model_name ||
        row.model_code ||
        "Unknown Model",

      total: Number(row.total || 0),
      ok: Number(row.ok || 0),
      nok: Number(row.nok || 0),
    }));

    const rework =
      reworkResult.rows?.[0] || {};

    const inlineRework = Number(
      rework.inline_rework || 0
    );

    const offlineRework = Number(
      rework.offline_rework || 0
    );

    // =========================================================
    // 14. FINAL RESPONSE
    // =========================================================
    return res.json({
      success: true,

      message:
        "Part scan dashboard data fetched successfully",

      filters: {
        date,

        shift_no: Number(
          shift?.shift_no ||
          shift_no ||
          0
        ),

        model_id:
          selectedModelId,

        requested_route_step_id:
          route_step_id || null,

        resolved_route_step_id:
          routeStepId,

        shift_start:
          shiftStartTs,

        shift_end:
          shiftEndTs,

        is_live:
          Boolean(isLive),
      },

      shift: shift
        ? {
            shift_id:
              shift.shift_id || null,

            shift_no: Number(
              shift.shift_no || 0
            ),

            shift_name:
              shift.shift_name ||
              `Shift ${shift.shift_no}`,

            start_time:
              shift.start_time || null,

            end_time:
              shift.end_time || null,

            is_live:
              Boolean(isLive),
          }
        : null,

      stage: {
        stage_id:
          stage.stage_id,

        line_id:
          stage.line_id,

        stage_no:
          stage.stage_no,

        stage_code:
          stage.stage_code,

        stage_name:
          stage.stage_name,

        stage_type:
          stage.stage_type,

        route_id:
          stage.route_id,

        route_step_id:
          routeStepId,

        route_version:
          stage.route_version,

        seq_no:
          stage.seq_no,

        operation_id:
          stage.operation_id,

        operation_name:
          stage.operation_name,

        mandatory:
          stage.mandatory,

        allow_bypass:
          stage.allow_bypass,

        allow_repeat:
          stage.allow_repeat,

        max_retries:
          stage.max_retries,

  stage_status: stageStatus,     
  bypass: bypassFlag,            
  interlock: interlockFlag, 
      },

      route_model: {
  model_id:
    stage.route_model_id || null,

  model_code:
    stage.route_model_code || null,

  model_name:
    stage.route_model_name || null,
},

      live_engine: {
        engine_no:
          liveEngine,

        engine_updated_at:
          stage.engine_updated_at,

        model_id:
  liveEngine
    ? stage.live_model_id || null
    : null,

model_code:
  liveEngine
    ? stage.live_model_code || null
    : null,

model_name:
  liveEngine
    ? stage.live_model_name || null
    : null,

model_sku:
  liveEngine
    ? stage.model_sku || null
    : null,

        scan_id:
          currentPartScan?.scan_id ||
          null,

        barcode_value:
          currentPartScan?.barcode_value ||
          null,

        result: currentPartScan
          ? normalizeDashboardResult(
              currentPartScan.result
            )
          : "IN PROCESS",

        line_status:
          currentPartScan?.line_status ||
          "IN PROCESS",

        reason:
          currentPartScan?.reason ||
          null,

        scan_time:
          currentPartScan?.event_ts ||
          null,

        completed:
          Boolean(currentPartScan),
      },

      kpis: {
        total_production:
          totalProduction,

        ok:
          okCount,

        nok:
          nokCount,

        in_process:
          inProcessCount,

        first_pass_yield:
          firstPassYield,

        quality_percent:
          qualityPercent,

        inline_rework:
          inlineRework,

        offline_rework:
          offlineRework,

        total_rework:
          inlineRework +
          offlineRework,

        required_parts:
          currentParts.length,

        completed_parts:
          currentParts.filter(
            (part) => part.completed
          ).length,

        pending_parts:
          currentParts.filter(
            (part) => !part.completed
          ).length,

        required_quantity:
          totalRequiredQty,

        scanned_quantity:
          totalScannedQty,

        pending_quantity:
          totalPendingQty,

        current_engine_completion_percent:
          completionPercent,
      },

      current_engine_part_progress: {
  engine_no:
    liveEngine,

  available:
    Boolean(liveEngine),

  result:
    !liveEngine
      ? "NO ENGINE"
      : currentPartScan
      ? normalizeDashboardResult(
          currentPartScan.result
        )
      : "IN PROCESS",

        total_required_quantity:
          totalRequiredQty,

        total_scanned_quantity:
          totalScannedQty,

        total_pending_quantity:
          totalPendingQty,

        completion_percent:
          completionPercent,

        completed:
  Boolean(liveEngine) &&
  totalRequiredQty > 0 &&
  totalPendingQty === 0,

        parts:
          currentParts,
      },

      latest_completed_scan: latestCompleted
        ? {
            scan_id:
              latestCompleted.scan_id,

            event_ts:
              latestCompleted.event_ts,

            completed_at:
              latestPayload.completed_at ||
              latestCompleted.event_ts,

            engine_no:
              latestCompleted.vin_no,

            route_step_id:
              latestCompleted.route_step_id,

            barcode_value:
              latestCompleted.barcode_value,

            result:
              normalizeDashboardResult(
                latestCompleted.result
              ),

            line_status:
              latestCompleted.line_status,

            reason:
              latestCompleted.reason,

            shift_no:
              latestCompleted.shift_no,

            model_id:
              latestCompleted.model_id,

            model_code:
              latestCompleted.model_code,

            model_name:
              latestCompleted.model_name,

            parts:
              latestParts,

            wrong_attempts:
              latestWrongAttempts,

            wrong_attempts_count:
              latestWrongAttempts.length,

            payload:
              latestPayload,
          }
        : null,

      hourly,

      model_wise:
        modelWise,

      gauges: {
        quality:
          qualityPercent,

        completion:
          completionPercent,

        first_pass_yield:
          firstPassYield,
      },
    });
  } catch (error) {
    console.error(
      "getPartScanStageDashboard error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error fetching part scan dashboard data",

      error:
        error.message,
    });
  }
};




/* =========================================
   HOURLY PRODUCTION - LAST 7 HOURS
   Returns:
   [
     { hour: "08-09", actual: 20, ok: 18, nok: 2 },
     ...
   ]

   Supports optional filters:
   - route_step_id
   - stage_id
   - line_id
========================================= */

exports.getHourlyProductionShiftWise = async (req, res) => {
  try {
    const {
      route_step_id,
      stage_id,
      line_id,
      shift_no,
    } = req.query;

    const date =
      req.query.date ||
      getISTDateString();

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    // =====================================================
    // 1. RESOLVE SELECTED OR CURRENT SHIFT
    // =====================================================
    const {
      shift,
      isLive,
      shiftStartTs,
      shiftEndTs,
    } = await resolveShift({
      shiftNo: shift_no,
      date,
    });

    // =====================================================
    // 2. GET SELECTED LINE
    // =====================================================
    const lineResult = await db.query(
      `
        SELECT
          line_id,
          line_code,
          line_name
        FROM public.m_line
        WHERE line_id = $1
        LIMIT 1
      `,
      [line_id]
    );

    const line = lineResult.rows?.[0];

    if (!line) {
      return res.status(404).json({
        success: false,
        message: "Line not found for given line_id",
      });
    }

    if (
      !line.line_code ||
      !String(line.line_code).trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "line_code is not configured for the selected line",
      });
    }

    /*
      Parameters:

      $1 = shiftStartTs
      $2 = shiftEndTs
      $3 = line_id
      $4 = line_code

      Additional parameters are added for:
      - route_step_id
      - stage_id
    */
    const values = [
      shiftStartTs,
      shiftEndTs,
      line_id,
      line.line_code,
    ];

    // =====================================================
    // 3. SAP PRODUCTION FILTERS
    // =====================================================
    const productionFilters = [
      `
        UPPER(TRIM(t.line_code)) =
        UPPER(TRIM($4::text))
      `,
    ];

    // =====================================================
    // 4. REWORK FILTERS
    // =====================================================
    const reworkFilters = [
      `
        COALESCE(
          s_by_route.line_id,
          s_by_code.line_id
        ) = $3
      `,
    ];

    // =====================================================
    // 5. OPTIONAL ROUTE STEP FILTER
    // =====================================================
    if (route_step_id) {
      values.push(route_step_id);
      const paramNo = values.length;

      productionFilters.push(`
        t.sap_stage_no IN (
          SELECT
            NULLIF(
              regexp_replace(
                s.stage_no::text,
                '\\D',
                '',
                'g'
              ),
              ''
            )::int
          FROM public.m_route_step rs
          INNER JOIN public.m_stage s
            ON s.stage_id = rs.stage_id
          WHERE rs.route_step_id = $${paramNo}
            AND s.line_id = $3
        )
      `);

      reworkFilters.push(`
        sr.route_step_id = $${paramNo}
      `);
    }

    // =====================================================
    // 6. OPTIONAL STAGE FILTER
    // =====================================================
    if (stage_id) {
      values.push(stage_id);
      const paramNo = values.length;

      productionFilters.push(`
        t.sap_stage_no IN (
          SELECT
            NULLIF(
              regexp_replace(
                s.stage_no::text,
                '\\D',
                '',
                'g'
              ),
              ''
            )::int
          FROM public.m_stage s
          WHERE s.stage_id = $${paramNo}
            AND s.line_id = $3
        )
      `);

      reworkFilters.push(`
        COALESCE(
          s_by_route.stage_id,
          s_by_code.stage_id
        ) = $${paramNo}
      `);
    }

    const productionWhere =
      productionFilters.length
        ? `AND ${productionFilters.join(" AND ")}`
        : "";

    const reworkWhere =
      reworkFilters.length
        ? `AND ${reworkFilters.join(" AND ")}`
        : "";

    // =====================================================
    // 7. HOURLY PRODUCTION QUERY
    // =====================================================
    const query = `
      WITH bounds AS (
        SELECT
          $1::timestamp AS shift_start_ts,
          $2::timestamp AS shift_end_ts
      ),

      hours AS (
        SELECT generate_series(
          date_trunc(
            'hour',
            (
              SELECT shift_start_ts
              FROM bounds
            )
          ),
          date_trunc(
            'hour',
            (
              SELECT shift_end_ts
              FROM bounds
            ) - INTERVAL '1 second'
          ),
          INTERVAL '1 hour'
        ) AS hour_start
      ),

      /*
        Same production source and filtering logic as
        Traceability Dashboard.

        Source:
          t_sap_offline_engine_status

        Selected line:
          line_code

        Identifier:
          engine_no
      */
      filtered_sap_records AS (
        SELECT
          t.engine_no,
          t.model_code,
          t.line_code,
          t.sap_stage_no,
          t.overall_status,
          t.checked_at,

          t.checked_at AT TIME ZONE 'Asia/Kolkata'
            AS local_checked_at,

          date_trunc(
            'hour',
            t.checked_at AT TIME ZONE 'Asia/Kolkata'
          ) AS hour_start

        FROM public.t_sap_offline_engine_status t

        WHERE t.engine_no IS NOT NULL
          AND TRIM(t.engine_no) <> ''

          AND t.checked_at IS NOT NULL

          AND t.line_code IS NOT NULL
          AND TRIM(t.line_code) <> ''

          AND (
            t.checked_at AT TIME ZONE 'Asia/Kolkata'
          ) >= (
            SELECT shift_start_ts
            FROM bounds
          )

          AND (
            t.checked_at AT TIME ZONE 'Asia/Kolkata'
          ) < (
            SELECT shift_end_ts
            FROM bounds
          )

          ${productionWhere}
      ),

      /*
        Keep the latest SAP record for each engine in each hour.

        Example:
          Same engine saved three times between 10:00 and 11:00
          => count only its latest record for that hour.
      */
      latest_engine_hour_result AS (
        SELECT DISTINCT ON (
          hour_start,
          TRIM(engine_no)
        )
          hour_start,
          TRIM(engine_no) AS engine_no,
          model_code,
          line_code,
          sap_stage_no,
          local_checked_at,

          CASE
            WHEN UPPER(
              TRIM(
                COALESCE(
                  overall_status,
                  ''
                )
              )
            ) IN (
              'OK',
              'PASS',
              'PASSED'
            )
              THEN 'OK'

            WHEN UPPER(
              TRIM(
                COALESCE(
                  overall_status,
                  ''
                )
              )
            ) IN (
              'NOK',
              'NOT OK',
              'NOT_OK',
              'FAIL',
              'FAILED',
              'NG'
            )
              THEN 'NOK'

            ELSE 'UNKNOWN'
          END AS result_status

        FROM filtered_sap_records

        ORDER BY
          hour_start,
          TRIM(engine_no),
          checked_at DESC
      ),

      hourly_production AS (
        SELECT
          hour_start,

          COUNT(
            DISTINCT engine_no
          )::int AS actual,

          COUNT(
            DISTINCT engine_no
          ) FILTER (
            WHERE result_status = 'OK'
          )::int AS ok,

          COUNT(
            DISTINCT engine_no
          ) FILTER (
            WHERE result_status = 'NOK'
          )::int AS nok,

          COUNT(
            DISTINCT engine_no
          ) FILTER (
            WHERE result_status = 'UNKNOWN'
          )::int AS unknown

        FROM latest_engine_hour_result

        GROUP BY hour_start
      ),

      // =====================================================
      // REWORK
      // =====================================================
      rework_with_stage AS (
        SELECT DISTINCT
          sr.rework_id,
          sr.engine_no,
          sr.rework_datetime,
          sr.route_step_id,
          sr.stage_code,

          COALESCE(
            s_by_route.stage_id,
            s_by_code.stage_id
          ) AS stage_id,

          COALESCE(
            s_by_route.line_id,
            s_by_code.line_id
          ) AS line_id

        FROM public.t_stage_rework sr

        LEFT JOIN public.m_route_step rs_by_route
          ON rs_by_route.route_step_id =
             sr.route_step_id

        LEFT JOIN public.m_stage s_by_route
          ON s_by_route.stage_id =
             rs_by_route.stage_id

        LEFT JOIN public.m_stage s_by_code
          ON (
            UPPER(
              REPLACE(
                s_by_code.stage_code::text,
                ' ',
                ''
              )
            ) =
            CASE
              WHEN sr.stage_code::text ~ '^[0-9]+$'
                THEN 'ST' || sr.stage_code::text
              ELSE UPPER(
                REPLACE(
                  sr.stage_code::text,
                  ' ',
                  ''
                )
              )
            END

            OR

            s_by_code.stage_no::text =
            regexp_replace(
              sr.stage_code::text,
              '\\D',
              '',
              'g'
            )
          )

        WHERE sr.rework_datetime IS NOT NULL

          AND (
            sr.rework_datetime
            AT TIME ZONE 'Asia/Kolkata'
          ) >= (
            SELECT shift_start_ts
            FROM bounds
          )

          AND (
            sr.rework_datetime
            AT TIME ZONE 'Asia/Kolkata'
          ) < (
            SELECT shift_end_ts
            FROM bounds
          )

          ${reworkWhere}
      ),

      hourly_rework AS (
        SELECT
          date_trunc(
            'hour',
            rework_datetime
            AT TIME ZONE 'Asia/Kolkata'
          ) AS hour_start,

          COUNT(
            DISTINCT rework_id
          )::int AS rework

        FROM rework_with_stage

        GROUP BY
          date_trunc(
            'hour',
            rework_datetime
            AT TIME ZONE 'Asia/Kolkata'
          )
      )

      SELECT
        TO_CHAR(
          h.hour_start,
          'HH24:00'
        ) AS hour_start,

        TO_CHAR(
          h.hour_start + INTERVAL '1 hour',
          'HH24:00'
        ) AS hour_end,

        TO_CHAR(
          h.hour_start,
          'HH24'
        )
        || '-'
        ||
        TO_CHAR(
          h.hour_start + INTERVAL '1 hour',
          'HH24'
        ) AS hour,

        COALESCE(
          hp.actual,
          0
        )::int AS actual,

        COALESCE(
          hp.ok,
          0
        )::int AS ok,

        COALESCE(
          hp.nok,
          0
        )::int AS nok,

        COALESCE(
          hp.unknown,
          0
        )::int AS unknown,

        COALESCE(
          hr.rework,
          0
        )::int AS rework

      FROM hours h

      LEFT JOIN hourly_production hp
        ON hp.hour_start = h.hour_start

      LEFT JOIN hourly_rework hr
        ON hr.hour_start = h.hour_start

      ORDER BY h.hour_start;
    `;

    /*
      JavaScript comments cannot be placed inside SQL.

      Therefore remove the following lines from the query string
      if copied directly:

        // =====================================================
        // REWORK
        // =====================================================

      Use SQL comments instead, as shown in the corrected query below.
    */

    const correctedQuery = query.replace(
      `      // =====================================================
      // REWORK
      // =====================================================`,
      `      /* =====================================================
         REWORK
         ===================================================== */`
    );

    const result = await db.query(
      correctedQuery,
      values
    );

    const rows = result.rows || [];

    // =====================================================
    // 8. TOTALS
    // =====================================================
    const totals = rows.reduce(
      (accumulator, row) => {
        accumulator.actual += Number(
          row.actual || 0
        );

        accumulator.ok += Number(
          row.ok || 0
        );

        accumulator.nok += Number(
          row.nok || 0
        );

        accumulator.unknown += Number(
          row.unknown || 0
        );

        accumulator.rework += Number(
          row.rework || 0
        );

        return accumulator;
      },
      {
        actual: 0,
        ok: 0,
        nok: 0,
        unknown: 0,
        rework: 0,
      }
    );

    return res.json({
      success: true,
      count: rows.length,

      filters: {
        route_step_id:
          route_step_id || null,

        stage_id:
          stage_id || null,

        line_id,

        line_code:
          line.line_code,

        date,

        shift_no:
          shift?.shift_no ??
          shift_no ??
          null,
      },

      line: {
        line_id:
          line.line_id,

        line_code:
          line.line_code,

        line_name:
          line.line_name || null,

        live_label:
          getLiveLabel(line),
      },

      shift: {
        shift_id:
          shift?.shift_id || null,

        shift_no:
          shift?.shift_no ??
          shift_no ??
          null,

        shift_name:
          shift?.shift_name || null,

        shift_start_time:
          shift?.shift_start_time || null,

        shift_end_time:
          shift?.shift_end_time || null,

        is_overnight:
          shift?.is_overnight ?? null,

        is_live:
          isLive,

        window_start:
          shiftStartTs,

        window_end:
          shiftEndTs,
      },

      source: {
        production_table:
          "public.t_sap_offline_engine_status",

        production_column:
          "engine_no",

        line_filter_column:
          "line_code",

        selected_line_code:
          line.line_code,
      },

      totals,

      data: rows,
    });
  } catch (error) {
    console.error(
      "getHourlyProductionShiftWise error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Error fetching hourly shift production data",
      error:
        error.message,
    });
  }
};



/* =========================================================
   TRACEABILITY DASHBOARD CONTROLLER
   API: GET /api/traceabilitydasboarddata?line_id=<line_id>&date=YYYY-MM-DD&shift_no=1
   ========================================================= */

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function round(value, digits = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 0;
  }
  return Number(Number(value).toFixed(digits));
}

function getISTDateString(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getISTTimeString(date = new Date()) {
  // Returns 'HH:MM:SS' (24-hour), comparable lexically with Postgres `time` columns.
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function addDaysToDateString(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function isTimeWithinShift(nowTime, startTime, endTime, isOvernight) {
  if (!isOvernight) {
    return nowTime >= startTime && nowTime < endTime;
  }
  // Overnight shift wraps past midnight, e.g. 22:00:00 -> 06:00:00
  return nowTime >= startTime || nowTime < endTime;
}

/**
 * Resolves the shift to use for the dashboard:
 * - If shift_no is passed explicitly, use that shift's master record.
 * - Otherwise, auto-detect the LIVE (currently running) shift based on
 *   the current IST time-of-day against m_shift_master boundaries.
 *
 * Returns { shift, isLive, shiftStartTs, shiftEndTs }. shift is null if
 * no active shift configuration matched (falls back to a full-day window).
 */
async function resolveShift({ shiftNo, date }) {
  const shiftsResult = await safeQuery(
    `
    SELECT shift_id, shift_no, shift_name, shift_start_time, shift_end_time,
           is_overnight, is_active
    FROM public.m_shift_master
    WHERE is_active = true
    ORDER BY shift_no
    `,
    [],
    { rows: [] }
  );
  const shifts = shiftsResult.rows || [];

  let shift = null;
  let isLive = false;

  if (shiftNo) {
    shift = shifts.find((s) => String(s.shift_no) === String(shiftNo)) || null;
  } else {
    const nowTime = getISTTimeString();
    shift =
      shifts.find((s) =>
        isTimeWithinShift(
          nowTime,
          s.shift_start_time,
          s.shift_end_time,
          s.is_overnight
        )
      ) || null;
    isLive = true;
  }

  if (!shift) {
    // No shift configured / matched -> fall back to full calendar day window.
    return {
      shift: null,
      isLive,
      shiftStartTs: `${date} 00:00:00`,
      shiftEndTs: `${addDaysToDateString(date, 1)} 00:00:00`,
    };
  }

  let startDate = date;
  let endDate = date;

  if (shift.is_overnight) {
    if (isLive) {
      const nowTime = getISTTimeString();
      if (nowTime < shift.shift_end_time) {
        // We're in the early-morning tail of a shift that started "yesterday".
        startDate = addDaysToDateString(date, -1);
        endDate = date;
      } else {
        // We're in the evening head of a shift that ends "tomorrow".
        endDate = addDaysToDateString(date, 1);
      }
    } else {
      // Explicit historical shift lookup: assume it starts on the given date.
      endDate = addDaysToDateString(date, 1);
    }
  }

  return {
    shift,
    isLive,
    shiftStartTs: `${startDate} ${shift.shift_start_time}`,
    shiftEndTs: `${endDate} ${shift.shift_end_time}`,
  };
}

function getLiveLabel(line = {}) {
  const lineText = [line.line_code, line.line_name]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (lineText.includes("frame") || lineText.includes("vin")) {
    return "VIN";
  }
  return "Engine No";
}

function normalizeResultStatus(value) {
  const status = String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  if (["OK", "PASS", "PASSED"].includes(status)) return "OK";
  if (["NOK", "NOT_OK", "FAIL", "FAILED", "NG"].includes(status)) {
    return "NOK";
  }
  if (["BYPASS", "BYPASSED", "BYPASS_MODE"].includes(status)) {
    return "BYPASS";
  }
  if (["INTERLOCK", "INTERLOCKED", "LOCKED"].includes(status)) {
    return "INTERLOCKED";
  }
  if (["IN_PROCESS", "INPROCESS", "RUNNING", "PROCESS"].includes(status)) {
    return "IN_PROCESS";
  }
  return "NO_DATA";
}

function emptyDashboardResponse({ line_id, date, shift_no }) {
  return {
    success: true,
    message: "Traceability dashboard data fetched successfully",
    filters: {
      line_id: line_id || null,
      date: date || null,
      shift_no: shift_no || null,
    },
    line: {
      line_id: line_id || null,
      line_code: null,
      line_name: null,
      live_label: "Engine No",
    },
    shift: {
      shift_id: null,
      shift_no: shift_no || null,
      shift_name: null,
      shift_start_time: null,
      shift_end_time: null,
      is_overnight: null,
      is_live: false,
      window_start: null,
      window_end: null,
    },
    production: {
      today: 0,
      yesterday: 0,
      thisWeek: 0,
      thisMonth: 0,
      lastMonth: 0,
      // old frontend compatibility
      actualToday: 0,
      lastDay: 0,
      totalProduction: 0,
      plannedToday: 0,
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
    fpy: {
      value: 0,
      rejectionCount: 0,
      rejectionRate: 0,
      inlineRework: 0,
      offlineRework: 0,
      ctqCompliance: 0,
      bypass: 0,
      interlock: 0,
      bypassInterlockText: "0 / 0",
    },
    reworkSummary: {
      total: 0,
      inline: 0,
      offline: 0,
      pending: 0,
      completed: 0,
    },
    stages: [],
    defects: [],
    losses: [],
    uptime: [
      { name: "Running", value: 0 },
      { name: "Down Time", value: 0 },
    ],
    hourlyProduction: [],
    modelWiseProduction: [],
    meta: {
      generated_at: new Date().toISOString(),
      timezone: "Asia/Kolkata",
      data_source: "traceability_dashboard_api",
    },
  };
}

async function safeQuery(query, params = [], fallback = { rows: [] }) {
  try {
    return await db.query(query, params);
  } catch (error) {
    console.error("[TraceabilityDashboard] Query failed:", error.message);
    return fallback;
  }
}

exports.getTraceabilityDashboardData = async (req, res) => {
  try {
    const { line_id, shift_no } = req.query;
    const date = req.query.date || getISTDateString();

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    const empty = emptyDashboardResponse({ line_id, date, shift_no });

    /* =====================================================
       1. LINE MASTER
       ===================================================== */
    const lineResult = await safeQuery(
      `
      SELECT line_id, line_code, line_name
      FROM public.m_line
      WHERE line_id = $1
      LIMIT 1
      `,
      [line_id],
      { rows: [] }
    );

    const line = lineResult.rows?.[0];

    if (!line) {
      return res.status(404).json({
        ...empty,
        success: false,
        message: "Line not found for given line_id",
      });
    }

    const liveLabel = getLiveLabel(line);

    /* =====================================================
       1b. SHIFT RESOLUTION
       If shift_no is passed, use that shift's configured window.
       Otherwise auto-detect the LIVE (currently running) shift from
       m_shift_master based on current IST time, handling overnight
       shifts that cross midnight.
       ===================================================== */
    const { shift, isLive, shiftStartTs, shiftEndTs } = await resolveShift({
      shiftNo: shift_no,
      date,
    });

/* =====================================================
   2. PRODUCTION FROM SAP OFFLINE TABLE
   Same logic for Engine Line and Frame Line.
   Only line_code will be different.
   ===================================================== */

const productionResult = await safeQuery(
  `
    WITH sap_events AS (
      SELECT DISTINCT ON (
        TRIM(t.engine_no),
        (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date
      )
        TRIM(t.engine_no) AS engine_no,
        t.model_code,
        t.line_code,
        UPPER(TRIM(t.overall_status)) AS overall_status,
        t.checked_at AT TIME ZONE 'Asia/Kolkata' AS local_checked_at,
        (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date AS local_date
      FROM public.t_sap_offline_engine_status t
      WHERE t.engine_no IS NOT NULL
        AND TRIM(t.engine_no) <> ''
        AND t.checked_at IS NOT NULL
        AND t.line_code IS NOT NULL
        AND UPPER(TRIM(t.line_code)) = UPPER(TRIM($4::text))
      ORDER BY
        TRIM(t.engine_no),
        (t.checked_at AT TIME ZONE 'Asia/Kolkata')::date,
        t.checked_at DESC
    )

    SELECT
      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_date = $1::date
      )::int AS today,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_date = ($1::date - INTERVAL '1 day')::date
      )::int AS yesterday,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_date >= date_trunc('week', $1::date::timestamp)::date
          AND local_date < (
            date_trunc('week', $1::date::timestamp) + INTERVAL '7 days'
          )::date
      )::int AS this_week,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_date >= date_trunc('month', $1::date::timestamp)::date
          AND local_date < (
            date_trunc('month', $1::date::timestamp) + INTERVAL '1 month'
          )::date
      )::int AS this_month,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_date >= date_trunc(
          'month',
          ($1::date - INTERVAL '1 month')::timestamp
        )::date
        AND local_date < date_trunc('month', $1::date::timestamp)::date
      )::int AS last_month,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_checked_at >= $2::timestamp
          AND local_checked_at < $3::timestamp
          AND overall_status = 'OK'
      )::int AS ok_today,

      COUNT(DISTINCT engine_no) FILTER (
        WHERE local_checked_at >= $2::timestamp
          AND local_checked_at < $3::timestamp
          AND overall_status = 'NOK'
      )::int AS nok_today

    FROM sap_events
  `,
  [date, shiftStartTs, shiftEndTs, line.line_code || ""],
  { rows: [{}] }
);

const productionRow = productionResult.rows?.[0] || {};

const todayProduction = num(productionRow.today);
const yesterdayProduction = num(productionRow.yesterday);
const thisWeekProduction = num(productionRow.this_week);
const thisMonthProduction = num(productionRow.this_month);
const lastMonthProduction = num(productionRow.last_month);
const okToday = num(productionRow.ok_today);
const nokToday = num(productionRow.nok_today);



/* =====================================================
   2B. MODEL-WISE PRODUCTION FROM SAP TABLE

   Rules:
   - Selected line only
   - Selected/current shift only
   - One latest SAP record per Engine/VIN
   - SAP model_code -> m_model
   - Duplicate SAP attempts are not counted twice
   ===================================================== */

const modelWiseProductionResult = await safeQuery(
  `
    WITH latest_sap_unit AS (
      SELECT DISTINCT ON (
        LOWER(TRIM(t.engine_no))
      )
        TRIM(t.engine_no) AS unit_no,

        NULLIF(
          TRIM(t.model_code),
          ''
        ) AS sap_model_code,

        UPPER(
          TRIM(t.overall_status)
        ) AS overall_status,

        t.checked_at AT TIME ZONE 'Asia/Kolkata'
          AS local_checked_at

      FROM public.t_sap_offline_engine_status t

      WHERE t.engine_no IS NOT NULL
        AND TRIM(t.engine_no) <> ''

        AND t.checked_at IS NOT NULL

        AND t.line_code IS NOT NULL
        AND UPPER(TRIM(t.line_code)) =
            UPPER(TRIM($3::text))

        AND (
          t.checked_at AT TIME ZONE 'Asia/Kolkata'
        ) >= $1::timestamp

        AND (
          t.checked_at AT TIME ZONE 'Asia/Kolkata'
        ) < $2::timestamp

      ORDER BY
        LOWER(TRIM(t.engine_no)),
        t.checked_at DESC
    )

    SELECT
      m.model_id,

      COALESCE(
        m.model_code,
        lsu.sap_model_code,
        'UNKNOWN'
      ) AS model_code,

      COALESCE(
        m.model_name,
        m.model_code,
        lsu.sap_model_code,
        'Unknown Model'
      ) AS model_name,

      COUNT(
        DISTINCT LOWER(TRIM(lsu.unit_no))
      )::int AS production,

      COUNT(
        DISTINCT LOWER(TRIM(lsu.unit_no))
      ) FILTER (
        WHERE lsu.overall_status IN (
          'OK',
          'PASS',
          'PASSED'
        )
      )::int AS ok,

      COUNT(
        DISTINCT LOWER(TRIM(lsu.unit_no))
      ) FILTER (
        WHERE lsu.overall_status IN (
          'NOK',
          'NOT OK',
          'NOT_OK',
          'FAIL',
          'FAILED',
          'NG'
        )
      )::int AS nok

    FROM latest_sap_unit lsu

    LEFT JOIN public.m_model m
      ON LOWER(TRIM(m.model_code)) =
         LOWER(TRIM(lsu.sap_model_code))

    GROUP BY
      m.model_id,

      COALESCE(
        m.model_code,
        lsu.sap_model_code,
        'UNKNOWN'
      ),

      COALESCE(
        m.model_name,
        m.model_code,
        lsu.sap_model_code,
        'Unknown Model'
      )

    ORDER BY
      production DESC,
      model_code ASC
  `,
  [
    shiftStartTs,
    shiftEndTs,
    line.line_code || "",
  ],
  { rows: [] }
);

const modelWiseProduction = (
  modelWiseProductionResult.rows || []
).map((row) => ({
  model_id: row.model_id || null,

  model_code:
    row.model_code || "UNKNOWN",

  model_name:
    row.model_name ||
    row.model_code ||
    "Unknown Model",

  production: num(row.production),
  ok: num(row.ok),
  nok: num(row.nok),

  unit_label:
    liveLabel === "VIN"
      ? "VIN"
      : "Engine No",
}));

    /* =====================================================
       3. REWORK FROM t_stage_rework
       Line-wise mapping: route_step_id -> m_route_step -> m_stage -> line_id
       fallback: stage_code -> m_stage.stage_code / stage_no
       ===================================================== */
    const reworkResult = await safeQuery(
      `
      WITH rework_with_stage AS (
        SELECT DISTINCT
          sr.rework_id,
          sr.engine_no,
          sr.engine_sku,
          sr.engine_model,
          sr.stage_code,
          sr.rework_datetime,
          sr.rework_type,
          sr.route_step_id,
          sr.status,
          sr.remarks,
          COALESCE(s_by_route.stage_id, s_by_code.stage_id) AS stage_id,
          COALESCE(s_by_route.line_id, s_by_code.line_id) AS line_id
        FROM public.t_stage_rework sr
        LEFT JOIN public.m_route_step rs ON sr.route_step_id = rs.route_step_id
        LEFT JOIN public.m_stage s_by_route ON rs.stage_id = s_by_route.stage_id
        LEFT JOIN public.m_stage s_by_code ON (
          UPPER(REPLACE(s_by_code.stage_code::text, ' ', '')) = CASE
            WHEN sr.stage_code::text ~ '^[0-9]+$'
              THEN 'ST' || sr.stage_code::text
            ELSE UPPER(REPLACE(sr.stage_code::text, ' ', ''))
          END
          OR s_by_code.stage_no::text = regexp_replace(sr.stage_code::text, '\\D', '', 'g')
        )
        WHERE (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
          AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
      )
      SELECT
        COUNT(*)::int AS rework_count,
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(rework_type::text)) = 'INLINE'
        )::int AS inline_rework,
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(rework_type::text)) = 'OFFLINE'
        )::int AS offline_rework,
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(status::text)) = 'PENDING'
        )::int AS pending_rework,
        COUNT(*) FILTER (
          WHERE UPPER(TRIM(status::text)) = 'COMPLETED'
        )::int AS completed_rework
        ,
COALESCE(
  jsonb_agg(
    jsonb_build_object(
      'rework_id', rework_id,
      'engine_no', engine_no,
      'engine_sku', engine_sku,
      'engine_model', engine_model,
      'stage_code', stage_code,
      'rework_type', rework_type,
      'status', status,
      'remarks', remarks,
      'rework_datetime', rework_datetime
    )
    ORDER BY rework_datetime DESC
  ) FILTER (
    WHERE engine_no IS NOT NULL
      AND TRIM(engine_no::text) <> ''
  ),
  '[]'::jsonb
) AS rework_records
      FROM rework_with_stage
      WHERE line_id = $1
      `,
      [line_id, shiftStartTs, shiftEndTs],
      { rows: [{}] }
    );

    const reworkRow = reworkResult.rows?.[0] || {};
    const reworkCount = num(reworkRow.rework_count);
    const inlineRework = num(reworkRow.inline_rework);
    const offlineRework = num(reworkRow.offline_rework);
    const pendingRework = num(reworkRow.pending_rework);
    const completedRework = num(reworkRow.completed_rework);

    const reworkRecords = Array.isArray(reworkRow.rework_records)
  ? reworkRow.rework_records
  : [];

    /* =====================================================
       4. STAGES
       Same full-flow style: m_stage -> latest engine from
       t_stage_engine_index -> t_engine_scan -> m_model -> m_route
       -> m_route_step -> m_operation
       Bypass / Interlock:
         route_step.allow_bypass true  = BYPASS
         route_step.allow_bypass false = INTERLOCKED
       ===================================================== */
    const stagesResult = await safeQuery(
      `
    WITH latest_live AS (
  SELECT DISTINCT ON (stage_id)
    stage_id,
    live_value,
    updated_at
  FROM (
    SELECT
      sei.stage_id,
      TRIM(sei.engine_no) AS live_value,
      sei.updated_at
    FROM public.t_stage_engine_index sei
    WHERE $4::text = 'Engine No'

    UNION ALL

    SELECT
      svi.stage_id,
      TRIM(svi.vin_no) AS live_value,
      svi.updated_at
    FROM public.t_stage_vin_index svi
    WHERE $4::text = 'VIN'
  ) x
  WHERE live_value IS NOT NULL
    AND TRIM(live_value) <> ''
  ORDER BY stage_id, updated_at DESC
),
      stage_today_counts AS (
        SELECT
          stage_id,
          COUNT(DISTINCT vin_no)::int AS actual,
          COUNT(DISTINCT vin_no) FILTER (WHERE result_status = 'OK')::int AS ok,
          COUNT(DISTINCT vin_no) FILTER (WHERE result_status = 'NOK')::int AS nok
        FROM (
          SELECT
            s.stage_id,
            TRIM(pr.vin_no) AS vin_no,
            CASE
              WHEN UPPER(TRIM(pr.result::text)) IN ('OK', 'PASS', 'PASSED') THEN 'OK'
              WHEN UPPER(TRIM(pr.result::text)) IN ('NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG') THEN 'NOK'
              ELSE 'UNKNOWN'
            END AS result_status
          FROM public.t_process_result pr
          INNER JOIN public.m_route_step rs ON pr.route_step_id = rs.route_step_id
          INNER JOIN public.m_stage s ON rs.stage_id = s.stage_id
          WHERE s.line_id = $1
            AND pr.event_ts IS NOT NULL
            AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
            AND (pr.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
            AND pr.vin_no IS NOT NULL
            AND TRIM(pr.vin_no) <> ''

          UNION ALL

          SELECT
            s.stage_id,
            TRIM(tps.vin_no) AS vin_no,
            CASE
              WHEN UPPER(TRIM(tps.result::text)) IN ('OK', 'PASS', 'PASSED') THEN 'OK'
              WHEN UPPER(TRIM(tps.result::text)) IN ('NOK', 'NOT OK', 'NOT_OK', 'FAIL', 'FAILED', 'NG') THEN 'NOK'
              ELSE 'UNKNOWN'
            END AS result_status
          FROM public.t_part_scan tps
          INNER JOIN public.m_route_step rs ON tps.route_step_id = rs.route_step_id
          INNER JOIN public.m_stage s ON rs.stage_id = s.stage_id
          WHERE s.line_id = $1
            AND tps.event_ts IS NOT NULL
            AND (tps.event_ts AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
            AND (tps.event_ts AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
            AND tps.vin_no IS NOT NULL
            AND TRIM(tps.vin_no) <> ''
        ) x
        GROUP BY stage_id
      )
      SELECT DISTINCT
        s.stage_id,
        s.line_id,
        s.stage_code,
        s.stage_no,
        s.stage_name,
        s.stage_type,
        ll.live_value,
ll.updated_at AS live_updated_at,
        COALESCE(es.sku, vs.model_code) AS model_sku,
        m.model_id,
        m.model_code,
        m.model_name,
        r.route_id,
        r.route_version,
        rs.route_step_id,
        rs.seq_no,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,
        op.operation_id,
        op.operation_name,
         op.is_ctq,  
        latest_result.result AS live_engine_status,
        latest_result.event_ts AS last_result_time,
        COALESCE(stc.actual, 0)::int AS sample_count,
        COALESCE(stc.ok, 0)::int AS ok,
        COALESCE(stc.nok, 0)::int AS nok
      FROM public.m_stage s
      LEFT JOIN latest_live ll ON s.stage_id = ll.stage_id
   LEFT JOIN LATERAL (
      SELECT tes.sku
      FROM public.t_engine_scan tes
      WHERE $4::text = 'Engine No'
        AND TRIM(tes.engine_no) = ll.live_value
      ORDER BY tes.created_at DESC
      LIMIT 1
    ) es ON true

LEFT JOIN LATERAL (
  SELECT tvs.model_code
  FROM public.t_vin_scan tvs
  WHERE $4::text = 'VIN'
    AND TRIM(tvs.vin_no) = ll.live_value
  ORDER BY tvs.created_at DESC
  LIMIT 1
) vs ON true

LEFT JOIN public.m_model m
  ON m.model_code = COALESCE(es.sku, vs.model_code)
      LEFT JOIN public.m_route r ON m.model_id = r.model_id
      LEFT JOIN public.m_route_step rs
        ON r.route_id = rs.route_id AND rs.stage_id = s.stage_id
      LEFT JOIN public.m_operation op ON rs.operation_id = op.operation_id
      LEFT JOIN LATERAL (
        SELECT latest_data.result, latest_data.event_ts
        FROM (
          SELECT pr.result::text AS result, pr.event_ts
          FROM public.t_process_result pr
          WHERE pr.vin_no = ll.live_value
  AND pr.route_step_id = rs.route_step_id

          UNION ALL

          SELECT tps.result::text AS result, tps.event_ts
          FROM public.t_part_scan tps
          WHERE tps.vin_no = ll.live_value
  AND tps.route_step_id = rs.route_step_id
        ) latest_data
        ORDER BY latest_data.event_ts DESC
        LIMIT 1
      ) latest_result ON true
      LEFT JOIN stage_today_counts stc ON stc.stage_id = s.stage_id
      WHERE s.line_id = $1
        AND COALESCE(UPPER(TRIM(s.stage_name)), '') <> 'UNRESERVED'
        AND COALESCE(UPPER(TRIM(s.stage_type)), '') <> 'UNRESERVED'
      ORDER BY s.stage_no, rs.seq_no
      `,
      [line_id, shiftStartTs, shiftEndTs, liveLabel],
      { rows: [] }
    );

   const stages = (stagesResult.rows || []).map((row, index) => {
  const isFirstStage = index === 0; // rows are ordered by stage_no, seq_no for this line

  const liveValue = row.live_value || null;

  const normalizedLiveValue = String(liveValue || "")
    .trim()
    .toUpperCase();

  const isBlankPitch =
    !normalizedLiveValue ||
    normalizedLiveValue === "NULL" ||
    normalizedLiveValue === "BLANKPITCH" ||
    normalizedLiveValue === "BLANPITCH";

  const hasValidLiveValue =
    normalizedLiveValue &&
    normalizedLiveValue !== "NULL" &&
    normalizedLiveValue !== "BLANKPITCH" &&
    normalizedLiveValue !== "BLANPITCH";

  const liveEngineStatus = !hasValidLiveValue
    ? "NO_DATA"
    : row.live_engine_status
      ? normalizeResultStatus(row.live_engine_status)
      : "IN_PROCESS";

  let stageStatus = "NO_DATA";

  if (isBlankPitch) {
    // First stage with no live value => INTERLOCKED, every other stage => BYPASS
    stageStatus = isFirstStage ? "INTERLOCKED" : "BYPASS";
  } else if (row.route_step_id) {
    stageStatus = row.allow_bypass === true ? "BYPASS" : "INTERLOCKED";
  } else {
    // No route_step_id and not blank-pitch (i.e. previously fell through to NO_DATA)
    // Apply the same first-stage rule for consistency with the frontend.
    stageStatus = isFirstStage ? "INTERLOCKED" : "BYPASS";
  }

  return {
    stage_id: row.stage_id || null,
    route_step_id: row.route_step_id || null,
    line_id: row.line_id || line_id,
    stage_no: row.stage_no || null,
    stage_code: row.stage_code || null,
    stage_name: row.stage_name || null,
    stage_type: row.stage_type || null,
    operation_id: row.operation_id || null,
    operation_name: row.operation_name || null,
    is_ctq: Boolean(row.is_ctq),   
    engine_no: liveLabel === "Engine No" ? liveValue : null,
    vin_no: liveLabel === "VIN" ? liveValue : null,
    live_engine: liveValue,
    live_engine_status: liveEngineStatus,
    stage_status: stageStatus,
    model_id: row.model_id || null,
    model_code: row.model_code || row.model_sku || null,
    model_name: row.model_name || null,
    mandatory: row.mandatory ?? null,
    allow_bypass: row.allow_bypass ?? null,
    allow_repeat: row.allow_repeat ?? null,
    max_retries: row.max_retries ?? null,
    ok: num(row.ok),
    nok: num(row.nok),
    rework: 0,
    rejection: 0,
    bypass: stageStatus === "BYPASS" ? 1 : 0,
    interlock: stageStatus === "INTERLOCKED" ? 1 : 0,
    cp: null,
    cpk: null,
    mean: null,
    sd: null,
    sample_count: num(row.sample_count),
    last_result_time: row.last_result_time || null,
  };
});


    const bypassCount = stages.reduce((sum, item) => sum + num(item.bypass), 0);
    const interlockCount = stages.reduce((sum, item) => sum + num(item.interlock), 0);

/* =====================================================
   5. TOP 5 DEFECTS
   Logic:
   1. Fetch all defects configured against selected line
   2. Check current shift rework records
   3. Match defect_master.defect_code inside t_stage_rework.remarks
   4. Return top 5 defect codes by rework count
   ===================================================== */


   const defectDebugResult = await safeQuery(
  `
    SELECT
      (
        SELECT COUNT(*)::int
        FROM public.defect_master dm
        WHERE dm.line_id = $1::uuid
      ) AS line_defect_count,

      (
        SELECT COUNT(*)::int
        FROM public.defect_master dm
        WHERE dm.line_id IS NULL
      ) AS null_line_defect_count,

      (
        SELECT COUNT(*)::int
        FROM public.t_stage_rework sr
        WHERE sr.rework_datetime IS NOT NULL
          AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
          AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
      ) AS shift_rework_count,

      (
        SELECT COUNT(*)::int
        FROM public.t_stage_rework sr
        WHERE sr.rework_datetime IS NOT NULL
          AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') >= $2::timestamp
          AND (sr.rework_datetime AT TIME ZONE 'Asia/Kolkata') < $3::timestamp
          AND sr.remarks IS NOT NULL
          AND TRIM(sr.remarks) <> ''
      ) AS shift_rework_with_remarks_count
  `,
  [line_id, shiftStartTs, shiftEndTs],
  { rows: [{}] }
);

// console.log("[TraceabilityDashboard] Defect Debug:", {
//   line_id,
//   shiftStartTs,
//   shiftEndTs,
//   ...defectDebugResult.rows?.[0],
// });


const defectsResult = await safeQuery(
  `
    WITH line_defects AS (
      SELECT
        dm.defect_id,
        dm.defect_code,
        dm.description,
        dm.category,
        dm.line_id
      FROM public.defect_master dm
      WHERE dm.line_id = $1
        AND dm.defect_code IS NOT NULL
        AND TRIM(dm.defect_code) <> ''
    ),

    current_shift_rework AS (
      SELECT DISTINCT
        sr.rework_id,

        TRIM(sr.engine_no) AS engine_no,

        sr.engine_sku,
        sr.engine_model,
        sr.route_step_id,
        sr.rework_type::text AS rework_type,
        sr.status::text AS status,
        sr.remarks,
        sr.rework_datetime,

        COALESCE(
          s_by_route.stage_id,
          s_by_code.stage_id
        ) AS stage_id,

        COALESCE(
          s_by_route.stage_code,
          s_by_code.stage_code,
          sr.stage_code::text
        ) AS resolved_stage_code,

        COALESCE(
          s_by_route.stage_name,
          s_by_code.stage_name,
          'Unknown Stage'
        ) AS stage_name,

        COALESCE(
          s_by_route.line_id,
          s_by_code.line_id
        ) AS line_id

      FROM public.t_stage_rework sr

      LEFT JOIN public.m_route_step rs
        ON rs.route_step_id = sr.route_step_id

      LEFT JOIN public.m_stage s_by_route
        ON s_by_route.stage_id = rs.stage_id

      LEFT JOIN public.m_stage s_by_code
        ON (
          UPPER(
            REPLACE(
              s_by_code.stage_code::text,
              ' ',
              ''
            )
          ) =
          CASE
            WHEN sr.stage_code::text ~ '^[0-9]+$'
              THEN 'ST' || sr.stage_code::text
            ELSE UPPER(
              REPLACE(
                sr.stage_code::text,
                ' ',
                ''
              )
            )
          END

          OR

          s_by_code.stage_no::text =
            REGEXP_REPLACE(
              sr.stage_code::text,
              '\\D',
              '',
              'g'
            )
        )

      WHERE sr.rework_datetime IS NOT NULL

        AND (
          sr.rework_datetime AT TIME ZONE 'Asia/Kolkata'
        ) >= $2::timestamp

        AND (
          sr.rework_datetime AT TIME ZONE 'Asia/Kolkata'
        ) < $3::timestamp

        AND sr.remarks IS NOT NULL
        AND TRIM(sr.remarks) <> ''

        AND COALESCE(
          s_by_route.line_id,
          s_by_code.line_id
        ) = $1
    ),

    defect_usage AS (
      SELECT
        ld.defect_id,
        ld.defect_code,
        ld.description,
        ld.category,
        ld.line_id,

        COUNT(
          DISTINCT csr.rework_id
        )::int AS rework_count,

        COALESCE(
          JSONB_AGG(
            JSONB_BUILD_OBJECT(
              'rework_id',
                csr.rework_id,

              'engine_no',
                csr.engine_no,

              'engine_sku',
                csr.engine_sku,

              'engine_model',
                csr.engine_model,

              'stage_id',
                csr.stage_id,

              'stage_code',
                csr.resolved_stage_code,

              'stage_name',
                csr.stage_name,

              'route_step_id',
                csr.route_step_id,

              'rework_type',
                csr.rework_type,

              'rework_status',
                csr.status,

              'remarks',
                csr.remarks,

              'rework_datetime',
                csr.rework_datetime,

              'matched_defect_code',
                ld.defect_code
            )
            ORDER BY csr.rework_datetime DESC
          ),
          '[]'::jsonb
        ) AS details

      FROM line_defects ld

      INNER JOIN current_shift_rework csr
        ON csr.line_id = ld.line_id

       AND csr.remarks ILIKE
           '%' || ld.defect_code || '%'

      GROUP BY
        ld.defect_id,
        ld.defect_code,
        ld.description,
        ld.category,
        ld.line_id
    )

    SELECT
      defect_id,
      defect_code,

      COALESCE(
        NULLIF(TRIM(description), ''),
        defect_code
      ) AS name,

      category,
      line_id,
      rework_count AS value,
      details

    FROM defect_usage

    WHERE rework_count > 0

    ORDER BY
      rework_count DESC,
      defect_code ASC

    LIMIT 5
  `,
  [
    line_id,
    shiftStartTs,
    shiftEndTs,
  ],
  { rows: [] }
);

const defects = (
  defectsResult.rows || []
).map((row) => ({
  defect_id: row.defect_id || null,
  defect_code: row.defect_code || null,
  name: row.name || row.defect_code || "Unknown Defect",
  category: row.category || null,
  value: num(row.value),
  line_id: row.line_id || null,

  details: Array.isArray(row.details)
    ? row.details
    : [],
}));

    /* =====================================================
       6. HOURLY PRODUCTION - LAST 7 HOURS
       Source: SAP offline table, because production is
       finalized there.
       ===================================================== */
    const hourlyResult = await safeQuery(
      `
      WITH bounds AS (
        SELECT date_trunc('hour', NOW() AT TIME ZONE 'Asia/Kolkata') AS current_hour
      ),
      hours AS (
        SELECT generate_series(
          (SELECT current_hour FROM bounds) - INTERVAL '6 hours',
          (SELECT current_hour FROM bounds),
          INTERVAL '1 hour'
        ) AS hour_start
      ),
      raw_events AS (
        SELECT DISTINCT ON (
          date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata'),
          TRIM(t.engine_no)
        )
          date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata') AS hour_start,
          t.checked_at AT TIME ZONE 'Asia/Kolkata' AS local_checked_at,
          TRIM(t.engine_no) AS engine_no,
          CASE
            WHEN UPPER(TRIM(t.overall_status)) = 'OK' THEN 'OK'
            WHEN UPPER(TRIM(t.overall_status)) = 'NOK' THEN 'NOK'
            ELSE 'UNKNOWN'
          END AS result_status
        FROM public.t_sap_offline_engine_status t
        WHERE t.checked_at IS NOT NULL
          AND t.engine_no IS NOT NULL
          AND TRIM(t.engine_no) <> ''
          AND (
            UPPER(TRIM(t.line_code)) = UPPER(TRIM($1::text))
            OR UPPER(TRIM(t.line_code)) = UPPER(TRIM($2::text))
          )
          AND (t.checked_at AT TIME ZONE 'Asia/Kolkata') >= (
            SELECT current_hour - INTERVAL '6 hours' FROM bounds
          )
          AND (t.checked_at AT TIME ZONE 'Asia/Kolkata') < (
            SELECT current_hour + INTERVAL '1 hour' FROM bounds
          )
        ORDER BY
          date_trunc('hour', t.checked_at AT TIME ZONE 'Asia/Kolkata'),
          TRIM(t.engine_no),
          t.checked_at DESC
      ),
      hourly AS (
        SELECT
          hour_start,
          COUNT(*)::int AS actual,
          COUNT(*) FILTER (WHERE result_status = 'OK')::int AS ok,
          COUNT(*) FILTER (WHERE result_status = 'NOK')::int AS nok
        FROM raw_events
        GROUP BY hour_start
      )
      SELECT
        TO_CHAR(h.hour_start, 'HH24:00') AS hour_start,
        TO_CHAR(h.hour_start + INTERVAL '1 hour', 'HH24:00') AS hour_end,
        TO_CHAR(h.hour_start, 'HH24') || '-' || TO_CHAR(h.hour_start + INTERVAL '1 hour', 'HH24') AS hour,
        COALESCE(hourly.actual, 0)::int AS actual,
        COALESCE(hourly.ok, 0)::int AS ok,
        COALESCE(hourly.nok, 0)::int AS nok
      FROM hours h
      LEFT JOIN hourly ON hourly.hour_start = h.hour_start
      ORDER BY h.hour_start
      `,
      [line.line_code || "", line.line_name || ""],
      { rows: [] }
    );

    const hourlyProduction = (hourlyResult.rows || []).map((row) => ({
      hour_start: row.hour_start,
      hour_end: row.hour_end,
      hour: row.hour,
      actual: num(row.actual),
      ok: num(row.ok),
      nok: num(row.nok),
    }));

    /* =====================================================
       7. CALCULATED QUALITY + FPY
       FPY formula used:
       First Pass Yield = ((OK Today - Rework Today) / Total Today) * 100
       If no production today: FPY = 0
       ===================================================== */
    const rejectionCount = 0;

    const productionQuality = {
      ok: okToday,
      nok: nokToday,
      rework: reworkCount,
      rejection: rejectionCount,
      bypass: bypassCount,
      interlock: interlockCount,

    };

    const firstPassOk = Math.max(okToday - reworkCount, 0);
    const fpyValue = todayProduction > 0 ? (firstPassOk / todayProduction) * 100 : 0;
    const rejectionRate = todayProduction > 0 ? (rejectionCount / todayProduction) * 100 : 0;
    const qualityPercent = todayProduction > 0 ? (okToday / todayProduction) * 100 : 0;



    // =====================================================
// THROUGHPUT
// Formula: Throughput = Completed units / Time
// Completed units = OK + NOK
// Engine Line = EIN/hour
// Frame Line = VIN/hour
// =====================================================
const throughputUnit = liveLabel === "VIN" ? "VIN/hour" : "EIN/hour";

const nowIst = new Date(
  new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
);

const shiftStartDate = new Date(shiftStartTs);
const shiftEndDate = new Date(shiftEndTs);

const throughputEndDate =
  isLive && nowIst < shiftEndDate ? nowIst : shiftEndDate;

const elapsedMs = Math.max(
  throughputEndDate.getTime() - shiftStartDate.getTime(),
  0
);

const elapsedHours = elapsedMs / (1000 * 60 * 60);

const completedUnits = okToday + nokToday;

const throughputPerHour =
  elapsedHours > 0 ? completedUnits / elapsedHours : 0;

    /* =====================================================
       8. FINAL RESPONSE
       ===================================================== */
    return res.json({
      success: true,
      message: "Traceability dashboard data fetched successfully",
      filters: {
        line_id,
        date,
        shift_no: shift?.shift_no ?? (shift_no || null),
      },
      line: {
        line_id: line.line_id,
        line_code: line.line_code || null,
        line_name: line.line_name || null,
        live_label: liveLabel,
      },
      shift: {
        shift_id: shift?.shift_id || null,
        shift_no: shift?.shift_no ?? (shift_no || null),
        shift_name: shift?.shift_name || null,
        shift_start_time: shift?.shift_start_time || null,
        shift_end_time: shift?.shift_end_time || null,
        is_overnight: shift?.is_overnight ?? null,
        is_live: isLive,
        window_start: shiftStartTs,
        window_end: shiftEndTs,
      },
      production: {
        today: todayProduction,
        yesterday: yesterdayProduction,
        thisWeek: thisWeekProduction,
        thisMonth: thisMonthProduction,
        lastMonth: lastMonthProduction,
        // old frontend compatibility
        actualToday: todayProduction,
        lastDay: yesterdayProduction,
        totalProduction: thisMonthProduction,
        plannedToday: 0,
        currentShift: completedUnits,  
      },
      efficiency: {
        ole: 0,
        availability: 0,
        performance: 0,
        quality: round(qualityPercent, 2),
        lastMonthOle: 0,
      },
     productionQuality,

throughput: {
  value: round(throughputPerHour, 2),
  unit: throughputUnit,
  completedUnits,
  ok: okToday,
  nok: nokToday,
  elapsedHours: round(elapsedHours, 2),
  calculation: "Throughput = (OK + NOK) / elapsed hours",
},

fpy: {
        value: round(fpyValue, 2),
        rejectionCount,
        rejectionRate: round(rejectionRate, 2),
        inlineRework,
        offlineRework,
        ctqCompliance: 0,
        bypass: bypassCount,
        interlock: interlockCount,
        bypassInterlockText: `${bypassCount} / ${interlockCount}`,
      },
      reworkSummary: {
  total: reworkCount,
  inline: inlineRework,
  offline: offlineRework,
  pending: pendingRework,
  completed: completedRework,
  records: reworkRecords,
},
      stages,
      defects,
      // Not available yet
      losses: [],
      // Not available yet
      uptime: [
        { name: "Running", value: 0 },
        { name: "Down Time", value: 0 },
      ],
      hourlyProduction,
      modelWiseProduction,
      meta: {
        generated_at: new Date().toISOString(),
        timezone: "Asia/Kolkata",
        data_source: "traceability_dashboard_api",
      },
    });
  } catch (error) {
    console.error("getTraceabilityDashboardData error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching traceability dashboard data",
      error: error.message,
    });
  }
};


// =============================================================
// FIRST STAGE SCAN DASHBOARDS
//
// Covers the very first stage of each line, where data comes
// from raw scan log tables (t_engine_scan / t_vin_scan) instead
// of t_process_result or t_part_scan.
//
// These tables have NO route_step_id, NO result, NO shift_no
// column, and created_at is `timestamp without time zone`
// (assumed already stored in IST — no AT TIME ZONE conversion).
//
// "Blankpitch" here means a literal sentinel value scanned into
// engine_no / vin_no when the line is idle (e.g. "BLANKPITCH").
// Adjust BLANKPITCH_VALUES below if your actual sentinel differs.
//
// Metrics shown:
// - Actual scanned vs blankpitch count (KPIs)
// - Shift-wise breakdown (across all shifts for the date)
// - Hourly breakdown (within the selected shift)
// - Model-wise breakdown (within the selected shift)
//
// No records table — aggregates only.
// =============================================================

const BLANKPITCH_VALUES = [
  "BLANKPITCH",
  "BLANK PITCH",
  "BLANK_PITCH",
  "-",
  "",
];

// -------------------------------------------------------------
// Build a shift's start/end timestamps for a given date, mirroring
// resolveShift's overnight-shift handling but for an arbitrary
// shift row (used to compute the day-wide shift breakdown).
// -------------------------------------------------------------
const buildShiftWindowForDate = (date, shiftRow) => {
  const startTime =
    shiftRow.shift_start_time || shiftRow.start_time;
  const endTime =
    shiftRow.shift_end_time || shiftRow.end_time;

  if (!startTime || !endTime) {
    return null;
  }

  const shiftStartTs = `${date} ${startTime}`;

  const [startHour, startMinute] = String(startTime)
    .split(":")
    .map(Number);
  const [endHour, endMinute] = String(endTime)
    .split(":")
    .map(Number);

  const startMinutes = startHour * 60 + (startMinute || 0);
  const endMinutes = endHour * 60 + (endMinute || 0);

  // Overnight shift (e.g. 22:00 - 06:00) rolls the end date forward.
  const isOvernight = endMinutes <= startMinutes;

  let shiftEndTs;
  if (isOvernight) {
    shiftEndTs = `${date} ${endTime}`;
    // Push end timestamp to the next calendar day.
    shiftEndTs = `(DATE '${date}' + INTERVAL '1 day')::date || ' ' || '${endTime}'`;
  } else {
    shiftEndTs = `${date} ${endTime}`;
  }

  return {
    shiftStartTs,
    shiftEndTs,
    isOvernight,
  };
};

// -------------------------------------------------------------
// Core dashboard builder, shared by Engine Scan and VIN Scan.
//
// config:
//   table            - source table, e.g. "t_engine_scan"
//   identifierColumn - column holding the scanned identifier
//                       ("engine_no" or "vin_no")
//   groupColumn      - column to group model-wise data by
//                       ("sku" or "model_code")
//   lineLabel        - human label for filters/errors
// -------------------------------------------------------------
const buildFirstStageScanDashboard = async ({
  req,
  res,
  db,
  resolveShift,
  getISTDateString,
  table,
  identifierColumn,
  groupColumn,
  lineLabel,
}) => {
  try {
    const { shift_no, model_code } = req.query;
    const date = req.query.date || getISTDateString();

    // =========================================================
    // 1. RESOLVE SELECTED/CURRENT SHIFT
    // =========================================================
    const {
      shift,
      isLive,
      shiftStartTs,
      shiftEndTs,
    } = await resolveShift({
      shiftNo: shift_no,
      date,
    });

    const selectedModelCode = model_code || null;

    // =========================================================
    // 2. ALL SHIFTS MASTER (for shift-wise breakdown)
    // =========================================================
   const allShiftsResult = await db.query(`
  SELECT
    shift_no,
    shift_name,
    shift_start_time,
    shift_end_time,
    is_overnight
  FROM public.m_shift_master
  WHERE is_active = TRUE
  ORDER BY shift_no ASC
`);

    const allShifts = allShiftsResult.rows || [];

    // =========================================================
    // 3. RUN CORE QUERIES IN PARALLEL
    // =========================================================
    const [
      kpiResult,
      hourlyResult,
      modelWiseResult,
    ] = await Promise.all([
      // =======================================================
      // A. KPI — Actual scanned vs Blankpitch (selected shift)
      // =======================================================
      db.query(
        `
        SELECT
          COUNT(*) FILTER (
            WHERE UPPER(TRIM(${identifierColumn}))
              <> ALL ($3::text[])
          )::int AS actual,

          COUNT(*) FILTER (
            WHERE UPPER(TRIM(${identifierColumn}))
              = ANY ($3::text[])
          )::int AS blankpitch,

          COUNT(*)::int AS total

        FROM public.${table}

        WHERE created_at >= $1::timestamp
          AND created_at < $2::timestamp
          AND (
            $4::text IS NULL
            OR ${groupColumn} = $4::text
          )
        `,
        [
          shiftStartTs,
          shiftEndTs,
          BLANKPITCH_VALUES.map((v) => v.toUpperCase()),
          selectedModelCode,
        ]
      ),

      // =======================================================
      // B. HOURLY — actual vs blankpitch, within selected shift
      // =======================================================
      db.query(
        `
        WITH hourly_data AS (
          SELECT
            DATE_TRUNC('hour', created_at) AS hour_start,

            COUNT(*) FILTER (
              WHERE UPPER(TRIM(${identifierColumn}))
                <> ALL ($3::text[])
            )::int AS actual,

            COUNT(*) FILTER (
              WHERE UPPER(TRIM(${identifierColumn}))
                = ANY ($3::text[])
            )::int AS blankpitch

          FROM public.${table}

          WHERE created_at >= $1::timestamp
            AND created_at < $2::timestamp
            AND (
              $4::text IS NULL
              OR ${groupColumn} = $4::text
            )

          GROUP BY DATE_TRUNC('hour', created_at)
        )

        SELECT
          TO_CHAR(hour_start, 'HH24') || '-' ||
            TO_CHAR(hour_start + INTERVAL '1 hour', 'HH24') AS hour,

          actual,
          blankpitch

        FROM hourly_data

        ORDER BY hour_start
        `,
        [
          shiftStartTs,
          shiftEndTs,
          BLANKPITCH_VALUES.map((v) => v.toUpperCase()),
          selectedModelCode,
        ]
      ),

      // =======================================================
      // C. MODEL-WISE — actual scanned only (blankpitch has no model)
      // =======================================================
      db.query(
        `
        SELECT
          t.${groupColumn} AS model_code,
          m.model_name,

          COUNT(*)::int AS actual

        FROM public.${table} t

        LEFT JOIN public.m_model m
          ON m.model_code = t.${groupColumn}

        WHERE t.created_at >= $1::timestamp
          AND t.created_at < $2::timestamp
          AND UPPER(TRIM(t.${identifierColumn}))
            <> ALL ($3::text[])
          AND (
            $4::text IS NULL
            OR t.${groupColumn} = $4::text
          )

        GROUP BY t.${groupColumn}, m.model_name

        ORDER BY COUNT(*) DESC, t.${groupColumn} ASC
        `,
        [
          shiftStartTs,
          shiftEndTs,
          BLANKPITCH_VALUES.map((v) => v.toUpperCase()),
          selectedModelCode,
        ]
      ),
    ]);

    // =========================================================
    // 4. SHIFT-WISE BREAKDOWN (all shifts, selected date)
    // =========================================================
    const shiftWiseQueries = allShifts.map((shiftRow) => {
      const window = buildShiftWindowForDate(date, shiftRow);

      if (!window) {
        return Promise.resolve({
          shift_no: shiftRow.shift_no,
          shift_name: shiftRow.shift_name,
          actual: 0,
          blankpitch: 0,
        });
      }

      return db
        .query(
          `
          SELECT
            COUNT(*) FILTER (
              WHERE UPPER(TRIM(${identifierColumn}))
                <> ALL ($3::text[])
            )::int AS actual,

            COUNT(*) FILTER (
              WHERE UPPER(TRIM(${identifierColumn}))
                = ANY ($3::text[])
            )::int AS blankpitch

          FROM public.${table}

          WHERE created_at >= $1::timestamp
            AND created_at < $2::timestamp
          `,
          [
            window.shiftStartTs,
            // Overnight shifts roll to next day — handled via interval math
            window.isOvernight
              ? `${date} 23:59:59.999`
              : window.shiftEndTs,
            BLANKPITCH_VALUES.map((v) => v.toUpperCase()),
          ]
        )
        .then((result) => ({
          shift_no: shiftRow.shift_no,
          shift_name:
            shiftRow.shift_name ||
            `Shift ${shiftRow.shift_no}`,
          actual: Number(result.rows?.[0]?.actual || 0),
          blankpitch: Number(
            result.rows?.[0]?.blankpitch || 0
          ),
        }));
    });

    const shiftWise = await Promise.all(shiftWiseQueries);

    // =========================================================
    // 5. FORMAT RESPONSE
    // =========================================================
    const kpiRow = kpiResult.rows?.[0] || {};

    const hourly = (hourlyResult.rows || []).map((row) => ({
      hour: row.hour,
      actual: Number(row.actual || 0),
      blankpitch: Number(row.blankpitch || 0),
    }));

    const modelWise = (modelWiseResult.rows || []).map(
      (row) => ({
        model_code: row.model_code,
        model_name: row.model_name || row.model_code,
        actual: Number(row.actual || 0),
      })
    );

    return res.json({
      success: true,

      message: `${lineLabel} scan dashboard fetched successfully`,

      filters: {
        date,
        shift_no: Number(
          shift?.shift_no || shift_no || 0
        ),
        model_code: selectedModelCode,
        shift_start: shiftStartTs,
        shift_end: shiftEndTs,
        is_live: Boolean(isLive),
      },

      shift: shift
        ? {
            shift_no: Number(shift.shift_no || 0),
            shift_name:
              shift.shift_name ||
              `Shift ${shift.shift_no}`,
            start_time: shift.shift_start_time || null,
end_time: shift.shift_end_time || null,
            is_live: Boolean(isLive),
          }
        : null,

      kpi: {
        actual_scanned: Number(kpiRow.actual || 0),
        blankpitch_count: Number(kpiRow.blankpitch || 0),
        total_scans: Number(kpiRow.total || 0),
      },

      shift_wise: shiftWise,

      hourly,

      model_wise: modelWise,
    });
  } catch (error) {
    console.error(
      `get${lineLabel}ScanDashboard error:`,
      error
    );

    return res.status(500).json({
      success: false,
      message: `Error fetching ${lineLabel} scan dashboard data`,
      error: error.message,
    });
  }
};

// =============================================================
// ENGINE LINE — Engine Scan (t_engine_scan)
// =============================================================
// =============================================================
// ENGINE LINE — Engine Scan (t_engine_scan)
// =============================================================
exports.getEngineScanDashboard = async (req, res) => {
  return buildFirstStageScanDashboard({
    req,
    res,
    db,
    resolveShift,
    getISTDateString,
    table: "t_engine_scan",
    identifierColumn: "engine_no",
    groupColumn: "sku",
    lineLabel: "Engine Line",
  });
};

// =============================================================
// FRAME LINE — VIN Scan (t_vin_scan)
// =============================================================
exports.getVinScanDashboard = async (req, res) => {
  return buildFirstStageScanDashboard({
    req,
    res,
    db,
    resolveShift,
    getISTDateString,
    table: "t_vin_scan",
    identifierColumn: "vin_no",
    groupColumn: "model_code",
    lineLabel: "Frame Line",
  });
};