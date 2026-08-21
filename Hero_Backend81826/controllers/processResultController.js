
// const db = require("../db");

// /* ===============================
//    GET ALL PROCESS RESULTS
// ================================ */
// exports.getAllProcessResults = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT result_id, event_ts,
//              unit_id, route_step_id,
//              tool_id, program_no,
//              result, value_payload,
//              lsl, usl, vin_no,
//              line_status,
//              created_at
//       FROM public.t_process_result
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
  
//     res.status(500).json({ message: "Error fetching process results" });
//   }
// };


// /* ===============================
//    GET PROCESS RESULT BY ID
// ================================ */
// exports.getProcessResultById = async (req, res) => {
//   try {
//     const { result_id } = req.params;

//     const result = await db.query(
//       `SELECT result_id, event_ts,
//               unit_id, route_step_id,
//               tool_id, program_no,
//               result, value_payload,
//               lsl, usl, vin_no,
//               line_status,
//               created_at
//        FROM public.t_process_result
//        WHERE result_id = $1`,
//       [result_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Process result not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
  
//     res.status(500).json({ message: "Error fetching process result" });
//   }
// };



// /* ===============================
//    DELETE PROCESS RESULT
// ================================ */
// exports.deleteProcessResult = async (req, res) => {
//   try {
//     const { result_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.t_process_result
//        WHERE result_id = $1
//        RETURNING *`,
//       [result_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Process result not found" });
//     }

//     res.json({ message: "Process result deleted successfully" });

//   } catch (error) {
   
//     res.status(500).json({ message: "Error deleting process result" });
//   }
// };


// exports.getProcessResultswithjoins = async (req, res) => {
//   try {

//     const result = await db.query(`
//       SELECT
//         pr.result_id,
//         pr.event_ts,
//         pr.vin_no,
//         pr.program_no,
//         pr.result,
//         pr.value_payload,
//         pr.lsl,
//         pr.usl,
//         pr.line_status,
//         pr.created_at,

//         u.serial_no,

//         p.plant_code,
//         p.plant_name,

//         l.line_code,
//         l.line_name,

//         m.model_code,
//         m.model_name,

//         r.route_version,

//         rs.seq_no,

//         t.tool_code,
//         t.tool_type,

//         tp.program_name

//       FROM public.t_process_result pr

//       LEFT JOIN public.t_unit u
//         ON pr.unit_id = u.unit_id

//       LEFT JOIN public.m_plant p
//         ON u.plant_id = p.plant_id

//       LEFT JOIN public.m_line l
//         ON u.line_id = l.line_id

//       LEFT JOIN public.m_model m
//         ON u.model_id = m.model_id

//       LEFT JOIN public.m_route r
//         ON u.route_id = r.route_id

//       LEFT JOIN public.m_route_step rs
//         ON pr.route_step_id = rs.route_step_id

//       LEFT JOIN public.m_tool t
//         ON pr.tool_id = t.tool_id

//       LEFT JOIN public.m_tool_program tp
//         ON tp.tool_id = t.tool_id
//         AND tp.program_no = pr.program_no

//       ORDER BY pr.created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
   
//     res.status(500).json({
//       message: "Error fetching process results"
//     });
//   }
// };

// /* ===============================================================
//    GET PROCESS RESULTS (FILTERED) — NOW PAGINATED
//    Query params: page (default 1), pageSize (default 50, max 500)
// =================================================================== */
// exports.getProcessResultsFilter = async (req, res) => {
//   try {
//     const {
//       vin_no,
//       model_code,
//       startDate,
//       endDate,
//       shift_no,
//       stage_id,
//       stage_name,
//       stage_no,
//       page,
//       pageSize,
//     } = req.query;

//     // ---- Pagination params (validated / clamped) ----
//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
//     const offset = (pageNum - 1) * pageSizeNum;

//     // ---- Shared SELECT / JOIN body (used by both count & data queries) ----
//     const fromAndJoins = `
//       FROM public.t_process_result pr

//       LEFT JOIN public.t_unit u
//         ON pr.unit_id = u.unit_id

//       LEFT JOIN public.m_model m
//         ON u.model_id = m.model_id

//       LEFT JOIN public.m_plant p
//         ON u.plant_id = p.plant_id

//       LEFT JOIN public.m_line l
//         ON u.line_id = l.line_id

//       LEFT JOIN public.m_route r
//         ON u.route_id = r.route_id

//       LEFT JOIN public.m_route_step rs
//         ON pr.route_step_id = rs.route_step_id

//       LEFT JOIN public.m_stage s
//         ON rs.stage_id = s.stage_id

//       LEFT JOIN public.m_tool t
//         ON pr.tool_id = t.tool_id

//       LEFT JOIN public.m_shift_master sm
//         ON pr.shift_no = sm.shift_no

//       LEFT JOIN LATERAL (
//         SELECT program_name
//         FROM public.m_tool_program
//         WHERE tool_id = t.tool_id
//           AND program_no = pr.program_no
//         LIMIT 1
//       ) tp ON true

//       WHERE 1=1
//     `;

//     const params = [];
//     let paramIndex = 1;
//     let whereClause = "";

//     /* ===== VIN FILTER ===== */
//     if (vin_no) {
//       whereClause += ` AND pr.vin_no ILIKE $${paramIndex}`;
//       params.push(`%${vin_no}%`);
//       paramIndex++;
//     }

//     /* ===== MODEL FILTER ===== */
//     if (model_code) {
//       whereClause += ` AND m.model_code = $${paramIndex}`;
//       params.push(model_code);
//       paramIndex++;
//     }

//     /* ===== SHIFT FILTER ===== */
//     if (shift_no) {
//       whereClause += ` AND pr.shift_no = $${paramIndex}`;
//       params.push(shift_no);
//       paramIndex++;
//     }

//     /* ===== STAGE ID FILTER ===== */
//     if (stage_id) {
//       whereClause += ` AND s.stage_id = $${paramIndex}`;
//       params.push(stage_id);
//       paramIndex++;
//     }

//     /* ===== STAGE NAME FILTER ===== */
//     if (stage_name) {
//       whereClause += ` AND s.stage_name = $${paramIndex}`;
//       params.push(stage_name);
//       paramIndex++;
//     }

//     /* ===== STAGE NO FILTER ===== */
//     if (stage_no) {
//       whereClause += ` AND s.stage_no = $${paramIndex}`;
//       params.push(stage_no);
//       paramIndex++;
//     }

//     /* ===== DATE FILTER ===== */
//     if (startDate && endDate) {
//       whereClause += ` AND pr.event_ts BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
//       params.push(startDate, endDate);
//       paramIndex += 2;
//     }

//     // ---- 1) COUNT query (same filters, no joins needed beyond what filters use) ----
//     const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
//     const countResult = await db.query(countQuery, params);
//     const totalCount = parseInt(countResult.rows[0].total, 10);

//     // ---- 2) DATA query (adds SELECT list + ORDER BY + LIMIT/OFFSET) ----
//     const dataQuery = `
//       SELECT
//         pr.result_id,
//         pr.event_ts,
//         pr.program_no,
//         pr.result,
//         pr.value_payload,
//         pr.lsl,
//         pr.usl,
//         pr.vin_no,
//         pr.line_status,
//         pr.created_at,

//         pr.shift_no,
//         sm.shift_name,

//         u.serial_no,

//         p.plant_code,
//         p.plant_name,

//         l.line_code,
//         l.line_name,

//         m.model_code,
//         m.model_name,

//         r.route_version,

//         rs.route_step_id,
//         rs.seq_no,

//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,

//         t.tool_code,
//         t.tool_type,

//         tp.program_name

//       ${fromAndJoins}
//       ${whereClause}
//       ORDER BY pr.created_at DESC
//       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
//     `;

//     const dataParams = [...params, pageSizeNum, offset];
//     const result = await db.query(dataQuery, dataParams);

//     res.json({
//       data: result.rows,
//       pagination: {
//         page: pageNum,
//         pageSize: pageSizeNum,
//         totalCount,
//         totalPages: Math.ceil(totalCount / pageSizeNum),
//       },
//     });
//   } catch (error) {
    

//     res.status(500).json({
//       message: "Error fetching process results",
//       error: error.message,
//     });
//   }
// };

// /* ===============================================================
//    GET PROCESS RESULTS BY LINE — NOW PAGINATED
//    Query params: page (default 1), pageSize (default 50, max 500)
//    NOTE: the old `limit` query param is still honored for backward
//    compatibility, but prefer page/pageSize going forward.
// =================================================================== */
// exports.getProcessResultsByLine = async (req, res) => {
//   try {
//     const { lineType } = req.params;

//     const {
//       vin_no,
//       model_code,
//       startDate,
//       endDate,
//       shift_no,
//       stage_id,
//       stage_name,
//       stage_no,
//       result,
//       line_status,
//       page,
//       pageSize,
//     } = req.query;

//     if (!lineType) {
//       return res.status(400).json({
//         success: false,
//         message: "lineType is required. Use engine or frame.",
//       });
//     }

//     const cleanLineType = String(lineType).trim().toLowerCase();

//     // ---- Pagination params (validated / clamped) ----
//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
//     const offset = (pageNum - 1) * pageSizeNum;

//     // ---- Shared FROM/JOIN body used by both COUNT and DATA queries ----
//     const fromAndJoins = `
//       FROM public.t_process_result pr

//       LEFT JOIN public.t_unit u
//         ON pr.unit_id = u.unit_id

//       LEFT JOIN public.m_model m
//         ON u.model_id = m.model_id

//       LEFT JOIN public.m_plant p
//         ON u.plant_id = p.plant_id

//       LEFT JOIN public.m_route r
//         ON u.route_id = r.route_id

//       LEFT JOIN public.m_route_step rs
//         ON pr.route_step_id = rs.route_step_id

//       LEFT JOIN public.m_stage s
//         ON rs.stage_id = s.stage_id

//       LEFT JOIN public.m_line l
//         ON l.line_id = COALESCE(u.line_id, s.line_id)

//       LEFT JOIN public.m_tool t
//         ON pr.tool_id = t.tool_id

//       LEFT JOIN public.m_shift_master sm
//         ON pr.shift_no = sm.shift_no

//       LEFT JOIN LATERAL (
//         SELECT program_name
//         FROM public.m_tool_program
//         WHERE tool_id = t.tool_id
//           AND program_no = pr.program_no
//         LIMIT 1
//       ) tp ON true

//       WHERE 1=1
//     `;

//     const params = [];
//     let paramIndex = 1;
//     let whereClause = "";

//     if (cleanLineType === "engine") {
//       whereClause += `
//         AND (
//           l.line_name ILIKE $${paramIndex}
//           OR l.line_code ILIKE $${paramIndex + 1}
//           OR pr.value_payload->>'line_type' ILIKE $${paramIndex + 2}
//           OR pr.value_payload->'rework_attempts'->0->>'line_type' ILIKE $${paramIndex + 3}
//         )
//       `;
//       params.push("%engine%", "%041%", "%engine%", "%engine%");
//       paramIndex += 4;
//     } else if (cleanLineType === "frame") {
//       whereClause += `
//         AND (
//           l.line_name ILIKE $${paramIndex}
//           OR l.line_name ILIKE $${paramIndex + 1}
//           OR l.line_code ILIKE $${paramIndex + 2}
//           OR pr.value_payload->>'line_type' ILIKE $${paramIndex + 3}
//           OR pr.value_payload->'rework_attempts'->0->>'line_type' ILIKE $${paramIndex + 4}
//         )
//       `;
//       params.push("%frame%", "%vin%", "%042%", "%frame%", "%frame%");
//       paramIndex += 5;
//     } else {
//       whereClause += `
//         AND (
//           CAST(l.line_id AS TEXT) = $${paramIndex}
//           OR l.line_code ILIKE $${paramIndex + 1}
//           OR l.line_name ILIKE $${paramIndex + 2}
//         )
//       `;
//       params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
//       paramIndex += 3;
//     }

//     if (vin_no) {
//       whereClause += ` AND pr.vin_no ILIKE $${paramIndex}`;
//       params.push(`%${vin_no}%`);
//       paramIndex++;
//     }

//     if (model_code) {
//       whereClause += ` AND m.model_code = $${paramIndex}`;
//       params.push(model_code);
//       paramIndex++;
//     }

//     if (shift_no) {
//       whereClause += ` AND pr.shift_no = $${paramIndex}`;
//       params.push(shift_no);
//       paramIndex++;
//     }

//     if (stage_id) {
//       whereClause += `
//         AND (
//           s.stage_id::text = $${paramIndex}
//           OR pr.value_payload->>'stage_id' = $${paramIndex}
//           OR pr.value_payload->'attempts'->0->>'stage_id' = $${paramIndex}
//           OR pr.value_payload->'rework_attempts'->0->>'stage_id' = $${paramIndex}
//         )
//       `;
//       params.push(stage_id);
//       paramIndex++;
//     }

//     if (stage_name) {
//       whereClause += `
//         AND (
//           s.stage_name ILIKE $${paramIndex}
//           OR pr.value_payload->>'stage_name' ILIKE $${paramIndex}
//           OR pr.value_payload->'rework_attempts'->0->>'stage_name' ILIKE $${paramIndex}
//           OR pr.value_payload->'last_rework_values'->0->>'program_name' ILIKE $${paramIndex}
//           OR pr.value_payload->'current_values'->0->>'program_name' ILIKE $${paramIndex}
//           OR pr.value_payload->'entered_values'->0->>'program_name' ILIKE $${paramIndex}
//         )
//       `;
//       params.push(`%${stage_name}%`);
//       paramIndex++;
//     }

//     if (stage_no) {
//       whereClause += `
//         AND (
//           s.stage_no = $${paramIndex}
//           OR NULLIF(pr.value_payload->>'stage_no', '')::int = $${paramIndex}
//           OR NULLIF(pr.value_payload->'attempts'->0->>'stage_no', '')::int = $${paramIndex}
//           OR NULLIF(pr.value_payload->'rework_attempts'->0->>'stage_no', '')::int = $${paramIndex}
//         )
//       `;
//       params.push(Number(stage_no));
//       paramIndex++;
//     }

//     if (result) {
//       whereClause += ` AND pr.result = $${paramIndex}`;
//       params.push(String(result).toUpperCase());
//       paramIndex++;
//     }

//     if (line_status) {
//       const cleanStatus = String(line_status).toUpperCase();

//       if (cleanStatus === "REWORK") {
//         whereClause += `
//           AND (
//             pr.line_status = 'REWORK'
//             OR pr.value_payload->>'remark' = 'REWORK'
//             OR pr.value_payload->>'rework' = 'true'
//             OR pr.value_payload->>'is_reworked' = 'true'
//             OR pr.value_payload ? 'rework_attempts'
//             OR pr.value_payload ? 'last_rework_values'
//           )
//         `;
//       } else {
//         whereClause += ` AND pr.line_status = $${paramIndex}`;
//         params.push(cleanStatus);
//         paramIndex++;
//       }
//     }

//     if (startDate && endDate) {
//       whereClause += `
//         AND COALESCE(
//           NULLIF(pr.value_payload->>'last_rework_at', '')::timestamptz,
//           NULLIF(pr.value_payload->>'reworked_at', '')::timestamptz,
//           NULLIF(pr.value_payload->>'saved_at', '')::timestamptz,
//           pr.event_ts,
//           pr.created_at
//         ) BETWEEN $${paramIndex} AND $${paramIndex + 1}
//       `;
//       params.push(startDate, endDate);
//       paramIndex += 2;
//     }

//     // ---- 1) COUNT query (same filters, no SELECT list / ORDER BY needed) ----
//     const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
//     const countResult = await db.query(countQuery, params);
//     const totalCount = parseInt(countResult.rows[0].total, 10);

//     // ---- 2) DATA query (full SELECT list + ORDER BY + LIMIT/OFFSET) ----
//     const dataQuery = `
//       SELECT
//         pr.result_id,
//         pr.event_ts,
//         pr.program_no,
//         pr.result,
//         pr.value_payload,
//         pr.lsl,
//         pr.usl,
//         pr.vin_no,
//         pr.line_status,
//         pr.shift_no,
//         pr.created_at,

//         sm.shift_name,

//         u.unit_id,
//         u.serial_no,

//         p.plant_code,
//         p.plant_name,

//         l.line_id,
//         l.line_code,
//         l.line_name,

//         m.model_id,
//         m.model_code,
//         m.model_name,

//         r.route_id,
//         r.route_version,

//         rs.route_step_id,
//         rs.seq_no,

//         COALESCE(
//           s.stage_id::text,
//           pr.value_payload->>'stage_id',
//           pr.value_payload->>'route_step_id'
//         ) AS stage_id,

//         COALESCE(
//           s.stage_no,
//           NULLIF(pr.value_payload->>'stage_no', '')::int,
//           NULLIF(pr.value_payload->'attempts'->0->>'stage_no', '')::int,
//           NULLIF(pr.value_payload->'rework_attempts'->0->>'stage_no', '')::int
//         ) AS stage_no,

//         COALESCE(
//           s.stage_code,
//           pr.value_payload->>'stage_code'
//         ) AS stage_code,

//         COALESCE(
//           s.stage_name,
//           pr.value_payload->>'stage_name',
//           pr.value_payload->'rework_attempts'->0->>'stage_name'
//         ) AS stage_name,

//         COALESCE(
//           s.stage_type::text,
//           pr.value_payload->>'stage_type',
//           pr.value_payload->>'process_type',
//           pr.value_payload->'attempts'->0->>'process_type',
//           pr.value_payload->'rework_attempts'->0->>'process_type'
//         ) AS stage_type,

//         t.tool_id,
//         COALESCE(
//           t.tool_code,
//           pr.value_payload->'last_rework_values'->0->>'tool_code',
//           pr.value_payload->'current_values'->0->>'tool_code',
//           pr.value_payload->'entered_values'->0->>'tool_code',
//           pr.value_payload->'rework_attempts'->0->'new_values'->0->>'tool_code'
//         ) AS tool_code,

//         COALESCE(
//           t.tool_type::text,
//           pr.value_payload->'last_rework_values'->0->>'tool_type',
//           pr.value_payload->'current_values'->0->>'tool_type',
//           pr.value_payload->'entered_values'->0->>'tool_type',
//           pr.value_payload->'rework_attempts'->0->'new_values'->0->>'tool_type',
//           pr.value_payload->>'process_type'
//         ) AS tool_type,

//         COALESCE(
//           tp.program_name,
//           pr.value_payload->'last_rework_values'->0->>'program_name',
//           pr.value_payload->'current_values'->0->>'program_name',
//           pr.value_payload->'entered_values'->0->>'program_name',
//           pr.value_payload->'rework_attempts'->0->'new_values'->0->>'program_name',
//           pr.value_payload->'recipe_process'->0->>'program_name'
//         ) AS program_name,

//         COALESCE(
//           NULLIF(pr.value_payload->>'last_rework_at', '')::timestamptz,
//           NULLIF(pr.value_payload->>'reworked_at', '')::timestamptz,
//           NULLIF(pr.value_payload->>'saved_at', '')::timestamptz,
//           pr.event_ts,
//           pr.created_at
//         ) AS report_ts,

//         CASE
//           WHEN pr.line_status = 'REWORK'
//             OR pr.value_payload->>'rework' = 'true'
//             OR pr.value_payload->>'is_reworked' = 'true'
//             OR pr.value_payload ? 'rework_attempts'
//             OR pr.value_payload ? 'last_rework_values'
//           THEN true
//           ELSE false
//         END AS is_reworked

//       ${fromAndJoins}
//       ${whereClause}


//       ORDER BY
//   pr.created_at DESC NULLS LAST,
//   pr.event_ts DESC NULLS LAST
// LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
//     `;

//     const dataParams = [...params, pageSizeNum, offset];
//     const dbResult = await db.query(dataQuery, dataParams);

//     return res.json({
//       success: true,
//       line: cleanLineType,
//       data: dbResult.rows,
//       pagination: {
//         page: pageNum,
//         pageSize: pageSizeNum,
//         totalCount,
//         totalPages: Math.ceil(totalCount / pageSizeNum),
//       },
//     });
//   } catch (error) {
   

//     return res.status(500).json({
//       success: false,
//       message: "Error fetching line-wise process results",
//       error: error.message,
//     });
//   }
// };

// exports.createProcessResult = async (req, res) => {
//   try {
//     const {
//       event_ts,
//       unit_id,
//       route_step_id,
//       tool_id,
//       program_no,
//       result,
//       value_payload,
//       lsl,
//       usl,
//       vin_no,
//       line_status,
//       shift_no
//     } = req.body;

//     if (!unit_id || !route_step_id) {
//       return res.status(400).json({
//         message: "unit_id and route_step_id are required"
//       });
//     }

//     if (!vin_no) {
//       return res.status(400).json({
//         message: "vin_no (engine no) is required"
//       });
//     }

//     if (
//       !value_payload ||
//       (
//         !Array.isArray(value_payload.bolts) &&
//         value_payload.oil_level_value == null
//       )
//     ) {
//       return res.status(400).json({
//         message: "value_payload must contain bolts array or oil_level_value"
//       });
//     }

//     const incomingBolts = Array.isArray(value_payload.bolts)
//       ? value_payload.bolts
//       : [];

//     const attemptObject = {
//       ...(incomingBolts.length > 0 && { bolts: incomingBolts }),
//       ...(value_payload.oil_level_value != null && {
//         oil_level_value: value_payload.oil_level_value
//       }),
//       stage_no: value_payload.stage_no || null,
//       timestamp: value_payload.timestamp || new Date().toISOString(),
//       attempt_result: result || "UNKNOWN"
//     };

//     const existing = await db.query(
//       `
//       SELECT *
//       FROM public.t_process_result
//       WHERE vin_no = $1
//         AND route_step_id = $2
//       ORDER BY created_at DESC
//       LIMIT 1
//       `,
//       [vin_no, route_step_id]
//     );

//     if (existing.rows.length > 0) {
//       const oldRow = existing.rows[0];
//       const oldPayload = oldRow.value_payload || {};

//       const oldBolts = Array.isArray(oldPayload.bolts) ? oldPayload.bolts : [];

//       // merge by bolt_no
//       const boltMap = new Map();

//       for (const bolt of oldBolts) {
//         if (bolt && bolt.bolt_no != null) {
//           boltMap.set(String(bolt.bolt_no), bolt);
//         }
//       }

//       for (const bolt of incomingBolts) {
//         if (bolt && bolt.bolt_no != null) {
//           // overwrite same bolt_no with latest value
//           boltMap.set(String(bolt.bolt_no), bolt);
//         } else {
//           // if no bolt_no, append using random unique key
//           boltMap.set(`extra_${Date.now()}_${Math.random()}`, bolt);
//         }
//       }

//       const mergedBolts = Array.from(boltMap.values());

//       const finalPayload = {
//         ...oldPayload,
//         stage_no: value_payload.stage_no || oldPayload.stage_no || null,
//         timestamp: value_payload.timestamp || new Date().toISOString(),
//         bolts: mergedBolts,
//         oil_level_value:
//           value_payload.oil_level_value != null
//             ? value_payload.oil_level_value
//             : oldPayload.oil_level_value || null
//       };

//       const finalResult =
//         oldRow.result === "NOK" ? "NOK" : (result || oldRow.result || "OK");

//       const updated = await db.query(
//         `
//         UPDATE public.t_process_result
//         SET
//           event_ts = $1,
//           unit_id = $2,
//           tool_id = COALESCE($3, tool_id),
//           program_no = COALESCE($4, program_no),
//           result = $5,
//           value_payload = jsonb_set(
//             jsonb_set(
//               COALESCE($6::jsonb, '{}'::jsonb),
//               '{attempts}',
//               COALESCE(COALESCE(value_payload, '{}'::jsonb)->'attempts', '[]'::jsonb) || $7::jsonb,
//               true
//             ),
//             '{bolts}',
//             $8::jsonb,
//             true
//           ),
//           lsl = COALESCE($9, lsl),
//           usl = COALESCE($10, usl),
//           line_status = COALESCE($11, line_status),
//           shift_no = COALESCE($12, shift_no)
//         WHERE result_id = $13
//         RETURNING *;
//         `,
//         [
//           event_ts || new Date(),
//           unit_id,
//           tool_id || null,
//           program_no || null,
//           finalResult,
//           JSON.stringify(finalPayload),
//           JSON.stringify([attemptObject]),
//           JSON.stringify(mergedBolts),
//           lsl || null,
//           usl || null,
//           line_status || "INTERLOCK",
//           shift_no || null,
//           oldRow.result_id
//         ]
//       );

//       return res.status(200).json({
//         message: "Process result updated successfully",
//         data: updated.rows[0]
//       });
//     }

//     const structuredPayload = {
//       stage_no: value_payload.stage_no || null,
//       timestamp: value_payload.timestamp || new Date().toISOString(),
//       bolts: incomingBolts,
//       ...(value_payload.oil_level_value != null && {
//         oil_level_value: value_payload.oil_level_value
//       }),
//       attempts: [attemptObject]
//     };

//     const inserted = await db.query(
//       `
//       INSERT INTO public.t_process_result
//       (
//         event_ts,
//         unit_id,
//         route_step_id,
//         tool_id,
//         program_no,
//         result,
//         value_payload,
//         lsl,
//         usl,
//         vin_no,
//         line_status,
//         shift_no
//       )
//       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12)
//       RETURNING *;
//       `,
//       [
//         event_ts || new Date(),
//         unit_id,
//         route_step_id,
//         tool_id || null,
//         program_no || null,
//         result || "OK",
//         JSON.stringify(structuredPayload),
//         lsl || null,
//         usl || null,
//         vin_no,
//         line_status || "INTERLOCK",
//         shift_no || null
//       ]
//     );

//     return res.status(201).json({
//       message: "Process result inserted successfully",
//       data: inserted.rows[0]
//     });

//   } catch (error) {
    
//     return res.status(500).json({
//       message: "Error creating process result",
//       error: error.message
//     });
//   }
// };



// exports.updateProcessResult = async (req, res) => {
//   try {

//     const { result_id } = req.params;
//     const { result, value_payload, line_status } = req.body;

//     /* ================= VALIDATION ================= */

//     if (!result || !value_payload || (!value_payload.bolts && !value_payload.oil_level_value)) {
//       return res.status(400).json({
//         message: "value_payload must contain bolts or oil_level_value"
//       });
//     }

//     /* ================= FETCH EXISTING ROW ================= */

//     const existing = await db.query(
//       `SELECT * FROM public.t_process_result
//        WHERE result_id = $1`,
//       [result_id]
//     );

//     if (existing.rows.length === 0) {
//       return res.status(404).json({
//         message: "Process result not found"
//       });
//     }

//     const row = existing.rows[0];

//     /* ================= BUILD ATTEMPT OBJECT ================= */

//     const attemptObject = {
//       ...(value_payload.bolts && { bolts: value_payload.bolts }),
//       ...(value_payload.oil_level_value && { oil_level_value: value_payload.oil_level_value }),
//       stage_no: value_payload.stage_no,
//       timestamp: value_payload.timestamp,
//       attempt_result: result
//     };

//     /* ================= FINAL RESULT RULE ================= */

//     const finalResult =
//       row.result === "NOK" ? "NOK" : result;

//     /* ================= APPEND ATTEMPT ================= */

//     const updated = await db.query(
//       `
//       UPDATE public.t_process_result
//       SET
//         value_payload = jsonb_set(
//           COALESCE(value_payload, '{}'::jsonb),
//           '{attempts}',
//           COALESCE(value_payload->'attempts', '[]'::jsonb)
//           || $1::jsonb,
//           true
//         ),
//         result = $2,
//         line_status = COALESCE($4, line_status)
//       WHERE result_id = $3
//       RETURNING *;
//       `,
//       [
//         JSON.stringify([attemptObject]),
//         finalResult,
//         result_id,
//         line_status
//       ]
//     );

//     res.json({
//       message: "Attempt appended successfully",
//       data: updated.rows[0]
//     });

//   } catch (error) {
  
//     res.status(500).json({
//       message: "Error updating process result"
//     });
//   }
// };



// exports.getStagesByLine = async (req, res) => {
//   try {
//     const { lineType } = req.params;

//     if (!lineType) {
//       return res.status(400).json({
//         success: false,
//         message: "lineType is required",
//       });
//     }

//     const cleanLineType = String(lineType).trim().toLowerCase();

//     let query = `
//       SELECT
//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         l.line_id,
//         l.line_code,
//         l.line_name
//       FROM public.m_stage s
//       LEFT JOIN public.m_line l
//         ON s.line_id = l.line_id
//       WHERE 1=1
//     `;

//     const params = [];
//     let paramIndex = 1;

//     if (cleanLineType === "engine") {
//       query += `
//         AND (
//           l.line_name ILIKE $${paramIndex}
//           OR l.line_code ILIKE $${paramIndex + 1}
//         )
//       `;
//       params.push("%engine%", "%041%");
//       paramIndex += 2;
//     } else if (cleanLineType === "frame") {
//       query += `
//         AND (
//           l.line_name ILIKE $${paramIndex}
//           OR l.line_name ILIKE $${paramIndex + 1}
//           OR l.line_code ILIKE $${paramIndex + 2}
//         )
//       `;
//       params.push("%frame%", "%vin%", "%042%");
//       paramIndex += 3;
//     } else {
//       query += `
//         AND (
//           CAST(l.line_id AS TEXT) = $${paramIndex}
//           OR l.line_code ILIKE $${paramIndex + 1}
//           OR l.line_name ILIKE $${paramIndex + 2}
//         )
//       `;
//       params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
//       paramIndex += 3;
//     }

//     query += `
//   AND UPPER(COALESCE(s.stage_type::text, '')) IN ('TIGHTENING', 'LEAK_TEST', 'OIL_FILL')
//   AND COALESCE(s.stage_name, '') NOT ILIKE '%unreserved%'
//   AND COALESCE(s.stage_code, '') NOT ILIKE '%unreserved%'
//   AND COALESCE(s.stage_type::text, '') NOT ILIKE '%unreserved%'
// `;

//     query += `
//       ORDER BY s.stage_no ASC, s.stage_name ASC
//     `;

//     const result = await db.query(query, params);

//     return res.json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
  
//     return res.status(500).json({
//       success: false,
//       message: "Error fetching stages by line",
//       error: error.message,
//     });
//   }
// };







//       // ORDER BY
//       //   COALESCE(
//       //     NULLIF(pr.value_payload->>'last_rework_at', '')::timestamptz,
//       //     NULLIF(pr.value_payload->>'reworked_at', '')::timestamptz,
//       //     NULLIF(pr.value_payload->>'saved_at', '')::timestamptz,
//       //     pr.event_ts,
//       //     pr.created_at
//       //   ) DESC
//       // LIMIT $${paramIndex} OFFSET $${paramIndex + 1}








// code with pagination + export all functionality

const db = require("../db");

/* ===============================
   GET ALL PROCESS RESULTS
================================ */
exports.getAllProcessResults = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT result_id, event_ts,
             unit_id, route_step_id,
             tool_id, program_no,
             result, value_payload,
             lsl, usl, vin_no,
             line_status,
             created_at
      FROM public.t_process_result
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
  
    res.status(500).json({ message: "Error fetching process results" });
  }
};


/* ===============================
   GET PROCESS RESULT BY ID
================================ */
exports.getProcessResultById = async (req, res) => {
  try {
    const { result_id } = req.params;

    const result = await db.query(
      `SELECT result_id, event_ts,
              unit_id, route_step_id,
              tool_id, program_no,
              result, value_payload,
              lsl, usl, vin_no,
              line_status,
              created_at
       FROM public.t_process_result
       WHERE result_id = $1`,
      [result_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Process result not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
  
    res.status(500).json({ message: "Error fetching process result" });
  }
};



/* ===============================
   DELETE PROCESS RESULT
================================ */
exports.deleteProcessResult = async (req, res) => {
  try {
    const { result_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.t_process_result
       WHERE result_id = $1
       RETURNING *`,
      [result_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Process result not found" });
    }

    res.json({ message: "Process result deleted successfully" });

  } catch (error) {
   
    res.status(500).json({ message: "Error deleting process result" });
  }
};


exports.getProcessResultswithjoins = async (req, res) => {
  try {

    const result = await db.query(`
      SELECT
        pr.result_id,
        pr.event_ts,
        pr.vin_no,
        pr.program_no,
        pr.result,
        pr.value_payload,
        pr.lsl,
        pr.usl,
        pr.line_status,
        pr.created_at,

        u.serial_no,

        p.plant_code,
        p.plant_name,

        l.line_code,
        l.line_name,

        m.model_code,
        m.model_name,

        r.route_version,

        rs.seq_no,

        t.tool_code,
        t.tool_type,

        tp.program_name

      FROM public.t_process_result pr

      LEFT JOIN public.t_unit u
        ON pr.unit_id = u.unit_id

      LEFT JOIN public.m_plant p
        ON u.plant_id = p.plant_id

      LEFT JOIN public.m_line l
        ON u.line_id = l.line_id

      LEFT JOIN public.m_model m
        ON u.model_id = m.model_id

      LEFT JOIN public.m_route r
        ON u.route_id = r.route_id

      LEFT JOIN public.m_route_step rs
        ON pr.route_step_id = rs.route_step_id

      LEFT JOIN public.m_tool t
        ON pr.tool_id = t.tool_id

      LEFT JOIN public.m_tool_program tp
        ON tp.tool_id = t.tool_id
        AND tp.program_no = pr.program_no

      ORDER BY pr.created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
   
    res.status(500).json({
      message: "Error fetching process results"
    });
  }
};

/* ===============================================================
   GET PROCESS RESULTS (FILTERED) — NOW PAGINATED
   Query params: page (default 1), pageSize (default 50, max 500)
=================================================================== */
exports.getProcessResultsFilter = async (req, res) => {
  try {
    const {
      vin_no,
      model_code,
      startDate,
      endDate,
      shift_no,
      stage_id,
      stage_name,
      stage_no,
      page,
      pageSize,
    } = req.query;

    // ---- Pagination params (validated / clamped) ----
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
    const offset = (pageNum - 1) * pageSizeNum;

    // ---- Shared SELECT / JOIN body (used by both count & data queries) ----
    const fromAndJoins = `
      FROM public.t_process_result pr

      LEFT JOIN public.t_unit u
        ON pr.unit_id = u.unit_id

      LEFT JOIN public.m_model m
        ON u.model_id = m.model_id

      LEFT JOIN public.m_plant p
        ON u.plant_id = p.plant_id

      LEFT JOIN public.m_line l
        ON u.line_id = l.line_id

      LEFT JOIN public.m_route r
        ON u.route_id = r.route_id

      LEFT JOIN public.m_route_step rs
        ON pr.route_step_id = rs.route_step_id

      LEFT JOIN public.m_stage s
        ON rs.stage_id = s.stage_id

      LEFT JOIN public.m_tool t
        ON pr.tool_id = t.tool_id

      LEFT JOIN public.m_shift_master sm
        ON pr.shift_no = sm.shift_no

      LEFT JOIN LATERAL (
        SELECT program_name
        FROM public.m_tool_program
        WHERE tool_id = t.tool_id
          AND program_no = pr.program_no
        LIMIT 1
      ) tp ON true

      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;
    let whereClause = "";

    /* ===== VIN FILTER ===== */
    if (vin_no) {
      whereClause += ` AND pr.vin_no ILIKE $${paramIndex}`;
      params.push(`%${vin_no}%`);
      paramIndex++;
    }

    /* ===== MODEL FILTER ===== */
    if (model_code) {
      whereClause += ` AND m.model_code = $${paramIndex}`;
      params.push(model_code);
      paramIndex++;
    }

    /* ===== SHIFT FILTER ===== */
    if (shift_no) {
      whereClause += ` AND pr.shift_no = $${paramIndex}`;
      params.push(shift_no);
      paramIndex++;
    }

    /* ===== STAGE ID FILTER ===== */
    if (stage_id) {
      whereClause += ` AND s.stage_id = $${paramIndex}`;
      params.push(stage_id);
      paramIndex++;
    }

    /* ===== STAGE NAME FILTER ===== */
    if (stage_name) {
      whereClause += ` AND s.stage_name = $${paramIndex}`;
      params.push(stage_name);
      paramIndex++;
    }

    /* ===== STAGE NO FILTER ===== */
    if (stage_no) {
      whereClause += ` AND s.stage_no = $${paramIndex}`;
      params.push(stage_no);
      paramIndex++;
    }

    /* ===== DATE FILTER ===== */
    if (startDate && endDate) {
      whereClause += ` AND pr.event_ts BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
      params.push(startDate, endDate);
      paramIndex += 2;
    }

    // ---- 1) COUNT query (same filters, no joins needed beyond what filters use) ----
    const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (adds SELECT list + ORDER BY + LIMIT/OFFSET) ----
    const dataQuery = `
      SELECT
        pr.result_id,
        pr.event_ts,
        pr.program_no,
        pr.result,
        pr.value_payload,
        pr.lsl,
        pr.usl,
        pr.vin_no,
        pr.line_status,
        pr.created_at,

        pr.shift_no,
        sm.shift_name,

        u.serial_no,

        p.plant_code,
        p.plant_name,

        l.line_code,
        l.line_name,

        m.model_code,
        m.model_name,

        r.route_version,

        rs.route_step_id,
        rs.seq_no,

        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,

        t.tool_code,
        t.tool_type,

        tp.program_name

      ${fromAndJoins}
      ${whereClause}
      ORDER BY pr.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    const dataParams = [...params, pageSizeNum, offset];
    const result = await db.query(dataQuery, dataParams);

    res.json({
      data: result.rows,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSizeNum),
      },
    });
  } catch (error) {
    

    res.status(500).json({
      message: "Error fetching process results",
      error: error.message,
    });
  }
};

/* ===============================================================
   GET PROCESS RESULTS BY LINE — NOW PAGINATED
   Query params: page (default 1), pageSize (default 50, max 500)
   NOTE: the old `limit` query param is still honored for backward
   compatibility, but prefer page/pageSize going forward.
=================================================================== */
exports.getProcessResultsByLine = async (req, res) => {
  try {
    const { lineType } = req.params;

  const {
  vin_no,
  model_code,
  startDate,
  endDate,
  shift_no,
  stage_id,
  stage_name,
  stage_no,
  result,
  line_status,
  page,
  pageSize,
  exportAll,
} = req.query;

    if (!lineType) {
      return res.status(400).json({
        success: false,
        message: "lineType is required. Use engine or frame.",
      });
    }

    const cleanLineType = String(lineType).trim().toLowerCase();

    const isExportAll =
  String(exportAll).toLowerCase() === "true";

    // ---- Pagination params (validated / clamped) ----
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
    const offset = (pageNum - 1) * pageSizeNum;

    // ---- Shared FROM/JOIN body used by both COUNT and DATA queries ----
    const fromAndJoins = `
      FROM public.t_process_result pr

      LEFT JOIN public.t_unit u
        ON pr.unit_id = u.unit_id

      LEFT JOIN public.m_model m
        ON u.model_id = m.model_id

      LEFT JOIN public.m_plant p
        ON u.plant_id = p.plant_id

      LEFT JOIN public.m_route r
        ON u.route_id = r.route_id

      LEFT JOIN public.m_route_step rs
        ON pr.route_step_id = rs.route_step_id

      LEFT JOIN public.m_stage s
        ON rs.stage_id = s.stage_id

      LEFT JOIN public.m_line l
        ON l.line_id = COALESCE(u.line_id, s.line_id)

      LEFT JOIN public.m_tool t
        ON pr.tool_id = t.tool_id

      LEFT JOIN public.m_shift_master sm
        ON pr.shift_no = sm.shift_no

      LEFT JOIN LATERAL (
        SELECT program_name
        FROM public.m_tool_program
        WHERE tool_id = t.tool_id
          AND program_no = pr.program_no
        LIMIT 1
      ) tp ON true

      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;
    let whereClause = "";

    if (cleanLineType === "engine") {
      whereClause += `
        AND (
          l.line_name ILIKE $${paramIndex}
          OR l.line_code ILIKE $${paramIndex + 1}
          OR pr.value_payload->>'line_type' ILIKE $${paramIndex + 2}
          OR pr.value_payload->'rework_attempts'->0->>'line_type' ILIKE $${paramIndex + 3}
        )
      `;
      params.push("%engine%", "%041%", "%engine%", "%engine%");
      paramIndex += 4;
    } else if (cleanLineType === "frame") {
      whereClause += `
        AND (
          l.line_name ILIKE $${paramIndex}
          OR l.line_name ILIKE $${paramIndex + 1}
          OR l.line_code ILIKE $${paramIndex + 2}
          OR pr.value_payload->>'line_type' ILIKE $${paramIndex + 3}
          OR pr.value_payload->'rework_attempts'->0->>'line_type' ILIKE $${paramIndex + 4}
        )
      `;
      params.push("%frame%", "%vin%", "%042%", "%frame%", "%frame%");
      paramIndex += 5;
    } else {
      whereClause += `
        AND (
          CAST(l.line_id AS TEXT) = $${paramIndex}
          OR l.line_code ILIKE $${paramIndex + 1}
          OR l.line_name ILIKE $${paramIndex + 2}
        )
      `;
      params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
      paramIndex += 3;
    }

    if (vin_no) {
      whereClause += ` AND pr.vin_no ILIKE $${paramIndex}`;
      params.push(`%${vin_no}%`);
      paramIndex++;
    }

    if (model_code) {
      whereClause += ` AND m.model_code = $${paramIndex}`;
      params.push(model_code);
      paramIndex++;
    }

    if (shift_no) {
      whereClause += ` AND pr.shift_no = $${paramIndex}`;
      params.push(shift_no);
      paramIndex++;
    }

    if (stage_id) {
      whereClause += `
        AND (
          s.stage_id::text = $${paramIndex}
          OR pr.value_payload->>'stage_id' = $${paramIndex}
          OR pr.value_payload->'attempts'->0->>'stage_id' = $${paramIndex}
          OR pr.value_payload->'rework_attempts'->0->>'stage_id' = $${paramIndex}
        )
      `;
      params.push(stage_id);
      paramIndex++;
    }

    if (stage_name) {
      whereClause += `
        AND (
          s.stage_name ILIKE $${paramIndex}
          OR pr.value_payload->>'stage_name' ILIKE $${paramIndex}
          OR pr.value_payload->'rework_attempts'->0->>'stage_name' ILIKE $${paramIndex}
          OR pr.value_payload->'last_rework_values'->0->>'program_name' ILIKE $${paramIndex}
          OR pr.value_payload->'current_values'->0->>'program_name' ILIKE $${paramIndex}
          OR pr.value_payload->'entered_values'->0->>'program_name' ILIKE $${paramIndex}
        )
      `;
      params.push(`%${stage_name}%`);
      paramIndex++;
    }

    if (stage_no) {
      whereClause += `
        AND (
          s.stage_no = $${paramIndex}
          OR NULLIF(pr.value_payload->>'stage_no', '')::int = $${paramIndex}
          OR NULLIF(pr.value_payload->'attempts'->0->>'stage_no', '')::int = $${paramIndex}
          OR NULLIF(pr.value_payload->'rework_attempts'->0->>'stage_no', '')::int = $${paramIndex}
        )
      `;
      params.push(Number(stage_no));
      paramIndex++;
    }

    if (result) {
      whereClause += ` AND pr.result = $${paramIndex}`;
      params.push(String(result).toUpperCase());
      paramIndex++;
    }

    if (line_status) {
      const cleanStatus = String(line_status).toUpperCase();

      if (cleanStatus === "REWORK") {
        whereClause += `
          AND (
            pr.line_status = 'REWORK'
            OR pr.value_payload->>'remark' = 'REWORK'
            OR pr.value_payload->>'rework' = 'true'
            OR pr.value_payload->>'is_reworked' = 'true'
            OR pr.value_payload ? 'rework_attempts'
            OR pr.value_payload ? 'last_rework_values'
          )
        `;
      } else {
        whereClause += ` AND pr.line_status = $${paramIndex}`;
        params.push(cleanStatus);
        paramIndex++;
      }
    }

    if (startDate && endDate) {
      whereClause += `
        AND COALESCE(
          NULLIF(pr.value_payload->>'last_rework_at', '')::timestamptz,
          NULLIF(pr.value_payload->>'reworked_at', '')::timestamptz,
          NULLIF(pr.value_payload->>'saved_at', '')::timestamptz,
          pr.event_ts,
          pr.created_at
        ) BETWEEN $${paramIndex} AND $${paramIndex + 1}
      `;
      params.push(startDate, endDate);
      paramIndex += 2;
    }

    // ---- 1) COUNT query (same filters, no SELECT list / ORDER BY needed) ----
    const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (full SELECT list + ORDER BY + LIMIT/OFFSET) ----
let dataQuery = `
  SELECT
    pr.result_id,
    pr.event_ts,
    pr.program_no,
    pr.result,
    pr.value_payload,
    pr.lsl,
    pr.usl,
    pr.vin_no,
    pr.line_status,
    pr.shift_no,
    pr.created_at,

    sm.shift_name,

    u.unit_id,
    u.serial_no,

    p.plant_code,
    p.plant_name,

    l.line_id,
    l.line_code,
    l.line_name,

    m.model_id,
    m.model_code,
    m.model_name,

    r.route_id,
    r.route_version,

    rs.route_step_id,
    rs.seq_no,

    COALESCE(
      s.stage_id::text,
      pr.value_payload->>'stage_id',
      pr.value_payload->>'route_step_id'
    ) AS stage_id,

    COALESCE(
      s.stage_no,
      NULLIF(
        pr.value_payload->>'stage_no',
        ''
      )::int,
      NULLIF(
        pr.value_payload->'attempts'->0->>'stage_no',
        ''
      )::int,
      NULLIF(
        pr.value_payload->'rework_attempts'->0->>'stage_no',
        ''
      )::int
    ) AS stage_no,

    COALESCE(
      s.stage_code,
      pr.value_payload->>'stage_code'
    ) AS stage_code,

    COALESCE(
      s.stage_name,
      pr.value_payload->>'stage_name',
      pr.value_payload->'rework_attempts'->0->>'stage_name'
    ) AS stage_name,

    COALESCE(
      s.stage_type::text,
      pr.value_payload->>'stage_type',
      pr.value_payload->>'process_type',
      pr.value_payload->'attempts'->0->>'process_type',
      pr.value_payload->'rework_attempts'->0->>'process_type'
    ) AS stage_type,

    t.tool_id,

    COALESCE(
      t.tool_code,
      pr.value_payload->'last_rework_values'->0->>'tool_code',
      pr.value_payload->'current_values'->0->>'tool_code',
      pr.value_payload->'entered_values'->0->>'tool_code',
      pr.value_payload->'rework_attempts'->0->'new_values'->0->>'tool_code'
    ) AS tool_code,

    COALESCE(
      t.tool_type::text,
      pr.value_payload->'last_rework_values'->0->>'tool_type',
      pr.value_payload->'current_values'->0->>'tool_type',
      pr.value_payload->'entered_values'->0->>'tool_type',
      pr.value_payload->'rework_attempts'->0->'new_values'->0->>'tool_type',
      pr.value_payload->>'process_type'
    ) AS tool_type,

    COALESCE(
      tp.program_name,
      pr.value_payload->'last_rework_values'->0->>'program_name',
      pr.value_payload->'current_values'->0->>'program_name',
      pr.value_payload->'entered_values'->0->>'program_name',
      pr.value_payload->'rework_attempts'->0->'new_values'->0->>'program_name',
      pr.value_payload->'recipe_process'->0->>'program_name'
    ) AS program_name,

    COALESCE(
      NULLIF(
        pr.value_payload->>'last_rework_at',
        ''
      )::timestamptz,
      NULLIF(
        pr.value_payload->>'reworked_at',
        ''
      )::timestamptz,
      NULLIF(
        pr.value_payload->>'saved_at',
        ''
      )::timestamptz,
      pr.event_ts,
      pr.created_at
    ) AS report_ts,

    CASE
      WHEN pr.line_status = 'REWORK'
        OR pr.value_payload->>'rework' = 'true'
        OR pr.value_payload->>'is_reworked' = 'true'
        OR pr.value_payload ? 'rework_attempts'
        OR pr.value_payload ? 'last_rework_values'
      THEN true
      ELSE false
    END AS is_reworked

  ${fromAndJoins}
  ${whereClause}

  ORDER BY
    pr.created_at DESC NULLS LAST,
    pr.event_ts DESC NULLS LAST
`;

let dataParams = [...params];

/*
=========================================
NORMAL SCREEN -> PAGINATION
EXPORT -> NO PAGINATION
=========================================
*/
if (!isExportAll) {
  dataQuery += `
    LIMIT $${paramIndex}
    OFFSET $${paramIndex + 1}
  `;

  dataParams.push(
    pageSizeNum,
    offset
  );
}

const dbResult =
  await db.query(
    dataQuery,
    dataParams
  );

  
    return res.json({
      success: true,
      line: cleanLineType,
      data: dbResult.rows,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSizeNum),
      },
    });
  } catch (error) {
   

    return res.status(500).json({
      success: false,
      message: "Error fetching line-wise process results",
      error: error.message,
    });
  }
};

exports.createProcessResult = async (req, res) => {
  try {
    const {
      event_ts,
      unit_id,
      route_step_id,
      tool_id,
      program_no,
      result,
      value_payload,
      lsl,
      usl,
      vin_no,
      line_status,
      shift_no
    } = req.body;

    if (!unit_id || !route_step_id) {
      return res.status(400).json({
        message: "unit_id and route_step_id are required"
      });
    }

    if (!vin_no) {
      return res.status(400).json({
        message: "vin_no (engine no) is required"
      });
    }

    if (
      !value_payload ||
      (
        !Array.isArray(value_payload.bolts) &&
        value_payload.oil_level_value == null
      )
    ) {
      return res.status(400).json({
        message: "value_payload must contain bolts array or oil_level_value"
      });
    }

    const incomingBolts = Array.isArray(value_payload.bolts)
      ? value_payload.bolts
      : [];

    const attemptObject = {
      ...(incomingBolts.length > 0 && { bolts: incomingBolts }),
      ...(value_payload.oil_level_value != null && {
        oil_level_value: value_payload.oil_level_value
      }),
      stage_no: value_payload.stage_no || null,
      timestamp: value_payload.timestamp || new Date().toISOString(),
      attempt_result: result || "UNKNOWN"
    };

    const existing = await db.query(
      `
      SELECT *
      FROM public.t_process_result
      WHERE vin_no = $1
        AND route_step_id = $2
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [vin_no, route_step_id]
    );

    if (existing.rows.length > 0) {
      const oldRow = existing.rows[0];
      const oldPayload = oldRow.value_payload || {};

      const oldBolts = Array.isArray(oldPayload.bolts) ? oldPayload.bolts : [];

      // merge by bolt_no
      const boltMap = new Map();

      for (const bolt of oldBolts) {
        if (bolt && bolt.bolt_no != null) {
          boltMap.set(String(bolt.bolt_no), bolt);
        }
      }

      for (const bolt of incomingBolts) {
        if (bolt && bolt.bolt_no != null) {
          // overwrite same bolt_no with latest value
          boltMap.set(String(bolt.bolt_no), bolt);
        } else {
          // if no bolt_no, append using random unique key
          boltMap.set(`extra_${Date.now()}_${Math.random()}`, bolt);
        }
      }

      const mergedBolts = Array.from(boltMap.values());

      const finalPayload = {
        ...oldPayload,
        stage_no: value_payload.stage_no || oldPayload.stage_no || null,
        timestamp: value_payload.timestamp || new Date().toISOString(),
        bolts: mergedBolts,
        oil_level_value:
          value_payload.oil_level_value != null
            ? value_payload.oil_level_value
            : oldPayload.oil_level_value || null
      };

      const finalResult =
        oldRow.result === "NOK" ? "NOK" : (result || oldRow.result || "OK");

      const updated = await db.query(
        `
        UPDATE public.t_process_result
        SET
          event_ts = $1,
          unit_id = $2,
          tool_id = COALESCE($3, tool_id),
          program_no = COALESCE($4, program_no),
          result = $5,
          value_payload = jsonb_set(
            jsonb_set(
              COALESCE($6::jsonb, '{}'::jsonb),
              '{attempts}',
              COALESCE(COALESCE(value_payload, '{}'::jsonb)->'attempts', '[]'::jsonb) || $7::jsonb,
              true
            ),
            '{bolts}',
            $8::jsonb,
            true
          ),
          lsl = COALESCE($9, lsl),
          usl = COALESCE($10, usl),
          line_status = COALESCE($11, line_status),
          shift_no = COALESCE($12, shift_no)
        WHERE result_id = $13
        RETURNING *;
        `,
        [
          event_ts || new Date(),
          unit_id,
          tool_id || null,
          program_no || null,
          finalResult,
          JSON.stringify(finalPayload),
          JSON.stringify([attemptObject]),
          JSON.stringify(mergedBolts),
          lsl || null,
          usl || null,
          line_status || "INTERLOCK",
          shift_no || null,
          oldRow.result_id
        ]
      );

      return res.status(200).json({
        message: "Process result updated successfully",
        data: updated.rows[0]
      });
    }

    const structuredPayload = {
      stage_no: value_payload.stage_no || null,
      timestamp: value_payload.timestamp || new Date().toISOString(),
      bolts: incomingBolts,
      ...(value_payload.oil_level_value != null && {
        oil_level_value: value_payload.oil_level_value
      }),
      attempts: [attemptObject]
    };

    const inserted = await db.query(
      `
      INSERT INTO public.t_process_result
      (
        event_ts,
        unit_id,
        route_step_id,
        tool_id,
        program_no,
        result,
        value_payload,
        lsl,
        usl,
        vin_no,
        line_status,
        shift_no
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12)
      RETURNING *;
      `,
      [
        event_ts || new Date(),
        unit_id,
        route_step_id,
        tool_id || null,
        program_no || null,
        result || "OK",
        JSON.stringify(structuredPayload),
        lsl || null,
        usl || null,
        vin_no,
        line_status || "INTERLOCK",
        shift_no || null
      ]
    );

    return res.status(201).json({
      message: "Process result inserted successfully",
      data: inserted.rows[0]
    });

  } catch (error) {
    
    return res.status(500).json({
      message: "Error creating process result",
      error: error.message
    });
  }
};



exports.updateProcessResult = async (req, res) => {
  try {

    const { result_id } = req.params;
    const { result, value_payload, line_status } = req.body;

    /* ================= VALIDATION ================= */

    if (!result || !value_payload || (!value_payload.bolts && !value_payload.oil_level_value)) {
      return res.status(400).json({
        message: "value_payload must contain bolts or oil_level_value"
      });
    }

    /* ================= FETCH EXISTING ROW ================= */

    const existing = await db.query(
      `SELECT * FROM public.t_process_result
       WHERE result_id = $1`,
      [result_id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: "Process result not found"
      });
    }

    const row = existing.rows[0];

    /* ================= BUILD ATTEMPT OBJECT ================= */

    const attemptObject = {
      ...(value_payload.bolts && { bolts: value_payload.bolts }),
      ...(value_payload.oil_level_value && { oil_level_value: value_payload.oil_level_value }),
      stage_no: value_payload.stage_no,
      timestamp: value_payload.timestamp,
      attempt_result: result
    };

    /* ================= FINAL RESULT RULE ================= */

    const finalResult =
      row.result === "NOK" ? "NOK" : result;

    /* ================= APPEND ATTEMPT ================= */

    const updated = await db.query(
      `
      UPDATE public.t_process_result
      SET
        value_payload = jsonb_set(
          COALESCE(value_payload, '{}'::jsonb),
          '{attempts}',
          COALESCE(value_payload->'attempts', '[]'::jsonb)
          || $1::jsonb,
          true
        ),
        result = $2,
        line_status = COALESCE($4, line_status)
      WHERE result_id = $3
      RETURNING *;
      `,
      [
        JSON.stringify([attemptObject]),
        finalResult,
        result_id,
        line_status
      ]
    );

    res.json({
      message: "Attempt appended successfully",
      data: updated.rows[0]
    });

  } catch (error) {
  
    res.status(500).json({
      message: "Error updating process result"
    });
  }
};



exports.getStagesByLine = async (req, res) => {
  try {
    const { lineType } = req.params;

    if (!lineType) {
      return res.status(400).json({
        success: false,
        message: "lineType is required",
      });
    }

    const cleanLineType = String(lineType).trim().toLowerCase();

    let query = `
      SELECT
        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        l.line_id,
        l.line_code,
        l.line_name
      FROM public.m_stage s
      LEFT JOIN public.m_line l
        ON s.line_id = l.line_id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (cleanLineType === "engine") {
      query += `
        AND (
          l.line_name ILIKE $${paramIndex}
          OR l.line_code ILIKE $${paramIndex + 1}
        )
      `;
      params.push("%engine%", "%041%");
      paramIndex += 2;
    } else if (cleanLineType === "frame") {
      query += `
        AND (
          l.line_name ILIKE $${paramIndex}
          OR l.line_name ILIKE $${paramIndex + 1}
          OR l.line_code ILIKE $${paramIndex + 2}
        )
      `;
      params.push("%frame%", "%vin%", "%042%");
      paramIndex += 3;
    } else {
      query += `
        AND (
          CAST(l.line_id AS TEXT) = $${paramIndex}
          OR l.line_code ILIKE $${paramIndex + 1}
          OR l.line_name ILIKE $${paramIndex + 2}
        )
      `;
      params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
      paramIndex += 3;
    }

    query += `
  AND UPPER(COALESCE(s.stage_type::text, '')) IN ('TIGHTENING', 'LEAK_TEST', 'OIL_FILL')
  AND COALESCE(s.stage_name, '') NOT ILIKE '%unreserved%'
  AND COALESCE(s.stage_code, '') NOT ILIKE '%unreserved%'
  AND COALESCE(s.stage_type::text, '') NOT ILIKE '%unreserved%'
`;

    query += `
      ORDER BY s.stage_no ASC, s.stage_name ASC
    `;

    const result = await db.query(query, params);

    return res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
  
    return res.status(500).json({
      success: false,
      message: "Error fetching stages by line",
      error: error.message,
    });
  }
};


