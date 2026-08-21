// const db = require("../db");

// function calculateMean(values) {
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
//   if (value === null || value === undefined || Number.isNaN(value)) return null;
//   return Number(Number(value).toFixed(digits));
// }

// function buildGroup(latest, boltKey, lsl, usl) {
//   return {
//     model_code: latest.model_code,
//     model_name: latest.model_name,
//     route_version: latest.route_version,
//     route_step_id: latest.route_step_id,
//     seq_no: latest.seq_no,

//     stage_id: latest.stage_id,
//     stage_no: latest.stage_no,
//     stage_code: latest.stage_code,
//     stage_name: latest.stage_name,
//     stage_type: latest.stage_type,

//     operation_id: latest.operation_id,
//     operation_name: latest.operation_name,

//     tool_code: latest.tool_code,
//     tool_type: latest.tool_type,
//     program_no: latest.program_no,
//     program_name: latest.program_name,

//     bolt_no: boltKey,
//     lsl,
//     usl,
//   };
// }

// exports.getCpCpk = async (req, res) => {
//   try {
//     const {
//       route_step_id,
//       model_code,
//       stage_id,
//       operation_id,
//       limit = 300,
//     } = req.query;

//     if (!route_step_id && (!model_code || !stage_id || !operation_id)) {
//       return res.status(400).json({
//         message:
//           "Either route_step_id OR model_code, stage_id and operation_id are required",
//       });
//     }

//     const query = `
//       WITH filtered_records AS (
//         SELECT
//           pr.*,
//           rs.seq_no,
//           rs.stage_id,
//           rs.operation_id,
//           r.route_id,
//           r.route_version,
//           mm.model_id,
//           mm.model_code,
//           mm.model_name,
//           s.stage_no,
//           s.stage_code,
//           s.stage_name,
//           s.stage_type,
//           op.operation_name,
//           t.tool_code,
//           t.tool_type,
//           prog.program_name
//         FROM public.t_process_result pr
//         JOIN public.m_route_step rs ON pr.route_step_id = rs.route_step_id
//         JOIN public.m_route r ON rs.route_id = r.route_id
//         JOIN public.m_model mm ON r.model_id = mm.model_id
//         LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
//         LEFT JOIN public.m_operation op ON rs.operation_id = op.operation_id
//         LEFT JOIN public.m_tool t ON pr.tool_id = t.tool_id
//         LEFT JOIN public.m_tool_program prog
//           ON pr.program_no = prog.program_no
//          AND pr.tool_id = prog.tool_id
//         WHERE pr.vin_no IS NOT NULL
//           AND pr.lsl IS NOT NULL
//           AND pr.usl IS NOT NULL
//           AND pr.value_payload IS NOT NULL

//           AND (
//             ($1::uuid IS NOT NULL AND pr.route_step_id = $1::uuid)
//             OR
//             (
//               $1::uuid IS NULL
//               AND mm.model_code = $2
//               AND rs.stage_id = $3::uuid
//               AND rs.operation_id = $4::uuid
//             )
//           )

//         ORDER BY pr.result_id DESC
//         LIMIT $5
//       )
//       SELECT *
//       FROM filtered_records
//       ORDER BY result_id ASC
//     `;

//     const result = await db.query(query, [
//       route_step_id || null,
//       model_code || null,
//       stage_id || null,
//       operation_id || null,
//       Number(limit),
//     ]);

//     const rows = result.rows;

//     if (!rows.length) {
//       return res.status(404).json({
//         message: "No records found for selected model/stage/operation",
//       });
//     }

//     const groups = {};

//     for (const row of rows) {
//       const attempts = row.value_payload?.attempts || [];

//       if (attempts.length) {
//         const finalAttempt = attempts[attempts.length - 1];
//         const bolts = finalAttempt?.bolts || {};

//         for (const boltKey of Object.keys(bolts)) {
//           const boltData = bolts[boltKey];
//           const torque = Number(boltData?.torque);

//           if (Number.isNaN(torque)) continue;

//           const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

//           if (!groups[key]) {
//             groups[key] = {
//               group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
//               program_no: row.program_no,
//               program_name: row.program_name,
//               tool_code: row.tool_code,
//               tool_type: row.tool_type,
//               bolt_no: boltKey,
//               lsl: Number(row.lsl),
//               usl: Number(row.usl),
//               records: [],
//             };
//           }

//           groups[key].records.push({
//             result_id: row.result_id,
//             event_ts: row.event_ts,
//             vin_no: row.vin_no,
//             torque,
//             angle: boltData.angle ?? null,
//             bolt_status: boltData.status ?? null,
//             result: row.result,
//           });
//         }
//       } else {
//         const torque = Number(row.value_payload?.torque);
//         const boltKey = String(row.value_payload?.bolt_no || "1");

//         if (Number.isNaN(torque)) continue;

//         const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

//         if (!groups[key]) {
//           groups[key] = {
//             group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
//             program_no: row.program_no,
//             program_name: row.program_name,
//             tool_code: row.tool_code,
//             tool_type: row.tool_type,
//             bolt_no: boltKey,
//             lsl: Number(row.lsl),
//             usl: Number(row.usl),
//             records: [],
//           };
//         }

//         groups[key].records.push({
//           result_id: row.result_id,
//           event_ts: row.event_ts,
//           vin_no: row.vin_no,
//           torque,
//           angle: row.value_payload?.angle ?? null,
//           bolt_status: row.result,
//           result: row.result,
//         });
//       }
//     }

//     const calculations = Object.values(groups).map((item) => {
//       const torqueValues = item.records.map((x) => x.torque);

//       if (torqueValues.length < 2) {
//         return {
//           ...item,
//           calculation: {
//             count: torqueValues.length,
//             mean: null,
//             sd: null,
//             cp: null,
//             cpk: null,
//             message: "Minimum 2 torque records required",
//           },
//         };
//       }

//       const mean = calculateMean(torqueValues);
//       const sd = calculateSampleSD(torqueValues, mean);

//       if (sd <= 0) {
//         return {
//           ...item,
//           calculation: {
//             count: torqueValues.length,
//             mean: round(mean),
//             sd: round(sd),
//             cp: null,
//             cpk: null,
//             message: "Cp/Cpk cannot be calculated because SD is zero",
//           },
//         };
//       }

//       const cp = calculateCp(item.usl, item.lsl, sd);
//       const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

//       return {
//         ...item,
//         calculation: {
//           count: torqueValues.length,
//           mean: round(mean),
//           sd: round(sd),
//           cp: round(cp),
//           cpk: round(cpk),
//           formula: {
//             mean: "sum(torque values) / count",
//             sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
//             cp: "(USL - LSL) / (6 * SD)",
//             cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
//           },
//         },
//       };
//     });

//     return res.json({
//       success: true,
//       filter: {
//         route_step_id: route_step_id || null,
//         model_code: model_code || null,
//         stage_id: stage_id || null,
//         operation_id: operation_id || null,
//         limit: Number(limit),
//       },
//       count: calculations.length,
//       data: calculations,
//     });
//   } catch (error) {
//     console.error("Cp/Cpk calculation error:", error);
//     res.status(500).json({
//       message: "Error calculating Cp/Cpk",
//       error: error.message,
//     });
//   }
// };


// exports.getAllToolCpCpk = async (req, res) => {
//   try {
//     const { limit = 300 } = req.query;

//    const query = `
//   WITH latest_spec AS (
//     SELECT DISTINCT ON (pr.tool_id)
//       pr.tool_id,
//       pr.lsl,
//       pr.usl
//     FROM public.t_process_result pr
//     WHERE pr.tool_id IS NOT NULL
//       AND pr.lsl IS NOT NULL
//       AND pr.usl IS NOT NULL
//       AND pr.value_payload IS NOT NULL
//       AND pr.vin_no IS NOT NULL
//     ORDER BY pr.tool_id, pr.result_id DESC
//   ),

//   ranked_records AS (
//     SELECT
//       pr.*,
//       ROW_NUMBER() OVER (
//         PARTITION BY pr.tool_id
//         ORDER BY pr.result_id DESC
//       ) AS rn,

//       t.tool_code,
//       t.tool_type

//     FROM public.t_process_result pr
//     INNER JOIN latest_spec ls
//       ON ls.tool_id = pr.tool_id
//      AND ls.lsl = pr.lsl
//      AND ls.usl = pr.usl
//     LEFT JOIN public.m_tool t
//       ON pr.tool_id = t.tool_id
//     WHERE pr.tool_id IS NOT NULL
//       AND pr.lsl IS NOT NULL
//       AND pr.usl IS NOT NULL
//       AND pr.value_payload IS NOT NULL
//       AND pr.vin_no IS NOT NULL
//   )

//   SELECT *
//   FROM ranked_records
//   WHERE rn <= $1
//   ORDER BY tool_code, result_id ASC
// `;

//     const result = await db.query(query, [Number(limit)]);
//     const rows = result.rows || [];

//     if (!rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "No tool records found for Cp/Cpk calculation",
//       });
//     }

//     const groups = {};

//     for (const row of rows) {
//       const key = String(row.tool_id);

//       if (!groups[key]) {
//         groups[key] = {
//           tool_id: row.tool_id,
//           tool_code: row.tool_code,
//           tool_type: row.tool_type,

//           lsl: Number(row.lsl),
//           usl: Number(row.usl),

//           values: [],
//         };
//       }

//       const attempts = row.value_payload?.attempts || [];

//       if (attempts.length) {
//         const finalAttempt = attempts[attempts.length - 1];
//         const bolts = finalAttempt?.bolts || {};

//         for (const boltKey of Object.keys(bolts)) {
//           const boltData = bolts[boltKey];
//           const torque = Number(boltData?.torque);

//           if (!Number.isNaN(torque)) {
//             groups[key].values.push(torque);
//           }
//         }
//       } else {
//         const torque = Number(row.value_payload?.torque);

//         if (!Number.isNaN(torque)) {
//           groups[key].values.push(torque);
//         }
//       }
//     }

//     const calculations = Object.values(groups).map((item) => {
//       const values = item.values.filter((x) => !Number.isNaN(Number(x)));
//       const recordCount = values.length;

//       const baseResponse = {
//         tool_id: item.tool_id,
//         tool_code: item.tool_code,
//         tool_type: item.tool_type,
//         lsl: item.lsl,
//         usl: item.usl,
//         record_count: recordCount,
//       };

//       if (recordCount < 2) {
//         return {
//           ...baseResponse,
//           calculation: {
//             count: recordCount,
//             mean: null,
//             sd: null,
//             cp: null,
//             cpk: null,
//             status: "In Process",
//             message: "Minimum 2 torque records required",
//           },
//         };
//       }

//       const mean = calculateMean(values);
//       const sd = calculateSampleSD(values, mean);

//       if (!sd || sd <= 0) {
//         return {
//           ...baseResponse,
//           calculation: {
//             count: recordCount,
//             mean: round(mean),
//             sd: round(sd),
//             cp: null,
//             cpk: null,
//             status: "In Process",
//             message: "Cp/Cpk cannot be calculated because SD is zero",
//           },
//         };
//       }

//       const cp = calculateCp(item.usl, item.lsl, sd);
//       const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

//       return {
//         ...baseResponse,
//         calculation: {
//           count: recordCount,
//           mean: round(mean),
//           sd: round(sd),
//           cp: round(cp),
//           cpk: round(cpk),
//           status: Number(cpk) >= 1.33 ? "OK" : "Not OK",
//           formula: {
//             mean: "sum(torque values) / count",
//             sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
//             cp: "(USL - LSL) / (6 * SD)",
//             cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
//           },
//         },
//       };
//     });

//     return res.json({
//       success: true,
//       filter: {
//         limit_per_tool: Number(limit),
//       },
//       tool_count: calculations.length,
//       data: calculations,
//     });
//   } catch (error) {
//     console.error("All Tool Cp/Cpk calculation error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error calculating all tool Cp/Cpk",
//       error: error.message,
//     });
//   }
// };



// const db = require("../db");

// function calculateMean(values) {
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
//   if (value === null || value === undefined || Number.isNaN(value)) return null;
//   return Number(Number(value).toFixed(digits));
// }

// function buildGroup(latest, boltKey, lsl, usl) {
//   return {
//     model_code: latest.model_code,
//     model_name: latest.model_name,
//     route_version: latest.route_version,
//     route_step_id: latest.route_step_id,
//     seq_no: latest.seq_no,

//     stage_id: latest.stage_id,
//     stage_no: latest.stage_no,
//     stage_code: latest.stage_code,
//     stage_name: latest.stage_name,
//     stage_type: latest.stage_type,

//     operation_id: latest.operation_id,
//     operation_name: latest.operation_name,

//     tool_code: latest.tool_code,
//     tool_type: latest.tool_type,
//     program_no: latest.program_no,
//     program_name: latest.program_name,

//     bolt_no: boltKey,
//     lsl,
//     usl,
//   };
// }

// exports.getCpCpk = async (req, res) => {
//   try {
//     const {
//       route_step_id,
//       model_code,
//       stage_id,
//       operation_id,
//       limit = 300,
//     } = req.query;

//     if (!route_step_id && (!model_code || !stage_id || !operation_id)) {
//       return res.status(400).json({
//         message:
//           "Either route_step_id OR model_code, stage_id and operation_id are required",
//       });
//     }

//     const query = `
//       WITH filtered_records AS (
//         SELECT
//           pr.*,
//           rs.seq_no,
//           rs.stage_id,
//           rs.operation_id,
//           r.route_id,
//           r.route_version,
//           mm.model_id,
//           mm.model_code,
//           mm.model_name,
//           s.stage_no,
//           s.stage_code,
//           s.stage_name,
//           s.stage_type,
//           op.operation_name,
//           t.tool_code,
//           t.tool_type,
//           prog.program_name
//         FROM public.t_process_result pr
//         JOIN public.m_route_step rs ON pr.route_step_id = rs.route_step_id
//         JOIN public.m_route r ON rs.route_id = r.route_id
//         JOIN public.m_model mm ON r.model_id = mm.model_id
//         LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
//         LEFT JOIN public.m_operation op ON rs.operation_id = op.operation_id
//         LEFT JOIN public.m_tool t ON pr.tool_id = t.tool_id
//         LEFT JOIN public.m_tool_program prog
//           ON pr.program_no = prog.program_no
//          AND pr.tool_id = prog.tool_id
//         WHERE pr.vin_no IS NOT NULL
//           AND pr.lsl IS NOT NULL
//           AND pr.usl IS NOT NULL
//           AND pr.value_payload IS NOT NULL

//           AND (
//             ($1::uuid IS NOT NULL AND pr.route_step_id = $1::uuid)
//             OR
//             (
//               $1::uuid IS NULL
//               AND mm.model_code = $2
//               AND rs.stage_id = $3::uuid
//               AND rs.operation_id = $4::uuid
//             )
//           )

//         ORDER BY pr.result_id DESC
//         LIMIT $5
//       )
//       SELECT *
//       FROM filtered_records
//       ORDER BY result_id ASC
//     `;

//     const result = await db.query(query, [
//       route_step_id || null,
//       model_code || null,
//       stage_id || null,
//       operation_id || null,
//       Number(limit),
//     ]);

//     const rows = result.rows;

//     if (!rows.length) {
//       return res.status(404).json({
//         message: "No records found for selected model/stage/operation",
//       });
//     }

//     const groups = {};

//     for (const row of rows) {
//       const attempts = row.value_payload?.attempts || [];

//       if (attempts.length) {
//         const finalAttempt = attempts[attempts.length - 1];
//         const bolts = finalAttempt?.bolts || {};

//         for (const boltKey of Object.keys(bolts)) {
//           const boltData = bolts[boltKey];
//           const torque = Number(boltData?.torque);

//           if (Number.isNaN(torque)) continue;

//           const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

//           if (!groups[key]) {
//             groups[key] = {
//               group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
//               program_no: row.program_no,
//               program_name: row.program_name,
//               tool_code: row.tool_code,
//               tool_type: row.tool_type,
//               bolt_no: boltKey,
//               lsl: Number(row.lsl),
//               usl: Number(row.usl),
//               records: [],
//             };
//           }

//           groups[key].records.push({
//             result_id: row.result_id,
//             event_ts: row.event_ts,
//             vin_no: row.vin_no,
//             torque,
//             angle: boltData.angle ?? null,
//             bolt_status: boltData.status ?? null,
//             result: row.result,
//           });
//         }
//       } else {
//         const torque = Number(row.value_payload?.torque);
//         const boltKey = String(row.value_payload?.bolt_no || "1");

//         if (Number.isNaN(torque)) continue;

//         const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

//         if (!groups[key]) {
//           groups[key] = {
//             group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
//             program_no: row.program_no,
//             program_name: row.program_name,
//             tool_code: row.tool_code,
//             tool_type: row.tool_type,
//             bolt_no: boltKey,
//             lsl: Number(row.lsl),
//             usl: Number(row.usl),
//             records: [],
//           };
//         }

//         groups[key].records.push({
//           result_id: row.result_id,
//           event_ts: row.event_ts,
//           vin_no: row.vin_no,
//           torque,
//           angle: row.value_payload?.angle ?? null,
//           bolt_status: row.result,
//           result: row.result,
//         });
//       }
//     }

//     const calculations = Object.values(groups).map((item) => {
//       const torqueValues = item.records.map((x) => x.torque);

//       if (torqueValues.length < 2) {
//         return {
//           ...item,
//           calculation: {
//             count: torqueValues.length,
//             mean: null,
//             sd: null,
//             cp: null,
//             cpk: null,
//             message: "Minimum 2 torque records required",
//           },
//         };
//       }

//       const mean = calculateMean(torqueValues);
//       const sd = calculateSampleSD(torqueValues, mean);

//       if (sd <= 0) {
//         return {
//           ...item,
//           calculation: {
//             count: torqueValues.length,
//             mean: round(mean),
//             sd: round(sd),
//             cp: null,
//             cpk: null,
//             message: "Cp/Cpk cannot be calculated because SD is zero",
//           },
//         };
//       }

//       const cp = calculateCp(item.usl, item.lsl, sd);
//       const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

//       return {
//         ...item,
//         calculation: {
//           count: torqueValues.length,
//           mean: round(mean),
//           sd: round(sd),
//           cp: round(cp),
//           cpk: round(cpk),
//           formula: {
//             mean: "sum(torque values) / count",
//             sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
//             cp: "(USL - LSL) / (6 * SD)",
//             cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
//           },
//         },
//       };
//     });

//     return res.json({
//       success: true,
//       filter: {
//         route_step_id: route_step_id || null,
//         model_code: model_code || null,
//         stage_id: stage_id || null,
//         operation_id: operation_id || null,
//         limit: Number(limit),
//       },
//       count: calculations.length,
//       data: calculations,
//     });
//   } catch (error) {
//     console.error("Cp/Cpk calculation error:", error);
//     res.status(500).json({
//       message: "Error calculating Cp/Cpk",
//       error: error.message,
//     });
//   }
// };


// exports.getAllToolCpCpk = async (req, res) => {
//   try {
//     const { limit = 300 } = req.query;

//    const query = `
//   WITH latest_spec AS (
//     SELECT DISTINCT ON (pr.tool_id)
//       pr.tool_id,
//       pr.lsl,
//       pr.usl
//     FROM public.t_process_result pr
//     WHERE pr.tool_id IS NOT NULL
//       AND pr.lsl IS NOT NULL
//       AND pr.usl IS NOT NULL
//       AND pr.value_payload IS NOT NULL
//       AND pr.vin_no IS NOT NULL
//     ORDER BY pr.tool_id, pr.result_id DESC
//   ),

//   ranked_records AS (
//     SELECT
//       pr.*,
//       ROW_NUMBER() OVER (
//         PARTITION BY pr.tool_id
//         ORDER BY pr.result_id DESC
//       ) AS rn,

//       t.tool_code,
//       t.tool_type

//     FROM public.t_process_result pr
//     INNER JOIN latest_spec ls
//       ON ls.tool_id = pr.tool_id
//      AND ls.lsl = pr.lsl
//      AND ls.usl = pr.usl
//     LEFT JOIN public.m_tool t
//       ON pr.tool_id = t.tool_id
//     WHERE pr.tool_id IS NOT NULL
//       AND pr.lsl IS NOT NULL
//       AND pr.usl IS NOT NULL
//       AND pr.value_payload IS NOT NULL
//       AND pr.vin_no IS NOT NULL
//   )

//   SELECT *
//   FROM ranked_records
//   WHERE rn <= $1
//   ORDER BY tool_code, result_id ASC
// `;

//     const result = await db.query(query, [Number(limit)]);
//     const rows = result.rows || [];

//     if (!rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "No tool records found for Cp/Cpk calculation",
//       });
//     }

//     const groups = {};

//     for (const row of rows) {
//       const key = String(row.tool_id);

//       if (!groups[key]) {
//         groups[key] = {
//           tool_id: row.tool_id,
//           tool_code: row.tool_code,
//           tool_type: row.tool_type,

//           lsl: Number(row.lsl),
//           usl: Number(row.usl),

//           values: [],
//         };
//       }

//       const attempts = row.value_payload?.attempts || [];

//       if (attempts.length) {
//         const finalAttempt = attempts[attempts.length - 1];
//         const bolts = finalAttempt?.bolts || {};

//         for (const boltKey of Object.keys(bolts)) {
//           const boltData = bolts[boltKey];
//           const torque = Number(boltData?.torque);

//           if (!Number.isNaN(torque)) {
//             groups[key].values.push(torque);
//           }
//         }
//       } else {
//         const torque = Number(row.value_payload?.torque);

//         if (!Number.isNaN(torque)) {
//           groups[key].values.push(torque);
//         }
//       }
//     }

//     const calculations = Object.values(groups).map((item) => {
//       const values = item.values.filter((x) => !Number.isNaN(Number(x)));
//       const recordCount = values.length;

//       const baseResponse = {
//         tool_id: item.tool_id,
//         tool_code: item.tool_code,
//         tool_type: item.tool_type,
//         lsl: item.lsl,
//         usl: item.usl,
//         record_count: recordCount,
//       };

//       if (recordCount < 2) {
//         return {
//           ...baseResponse,
//           calculation: {
//             count: recordCount,
//             mean: null,
//             sd: null,
//             cp: null,
//             cpk: null,
//             status: "In Process",
//             message: "Minimum 2 torque records required",
//           },
//         };
//       }

//       const mean = calculateMean(values);
//       const sd = calculateSampleSD(values, mean);

//       if (!sd || sd <= 0) {
//         return {
//           ...baseResponse,
//           calculation: {
//             count: recordCount,
//             mean: round(mean),
//             sd: round(sd),
//             cp: null,
//             cpk: null,
//             status: "In Process",
//             message: "Cp/Cpk cannot be calculated because SD is zero",
//           },
//         };
//       }

//       const cp = calculateCp(item.usl, item.lsl, sd);
//       const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

//       return {
//         ...baseResponse,
//         calculation: {
//           count: recordCount,
//           mean: round(mean),
//           sd: round(sd),
//           cp: round(cp),
//           cpk: round(cpk),
//           status: Number(cpk) >= 1.33 ? "OK" : "Not OK",
//           formula: {
//             mean: "sum(torque values) / count",
//             sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
//             cp: "(USL - LSL) / (6 * SD)",
//             cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
//           },
//         },
//       };
//     });

//     return res.json({
//       success: true,
//       filter: {
//         limit_per_tool: Number(limit),
//       },
//       tool_count: calculations.length,
//       data: calculations,
//     });
//   } catch (error) {
//     console.error("All Tool Cp/Cpk calculation error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error calculating all tool Cp/Cpk",
//       error: error.message,
//     });
//   }
// };




const db = require("../db");

function calculateMean(values) {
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
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return Number(Number(value).toFixed(digits));
}

function buildGroup(latest, boltKey, lsl, usl) {
  return {
    model_code: latest.model_code,
    model_name: latest.model_name,
    route_version: latest.route_version,
    route_step_id: latest.route_step_id,
    seq_no: latest.seq_no,

    stage_id: latest.stage_id,
    stage_no: latest.stage_no,
    stage_code: latest.stage_code,
    stage_name: latest.stage_name,
    stage_type: latest.stage_type,

    operation_id: latest.operation_id,
    operation_name: latest.operation_name,

    tool_code: latest.tool_code,
    tool_type: latest.tool_type,
    program_no: latest.program_no,
    program_name: latest.program_name,

    bolt_no: boltKey,
    lsl,
    usl,
  };
}

exports.getCpCpk = async (req, res) => {
  try {
    const {
      route_step_id,
      model_code,
      stage_id,
      operation_id,
      limit = 300,
    } = req.query;

    if (!route_step_id && (!model_code || !stage_id || !operation_id)) {
      return res.status(400).json({
        message:
          "Either route_step_id OR model_code, stage_id and operation_id are required",
      });
    }

    const query = `
      WITH filtered_records AS (
        SELECT
          pr.*,
          rs.seq_no,
          rs.stage_id,
          rs.operation_id,
          r.route_id,
          r.route_version,
          mm.model_id,
          mm.model_code,
          mm.model_name,
          s.stage_no,
          s.stage_code,
          s.stage_name,
          s.stage_type,
          op.operation_name,
          t.tool_code,
          t.tool_type,
          prog.program_name
        FROM public.t_process_result pr
        JOIN public.m_route_step rs ON pr.route_step_id = rs.route_step_id
        JOIN public.m_route r ON rs.route_id = r.route_id
        JOIN public.m_model mm ON r.model_id = mm.model_id
        LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
        LEFT JOIN public.m_operation op ON rs.operation_id = op.operation_id
        LEFT JOIN public.m_tool t ON pr.tool_id = t.tool_id
        LEFT JOIN public.m_tool_program prog
          ON pr.program_no = prog.program_no
         AND pr.tool_id = prog.tool_id
        WHERE pr.vin_no IS NOT NULL
          AND pr.lsl IS NOT NULL
          AND pr.usl IS NOT NULL
          AND pr.value_payload IS NOT NULL

          AND (
            ($1::uuid IS NOT NULL AND pr.route_step_id = $1::uuid)
            OR
            (
              $1::uuid IS NULL
              AND mm.model_code = $2
              AND rs.stage_id = $3::uuid
              AND rs.operation_id = $4::uuid
            )
          )

        ORDER BY pr.result_id DESC
        LIMIT $5
      )
      SELECT *
      FROM filtered_records
      ORDER BY result_id ASC
    `;

    const result = await db.query(query, [
      route_step_id || null,
      model_code || null,
      stage_id || null,
      operation_id || null,
      Number(limit),
    ]);

    const rows = result.rows;

    if (!rows.length) {
      return res.status(404).json({
        message: "No records found for selected model/stage/operation",
      });
    }

    const groups = {};

    for (const row of rows) {
      const attempts = row.value_payload?.attempts || [];

      if (attempts.length) {
        const finalAttempt = attempts[attempts.length - 1];
        const bolts = finalAttempt?.bolts || {};

        for (const boltKey of Object.keys(bolts)) {
          const boltData = bolts[boltKey];
          const torque = Number(boltData?.torque);

          if (Number.isNaN(torque)) continue;

          const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

          if (!groups[key]) {
            groups[key] = {
              group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
              program_no: row.program_no,
              program_name: row.program_name,
              tool_code: row.tool_code,
              tool_type: row.tool_type,
              bolt_no: boltKey,
              lsl: Number(row.lsl),
              usl: Number(row.usl),
              records: [],
            };
          }

          groups[key].records.push({
            result_id: row.result_id,
            event_ts: row.event_ts,
            vin_no: row.vin_no,
            torque,
            angle: boltData.angle ?? null,
            bolt_status: boltData.status ?? null,
            result: row.result,
          });
        }
      } else {
        const torque = Number(row.value_payload?.torque);
        const boltKey = String(row.value_payload?.bolt_no || "1");

        if (Number.isNaN(torque)) continue;

        const key = `${row.program_no}_${row.tool_code}_${boltKey}`;

        if (!groups[key]) {
          groups[key] = {
            group: buildGroup(row, boltKey, Number(row.lsl), Number(row.usl)),
            program_no: row.program_no,
            program_name: row.program_name,
            tool_code: row.tool_code,
            tool_type: row.tool_type,
            bolt_no: boltKey,
            lsl: Number(row.lsl),
            usl: Number(row.usl),
            records: [],
          };
        }

        groups[key].records.push({
          result_id: row.result_id,
          event_ts: row.event_ts,
          vin_no: row.vin_no,
          torque,
          angle: row.value_payload?.angle ?? null,
          bolt_status: row.result,
          result: row.result,
        });
      }
    }

    const calculations = Object.values(groups).map((item) => {
      const torqueValues = item.records.map((x) => x.torque);

      if (torqueValues.length < 2) {
        return {
          ...item,
          calculation: {
            count: torqueValues.length,
            mean: null,
            sd: null,
            cp: null,
            cpk: null,
            message: "Minimum 2 torque records required",
          },
        };
      }

      const mean = calculateMean(torqueValues);
      const sd = calculateSampleSD(torqueValues, mean);

      if (sd <= 0) {
        return {
          ...item,
          calculation: {
            count: torqueValues.length,
            mean: round(mean),
            sd: round(sd),
            cp: null,
            cpk: null,
            message: "Cp/Cpk cannot be calculated because SD is zero",
          },
        };
      }

      const cp = calculateCp(item.usl, item.lsl, sd);
      const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

      return {
        ...item,
        calculation: {
          count: torqueValues.length,
          mean: round(mean),
          sd: round(sd),
          cp: round(cp),
          cpk: round(cpk),
          formula: {
            mean: "sum(torque values) / count",
            sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
            cp: "(USL - LSL) / (6 * SD)",
            cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
          },
        },
      };
    });

    return res.json({
      success: true,
      filter: {
        route_step_id: route_step_id || null,
        model_code: model_code || null,
        stage_id: stage_id || null,
        operation_id: operation_id || null,
        limit: Number(limit),
      },
      count: calculations.length,
      data: calculations,
    });
  } catch (error) {
    console.error("Cp/Cpk calculation error:", error);
    res.status(500).json({
      message: "Error calculating Cp/Cpk",
      error: error.message,
    });
  }
};


exports.getAllToolCpCpk = async (req, res) => {
  try {
    const { limit = 300 } = req.query;

   const query = `
  WITH latest_spec AS (
    SELECT DISTINCT ON (pr.tool_id)
      pr.tool_id,
      pr.lsl,
      pr.usl
    FROM public.t_process_result pr
    WHERE pr.tool_id IS NOT NULL
      AND pr.lsl IS NOT NULL
      AND pr.usl IS NOT NULL
      AND pr.value_payload IS NOT NULL
      AND pr.vin_no IS NOT NULL
    ORDER BY pr.tool_id, pr.result_id DESC
  ),

  ranked_records AS (
    SELECT
      pr.*,
      ROW_NUMBER() OVER (
        PARTITION BY pr.tool_id
        ORDER BY pr.result_id DESC
      ) AS rn,

      t.tool_code,
      t.tool_type

    FROM public.t_process_result pr
    INNER JOIN latest_spec ls
      ON ls.tool_id = pr.tool_id
     AND ls.lsl = pr.lsl
     AND ls.usl = pr.usl
    LEFT JOIN public.m_tool t
      ON pr.tool_id = t.tool_id
    WHERE pr.tool_id IS NOT NULL
      AND pr.lsl IS NOT NULL
      AND pr.usl IS NOT NULL
      AND pr.value_payload IS NOT NULL
      AND pr.vin_no IS NOT NULL
  )

  SELECT *
  FROM ranked_records
  WHERE rn <= $1
  ORDER BY tool_code, result_id ASC
`;

    const result = await db.query(query, [Number(limit)]);
    const rows = result.rows || [];

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "No tool records found for Cp/Cpk calculation",
      });
    }

    const groups = {};

    for (const row of rows) {
      const key = String(row.tool_id);

      if (!groups[key]) {
        groups[key] = {
          tool_id: row.tool_id,
          tool_code: row.tool_code,
          tool_type: row.tool_type,

          lsl: Number(row.lsl),
          usl: Number(row.usl),

          values: [],
        };
      }

      const attempts = row.value_payload?.attempts || [];

      if (attempts.length) {
        const finalAttempt = attempts[attempts.length - 1];
        const bolts = finalAttempt?.bolts || {};

        for (const boltKey of Object.keys(bolts)) {
          const boltData = bolts[boltKey];
          const torque = Number(boltData?.torque);

          if (!Number.isNaN(torque)) {
            groups[key].values.push(torque);
          }
        }
      } else {
        const torque = Number(row.value_payload?.torque);

        if (!Number.isNaN(torque)) {
          groups[key].values.push(torque);
        }
      }
    }

    const calculations = Object.values(groups).map((item) => {
      const values = item.values.filter((x) => !Number.isNaN(Number(x)));
      const recordCount = values.length;

      const baseResponse = {
        tool_id: item.tool_id,
        tool_code: item.tool_code,
        tool_type: item.tool_type,
        lsl: item.lsl,
        usl: item.usl,
        record_count: recordCount,
      };

      if (recordCount < 2) {
        return {
          ...baseResponse,
          calculation: {
            count: recordCount,
            mean: null,
            sd: null,
            cp: null,
            cpk: null,
            status: "In Process",
            message: "Minimum 2 torque records required",
          },
        };
      }

      const mean = calculateMean(values);
      const sd = calculateSampleSD(values, mean);

      if (!sd || sd <= 0) {
        return {
          ...baseResponse,
          calculation: {
            count: recordCount,
            mean: round(mean),
            sd: round(sd),
            cp: null,
            cpk: null,
            status: "In Process",
            message: "Cp/Cpk cannot be calculated because SD is zero",
          },
        };
      }

      const cp = calculateCp(item.usl, item.lsl, sd);
      const cpk = calculateCpk(item.usl, item.lsl, mean, sd);

      return {
        ...baseResponse,
        calculation: {
          count: recordCount,
          mean: round(mean),
          sd: round(sd),
          cp: round(cp),
          cpk: round(cpk),
          status: Number(cpk) >= 1.33 ? "OK" : "Not OK",
          formula: {
            mean: "sum(torque values) / count",
            sd: "sqrt(sum((torque - mean)^2) / (n - 1))",
            cp: "(USL - LSL) / (6 * SD)",
            cpk: "min((USL - Mean) / (3 * SD), (Mean - LSL) / (3 * SD))",
          },
        },
      };
    });

    return res.json({
      success: true,
      filter: {
        limit_per_tool: Number(limit),
      },
      tool_count: calculations.length,
      data: calculations,
    });
  } catch (error) {
    console.error("All Tool Cp/Cpk calculation error:", error);
    res.status(500).json({
      success: false,
      message: "Error calculating all tool Cp/Cpk",
      error: error.message,
    });
  }
};
