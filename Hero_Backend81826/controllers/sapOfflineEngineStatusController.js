
// const pool = require("../db");

// const TABLE_NAME = "public.t_sap_offline_engine_status";
// const STAGE_INDEX_TABLE = "public.t_stage_engine_index";
// const DEFAULT_STAGE_CODE = "180";

// /* =====================================================
//    COMMON HELPERS
// ===================================================== */

// const parseBool = (value) => {
//   if (value === undefined || value === null || value === "") {
//     return null;
//   }

//   if (value === true || value === "true" || value === "1") {
//     return true;
//   }

//   if (value === false || value === "false" || value === "0") {
//     return false;
//   }

//   return null;
// };

// const buildFilters = (query, startIndex = 1) => {
//   const conditions = [];
//   const values = [];

//   let index = startIndex;

//   conditions.push(`sap_offline_checked = true`);

//   const {
//     engine_no,
//     model_code,
//     line_code,
//     overall_status,
//     sap_api_status,
//     fromDate,
//     toDate,
//     api_hit,
//   } = query;

//   if (engine_no) {
//     conditions.push(`engine_no ILIKE $${index}`);
//     values.push(`%${engine_no}%`);
//     index++;
//   }

//   if (model_code) {
//     conditions.push(`model_code ILIKE $${index}`);
//     values.push(`%${model_code}%`);
//     index++;
//   }

//   if (line_code) {
//     conditions.push(`line_code ILIKE $${index}`);
//     values.push(`%${line_code}%`);
//     index++;
//   }

//   if (overall_status) {
//     conditions.push(`overall_status = $${index}`);
//     values.push(String(overall_status).toUpperCase());
//     index++;
//   }

//   if (sap_api_status) {
//     conditions.push(`sap_api_status ILIKE $${index}`);
//     values.push(`%${sap_api_status}%`);
//     index++;
//   }

//   if (fromDate) {
//     conditions.push(`checked_at >= $${index}`);
//     values.push(fromDate);
//     index++;
//   }

//   if (toDate) {
//     conditions.push(`checked_at <= $${index}`);
//     values.push(toDate);
//     index++;
//   }

//   const apiHitBool = parseBool(api_hit);

//   if (apiHitBool !== null) {
//     conditions.push(`api_hit = $${index}`);
//     values.push(apiHitBool);
//     index++;
//   }

//   const whereClause = `WHERE ${conditions.join(" AND ")}`;

//   return {
//     whereClause,
//     values,
//     nextIndex: index,
//   };
// };

// const sleep = (ms) => {
//   return new Promise((resolve) => setTimeout(resolve, ms));
// };

// /* =====================================================
//    CURRENT STAGE HELPERS
// ===================================================== */

// const getCurrentEngineAtStage = async (
//   stageCode = DEFAULT_STAGE_CODE
// ) => {
//   const query = `
//     SELECT
//       stage_engine_id,
//       stage_id,
//       stage_code,
//       engine_no,
//       updated_at
//     FROM ${STAGE_INDEX_TABLE}
//     WHERE TRIM(stage_code) = TRIM($1)
//     LIMIT 1
//   `;

//   const result = await pool.query(query, [String(stageCode)]);

//   return result.rows[0] || null;
// };

// const getLatestSapStatusByEngine = async (engineNo) => {
//   const query = `
//     SELECT
//       sap_log_id,
//       engine_no,
//       engine_no AS vin,
//       model_code,
//       line_code,
//       sap_stage_no,
//       checked_at,
//       required_stage_count,
//       ok_stage_count,
//       nok_stage_count,
//       overall_status,
//       sap_offline_checked,
//       api_hit,
//       sap_api_status,
//       sap_api_response,
//       skip_reason,
//       stage_details,
//       created_at
//     FROM ${TABLE_NAME}
//     WHERE TRIM(engine_no) = TRIM($1)
//       AND sap_offline_checked = true
//     ORDER BY
//       checked_at DESC,
//       created_at DESC,
//       sap_log_id DESC
//     LIMIT 1
//   `;

//   const result = await pool.query(query, [engineNo]);

//   return result.rows[0] || null;
// };

// const buildStageSapResponse = (
//   stageRow,
//   sapRow,
//   stageCode = DEFAULT_STAGE_CODE
// ) => {
//   if (!stageRow) {
//     return {
//       success: true,
//       screen_status: "STAGE_NOT_FOUND",
//       display_status: "STAGE NOT FOUND",
//       display_message: `Stage ${stageCode} not found.`,
//       color: "warning",
//       stage_code: stageCode,
//       engine_no: null,
//       sap_sent_to_sap: false,
//       sap_send_status: "NOT SENT TO SAP",
//       sap: null,
//     };
//   }

//   if (!stageRow.engine_no) {
//     return {
//       success: true,
//       screen_status: "NO_ENGINE",
//       display_status: "NO ENGINE",
//       display_message: `No engine found at stage ${stageRow.stage_code}.`,
//       color: "secondary",
//       stage_code: stageRow.stage_code,
//       engine_no: null,
//       stage_updated_at: stageRow.updated_at,
//       sap_sent_to_sap: false,
//       sap_send_status: "NOT SENT TO SAP",
//       sap: null,
//     };
//   }

//   if (!sapRow) {
//     return {
//       success: true,
//       screen_status: "SAP_NOT_CHECKED",
//       display_status: "SAP NOT CHECKED",
//       display_message:
//         `Engine ${stageRow.engine_no} found at stage ` +
//         `${stageRow.stage_code}, but SAP offline status not found.`,
//       color: "warning",
//       stage_code: stageRow.stage_code,
//       engine_no: stageRow.engine_no,
//       vin: stageRow.engine_no,
//       stage_updated_at: stageRow.updated_at,
//       sap_sent_to_sap: false,
//       sap_send_status: "NOT SENT TO SAP",
//       sap: null,
//     };
//   }

//   const overallStatus = String(
//     sapRow.overall_status || ""
//   ).toUpperCase();

//   const isOk = overallStatus === "OK";
//   const isApiHit = sapRow.api_hit === true;

//   return {
//     success: true,

//     screen_status: isOk ? "SAP_OK" : "SAP_NOK",
//     display_status: isOk ? "SAP OK" : "SAP NOK",

//     display_message: isOk
//       ? `Engine ${stageRow.engine_no} all process stages are OK.`
//       : `Engine ${stageRow.engine_no} has one or more NOK / missing process stages.`,

//     color: isOk ? "success" : "danger",

//     stage_code: stageRow.stage_code,
//     engine_no: stageRow.engine_no,
//     vin: stageRow.engine_no,
//     stage_updated_at: stageRow.updated_at,

//     sap_sent_to_sap: isApiHit,
//     sap_send_status: isApiHit
//       ? "SENT TO SAP"
//       : "NOT SENT TO SAP",

//     sap: {
//       sap_log_id: sapRow.sap_log_id,
//       engine_no: sapRow.engine_no,
//       vin: sapRow.vin,
//       model_code: sapRow.model_code,
//       line_code: sapRow.line_code,
//       sap_stage_no: sapRow.sap_stage_no,
//       checked_at: sapRow.checked_at,

//       required_stage_count: Number(
//         sapRow.required_stage_count || 0
//       ),

//       ok_stage_count: Number(
//         sapRow.ok_stage_count || 0
//       ),

//       nok_stage_count: Number(
//         sapRow.nok_stage_count || 0
//       ),

//       overall_status: sapRow.overall_status,
//       sap_offline_checked: sapRow.sap_offline_checked,
//       api_hit: sapRow.api_hit,
//       sap_api_status: sapRow.sap_api_status,
//       sap_api_response: sapRow.sap_api_response,
//       skip_reason: sapRow.skip_reason,
//       stage_details: sapRow.stage_details,
//       created_at: sapRow.created_at,
//     },
//   };
// };

// /* =====================================================
//    GET ALL SAP OFFLINE ENGINE LOGS
// ===================================================== */

// // GET /api/sap-offline-engines
// const getSapOfflineEngineLogs = async (req, res) => {
//   try {
//     const page = Math.max(
//       parseInt(req.query.page || "1", 10),
//       1
//     );

//     const limit = Math.max(
//       parseInt(req.query.limit || "50", 10),
//       1
//     );

//     const offset = (page - 1) * limit;

//     const {
//       whereClause,
//       values,
//       nextIndex,
//     } = buildFilters(req.query);

//     const dataQuery = `
//       SELECT
//         sap_log_id,
//         engine_no,
//         engine_no AS vin,
//         model_code,
//         line_code,
//         sap_stage_no,
//         checked_at,
//         required_stage_count,
//         ok_stage_count,
//         nok_stage_count,
//         overall_status,
//         sap_offline_checked,
//         api_hit,
//         sap_api_status,
//         sap_api_response,
//         skip_reason,
//         stage_details,
//         created_at
//       FROM ${TABLE_NAME}
//       ${whereClause}
//       ORDER BY
//         checked_at DESC,
//         sap_log_id DESC
//       LIMIT $${nextIndex}
//       OFFSET $${nextIndex + 1}
//     `;

//     const countQuery = `
//       SELECT COUNT(*)::int AS total
//       FROM ${TABLE_NAME}
//       ${whereClause}
//     `;

//     const dataResult = await pool.query(
//       dataQuery,
//       [...values, limit, offset]
//     );

//     const countResult = await pool.query(
//       countQuery,
//       values
//     );

//     const total = countResult.rows[0]?.total || 0;

//     return res.status(200).json({
//       success: true,
//       message:
//         "SAP offline engine status logs fetched successfully",
//       page,
//       limit,
//       total,
//       totalPages: Math.ceil(total / limit),
//       data: dataResult.rows,
//     });
//   } catch (error) {
//     console.error(
//       "Error fetching SAP offline engine logs:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to fetch SAP offline engine status logs",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET LATEST RECORD OF EACH ENGINE
// ===================================================== */

// // GET /api/sap-offline-engines/latest
// const getLatestSapOfflineEngines = async (req, res) => {
//   try {
//     const page = Math.max(
//       parseInt(req.query.page || "1", 10),
//       1
//     );

//     const limit = Math.max(
//       parseInt(req.query.limit || "50", 10),
//       1
//     );

//     const offset = (page - 1) * limit;

//     const {
//       whereClause,
//       values,
//       nextIndex,
//     } = buildFilters(req.query);

//     const dataQuery = `
//       SELECT *
//       FROM (
//         SELECT DISTINCT ON (engine_no)
//           sap_log_id,
//           engine_no,
//           engine_no AS vin,
//           model_code,
//           line_code,
//           sap_stage_no,
//           checked_at,
//           required_stage_count,
//           ok_stage_count,
//           nok_stage_count,
//           overall_status,
//           sap_offline_checked,
//           api_hit,
//           sap_api_status,
//           sap_api_response,
//           skip_reason,
//           stage_details,
//           created_at
//         FROM ${TABLE_NAME}
//         ${whereClause}
//         ORDER BY
//           engine_no,
//           checked_at DESC,
//           sap_log_id DESC
//       ) latest_records
//       ORDER BY
//         checked_at DESC,
//         sap_log_id DESC
//       LIMIT $${nextIndex}
//       OFFSET $${nextIndex + 1}
//     `;

//     const countQuery = `
//       SELECT COUNT(DISTINCT engine_no)::int AS total
//       FROM ${TABLE_NAME}
//       ${whereClause}
//     `;

//     const dataResult = await pool.query(
//       dataQuery,
//       [...values, limit, offset]
//     );

//     const countResult = await pool.query(
//       countQuery,
//       values
//     );

//     const total = countResult.rows[0]?.total || 0;

//     return res.status(200).json({
//       success: true,
//       message:
//         "Latest SAP offline engine records fetched successfully",
//       page,
//       limit,
//       total,
//       totalPages: Math.ceil(total / limit),
//       data: dataResult.rows,
//     });
//   } catch (error) {
//     console.error(
//       "Error fetching latest SAP offline engines:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to fetch latest SAP offline engine records",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET SAP OFFLINE ENGINE SUMMARY
// ===================================================== */

// // GET /api/sap-offline-engines/summary
// const getSapOfflineEngineSummary = async (req, res) => {
//   try {
//     const {
//       whereClause,
//       values,
//     } = buildFilters(req.query);

//     const query = `
//       SELECT
//         COUNT(*)::int AS total_records,

//         COUNT(
//           DISTINCT engine_no
//         )::int AS total_engines,

//         COUNT(*) FILTER (
//           WHERE overall_status = 'OK'
//         )::int AS ok_count,

//         COUNT(*) FILTER (
//           WHERE overall_status = 'NOK'
//         )::int AS nok_count,

//         COUNT(*) FILTER (
//           WHERE sap_offline_checked = true
//         )::int AS offline_checked_count,

//         COUNT(*) FILTER (
//           WHERE api_hit = true
//         )::int AS api_hit_count,

//         COUNT(*) FILTER (
//           WHERE api_hit = false
//         )::int AS api_pending_count,

//         COUNT(*) FILTER (
//           WHERE sap_api_status ILIKE '%SUCCESS%'
//         )::int AS sap_success_count,

//         COUNT(*) FILTER (
//           WHERE sap_api_status ILIKE '%FAILED%'
//              OR sap_api_status ILIKE '%ERROR%'
//         )::int AS sap_failed_count

//       FROM ${TABLE_NAME}
//       ${whereClause}
//     `;

//     const result = await pool.query(query, values);

//     return res.status(200).json({
//       success: true,
//       message:
//         "SAP offline engine summary fetched successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error(
//       "Error fetching SAP offline summary:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to fetch SAP offline engine summary",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET TODAY'S DISTINCT MODEL-WISE OK / NOK COUNT
// ===================================================== */

// /*
//   GET /api/sap-offline-engines/today-model-count

//   Optional filter:
//   GET /api/sap-offline-engines/today-model-count?line_code=ENGINE

//   Logic:
//   1. Only today's records according to Asia/Kolkata.
//   2. Only records where sap_offline_checked = true.
//   3. For duplicate engine numbers, only the latest record is used.
//   4. Results are grouped by model_code.
//   5. Separate OK, NOK and total counts are returned.
// */

// const getTodayDistinctModelCount = async (req, res) => {
//   try {
//     const lineCode = req.query.line_code
//       ? String(req.query.line_code).trim()
//       : null;

//     const values = [];
//     let lineCondition = "";

//     if (lineCode) {
//       values.push(lineCode);

//       lineCondition = `
//         AND TRIM(line_code) ILIKE TRIM($1)
//       `;
//     }

//     const query = `
//       WITH todays_latest_engine_status AS (
//         SELECT DISTINCT ON (TRIM(engine_no))
//           TRIM(engine_no) AS engine_no,

//           COALESCE(
//             NULLIF(TRIM(model_code), ''),
//             'UNKNOWN'
//           ) AS model_code,

//           UPPER(
//             TRIM(overall_status)
//           ) AS overall_status,

//           checked_at,
//           sap_log_id

//         FROM ${TABLE_NAME}

//         WHERE sap_offline_checked = true

//           AND engine_no IS NOT NULL
//           AND TRIM(engine_no) <> ''

//           AND checked_at >= (
//             DATE_TRUNC(
//               'day',
//               NOW() AT TIME ZONE 'Asia/Kolkata'
//             ) AT TIME ZONE 'Asia/Kolkata'
//           )

//           AND checked_at < (
//             (
//               DATE_TRUNC(
//                 'day',
//                 NOW() AT TIME ZONE 'Asia/Kolkata'
//               ) + INTERVAL '1 day'
//             ) AT TIME ZONE 'Asia/Kolkata'
//           )

//           ${lineCondition}

//         ORDER BY
//           TRIM(engine_no),
//           checked_at DESC,
//           sap_log_id DESC
//       )

//       SELECT
//         model_code,

//         COUNT(*) FILTER (
//           WHERE overall_status = 'OK'
//         )::int AS ok_count,

//         COUNT(*) FILTER (
//           WHERE overall_status = 'NOK'
//         )::int AS nok_count,

//         COUNT(*)::int AS total_count

//       FROM todays_latest_engine_status

//       GROUP BY model_code

//       ORDER BY model_code ASC
//     `;

//     const result = await pool.query(query, values);

//     const models = result.rows.map((row) => ({
//       model_code: row.model_code,
//       ok_count: Number(row.ok_count || 0),
//       nok_count: Number(row.nok_count || 0),
//       total_count: Number(row.total_count || 0),
//     }));

//     const summary = models.reduce(
//       (totals, model) => {
//         totals.ok_count += model.ok_count;
//         totals.nok_count += model.nok_count;
//         totals.total_count += model.total_count;

//         return totals;
//       },
//       {
//         ok_count: 0,
//         nok_count: 0,
//         total_count: 0,
//       }
//     );

//     const today = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Asia/Kolkata",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).format(new Date());

//     return res.status(200).json({
//       success: true,
//       message:
//         "Today's distinct model-wise OK and NOK count fetched successfully",
//       date: today,
//       line_code: lineCode,
//       distinct_model_count: models.length,
//       summary,
//       data: models,
//     });
//   } catch (error) {
//     console.error(
//       "Error fetching today's distinct model count:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to fetch today's distinct model-wise count",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET ENGINE HISTORY BY ENGINE NUMBER
// ===================================================== */

// // GET /api/sap-offline-engines/:engineNo
// const getSapOfflineEngineByEngineNo = async (
//   req,
//   res
// ) => {
//   try {
//     const { engineNo } = req.params;

//     if (!engineNo || !String(engineNo).trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "engineNo is required",
//       });
//     }

//     const query = `
//       SELECT
//         sap_log_id,
//         engine_no,
//         engine_no AS vin,
//         model_code,
//         line_code,
//         sap_stage_no,
//         checked_at,
//         required_stage_count,
//         ok_stage_count,
//         nok_stage_count,
//         overall_status,
//         sap_offline_checked,
//         api_hit,
//         sap_api_status,
//         sap_api_response,
//         skip_reason,
//         stage_details,
//         created_at
//       FROM ${TABLE_NAME}
//       WHERE TRIM(engine_no) = TRIM($1)
//       ORDER BY
//         checked_at DESC,
//         sap_log_id DESC
//     `;

//     const result = await pool.query(
//       query,
//       [String(engineNo).trim()]
//     );

//     return res.status(200).json({
//       success: true,
//       message:
//         "SAP offline engine history fetched successfully",
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error(
//       "Error fetching SAP offline engine by engine number:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to fetch SAP offline engine history",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    CREATE SAP OFFLINE ENGINE LOG
// ===================================================== */

// // POST /api/sap-offline-engines
// const createSapOfflineEngineLog = async (
//   req,
//   res
// ) => {
//   try {
//     const {
//       engine_no,
//       model_code,
//       line_code,
//       sap_stage_no,
//       required_stage_count = 0,
//       ok_stage_count = 0,
//       nok_stage_count = 0,
//       overall_status,
//       sap_offline_checked = false,
//       api_hit = false,
//       sap_api_status,
//       sap_api_response,
//       skip_reason,
//       stage_details,
//     } = req.body;

//     if (!engine_no || !String(engine_no).trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "engine_no is required",
//       });
//     }

//     const normalizedOverallStatus = String(
//       overall_status || ""
//     ).toUpperCase();

//     if (
//       !["OK", "NOK"].includes(normalizedOverallStatus)
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "overall_status is required and must be OK or NOK",
//       });
//     }

//     const query = `
//       INSERT INTO ${TABLE_NAME}
//       (
//         engine_no,
//         model_code,
//         line_code,
//         sap_stage_no,
//         required_stage_count,
//         ok_stage_count,
//         nok_stage_count,
//         overall_status,
//         sap_offline_checked,
//         api_hit,
//         sap_api_status,
//         sap_api_response,
//         skip_reason,
//         stage_details
//       )
//       VALUES
//       (
//         $1,
//         $2,
//         $3,
//         $4,
//         $5,
//         $6,
//         $7,
//         $8,
//         $9,
//         $10,
//         $11,
//         $12,
//         $13,
//         $14
//       )
//       RETURNING *
//     `;

//     const values = [
//       String(engine_no).trim(),
//       model_code
//         ? String(model_code).trim()
//         : null,
//       line_code
//         ? String(line_code).trim()
//         : null,
//       sap_stage_no || null,
//       Number(required_stage_count || 0),
//       Number(ok_stage_count || 0),
//       Number(nok_stage_count || 0),
//       normalizedOverallStatus,
//       sap_offline_checked,
//       api_hit,
//       sap_api_status || null,
//       sap_api_response || null,
//       skip_reason || null,
//       stage_details
//         ? JSON.stringify(stage_details)
//         : null,
//     ];

//     const result = await pool.query(
//       query,
//       values
//     );

//     return res.status(201).json({
//       success: true,
//       message:
//         "SAP offline engine log created successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error(
//       "Error creating SAP offline engine log:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to create SAP offline engine log",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    UPDATE SAP API RESULT
// ===================================================== */

// // PATCH /api/sap-offline-engines/:sapLogId/api-result
// const updateSapApiResult = async (req, res) => {
//   try {
//     const { sapLogId } = req.params;

//     const {
//       api_hit = true,
//       sap_api_status,
//       sap_api_response,
//       skip_reason,
//     } = req.body;

//     const query = `
//       UPDATE ${TABLE_NAME}
//       SET
//         api_hit = $1,
//         sap_api_status = $2,
//         sap_api_response = $3,
//         skip_reason = $4
//       WHERE sap_log_id = $5
//       RETURNING *
//     `;

//     const values = [
//       api_hit,
//       sap_api_status || null,
//       sap_api_response || null,
//       skip_reason || null,
//       sapLogId,
//     ];

//     const result = await pool.query(
//       query,
//       values
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message:
//           "SAP offline engine log not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         "SAP API result updated successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error(
//       "Error updating SAP API result:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to update SAP API result",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET CURRENT STAGE SAP STATUS
// ===================================================== */

// // GET /api/sap-offline-engines/current-stage-status?stageCode=180
// const getCurrentStageSapStatus = async (
//   req,
//   res
// ) => {
//   try {
//     const stageCode = String(
//       req.query.stageCode || DEFAULT_STAGE_CODE
//     ).trim();

//     const stageRow = await getCurrentEngineAtStage(
//       stageCode
//     );

//     if (!stageRow || !stageRow.engine_no) {
//       return res.status(200).json(
//         buildStageSapResponse(
//           stageRow,
//           null,
//           stageCode
//         )
//       );
//     }

//     const sapRow = await getLatestSapStatusByEngine(
//       stageRow.engine_no
//     );

//     return res.status(200).json(
//       buildStageSapResponse(
//         stageRow,
//         sapRow,
//         stageCode
//       )
//     );
//   } catch (error) {
//     console.error(
//       "Error getting current stage SAP status:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to get current stage SAP status",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    PITCH TRIGGER SAP STATUS
// ===================================================== */

// /*
//   POST /api/sap-offline-engines/pitch-trigger

//   Body:
//   {
//     "pitch": 1,
//     "stageCode": "180",
//     "delayMs": 5000
//   }
// */

// const pitchTriggerSapStatus = async (
//   req,
//   res
// ) => {
//   try {
//     const pitch =
//       req.body.pitch ??
//       req.query.pitch;

//     const stageCode = String(
//       req.body.stageCode ||
//       req.query.stageCode ||
//       DEFAULT_STAGE_CODE
//     ).trim();

//     const requestedDelay = Number(
//       req.body.delayMs ||
//       req.query.delayMs ||
//       5000
//     );

//     const delayMs = Number.isFinite(requestedDelay)
//       ? Math.max(requestedDelay, 0)
//       : 5000;

//     if (String(pitch) !== "1") {
//       return res.status(200).json({
//         success: true,
//         screen_status: "PITCH_IGNORED",
//         display_status: "WAITING FOR PITCH",
//         display_message:
//           "Pitch value is not 1, so SAP check was not triggered.",
//         color: "secondary",
//       });
//     }

//     if (delayMs > 0) {
//       await sleep(delayMs);
//     }

//     const stageRow = await getCurrentEngineAtStage(
//       stageCode
//     );

//     if (!stageRow || !stageRow.engine_no) {
//       return res.status(200).json(
//         buildStageSapResponse(
//           stageRow,
//           null,
//           stageCode
//         )
//       );
//     }

//     const sapRow = await getLatestSapStatusByEngine(
//       stageRow.engine_no
//     );

//     return res.status(200).json(
//       buildStageSapResponse(
//         stageRow,
//         sapRow,
//         stageCode
//       )
//     );
//   } catch (error) {
//     console.error(
//       "Error checking SAP status after pitch:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message:
//         "Failed to check SAP status after pitch trigger",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    EXPORTS
// ===================================================== */

// module.exports = {
//   getSapOfflineEngineLogs,
//   getLatestSapOfflineEngines,
//   getSapOfflineEngineSummary,
//   getSapOfflineEngineByEngineNo,
//   createSapOfflineEngineLog,
//   updateSapApiResult,
//   getCurrentStageSapStatus,
//   pitchTriggerSapStatus,
//   getTodayDistinctModelCount
// };




// SAP Integration of Engine


const pool = require("../db");

const TABLE_NAME = "public.t_sap_offline_engine_status";
const STAGE_INDEX_TABLE = "public.t_stage_engine_index";
const DEFAULT_STAGE_CODE = "180";

/* =====================================================
   COMMON HELPERS
===================================================== */

const parseBool = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (value === true || value === "true" || value === "1") {
    return true;
  }

  if (value === false || value === "false" || value === "0") {
    return false;
  }

  return null;
};

const buildFilters = (query, startIndex = 1) => {
  const conditions = [];
  const values = [];

  let index = startIndex;

  conditions.push(`sap_offline_checked = true`);

  const {
    engine_no,
    model_code,
    line_code,
    overall_status,
    sap_api_status,
    fromDate,
    toDate,
    api_hit,
  } = query;

  if (engine_no) {
    conditions.push(`engine_no ILIKE $${index}`);
    values.push(`%${engine_no}%`);
    index++;
  }

  if (model_code) {
    conditions.push(`model_code ILIKE $${index}`);
    values.push(`%${model_code}%`);
    index++;
  }

  if (line_code) {
    conditions.push(`line_code ILIKE $${index}`);
    values.push(`%${line_code}%`);
    index++;
  }

  if (overall_status) {
    conditions.push(`overall_status = $${index}`);
    values.push(String(overall_status).toUpperCase());
    index++;
  }

  if (sap_api_status) {
    conditions.push(`sap_api_status ILIKE $${index}`);
    values.push(`%${sap_api_status}%`);
    index++;
  }

  if (fromDate) {
    conditions.push(`checked_at >= $${index}`);
    values.push(fromDate);
    index++;
  }

  if (toDate) {
    conditions.push(`checked_at <= $${index}`);
    values.push(toDate);
    index++;
  }

  const apiHitBool = parseBool(api_hit);

  if (apiHitBool !== null) {
    conditions.push(`api_hit = $${index}`);
    values.push(apiHitBool);
    index++;
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  return {
    whereClause,
    values,
    nextIndex: index,
  };
};

const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/* =====================================================
   CURRENT STAGE HELPERS
===================================================== */

const getCurrentEngineAtStage = async (stageCode = DEFAULT_STAGE_CODE) => {
  const query = `
    SELECT
      stage_engine_id,
      stage_id,
      stage_code,
      engine_no,
      updated_at
    FROM ${STAGE_INDEX_TABLE}
    WHERE TRIM(stage_code) = TRIM($1)
    LIMIT 1
  `;

  const result = await pool.query(query, [String(stageCode)]);

  return result.rows[0] || null;
};

const getLatestSapStatusByEngine = async (engineNo) => {
  const query = `
    SELECT
      sap_log_id,
      engine_no,
      engine_no AS vin,
      model_code,
      line_code,
      sap_stage_no,
      checked_at,
      required_stage_count,
      ok_stage_count,
      nok_stage_count,
      overall_status,
      sap_offline_checked,
      api_hit,
      sap_api_status,
      sap_api_response,
      skip_reason,
      stage_details,
      created_at
    FROM ${TABLE_NAME}
    WHERE TRIM(engine_no) = TRIM($1)
      AND sap_offline_checked = true
    ORDER BY
      checked_at DESC,
      created_at DESC,
      sap_log_id DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [engineNo]);

  return result.rows[0] || null;
};

const buildStageSapResponse = (
  stageRow,
  sapRow,
  stageCode = DEFAULT_STAGE_CODE,
) => {
  if (!stageRow) {
    return {
      success: true,
      screen_status: "STAGE_NOT_FOUND",
      display_status: "STAGE NOT FOUND",
      display_message: `Stage ${stageCode} not found.`,
      color: "warning",
      stage_code: stageCode,
      engine_no: null,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  if (!stageRow.engine_no) {
    return {
      success: true,
      screen_status: "NO_ENGINE",
      display_status: "NO ENGINE",
      display_message: `No engine found at stage ${stageRow.stage_code}.`,
      color: "secondary",
      stage_code: stageRow.stage_code,
      engine_no: null,
      stage_updated_at: stageRow.updated_at,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  if (!sapRow) {
    return {
      success: true,
      screen_status: "SAP_NOT_CHECKED",
      display_status: "SAP NOT CHECKED",
      display_message:
        `Engine ${stageRow.engine_no} found at stage ` +
        `${stageRow.stage_code}, but SAP offline status not found.`,
      color: "warning",
      stage_code: stageRow.stage_code,
      engine_no: stageRow.engine_no,
      vin: stageRow.engine_no,
      stage_updated_at: stageRow.updated_at,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  const overallStatus = String(sapRow.overall_status || "").toUpperCase();

  const isOk = overallStatus === "OK";
  const isApiHit = sapRow.api_hit === true;

  return {
    success: true,

    screen_status: isOk ? "SAP_OK" : "SAP_NOK",
    display_status: isOk ? "SAP OK" : "SAP NOK",

    display_message: isOk
      ? `Engine ${stageRow.engine_no} all process stages are OK.`
      : `Engine ${stageRow.engine_no} has one or more NOK / missing process stages.`,

    color: isOk ? "success" : "danger",

    stage_code: stageRow.stage_code,
    engine_no: stageRow.engine_no,
    vin: stageRow.engine_no,
    stage_updated_at: stageRow.updated_at,

    sap_sent_to_sap: isApiHit,
    sap_send_status: isApiHit ? "SENT TO SAP" : "NOT SENT TO SAP",

    sap: {
      sap_log_id: sapRow.sap_log_id,
      engine_no: sapRow.engine_no,
      vin: sapRow.vin,
      model_code: sapRow.model_code,
      line_code: sapRow.line_code,
      sap_stage_no: sapRow.sap_stage_no,
      checked_at: sapRow.checked_at,

      required_stage_count: Number(sapRow.required_stage_count || 0),

      ok_stage_count: Number(sapRow.ok_stage_count || 0),

      nok_stage_count: Number(sapRow.nok_stage_count || 0),

      overall_status: sapRow.overall_status,
      sap_offline_checked: sapRow.sap_offline_checked,
      api_hit: sapRow.api_hit,
      sap_api_status: sapRow.sap_api_status,
      sap_api_response: sapRow.sap_api_response,
      skip_reason: sapRow.skip_reason,
      stage_details: sapRow.stage_details,
      created_at: sapRow.created_at,
    },
  };
};

/* =====================================================
   GET ALL SAP OFFLINE ENGINE LOGS
===================================================== */

// GET /api/sap-offline-engines
const getSapOfflineEngineLogs = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);

    const limit = Math.max(parseInt(req.query.limit || "50", 10), 1);

    const offset = (page - 1) * limit;

    const { whereClause, values, nextIndex } = buildFilters(req.query);

    const dataQuery = `
      SELECT
        sap_log_id,
        engine_no,
        engine_no AS vin,
        model_code,
        line_code,
        sap_stage_no,
        checked_at,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details,
        created_at
      FROM ${TABLE_NAME}
      ${whereClause}
      ORDER BY
        checked_at DESC,
        sap_log_id DESC
      LIMIT $${nextIndex}
      OFFSET $${nextIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const dataResult = await pool.query(dataQuery, [...values, limit, offset]);

    const countResult = await pool.query(countQuery, values);

    const total = countResult.rows[0]?.total || 0;

    return res.status(200).json({
      success: true,
      message: "SAP offline engine status logs fetched successfully",
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: dataResult.rows,
    });
  } catch (error) {
    console.error("Error fetching SAP offline engine logs:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch SAP offline engine status logs",
      error: error.message,
    });
  }
};

/* =====================================================
   GET LATEST RECORD OF EACH ENGINE
===================================================== */

// GET /api/sap-offline-engines/latest
const getLatestSapOfflineEngines = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);

    const limit = Math.max(parseInt(req.query.limit || "50", 10), 1);

    const offset = (page - 1) * limit;

    const { whereClause, values, nextIndex } = buildFilters(req.query);

    const dataQuery = `
      SELECT *
      FROM (
        SELECT DISTINCT ON (engine_no)
          sap_log_id,
          engine_no,
          engine_no AS vin,
          model_code,
          line_code,
          sap_stage_no,
          checked_at,
          required_stage_count,
          ok_stage_count,
          nok_stage_count,
          overall_status,
          sap_offline_checked,
          api_hit,
          sap_api_status,
          sap_api_response,
          skip_reason,
          stage_details,
          created_at
        FROM ${TABLE_NAME}
        ${whereClause}
        ORDER BY
          engine_no,
          checked_at DESC,
          sap_log_id DESC
      ) latest_records
      ORDER BY
        checked_at DESC,
        sap_log_id DESC
      LIMIT $${nextIndex}
      OFFSET $${nextIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(DISTINCT engine_no)::int AS total
      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const dataResult = await pool.query(dataQuery, [...values, limit, offset]);

    const countResult = await pool.query(countQuery, values);

    const total = countResult.rows[0]?.total || 0;

    return res.status(200).json({
      success: true,
      message: "Latest SAP offline engine records fetched successfully",
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: dataResult.rows,
    });
  } catch (error) {
    console.error("Error fetching latest SAP offline engines:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch latest SAP offline engine records",
      error: error.message,
    });
  }
};

/* =====================================================
   GET SAP OFFLINE ENGINE SUMMARY
===================================================== */

// GET /api/sap-offline-engines/summary
const getSapOfflineEngineSummary = async (req, res) => {
  try {
    const { whereClause, values } = buildFilters(req.query);

    const query = `
      SELECT
        COUNT(*)::int AS total_records,

        COUNT(
          DISTINCT engine_no
        )::int AS total_engines,

        COUNT(*) FILTER (
          WHERE overall_status = 'OK'
        )::int AS ok_count,

        COUNT(*) FILTER (
          WHERE overall_status = 'NOK'
        )::int AS nok_count,

        COUNT(*) FILTER (
          WHERE sap_offline_checked = true
        )::int AS offline_checked_count,

        COUNT(*) FILTER (
          WHERE api_hit = true
        )::int AS api_hit_count,

        COUNT(*) FILTER (
          WHERE api_hit = false
        )::int AS api_pending_count,

        COUNT(*) FILTER (
          WHERE sap_api_status ILIKE '%SUCCESS%'
        )::int AS sap_success_count,

        COUNT(*) FILTER (
          WHERE sap_api_status ILIKE '%FAILED%'
             OR sap_api_status ILIKE '%ERROR%'
        )::int AS sap_failed_count

      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const result = await pool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "SAP offline engine summary fetched successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error fetching SAP offline summary:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch SAP offline engine summary",
      error: error.message,
    });
  }
};

/* =====================================================
   GET TODAY'S DISTINCT MODEL-WISE OK / NOK COUNT
===================================================== */

/*
  GET /api/sap-offline-engines/today-model-count

  Optional filter:
  GET /api/sap-offline-engines/today-model-count?line_code=ENGINE

  Logic:
  1. Only today's records according to Asia/Kolkata.
  2. Only records where sap_offline_checked = true.
  3. For duplicate engine numbers, only the latest record is used.
  4. Results are grouped by model_code.
  5. Separate OK, NOK and total counts are returned.
*/

const getTodayDistinctModelCount = async (req, res) => {
  try {
    const lineCode = req.query.line_code
      ? String(req.query.line_code).trim()
      : null;

    const values = [];
    let lineCondition = "";

    if (lineCode) {
      values.push(lineCode);

      lineCondition = `
        AND TRIM(line_code) ILIKE TRIM($1)
      `;
    }

    const query = `
      WITH todays_latest_engine_status AS (
        SELECT DISTINCT ON (TRIM(engine_no))
          TRIM(engine_no) AS engine_no,

          COALESCE(
            NULLIF(TRIM(model_code), ''),
            'UNKNOWN'
          ) AS model_code,

          UPPER(
            TRIM(overall_status)
          ) AS overall_status,

          checked_at,
          sap_log_id

        FROM ${TABLE_NAME}

        WHERE sap_offline_checked = true

          AND engine_no IS NOT NULL
          AND TRIM(engine_no) <> ''

          AND checked_at >= (
            DATE_TRUNC(
              'day',
              NOW() AT TIME ZONE 'Asia/Kolkata'
            ) AT TIME ZONE 'Asia/Kolkata'
          )

          AND checked_at < (
            (
              DATE_TRUNC(
                'day',
                NOW() AT TIME ZONE 'Asia/Kolkata'
              ) + INTERVAL '1 day'
            ) AT TIME ZONE 'Asia/Kolkata'
          )

          ${lineCondition}

        ORDER BY
          TRIM(engine_no),
          checked_at DESC,
          sap_log_id DESC
      )

      SELECT
        model_code,

        COUNT(*) FILTER (
          WHERE overall_status = 'OK'
        )::int AS ok_count,

        COUNT(*) FILTER (
          WHERE overall_status = 'NOK'
        )::int AS nok_count,

        COUNT(*)::int AS total_count

      FROM todays_latest_engine_status

      GROUP BY model_code

      ORDER BY model_code ASC
    `;

    const result = await pool.query(query, values);

    const models = result.rows.map((row) => ({
      model_code: row.model_code,
      ok_count: Number(row.ok_count || 0),
      nok_count: Number(row.nok_count || 0),
      total_count: Number(row.total_count || 0),
    }));

    const summary = models.reduce(
      (totals, model) => {
        totals.ok_count += model.ok_count;
        totals.nok_count += model.nok_count;
        totals.total_count += model.total_count;

        return totals;
      },
      {
        ok_count: 0,
        nok_count: 0,
        total_count: 0,
      },
    );

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    return res.status(200).json({
      success: true,
      message:
        "Today's distinct model-wise OK and NOK count fetched successfully",
      date: today,
      line_code: lineCode,
      distinct_model_count: models.length,
      summary,
      data: models,
    });
  } catch (error) {
    console.error("Error fetching today's distinct model count:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch today's distinct model-wise count",
      error: error.message,
    });
  }
};

/* =====================================================
   GET ENGINE HISTORY BY ENGINE NUMBER
===================================================== */

// GET /api/sap-offline-engines/:engineNo
const getSapOfflineEngineByEngineNo = async (req, res) => {
  try {
    const { engineNo } = req.params;

    if (!engineNo || !String(engineNo).trim()) {
      return res.status(400).json({
        success: false,
        message: "engineNo is required",
      });
    }

    const query = `
      SELECT
        sap_log_id,
        engine_no,
        engine_no AS vin,
        model_code,
        line_code,
        sap_stage_no,
        checked_at,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details,
        created_at
      FROM ${TABLE_NAME}
      WHERE TRIM(engine_no) = TRIM($1)
      ORDER BY
        checked_at DESC,
        sap_log_id DESC
    `;

    const result = await pool.query(query, [String(engineNo).trim()]);

    return res.status(200).json({
      success: true,
      message: "SAP offline engine history fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching SAP offline engine by engine number:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch SAP offline engine history",
      error: error.message,
    });
  }
};

/* =====================================================
   CREATE SAP OFFLINE ENGINE LOG
===================================================== */

// POST /api/sap-offline-engines
const createSapOfflineEngineLog = async (req, res) => {
  try {
    const {
      engine_no,
      model_code,
      line_code,
      sap_stage_no,
      required_stage_count = 0,
      ok_stage_count = 0,
      nok_stage_count = 0,
      overall_status,
      sap_offline_checked = false,
      api_hit = false,
      sap_api_status,
      sap_api_response,
      skip_reason,
      stage_details,
    } = req.body;

    if (!engine_no || !String(engine_no).trim()) {
      return res.status(400).json({
        success: false,
        message: "engine_no is required",
      });
    }

    const normalizedOverallStatus = String(overall_status || "").toUpperCase();

    if (!["OK", "NOK"].includes(normalizedOverallStatus)) {
      return res.status(400).json({
        success: false,
        message: "overall_status is required and must be OK or NOK",
      });
    }

    const query = `
      INSERT INTO ${TABLE_NAME}
      (
        engine_no,
        model_code,
        line_code,
        sap_stage_no,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        $9,
        $10,
        $11,
        $12,
        $13,
        $14
      )
      RETURNING *
    `;

    const values = [
      String(engine_no).trim(),
      model_code ? String(model_code).trim() : null,
      line_code ? String(line_code).trim() : null,
      sap_stage_no || null,
      Number(required_stage_count || 0),
      Number(ok_stage_count || 0),
      Number(nok_stage_count || 0),
      normalizedOverallStatus,
      sap_offline_checked,
      api_hit,
      sap_api_status || null,
      sap_api_response || null,
      skip_reason || null,
      stage_details ? JSON.stringify(stage_details) : null,
    ];

    const result = await pool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "SAP offline engine log created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating SAP offline engine log:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create SAP offline engine log",
      error: error.message,
    });
  }
};

/* =====================================================
   UPDATE SAP API RESULT
===================================================== */

// PATCH /api/sap-offline-engines/:sapLogId/api-result
const updateSapApiResult = async (req, res) => {
  try {
    const { sapLogId } = req.params;

    const {
      api_hit = true,
      sap_api_status,
      sap_api_response,
      skip_reason,
    } = req.body;

    const query = `
      UPDATE ${TABLE_NAME}
      SET
        api_hit = $1,
        sap_api_status = $2,
        sap_api_response = $3,
        skip_reason = $4
      WHERE sap_log_id = $5
      RETURNING *
    `;

    const values = [
      api_hit,
      sap_api_status || null,
      sap_api_response || null,
      skip_reason || null,
      sapLogId,
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "SAP offline engine log not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "SAP API result updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating SAP API result:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update SAP API result",
      error: error.message,
    });
  }
};

/* =====================================================
   GET CURRENT STAGE SAP STATUS
===================================================== */

// GET /api/sap-offline-engines/current-stage-status?stageCode=180
const getCurrentStageSapStatus = async (req, res) => {
  try {
    const stageCode = String(req.query.stageCode || DEFAULT_STAGE_CODE).trim();

    const stageRow = await getCurrentEngineAtStage(stageCode);

    if (!stageRow || !stageRow.engine_no) {
      return res
        .status(200)
        .json(buildStageSapResponse(stageRow, null, stageCode));
    }

    const sapRow = await getLatestSapStatusByEngine(stageRow.engine_no);

    return res
      .status(200)
      .json(buildStageSapResponse(stageRow, sapRow, stageCode));
  } catch (error) {
    console.error("Error getting current stage SAP status:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get current stage SAP status",
      error: error.message,
    });
  }
};

/* =====================================================
   PITCH TRIGGER SAP STATUS
===================================================== */

/*
  POST /api/sap-offline-engines/pitch-trigger

  Body:
  {
    "pitch": 1,
    "stageCode": "180",
    "delayMs": 5000
  }
*/

const pitchTriggerSapStatus = async (req, res) => {
  try {
    const pitch = req.body.pitch ?? req.query.pitch;

    const stageCode = String(
      req.body.stageCode || req.query.stageCode || DEFAULT_STAGE_CODE,
    ).trim();

    const requestedDelay = Number(
      req.body.delayMs || req.query.delayMs || 5000,
    );

    const delayMs = Number.isFinite(requestedDelay)
      ? Math.max(requestedDelay, 0)
      : 5000;

    if (String(pitch) !== "1") {
      return res.status(200).json({
        success: true,
        screen_status: "PITCH_IGNORED",
        display_status: "WAITING FOR PITCH",
        display_message:
          "Pitch value is not 1, so SAP check was not triggered.",
        color: "secondary",
      });
    }

    if (delayMs > 0) {
      await sleep(delayMs);
    }

    const stageRow = await getCurrentEngineAtStage(stageCode);

    if (!stageRow || !stageRow.engine_no) {
      return res
        .status(200)
        .json(buildStageSapResponse(stageRow, null, stageCode));
    }

    const sapRow = await getLatestSapStatusByEngine(stageRow.engine_no);

    return res
      .status(200)
      .json(buildStageSapResponse(stageRow, sapRow, stageCode));
  } catch (error) {
    console.error("Error checking SAP status after pitch:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check SAP status after pitch trigger",
      error: error.message,
    });
  }
};

/* =====================================================
   EXPORTS
===================================================== */

module.exports = {
  getSapOfflineEngineLogs,
  getLatestSapOfflineEngines,
  getSapOfflineEngineSummary,
  getSapOfflineEngineByEngineNo,
  createSapOfflineEngineLog,
  updateSapApiResult,
  getCurrentStageSapStatus,
  pitchTriggerSapStatus,
  getTodayDistinctModelCount,
};
