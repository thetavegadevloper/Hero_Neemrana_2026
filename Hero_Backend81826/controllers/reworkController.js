
// // Rework Code with proper Inline,Manual Stage selection for rework + SAP integration for EIN

// const pool = require("../db");

// /* =========================================================

// /* ===================== HELPERS ===================== */

// const isUuid = (value) =>
//   typeof value === "string" &&
//   /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
//     value
//   );

// const safeString = (value) => String(value || "").trim();

// const isEngineGBDGBDNStage30 = (routeStep, lineType) => {
//   const stageNo = Number(routeStep?.stage_no || 0);
//   const stageName = safeString(routeStep?.stage_name).toUpperCase();
//   const finalLineType = safeString(lineType).toUpperCase();

//   return (
//     finalLineType === "ENGINE" &&
//     (
//       stageNo === 1030 ||
//       stageName.includes("GBD") ||
//       stageName.includes("GBDN")
//     )
//   );
// };

// const getTorqueRangeByIndex = ({ recipeItem, valueIndex, routeStep, lineType }) => {
//   if (isEngineGBDGBDNStage30(routeStep, lineType)) {
//     if (valueIndex === 0) {
//       return {
//         lsl: 60,
//         usl: 70,
//       };
//     }

//     if (valueIndex === 1) {
//       return {
//         lsl: 130,
//         usl: 140,
//       };
//     }
//   }

//   return {
//     lsl: toNumberOrNull(recipeItem?.lsl),
//     usl: toNumberOrNull(recipeItem?.usl),
//   };
// };

// const toNumberOrNull = (value) => {
//   if (value === null || value === undefined || value === "") return null;
//   const num = Number(value);
//   return Number.isFinite(num) ? num : null;
// };

// const escapeRegex = (value) => {
//   return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// };

// const normalizeLineType = (lineType) => {
//   const value = safeString(lineType).toUpperCase();

//   if (["ENGINE", "ENGINE_LINE", "ENGINE ASSEMBLY", "ENGINE ASSEMBLY LINE"].includes(value)) {
//     return "ENGINE";
//   }

//   if (["FRAME", "FRAME_LINE", "FRAME ASSEMBLY", "FRAME ASSEMBLY LINE"].includes(value)) {
//     return "FRAME";
//   }

//   return "";
// };

// const throwFreshEngineVinError = ({
//   identifier,
//   stageNo,
//   stageName,
//   tableName,
// }) => {
//   const stageText = stageNo
//     ? `ST ${stageNo}${stageName ? ` - ${stageName}` : ""}`
//     : "selected stage";

//   const err = new Error(
//     `No existing ${tableName} entry found for ${identifier} at ${stageText}. It is a fresh Engine/VIN. Rework is allowed only on existing production data.`
//   );

//   err.statusCode = 409;
//   err.code = "FRESH_ENGINE_VIN";
//   throw err;
// };

// const normalizeResult = (value) => {
//   const v = safeString(value).toUpperCase();
//   return v === "NOK" ? "NOK" : "OK";
// };

// const getLineTypeByLineId = async (client, lineId) => {
//   if (!lineId || !isUuid(lineId)) return "";

//   const result = await client.query(
//     `
//       SELECT line_id, line_code, line_name
//       FROM public.m_line
//       WHERE line_id = $1
//       LIMIT 1
//     `,
//     [lineId]
//   );

//   if (!result.rows.length) return "";

//   const line = result.rows[0];
//   const lineCode = safeString(line.line_code);
//   const lineName = safeString(line.line_name).toLowerCase();

//   if (lineCode === "041" || lineName.includes("engine")) return "ENGINE";
//   if (lineCode === "042" || lineName.includes("frame")) return "FRAME";

//   return "";
// };

// const validateProductionIdentifier = async ({
//   client,
//   identifier,
//   lineType,
// }) => {
//   const cleanIdentifier = safeString(identifier);
//   const finalLineType = normalizeLineType(lineType);

//   if (!cleanIdentifier) {
//     const error = new Error("Engine No / VIN No is required");
//     error.statusCode = 400;
//     error.code = "IDENTIFIER_REQUIRED";
//     throw error;
//   }

//   if (finalLineType === "ENGINE") {
//     const engineResult = await client.query(
//       `
//         SELECT
//           eng_id,
//           engine_no,
//           sku,
//           created_at
//         FROM public.t_engine_scan
//         WHERE UPPER(TRIM(engine_no)) = UPPER(TRIM($1))
//         ORDER BY created_at DESC
//         LIMIT 1
//       `,
//       [cleanIdentifier]
//     );

//     if (!engineResult.rows.length) {
//       const error = new Error(
//         `Engine Number "${cleanIdentifier}" does not exist in production records.`
//       );

//       error.statusCode = 404;
//       error.code = "ENGINE_NOT_FOUND";
//       throw error;
//     }

//     return {
//       exists: true,
//       line_type: "ENGINE",
//       identifier_type: "ENGINE",
//       identifier: cleanIdentifier,
//       source_table: "t_engine_scan",
//       production_data: engineResult.rows[0],
//     };
//   }

//   if (finalLineType === "FRAME") {
//     const vinResult = await client.query(
//       `
//         SELECT
//           vin_id,
//           vin_no,
//           model_code,
//           created_at
//         FROM public.t_vin_scan
//         WHERE UPPER(TRIM(vin_no)) = UPPER(TRIM($1))
//         ORDER BY created_at DESC
//         LIMIT 1
//       `,
//       [cleanIdentifier]
//     );

//     if (!vinResult.rows.length) {
//       const error = new Error(
//         `Frame/VIN Number "${cleanIdentifier}" does not exist in production records.`
//       );

//       error.statusCode = 404;
//       error.code = "VIN_NOT_FOUND";
//       throw error;
//     }

//     return {
//       exists: true,
//       line_type: "FRAME",
//       identifier_type: "VIN",
//       identifier: cleanIdentifier,
//       source_table: "t_vin_scan",
//       production_data: vinResult.rows[0],
//     };
//   }

//   const error = new Error(
//     "Valid line type is required. Use ENGINE or FRAME."
//   );

//   error.statusCode = 400;
//   error.code = "INVALID_LINE_TYPE";
//   throw error;
// };

// const buildBarcodeRegex = (regexPattern, partNo) => {
//   let pattern = safeString(regexPattern);

//   if (!pattern) return null;

//   const safePartNo = escapeRegex(partNo);

//   pattern = pattern.replace(/\(PART_CODE\)/g, safePartNo);
//   pattern = pattern.replace(/PART_CODE/g, safePartNo);

//   return new RegExp(pattern);
// };

// const validateBarcodeWithRequirement = (barcode, requirement) => {
//   const issues = [];
//   const cleanBarcode = safeString(barcode);

//   const partNo = requirement?.part_no || "";
//   const regexPattern = requirement?.regex_pattern || "";
//   const minLen = Number(requirement?.min_len || 0);
//   const maxLen = Number(requirement?.max_len || 0);

//   if (!cleanBarcode) {
//     issues.push("Barcode is required");
//     return {
//       barcode: cleanBarcode,
//       result: "NOK",
//       issues,
//     };
//   }

//   if (minLen > 0 && cleanBarcode.length < minLen) {
//     issues.push(`Barcode length must be at least ${minLen}`);
//   }

//   if (maxLen > 0 && cleanBarcode.length > maxLen) {
//     issues.push(`Barcode length must not exceed ${maxLen}`);
//   }

//   if (regexPattern) {
//     try {
//       const regex = buildBarcodeRegex(regexPattern, partNo);

//       if (regex && !regex.test(cleanBarcode)) {
//         issues.push(`Barcode does not match regex pattern`);
//       }
//     } catch (err) {
//       issues.push(`Invalid regex pattern configured for part ${partNo || ""}`);
//     }
//   }

//   return {
//     barcode: cleanBarcode,
//     result: issues.length ? "NOK" : "OK",
//     issues,
//   };
// };

// const getStageOperationType = (stageConfig, stageInput) => {
//   const routeStep = stageConfig?.routeStep || stageInput?.routeStep || {};

//   return safeString(
//     routeStep.operation_type ||
//       routeStep.stage_type ||
//       stageInput.stage_type ||
//       stageInput.operation_type
//   ).toUpperCase();
// };

// const getProcessInputValues = (stageInput, recipeItem, recipeIndex) => {
//   const raw =
//     stageInput.process_values ||
//     stageInput.entered_values ||
//     stageInput.values ||
//     [];

//   if (Array.isArray(raw)) {
//     if (!raw.length) return [];

//     if (
//       typeof raw[0] === "number" ||
//       typeof raw[0] === "string" ||
//       raw[0] === null
//     ) {
//       return raw;
//     }

//     const matched =
//       raw.find(
//         (item) =>
//           item?.tool_id === recipeItem?.tool_id ||
//           Number(item?.program_no) === Number(recipeItem?.program_no) ||
//           Number(item?.program_id) === Number(recipeItem?.program_id)
//       ) || raw[recipeIndex];

//     if (!matched) return [];

//     if (Array.isArray(matched.values)) return matched.values;
//     if (Array.isArray(matched.entered_values)) return matched.entered_values;
//     if (Array.isArray(matched.process_values)) return matched.process_values;

//     if (matched.value !== undefined) return [matched.value];
//     if (matched.torque !== undefined) return [matched.torque];
//     if (matched.reading !== undefined) return [matched.reading];

//     return [];
//   }

//   if (raw && typeof raw === "object") {
//     const keyOptions = [
//       recipeItem?.tool_id,
//       recipeItem?.program_no,
//       recipeItem?.program_id,
//       recipeItem?.program_name,
//     ]
//       .filter(Boolean)
//       .map(String);

//     for (const key of keyOptions) {
//       if (raw[key] !== undefined) {
//         if (Array.isArray(raw[key])) return raw[key];
//         return [raw[key]];
//       }
//     }

//     if (Array.isArray(raw.values)) return raw.values;
//     if (raw.value !== undefined) return [raw.value];
//   }

//   return [];
// };

// const updateManualOfflineReworkStatusIfCompleted = async ({ client, engineNo }) => {
//   const cleanEngineNo = safeString(engineNo);

//   if (!cleanEngineNo) {
//     return {
//       checked: false,
//       completed: false,
//       reason: "ENGINE_NO_REQUIRED",
//     };
//   }

//   const result = await client.query(
//     `
//       WITH pending_rework AS (
//         SELECT
//           rework_id,
//           engine_no,
//           stage_payload
//         FROM public.t_stage_rework
//         WHERE engine_no = $1
//           AND UPPER(COALESCE(rework_type, '')) IN ('OFFLINE', 'MANUAL')
//           AND UPPER(COALESCE(status, '')) = 'PENDING'
//         ORDER BY rework_datetime DESC, rework_id DESC
//         LIMIT 1
//       ),

//       payload_stages AS (
//         SELECT
//           prw.rework_id,
//           prw.engine_no,
//           x.stage_code,
//           x.stage_name
//         FROM pending_rework prw
//         CROSS JOIN LATERAL jsonb_to_recordset(prw.stage_payload -> 'stages') AS x(
//           stage_code text,
//           stage_name text
//         )
//       ),

//       process_latest AS (
//         SELECT DISTINCT ON (pr.route_step_id)
//           pr.route_step_id,
//           UPPER(pr.result::text) AS result,
//           pr.event_ts
//         FROM public.t_process_result pr
//         WHERE pr.vin_no = $1
//         ORDER BY pr.route_step_id, pr.event_ts DESC, pr.result_id DESC
//       ),

//       part_latest AS (
//         SELECT DISTINCT ON (ps.route_step_id)
//           ps.route_step_id,
//           UPPER(ps.result::text) AS result,
//           ps.event_ts
//         FROM public.t_part_scan ps
//         WHERE ps.vin_no = $1
//         ORDER BY ps.route_step_id, ps.event_ts DESC, ps.scan_id DESC
//       ),

//       stage_result_candidates AS (
//         SELECT
//           ps.rework_id,
//           ps.engine_no,
//           ps.stage_code,
//           ps.stage_name,
//           rs.route_step_id,
//           COALESCE(pl.result, pal.result) AS latest_result,
//           GREATEST(
//             COALESCE(pl.event_ts, '1900-01-01'::timestamptz),
//             COALESCE(pal.event_ts, '1900-01-01'::timestamptz)
//           ) AS latest_ts
//         FROM payload_stages ps
//         LEFT JOIN public.m_stage s
//           ON UPPER(s.stage_code) = UPPER(ps.stage_code)
//         LEFT JOIN public.m_route_step rs
//           ON rs.stage_id = s.stage_id
//         LEFT JOIN process_latest pl
//           ON pl.route_step_id = rs.route_step_id
//         LEFT JOIN part_latest pal
//           ON pal.route_step_id = rs.route_step_id
//       ),

//       stage_status AS (
//         SELECT DISTINCT ON (rework_id, stage_code)
//           rework_id,
//           engine_no,
//           stage_code,
//           stage_name,
//           route_step_id,
//           latest_result
//         FROM stage_result_candidates
//         ORDER BY
//           rework_id,
//           stage_code,
//           CASE WHEN latest_result IS NOT NULL THEN 0 ELSE 1 END,
//           latest_ts DESC
//       ),

//       completion_check AS (
//         SELECT
//           rework_id,
//           COUNT(*)::int AS total_stages,
//           COUNT(*) FILTER (WHERE latest_result = 'OK')::int AS ok_stages,
//           COUNT(*) FILTER (
//             WHERE latest_result IS NULL OR latest_result <> 'OK'
//           )::int AS not_ok_stages,
//           jsonb_agg(
//             jsonb_build_object(
//               'stage_code', stage_code,
//               'stage_name', stage_name,
//               'route_step_id', route_step_id,
//               'latest_result', latest_result
//             )
//             ORDER BY stage_code
//           ) AS stage_status
//         FROM stage_status
//         GROUP BY rework_id
//       ),

//       updated AS (
//         UPDATE public.t_stage_rework tr
//         SET status = 'COMPLETED'
//         FROM completion_check cc
//         WHERE tr.rework_id = cc.rework_id
//           AND cc.total_stages > 0
//           AND cc.ok_stages = cc.total_stages
//           AND cc.not_ok_stages = 0
//           AND UPPER(COALESCE(tr.rework_type, '')) IN ('OFFLINE', 'MANUAL')
//           AND UPPER(COALESCE(tr.status, '')) = 'PENDING'
//         RETURNING
//           tr.rework_id,
//           tr.engine_no,
//           tr.rework_type,
//           tr.status
//       )

//       SELECT
//         cc.*,
//         CASE WHEN u.rework_id IS NOT NULL THEN true ELSE false END AS completed,
//         u.status AS updated_status
//       FROM completion_check cc
//       LEFT JOIN updated u
//         ON u.rework_id = cc.rework_id
//     `,
//     [cleanEngineNo]
//   );

//   const row = result.rows[0];

//   if (!row) {
//     return {
//       checked: true,
//       completed: false,
//       reason: "NO_PENDING_OFFLINE_OR_MANUAL_REWORK_FOUND",
//     };
//   }

//   return {
//     checked: true,
//     completed: row.completed === true,
//     reason:
//       row.completed === true
//         ? "ALL_OFFLINE_OR_MANUAL_REWORK_STAGES_OK"
//         : "ALL_OFFLINE_OR_MANUAL_REWORK_STAGES_NOT_OK_YET",
//     total_stages: Number(row.total_stages || 0),
//     ok_stages: Number(row.ok_stages || 0),
//     not_ok_stages: Number(row.not_ok_stages || 0),
//     stage_status: row.stage_status || [],
//   };
// };

// /* =====================================================
//    1. DETECT MODEL FOR REWORK
//    Body:
//    {
//      "line_id": "...",
//      "line_type": "ENGINE" | "FRAME",
//      "identifier": "ENGINE_NO_OR_VIN_NO"
//    }
// ===================================================== */

// exports.detectReworkModel = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const { line_id, line_type, identifier, engine_no, vin_no } = req.body;

//     const typedIdentifier = safeString(identifier || engine_no || vin_no);

//     if (!typedIdentifier) {
//       return res.status(400).json({
//         success: false,
//         message: "Engine No / VIN No is required",
//       });
//     }

//     let finalLineType = normalizeLineType(line_type);

//     if (!finalLineType && line_id) {
//       finalLineType = await getLineTypeByLineId(client, line_id);
//     }

//     if (!finalLineType) {
//   return res.status(400).json({
//     success: false,
//     message: "Valid line type is required. Use ENGINE or FRAME.",
//   });
// }

// /*
//   Validate the scanned identifier against production scan tables.

//   ENGINE => t_engine_scan
//   FRAME  => t_vin_scan
// */
// const productionIdentifier = await validateProductionIdentifier({
//   client,
//   identifier: typedIdentifier,
//   lineType: finalLineType,
// });

// let modelResult;

//     if (finalLineType === "ENGINE") {
//       modelResult = await client.query(
//         `
//           SELECT
//             emm.id AS mapping_id,
//             emm.model_name AS mapping_model_name,
//             emm.model_code AS mapping_model_code,
//             emm.no_of_characters,
//             emm.model_identifier,

//             m.model_id,
//             COALESCE(m.model_name, emm.model_name) AS model_name,
//             COALESCE(m.model_code, emm.model_code) AS model_code,
//             m.is_active AS model_is_active,
//             m.created_at AS model_created_at

//           FROM public.engine_model_mapping emm
//           LEFT JOIN public.m_model m
//             ON LOWER(m.model_code) = LOWER(emm.model_code)
//             OR LOWER(m.model_name) = LOWER(emm.model_name)

//           WHERE emm.is_active = true
//             AND (
//               LEFT($1, emm.no_of_characters) = emm.model_identifier
//               OR $1 ILIKE '%' || emm.model_identifier || '%'
//             )

//           ORDER BY emm.no_of_characters DESC, emm.id DESC
//           LIMIT 1
//         `,
//         [typedIdentifier]
//       );
//     } else {
//       modelResult = await client.query(
//         `
//           SELECT
//             vim.id AS mapping_id,
//             vim.identifier AS model_identifier,
//             vim.model_id,
//             vim.model_name,
//             vim.model_code,
//             vim.is_active,
//             vim.created_at

//           FROM public.vin_identifier_master vim
//           WHERE vim.is_active = true
//             AND $1 ILIKE '%' || vim.identifier || '%'

//           ORDER BY LENGTH(vim.identifier) DESC, vim.id DESC
//           LIMIT 1
//         `,
//         [typedIdentifier]
//       );
//     }

//     if (!modelResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: `No active model mapping found for ${finalLineType} identifier`,
//         line_type: finalLineType,
//         identifier: typedIdentifier,
//       });
//     }

//     const model = modelResult.rows[0];

//     if (!model.model_id) {
//       return res.status(404).json({
//         success: false,
//         message:
//           "Model mapping found, but model_id was not found in m_model. Please check model_code/model_name mapping.",
//         line_type: finalLineType,
//         identifier: typedIdentifier,
//         mapping: model,
//       });
//     }

//     return res.status(200).json({
//   success: true,
//   message:
//     finalLineType === "ENGINE"
//       ? "Engine Number validated successfully"
//       : "Frame Number validated successfully",

//   line_type: finalLineType,
//   identifier: typedIdentifier,

//   identifier_validation: {
//     exists: true,
//     source_table: productionIdentifier.source_table,
//     identifier_type: productionIdentifier.identifier_type,
//   },

//   production_data: productionIdentifier.production_data,

//   model: {
//     model_id: model.model_id,
//     model_name: model.model_name,
//     model_code: model.model_code,
//     model_identifier: model.model_identifier,
//     mapping_id: model.mapping_id,
//   },
// });
//   } catch (error) {
  

//   const statusCode = error.statusCode || 500;

//   return res.status(statusCode).json({
//     success: false,
//     code: error.code || "MODEL_DETECTION_FAILED",
//     message:
//       statusCode < 500
//         ? error.message
//         : "Failed to detect model for rework",
//     error: error.message,
//   });
// } finally {
//     client.release();
//   }
// };

// /* =====================================================
//    2. GET VALID REWORK ROUTE STAGES
// ===================================================== */

// exports.getReworkRouteStages = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const { line_id, model_id } = req.body;

//     if (!line_id || !isUuid(line_id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Valid line_id is required",
//       });
//     }

//     if (!model_id || !isUuid(model_id)) {
//       return res.status(400).json({
//         success: false,
//         message: "Valid model_id is required",
//       });
//     }

//     const result = await client.query(
//       `
//         SELECT
//           rs.route_step_id,
//           rs.route_id,
//           rs.seq_no,
//           rs.stage_id,
//           rs.operation_id,
//           rs.mandatory,
//           rs.allow_bypass,
//           rs.allow_repeat,
//           rs.max_retries,

//           r.model_id,

//           s.line_id,
//           s.stage_no,
//           s.stage_code,
//           s.stage_name,
//           s.stage_type,
//           s.is_active AS stage_is_active

//         FROM public.m_route_step rs
//         INNER JOIN public.m_route r
//           ON r.route_id = rs.route_id
//         INNER JOIN public.m_stage s
//           ON s.stage_id = rs.stage_id

//         WHERE r.model_id = $1
//           AND r.is_active = true
//           AND s.line_id = $2
//           AND s.is_active = true
//           AND UPPER(COALESCE(s.stage_type, '')) <> 'UNRESERVED'

//         ORDER BY rs.seq_no ASC, s.stage_no ASC
//       `,
//       [model_id, line_id]
//     );

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
  
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch rework route stages",
//       error: error.message,
//     });
//   } finally {
//     client.release();
//   }
// };

// /* =====================================================
//    3. SAVE MANUAL REWORK
// ===================================================== */

// exports.saveManualRework = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const {
//       line_id,
//       line_type,
//       rework_type = "MANUAL",
//       identifier,
//       engine_no,
//       vin_no,
//       stages,
//       created_by,
//     } = req.body;

//     const finalIdentifier = safeString(identifier || engine_no || vin_no);

//     if (!finalIdentifier) {
//       return res.status(400).json({
//         success: false,
//         message: "Engine No / VIN No is required",
//       });
//     }

//     if (!Array.isArray(stages) || stages.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "At least one rework stage is required",
//       });
//     }

//     let finalLineType = normalizeLineType(line_type);

//     if (!finalLineType && line_id) {
//       finalLineType = await getLineTypeByLineId(client, line_id);
//     }

//     if (!finalLineType) {
//   return res.status(400).json({
//     success: false,
//     message: "Valid line type is required. Use ENGINE or FRAME.",
//   });
// }

// /*
//   Final protection in case someone directly calls the Manual Save API
//   without first calling the Detect Model API.
// */
// const productionIdentifier = await validateProductionIdentifier({
//   client,
//   identifier: finalIdentifier,
//   lineType: finalLineType,
// });

// await client.query("BEGIN");

//     const saved = [];

//     for (const stageInput of stages) {
//       const stageConfig =
//         stageInput.config ||
//         stageInput.stage_config ||
//         stageInput.getVinByModelResponse ||
//         {};

//       const routeStep = stageConfig.routeStep || stageInput.routeStep || {};
//       const unitData = stageConfig.unitData || stageInput.unitData || {};

//       const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
//       const unitId = unitData.unit_id || stageInput.unit_id;

//       if (!routeStepId || !isUuid(routeStepId)) {
//         throw new Error(
//           `route_step_id is missing for stage ${stageInput.stage_no || ""}`
//         );
//       }

//       if (!unitId || !isUuid(unitId)) {
//         throw new Error(
//           `unit_id is missing for stage ${stageInput.stage_no || routeStep.stage_no || ""}`
//         );
//       }

//       const operationType = getStageOperationType(stageConfig, stageInput);

//       if (operationType === "PART_SCAN") {
//         const partResult = await savePartScanRework({
//           client,
//           stageInput,
//           stageConfig,
//           routeStep,
//           unitData,
//           identifier: finalIdentifier,
//           lineType: finalLineType,
//           reworkType: safeString(rework_type).toUpperCase() || "MANUAL",
//           createdBy: created_by || null,
//         });

//         saved.push(partResult);
//       } else {
//         const processResult = await saveProcessRework({
//           client,
//           stageInput,
//           stageConfig,
//           routeStep,
//           unitData,
//           identifier: finalIdentifier,
//           lineType: finalLineType,
//           reworkType: safeString(rework_type).toUpperCase() || "MANUAL",
//           createdBy: created_by || null,
//         });

//         saved.push(processResult);
//       }
//     }

//     const reworkCompletionCheck = await updateManualOfflineReworkStatusIfCompleted({
//   client,
//   engineNo: finalIdentifier,
// });

// await client.query("COMMIT");

// return res.status(200).json({
//   success: true,
//   message: "Manual rework saved successfully",
//   identifier: finalIdentifier,
//   line_type: finalLineType,
//   rework_type: safeString(rework_type).toUpperCase() || "MANUAL",
//   saved_count: saved.length,
//   saved,
//   rework_completion_check: reworkCompletionCheck,
// });
//     } catch (error) {
//     try {
//       await client.query("ROLLBACK");
//     } catch (rollbackError) {
   
//     }

  
//     const statusCode = error.statusCode || 500;
//     const isExpectedError = statusCode < 500;

//     return res.status(statusCode).json({
//       success: false,
//       code: error.code || "REWORK_SAVE_FAILED",
//       message: isExpectedError
//         ? error.message
//         : "Failed to save manual rework",
//       error: error.message,
//     });
//   } finally {
//     client.release();
//   }
// };

// /* =====================================================
//    SAVE INLINE REWORK PLAN
//    Body:
//    {
//      "line_id": "...",
//      "line_type": "ENGINE" | "FRAME",
//      "identifier": "ENGINE_NO_OR_VIN_NO",
//      "identifier_type": "ENGINE" | "VIN",
//      "model_id": "...",
//      "model_code": "...",
//      "model_name": "...",
//      "stages": [
//        {
//          "route_step_id": "...",
//          "stage_id": "...",
//          "stage_no": 2011,
//          "stage_code": "ST2011",
//          "stage_name": "Harness",
//          "stage_type": "PART_SCAN",
//          "seq_no": 1
//        }
//      ],
//      "created_by": "admin"
//    }
// ===================================================== */

// exports.saveInlineRework = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const {
//       line_id,
//       line_type,
//       identifier,
//       identifier_type,
//       engine_no,
//       vin_no,
//       model_id,
//       model_code,
//       model_name,
//       stages,
//       created_by,
//     } = req.body;

//     const finalIdentifier = safeString(identifier || engine_no || vin_no);
//     const finalIdentifierType = safeString(identifier_type).toUpperCase();

//     if (!finalIdentifier) {
//       return res.status(400).json({
//         success: false,
//         message: "Engine No / VIN No is required",
//       });
//     }

//     if (!["ENGINE", "VIN"].includes(finalIdentifierType)) {
//       return res.status(400).json({
//         success: false,
//         message: "identifier_type is required. Use ENGINE or VIN.",
//       });
//     }

//     if (!Array.isArray(stages) || stages.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select at least one stage for inline rework.",
//       });
//     }

//     let finalLineType = normalizeLineType(line_type);

//     if (!finalLineType && line_id) {
//       finalLineType = await getLineTypeByLineId(client, line_id);
//     }

//     if (!finalLineType) {
//   return res.status(400).json({
//     success: false,
//     message: "Valid line type is required. Use ENGINE or FRAME.",
//   });
// }

// /*
//   Final protection for direct Inline Save API calls.
// */
// const productionIdentifier = await validateProductionIdentifier({
//   client,
//   identifier: finalIdentifier,
//   lineType: finalLineType,
// });

// const selectedReworkStages = stages.map((stage) => ({
//   route_step_id: stage.route_step_id || null,
//   route_id: stage.route_id || null,
//   stage_id: stage.stage_id || null,
//   operation_id: stage.operation_id || null,
//   seq_no: stage.seq_no || null,
//   stage_no: stage.stage_no || null,
//   stage_code: stage.stage_code || null,
//   stage_name: stage.stage_name || null,
//   stage_type: stage.stage_type || null,
//   mandatory: stage.mandatory || false,
//   allow_bypass: stage.allow_bypass || false,
//   allow_repeat: stage.allow_repeat || false,
//   max_retries: stage.max_retries || null,

//   // New meaning
//   rework_required: true,
//   bypass_on_main_line: false,
// }));

// const allStagesResult = await client.query(
//   `
//     SELECT
//       rs.route_step_id,
//       rs.route_id,
//       rs.seq_no,
//       rs.stage_id,
//       rs.operation_id,
//       rs.mandatory,
//       rs.allow_bypass,
//       rs.allow_repeat,
//       rs.max_retries,

//       s.line_id,
//       s.stage_no,
//       s.stage_code,
//       s.stage_name,
//       s.stage_type

//     FROM public.m_route_step rs
//     INNER JOIN public.m_route r
//       ON r.route_id = rs.route_id
//     INNER JOIN public.m_stage s
//       ON s.stage_id = rs.stage_id

//     WHERE r.model_id = $1
//       AND r.is_active = true
//       AND s.line_id = $2
//       AND s.is_active = true
//       AND UPPER(COALESCE(s.stage_type, '')) <> 'UNRESERVED'

//     ORDER BY rs.seq_no ASC, s.stage_no ASC
//   `,
//   [model_id, line_id]
// );

// const allRouteStages = allStagesResult.rows || [];

// const selectedRouteStepIds = new Set(
//   selectedReworkStages
//     .map((stage) => stage.route_step_id)
//     .filter(Boolean)
// );

// const isFullInlineRework =
//   allRouteStages.length > 0 &&
//   selectedRouteStepIds.size === allRouteStages.length;

//   const bypassStages = isFullInlineRework
//   ? []
//   : allRouteStages
//       .filter((stage) => !selectedRouteStepIds.has(stage.route_step_id))
//       .map((stage) => ({
//         route_step_id: stage.route_step_id || null,
//         route_id: stage.route_id || null,
//         stage_id: stage.stage_id || null,
//         operation_id: stage.operation_id || null,
//         seq_no: stage.seq_no || null,
//         stage_no: stage.stage_no || null,
//         stage_code: stage.stage_code || null,
//         stage_name: stage.stage_name || null,
//         stage_type: stage.stage_type || null,
//         mandatory: stage.mandatory || false,
//         allow_bypass: stage.allow_bypass || false,
//         allow_repeat: stage.allow_repeat || false,
//         max_retries: stage.max_retries || null,

//         rework_required: false,
//         bypass_on_main_line: true,
//       }));

//     const payload = {
//   rework_type: "INLINE",
//   identifier: finalIdentifier,
//   identifier_type: finalIdentifierType,
//   line_id: line_id || null,
//   line_type: finalLineType,
//   model_id: model_id || null,
//   model_code: model_code || null,
//   model_name: model_name || null,

//   selected_rework_stages: selectedReworkStages,

//   // Keep this only if your old scanner/PLC logic reads this key
//   bypass_on_main_line_stages: bypassStages,

//   selected_stage_count: selectedReworkStages.length,
//   total_route_stage_count: allRouteStages.length,
//   bypass_stage_count: bypassStages.length,

//   is_full_inline_rework: isFullInlineRework,
//   control_mode: isFullInlineRework
//     ? "FULL_VIN_EIN_REMAKE_WITHOUT_BYPASS"
//     : "SELECTED_STAGE_INLINE_REWORK",

//   created_by: created_by || null,
//   saved_at: new Date().toISOString(),
// };

//     const result = await client.query(
//       `
//         INSERT INTO public.t_inline_rework_plan
//         (
//           identifier,
//           identifier_type,
//           engine_no,
//           vin_no,
//           line_id,
//           line_type,
//           model_id,
//           model_code,
//           model_name,
//           inline_name,
//           payload,
//           is_active,
//           created_by,
//           updated_at
//         )
//         VALUES
//         (
//           $1,
//           $2,
//           $3,
//           $4,
//           $5,
//           $6,
//           $7,
//           $8,
//           $9,
//           $10,
//           $11::jsonb,
//           true,
//           $12,
//           CURRENT_TIMESTAMP
//         )
//         ON CONFLICT (identifier)
//         DO UPDATE SET
//           identifier_type = EXCLUDED.identifier_type,
//           engine_no = EXCLUDED.engine_no,
//           vin_no = EXCLUDED.vin_no,
//           line_id = EXCLUDED.line_id,
//           line_type = EXCLUDED.line_type,
//           model_id = EXCLUDED.model_id,
//           model_code = EXCLUDED.model_code,
//           model_name = EXCLUDED.model_name,
//           inline_name = EXCLUDED.inline_name,
//           payload = EXCLUDED.payload,
//           is_active = true,
//           created_by = EXCLUDED.created_by,
//           updated_at = CURRENT_TIMESTAMP
//         RETURNING *
//       `,
//       [
//         finalIdentifier,
//         finalIdentifierType,
//         finalIdentifierType === "ENGINE" ? finalIdentifier : null,
//         finalIdentifierType === "VIN" ? finalIdentifier : null,
//         line_id || null,
//         finalLineType,
//         model_id || null,
//         model_code || null,
//         model_name || null,
//         "INLINE_REWORK",
//         JSON.stringify(payload),
//         created_by || null,
//       ]
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Inline rework plan saved successfully",
//       identifier: finalIdentifier,
//       identifier_type: finalIdentifierType,
//       line_type: finalLineType,
//       selected_stage_count: selectedReworkStages.length,
// bypass_stage_count: bypassStages.length,
// is_full_inline_rework: isFullInlineRework,
// control_mode: payload.control_mode,
//       data: result.rows[0],
//     });
//   } catch (error) {


//   const statusCode = error.statusCode || 500;

//   return res.status(statusCode).json({
//     success: false,
//     code: error.code || "INLINE_REWORK_SAVE_FAILED",
//     message:
//       statusCode < 500
//         ? error.message
//         : "Failed to save inline rework plan",
//     error: error.message,
//   });
// } finally {
//     client.release();
//   }
// };

// const parseJsonObject = (value) => {
//   if (!value) return {};

//   if (typeof value === "object") return value;

//   try {
//     return JSON.parse(value);
//   } catch {
//     return {};
//   }
// };

// const getExistingPartBarcode = (existingPayload, existingDbBarcode, req) => {
//   const parts = Array.isArray(existingPayload?.parts)
//     ? existingPayload.parts
//     : [];

//   const matchedPart =
//     parts.find(
//       (p) =>
//         (req?.part_id && p?.part_id === req.part_id) ||
//         (req?.part_no && p?.part_no === req.part_no) ||
//         (req?.part_name && p?.part_name === req.part_name)
//     ) || parts[0];

//   return (
//     matchedPart?.current_barcode ||
//     matchedPart?.last_rework_barcode ||
//     matchedPart?.barcode ||
//     matchedPart?.original_barcode ||
//     existingDbBarcode ||
//     null
//   );
// };

// const mergePartScanReworkPayload = ({
//   existingPayload,
//   existingDbBarcode,
//   identifier,
//   routeStep,
//   routeStepId,
//   validationDetails,
//   validationErrors,
//   finalResult,
//   firstBarcode,
// }) => {
//   const nowIso = new Date().toISOString();

//   const oldPayload = parseJsonObject(existingPayload);

//   const oldParts = Array.isArray(oldPayload.parts) ? oldPayload.parts : [];

//   const newReworkAttempts = [];
//   const updatedParts = [];

//   validationDetails.forEach((detail, index) => {
//     const oldPart =
//       oldParts.find(
//         (p) =>
//           (detail?.part_id && p?.part_id === detail.part_id) ||
//           (detail?.part_no && p?.part_no === detail.part_no) ||
//           (detail?.part_name && p?.part_name === detail.part_name)
//       ) ||
//       oldParts[index] ||
//       {};

//     const scans = Array.isArray(oldPart.scans) ? oldPart.scans : [];
//     const reworks = Array.isArray(oldPart.reworks) ? oldPart.reworks : [];

//     const firstNewScan =
//       Array.isArray(detail.scans) && detail.scans.length
//         ? detail.scans.find((s) => s.barcode) || detail.scans[0]
//         : null;

//     const newBarcode = firstNewScan?.barcode || firstBarcode || null;

//     const previousBarcode =
//       oldPart.current_barcode ||
//       oldPart.last_rework_barcode ||
//       oldPart.barcode ||
//       oldPart.original_barcode ||
//       existingDbBarcode ||
//       null;

//     const originalBarcode =
//       oldPart.original_barcode ||
//       oldPart.barcode ||
//       previousBarcode ||
//       newBarcode ||
//       null;

//     const reworkEntry = {
//       type: "REWORK",
//       regex: detail.regex_pattern || null,
//       result: detail.result || finalResult,
//       barcode: newBarcode,
//       is_rework: true,
//       timestamp: nowIso,
//       previous_barcode: previousBarcode,
//     };

//     const topReworkAttempt = {
//       type: "REWORK",
//       reason: "REWORK",
//       result: detail.result || finalResult,
//       barcode: newBarcode,
//       part_id: detail.part_id || null,
//       part_no: detail.part_no || null,
//       part_name: detail.part_name || null,
//       timestamp: nowIso,
//       route_step_id: routeStepId,
//       previous_barcode: previousBarcode,
//     };

//     newReworkAttempts.push(topReworkAttempt);

//     updatedParts.push({
//       ...oldPart,

//       scans: [...scans, reworkEntry],
//       reworks: [...reworks, reworkEntry],

//       reason: "REWORK",
//       result: detail.result || finalResult,

//       part_id: detail.part_id || oldPart.part_id || null,
//       part_no: detail.part_no || oldPart.part_no || null,
//       part_name: detail.part_name || oldPart.part_name || null,

//       barcode: oldPart.barcode || originalBarcode,
//       original_barcode: originalBarcode,
//       current_barcode: newBarcode,
//       last_rework_barcode: newBarcode,

//       is_reworked: true,
//       reworked_at: nowIso,
//       scanned_qty: oldPart.scanned_qty || detail.scans?.length || 1,
//       required_qty: oldPart.required_qty || detail.qty_required || 1,
//       rework_count: Number(oldPart.rework_count || 0) + 1,
//     });
//   });

//   const untouchedOldParts = oldParts.filter((oldPart) => {
//     return !updatedParts.some(
//       (updatedPart) =>
//         (oldPart?.part_id && oldPart.part_id === updatedPart.part_id) ||
//         (oldPart?.part_no && oldPart.part_no === updatedPart.part_no)
//     );
//   });

//   return {
//     ...oldPayload,

//     vin: oldPayload.vin || identifier,
//     result: finalResult === "OK" ? "PASS" : "FAIL",
//     stage_no: routeStep.stage_no,
//     route_step_id: routeStepId,

//     parts: [...updatedParts, ...untouchedOldParts],

//     is_reworked: true,
//     completed_at: nowIso,
//     last_rework_at: nowIso,

//     wrong_attempts: Array.isArray(oldPayload.wrong_attempts)
//       ? oldPayload.wrong_attempts
//       : [],

//     rework_attempts: [
//       ...(Array.isArray(oldPayload.rework_attempts)
//         ? oldPayload.rework_attempts
//         : []),
//       ...newReworkAttempts,
//     ],

//     validation_errors: validationErrors,
//   };
// };


// const savePartScanRework = async ({
//   client,
//   stageInput,
//   stageConfig,
//   routeStep,
//   unitData,
//   identifier,
//   lineType,
//   reworkType,
//   createdBy,
// }) => {
//   const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
//   const unitId = unitData.unit_id || stageInput.unit_id;
//   const shiftNo = stageConfig.shift_no || stageInput.shift_no || null;

//   const partRequirements = Array.isArray(stageConfig.partRequirements)
//     ? stageConfig.partRequirements
//     : [];

//   const providedScans = Array.isArray(stageInput.part_scans)
//     ? stageInput.part_scans
//     : Array.isArray(stageInput.scans)
//     ? stageInput.scans
//     : [];

//   const existingResult = await client.query(
//   `
//     SELECT
//       scan_id,
//       unit_id,
//       route_step_id,
//       part_id,
//       barcode_value,
//       result,
//       vin_no,
//       shift_no,
//       payload
//     FROM public.t_part_scan
//     WHERE vin_no = $1
//       AND route_step_id = $2
//     ORDER BY event_ts DESC, scan_id DESC
//     LIMIT 1
//   `,
//   [identifier, routeStepId]
// );

//   const existingRow = existingResult.rows[0] || null;

//   if (existingRow && safeString(existingRow.vin_no) !== safeString(identifier)) {
//   const err = new Error(
//     `VIN/Engine mismatch. Entered ${identifier}, but matched DB row belongs to ${existingRow.vin_no}. Rework stopped.`
//   );
//   err.statusCode = 409;
//   err.code = "VIN_ENGINE_MISMATCH";
//   throw err;
// }

//   if (!existingRow) {
//     throwFreshEngineVinError({
//       identifier,
//       stageNo: routeStep.stage_no || stageInput.stage_no,
//       stageName: routeStep.stage_name || stageInput.stage_name,
//       tableName: "part scan",
//     });
//   }

//   const existingPayload = parseJsonObject(existingRow.payload);
//   const existingDbBarcode = existingRow.barcode_value || null;

//   const validationDetails = [];
//   const validationErrors = [];

//   let firstPartId = existingRow.part_id || null;
//   let firstBarcode = safeString(stageInput.barcode_value || stageInput.barcode);

//   if (partRequirements.length > 0) {
//     partRequirements.forEach((req, reqIndex) => {
//       const qtyRequired = Number(req.qty_required || 1);

//       const matchedInput =
//         providedScans.find(
//           (scan) =>
//             scan?.part_id === req.part_id ||
//             scan?.req_id === req.req_id ||
//             scan?.part_no === req.part_no
//         ) ||
//         providedScans[reqIndex] ||
//         {};

//       let barcodes = [];

//       if (Array.isArray(matchedInput.barcodes)) {
//         barcodes = matchedInput.barcodes;
//       } else if (Array.isArray(matchedInput.barcode_values)) {
//         barcodes = matchedInput.barcode_values;
//       } else if (Array.isArray(matchedInput.scans)) {
//         barcodes = matchedInput.scans.map(
//           (x) => x?.barcode_value || x?.barcode || x
//         );
//       } else {
//         const singleBarcode =
//           matchedInput.barcode_value ||
//           matchedInput.barcode ||
//           matchedInput.value ||
//           stageInput.barcode_value ||
//           stageInput.barcode;

//         if (singleBarcode) barcodes = [singleBarcode];
//       }

//       if (!firstPartId && req.part_id) firstPartId = req.part_id;
//       if (!firstBarcode && barcodes[0]) firstBarcode = safeString(barcodes[0]);

//       if (req.mandatory && barcodes.length < qtyRequired) {
//         validationErrors.push(
//           `${req.part_name || req.part_no || "Part"} requires ${qtyRequired} scan(s)`
//         );
//       }

//       const checkedBarcodes = [];

//       for (let i = 0; i < Math.max(qtyRequired, barcodes.length); i++) {
//         const barcode = barcodes[i] || "";
//         const check = validateBarcodeWithRequirement(barcode, req);

//         if (check.issues.length) {
//           validationErrors.push(
//             `${req.part_name || req.part_no || "Part"}: ${check.issues.join(", ")}`
//           );
//         }

//         checkedBarcodes.push({
//           index: i + 1,
//           regex: req.regex_pattern || null,
//           barcode: check.barcode,
//           result: check.result,
//           issues: check.issues,
//         });
//       }

//       validationDetails.push({
//         req_id: req.req_id,
//         part_id: req.part_id,
//         part_no: req.part_no,
//         part_name: req.part_name,
//         qty_required: qtyRequired,
//         regex_pattern: req.regex_pattern,
//         min_len: req.min_len,
//         max_len: req.max_len,
//         allow_duplicate: req.allow_duplicate,
//         mandatory: req.mandatory,
//         result: checkedBarcodes.some((x) => x.result === "NOK") ? "NOK" : "OK",
//         scans: checkedBarcodes,
//       });
//     });
//   } else {
//     if (!firstBarcode) {
//       validationErrors.push("Barcode is required");
//     }

//     const previousBarcode = getExistingPartBarcode(
//       existingPayload,
//       existingDbBarcode,
//       null
//     );

//     validationDetails.push({
//       part_id: existingRow.part_id || null,
//       part_no: null,
//       part_name: null,
//       qty_required: 1,
//       regex_pattern: null,
//       result: firstBarcode ? "OK" : "NOK",
//       scans: [
//         {
//           index: 1,
//           barcode: firstBarcode,
//           result: firstBarcode ? "OK" : "NOK",
//           issues: firstBarcode ? [] : ["Barcode is required"],
//           previous_barcode: previousBarcode,
//         },
//       ],
//     });
//   }

//   const finalResult = validationErrors.length ? "NOK" : "OK";

//   const mergedPayload = mergePartScanReworkPayload({
//     existingPayload,
//     existingDbBarcode,
//     identifier,
//     routeStep,
//     routeStepId,
//     validationDetails,
//     validationErrors,
//     finalResult,
//     firstBarcode,
//   });

//   const result = await client.query(
//     `
//       UPDATE public.t_part_scan
//       SET
//         event_ts = now(),
//         unit_id = COALESCE(unit_id, $1),
//         part_id = COALESCE($2, part_id),
//         barcode_value = COALESCE($3, barcode_value),
//         result = $4,
//         reason = 'REWORK',
//         line_status = 'REWORK',
//         shift_no = COALESCE($5, shift_no),
//         payload = $6::jsonb
//       WHERE scan_id = $7
//       RETURNING
//         scan_id,
//         unit_id,
//         vin_no,
//         route_step_id,
//         result,
//         line_status,
//         barcode_value,
//         payload
//     `,
//     [
//       existingRow.unit_id || unitId,
//       firstPartId,
//       firstBarcode || existingDbBarcode || null,
//       finalResult,
//       shiftNo,
//       JSON.stringify(mergedPayload),
//       existingRow.scan_id,
//     ]
//   );

//   return {
//     table: "t_part_scan",
//     action: "REWORK_UPDATE_ONLY",
//     stage_no: routeStep.stage_no || stageInput.stage_no,
//     stage_name: routeStep.stage_name || stageInput.stage_name,
//     result: finalResult,
//     validation_errors: validationErrors,
//     previous_barcode: existingDbBarcode,
//     current_barcode: firstBarcode || existingDbBarcode || null,
//     row: result.rows[0],
//   };
// };


// const getExistingProcessValues = (oldPayload) => {
//   if (!oldPayload || typeof oldPayload !== "object") return [];

//   if (Array.isArray(oldPayload.current_values)) {
//     return oldPayload.current_values;
//   }

//   if (Array.isArray(oldPayload.last_rework_values)) {
//     return oldPayload.last_rework_values;
//   }

//   if (Array.isArray(oldPayload.entered_values)) {
//     return oldPayload.entered_values;
//   }

//   if (Array.isArray(oldPayload.values)) {
//     return oldPayload.values;
//   }

//   if (Array.isArray(oldPayload.attempts)) {
//     return oldPayload.attempts;
//   }

//   return [];
// };

// const mergeProcessReworkPayload = ({
//   existingPayload,
//   identifier,
//   routeStep,
//   routeStepId,
//   recipeProcess,
//   enteredValuesPayload,
//   validationErrors,
//   finalResult,
//   lineType,
//   reworkType,
//   createdBy,
// }) => {
//   const nowIso = new Date().toISOString();

//   const oldPayload = parseJsonObject(existingPayload);

//   const previousValues = getExistingProcessValues(oldPayload);

//   const reworkEnteredValues = enteredValuesPayload.map((item) => ({
//     ...item,
//     type: "REWORK",
//     is_rework: true,
//     timestamp: nowIso,
//   }));

//   const reworkAttempt = {
//     type: "REWORK",
//     reason: "REWORK",
//     result: finalResult,
//     is_rework: true,
//     timestamp: nowIso,

//     identifier,
//     line_type: lineType,
//     rework_type: reworkType,
//     created_by: createdBy,

//     route_step_id: routeStepId,
//     stage_no: routeStep.stage_no || null,
//     stage_name: routeStep.stage_name || null,
//     operation_type: routeStep.operation_type || "PROCESS",
//     process_type: routeStep.process_type || null,

//     previous_values: previousValues,
//     new_values: reworkEnteredValues,
//     validation_errors: validationErrors,
//   };

//   return {
//     ...oldPayload,

//     rework: true,
//     remark: "REWORK",
//     is_reworked: true,

//     identifier,
//     line_type: lineType,
//     rework_type: reworkType,
//     created_by: createdBy,

//     route_step_id: routeStepId,
//     stage_no: routeStep.stage_no || oldPayload.stage_no || null,
//     stage_name: routeStep.stage_name || oldPayload.stage_name || null,
//     operation_type:
//       routeStep.operation_type || oldPayload.operation_type || "PROCESS",
//     process_type: routeStep.process_type || oldPayload.process_type || null,

//     result: finalResult,
//     last_result: finalResult,

//     recipe_process: oldPayload.recipe_process || recipeProcess,

//     original_values:
//       oldPayload.original_values ||
//       oldPayload.first_values ||
//       previousValues ||
//       [],

//     previous_values: previousValues,
//     current_values: reworkEnteredValues,
//     last_rework_values: reworkEnteredValues,

//     entered_values: [
//       ...(Array.isArray(oldPayload.entered_values)
//         ? oldPayload.entered_values
//         : []),
//       ...reworkEnteredValues,
//     ],

//     rework_attempts: [
//       ...(Array.isArray(oldPayload.rework_attempts)
//         ? oldPayload.rework_attempts
//         : []),
//       reworkAttempt,
//     ],

//     rework_count: Number(oldPayload.rework_count || 0) + 1,
//     reworked_at: oldPayload.reworked_at || nowIso,
//     last_rework_at: nowIso,
//     completed_at: nowIso,

//     validation_errors: validationErrors,
//     saved_at: nowIso,
//   };
// };

// /* =====================================================
//    PROCESS REWORK UPSERT
// ===================================================== */
// const saveProcessRework = async ({
//   client,
//   stageInput,
//   stageConfig,
//   routeStep,
//   unitData,
//   identifier,
//   lineType,
//   reworkType,
//   createdBy,
// }) => {
//   const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
//   const unitId = unitData.unit_id || stageInput.unit_id;
//   const shiftNo = stageConfig.shift_no || stageInput.shift_no || null;

//   const recipeProcess = Array.isArray(stageConfig.recipeProcess)
//     ? stageConfig.recipeProcess
//     : [];

//   if (!recipeProcess.length) {
//     throw new Error(
//       `recipeProcess is missing for process stage ${
//         routeStep.stage_no || stageInput.stage_no
//       }`
//     );
//   }

//   /* =====================================================
//      1. FETCH EXISTING PROCESS RESULT
//      Important:
//      t_process_result has no unique key on vin_no + route_step_id,
//      so we select latest row and update only that result_id.
//   ====================================================== */

//     const existingResult = await client.query(
//   `
//     SELECT
//       result_id,
//       unit_id,
//       route_step_id,
//       value_payload,
//       result,
//       lsl,
//       usl,
//       program_no,
//       tool_id,
//       vin_no,
//       shift_no
//     FROM public.t_process_result
//     WHERE vin_no = $1
//       AND route_step_id = $2
//     ORDER BY event_ts DESC, result_id DESC
//     LIMIT 1
//   `,
//   [identifier, routeStepId]
// );

//   const existingRow = existingResult.rows[0] || null;

//   if (existingRow && safeString(existingRow.vin_no) !== safeString(identifier)) {
//   const err = new Error(
//     `VIN/Engine mismatch. Entered ${identifier}, but matched DB row belongs to ${existingRow.vin_no}. Rework stopped.`
//   );
//   err.statusCode = 409;
//   err.code = "VIN_ENGINE_MISMATCH";
//   throw err;
// }

//   if (!existingRow) {
//     throwFreshEngineVinError({
//       identifier,
//       stageNo: routeStep.stage_no || stageInput.stage_no,
//       stageName: routeStep.stage_name || stageInput.stage_name,
//       tableName: "process result",
//     });
//   }

//   const existingPayload = parseJsonObject(existingRow.value_payload);

//   /* =====================================================
//      2. VALIDATE NEW REWORK VALUES
//   ====================================================== */

//   const enteredValuesPayload = [];
//   const validationErrors = [];

//   recipeProcess.forEach((recipeItem, recipeIndex) => {
//     const defaultLsl = toNumberOrNull(recipeItem.lsl);
// const defaultUsl = toNumberOrNull(recipeItem.usl);

//     const tighteningCount = Number(recipeItem.tightening_cnt || 1);
//     const inputValues = getProcessInputValues(
//       stageInput,
//       recipeItem,
//       recipeIndex
//     );

//     if (inputValues.length < tighteningCount) {
//       validationErrors.push(
//         `${
//           recipeItem.program_name || recipeItem.tool_code || "Process"
//         } requires ${tighteningCount} value(s)`
//       );
//     }

//     const finalCount = Math.max(tighteningCount, inputValues.length);

//     for (let i = 0; i < finalCount; i++) {
//       const rawValue = inputValues[i];
//       const value = toNumberOrNull(rawValue);

//       const { lsl, usl } = getTorqueRangeByIndex({
//   recipeItem,
//   valueIndex: i,
//   routeStep,
//   lineType,
// });

//       const issues = [];

//       if (value === null) {
//         issues.push("Value is required");
//       } else {
//         if (lsl !== null && value < lsl) {
//           issues.push(`Value is below LSL ${lsl}`);
//         }

//         if (usl !== null && value > usl) {
//           issues.push(`Value is above USL ${usl}`);
//         }
//       }

//       if (issues.length) {
//         validationErrors.push(
//           `${recipeItem.program_name || recipeItem.tool_code || "Process"} Value ${
//             i + 1
//           }: ${issues.join(", ")}`
//         );
//       }

//       enteredValuesPayload.push({
//         tool_id: recipeItem.tool_id || null,
//         tool_code: recipeItem.tool_code || null,
//         tool_type: recipeItem.tool_type || null,
//         program_id: recipeItem.program_id || null,
//         program_no: recipeItem.program_no || null,
//         program_name: recipeItem.program_name || null,

//         index: i + 1,
//         value,
//         unit: recipeItem.unit || null,
//         lsl,
//         usl,

//         result: issues.length ? "NOK" : "OK",
//         issues,
//       });
//     }
//   });

//   const finalResult = validationErrors.length ? "NOK" : "OK";

//   const firstRecipe = recipeProcess[0];

//   const dbToolId = firstRecipe?.tool_id || existingRow?.tool_id || null;

//   const dbProgramNo = firstRecipe?.program_no
//     ? Number(firstRecipe.program_no)
//     : existingRow?.program_no || null;

//   const dbLsl =
//     toNumberOrNull(firstRecipe?.lsl) !== null
//       ? toNumberOrNull(firstRecipe?.lsl)
//       : existingRow?.lsl || null;

//   const dbUsl =
//     toNumberOrNull(firstRecipe?.usl) !== null
//       ? toNumberOrNull(firstRecipe?.usl)
//       : existingRow?.usl || null;

//   /* =====================================================
//      3. MERGE OLD PAYLOAD + NEW REWORK VALUES
//   ====================================================== */

//   const mergedPayload = mergeProcessReworkPayload({
//     existingPayload,
//     identifier,
//     routeStep,
//     routeStepId,
//     recipeProcess,
//     enteredValuesPayload,
//     validationErrors,
//     finalResult,
//     lineType,
//     reworkType,
//     createdBy,
//   });

//   /* =====================================================
//      4. UPDATE EXISTING LATEST ROW OR INSERT NEW
//   ====================================================== */

//   if (existingRow) {
//     const updateResult = await client.query(
//       `
//         UPDATE public.t_process_result
// SET
//   event_ts = now(),
//   unit_id = COALESCE(unit_id, $1),
//   tool_id = $2,
//           program_no = $3,
//           result = $4,
//           value_payload = $5::jsonb,
//           lsl = $6,
//           usl = $7,
//           line_status = 'REWORK',
//           shift_no = $8
//         WHERE result_id = $9
//         RETURNING
//           result_id,
//           vin_no,
//           route_step_id,
//           result,
//           line_status,
//           value_payload
//       `,
//       [
//         existingRow.unit_id || unitId,
//         dbToolId,
//         dbProgramNo,
//         finalResult,
//         JSON.stringify(mergedPayload),
//         dbLsl,
//         dbUsl,
//         shiftNo,
//         existingRow.result_id,
//       ]
//     );

//     return {
//       table: "t_process_result",
//       action: "REWORK_MERGE_UPDATE",
//       stage_no: routeStep.stage_no || stageInput.stage_no,
//       stage_name: routeStep.stage_name || stageInput.stage_name,
//       result: finalResult,
//       validation_errors: validationErrors,
//       previous_values: getExistingProcessValues(existingPayload),
//       current_values: enteredValuesPayload,
//       row: updateResult.rows[0],
//     };
//   }

  

//   return {
//     table: "t_process_result",
//     action: "REWORK_INSERT",
//     stage_no: routeStep.stage_no || stageInput.stage_no,
//     stage_name: routeStep.stage_name || stageInput.stage_name,
//     result: finalResult,
//     validation_errors: validationErrors,
//     previous_values: [],
//     current_values: enteredValuesPayload,
//     row: insertResult.rows[0],
//   };
// };




// Rework Code with proper Inline,Manual Stage selection for rework + SAP integration for EIN
const pool = require("../db");

/* =========================================================

/* ===================== HELPERS ===================== */

const isUuid = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );

const safeString = (value) => String(value || "").trim();

const isEngineGBDGBDNStage30 = (routeStep, lineType) => {
  const stageNo = Number(routeStep?.stage_no || 0);
  const stageName = safeString(routeStep?.stage_name).toUpperCase();
  const finalLineType = safeString(lineType).toUpperCase();

  return (
    finalLineType === "ENGINE" &&
    (
      stageNo === 1030 ||
      stageName.includes("GBD") ||
      stageName.includes("GBDN")
    )
  );
};

const getTorqueRangeByIndex = ({ recipeItem, valueIndex, routeStep, lineType }) => {
  if (isEngineGBDGBDNStage30(routeStep, lineType)) {
    if (valueIndex === 0) {
      return {
        lsl: 60,
        usl: 70,
      };
    }

    if (valueIndex === 1) {
      return {
        lsl: 130,
        usl: 140,
      };
    }
  }

  return {
    lsl: toNumberOrNull(recipeItem?.lsl),
    usl: toNumberOrNull(recipeItem?.usl),
  };
};

const toNumberOrNull = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const escapeRegex = (value) => {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const normalizeLineType = (lineType) => {
  const value = safeString(lineType).toUpperCase();

  if (["ENGINE", "ENGINE_LINE", "ENGINE ASSEMBLY", "ENGINE ASSEMBLY LINE"].includes(value)) {
    return "ENGINE";
  }

  if (["FRAME", "FRAME_LINE", "FRAME ASSEMBLY", "FRAME ASSEMBLY LINE"].includes(value)) {
    return "FRAME";
  }

  return "";
};

const throwFreshEngineVinError = ({
  identifier,
  stageNo,
  stageName,
  tableName,
}) => {
  const stageText = stageNo
    ? `ST ${stageNo}${stageName ? ` - ${stageName}` : ""}`
    : "selected stage";

  const err = new Error(
    `No existing ${tableName} entry found for ${identifier} at ${stageText}. It is a fresh Engine/VIN. Rework is allowed only on existing production data.`
  );

  err.statusCode = 409;
  err.code = "FRESH_ENGINE_VIN";
  throw err;
};

const normalizeResult = (value) => {
  const v = safeString(value).toUpperCase();
  return v === "NOK" ? "NOK" : "OK";
};

const getLineTypeByLineId = async (client, lineId) => {
  if (!lineId || !isUuid(lineId)) return "";

  const result = await client.query(
    `
      SELECT line_id, line_code, line_name
      FROM public.m_line
      WHERE line_id = $1
      LIMIT 1
    `,
    [lineId]
  );

  if (!result.rows.length) return "";

  const line = result.rows[0];
  const lineCode = safeString(line.line_code);
  const lineName = safeString(line.line_name).toLowerCase();

  if (lineCode === "041" || lineName.includes("engine")) return "ENGINE";
  if (lineCode === "042" || lineName.includes("frame")) return "FRAME";

  return "";
};

const validateProductionIdentifier = async ({
  client,
  identifier,
  lineType,
}) => {
  const cleanIdentifier = safeString(identifier);
  const finalLineType = normalizeLineType(lineType);

  if (!cleanIdentifier) {
    const error = new Error("Engine No / VIN No is required");
    error.statusCode = 400;
    error.code = "IDENTIFIER_REQUIRED";
    throw error;
  }

  if (finalLineType === "ENGINE") {
    const engineResult = await client.query(
      `
        SELECT
          eng_id,
          engine_no,
          sku,
          created_at
        FROM public.t_engine_scan
        WHERE UPPER(TRIM(engine_no)) = UPPER(TRIM($1))
        ORDER BY created_at DESC
        LIMIT 1
      `,
      [cleanIdentifier]
    );

    if (!engineResult.rows.length) {
      const error = new Error(
        `Engine Number "${cleanIdentifier}" does not exist in production records.`
      );

      error.statusCode = 404;
      error.code = "ENGINE_NOT_FOUND";
      throw error;
    }

    return {
      exists: true,
      line_type: "ENGINE",
      identifier_type: "ENGINE",
      identifier: cleanIdentifier,
      source_table: "t_engine_scan",
      production_data: engineResult.rows[0],
    };
  }

  if (finalLineType === "FRAME") {
    const vinResult = await client.query(
      `
        SELECT
          vin_id,
          vin_no,
          model_code,
          created_at
        FROM public.t_vin_scan
        WHERE UPPER(TRIM(vin_no)) = UPPER(TRIM($1))
        ORDER BY created_at DESC
        LIMIT 1
      `,
      [cleanIdentifier]
    );

    if (!vinResult.rows.length) {
      const error = new Error(
        `Frame/VIN Number "${cleanIdentifier}" does not exist in production records.`
      );

      error.statusCode = 404;
      error.code = "VIN_NOT_FOUND";
      throw error;
    }

    return {
      exists: true,
      line_type: "FRAME",
      identifier_type: "VIN",
      identifier: cleanIdentifier,
      source_table: "t_vin_scan",
      production_data: vinResult.rows[0],
    };
  }

  const error = new Error(
    "Valid line type is required. Use ENGINE or FRAME."
  );

  error.statusCode = 400;
  error.code = "INVALID_LINE_TYPE";
  throw error;
};

const buildBarcodeRegex = (regexPattern, partNo) => {
  let pattern = safeString(regexPattern);

  if (!pattern) return null;

  const safePartNo = escapeRegex(partNo);

  pattern = pattern.replace(/\(PART_CODE\)/g, safePartNo);
  pattern = pattern.replace(/PART_CODE/g, safePartNo);

  return new RegExp(pattern);
};

const validateBarcodeWithRequirement = (barcode, requirement) => {
  const issues = [];
  const cleanBarcode = safeString(barcode);

  const partNo = requirement?.part_no || "";
  const regexPattern = requirement?.regex_pattern || "";
  const minLen = Number(requirement?.min_len || 0);
  const maxLen = Number(requirement?.max_len || 0);

  if (!cleanBarcode) {
    issues.push("Barcode is required");
    return {
      barcode: cleanBarcode,
      result: "NOK",
      issues,
    };
  }

  if (minLen > 0 && cleanBarcode.length < minLen) {
    issues.push(`Barcode length must be at least ${minLen}`);
  }

  if (maxLen > 0 && cleanBarcode.length > maxLen) {
    issues.push(`Barcode length must not exceed ${maxLen}`);
  }

  if (regexPattern) {
    try {
      const regex = buildBarcodeRegex(regexPattern, partNo);

      if (regex && !regex.test(cleanBarcode)) {
        issues.push(`Barcode does not match regex pattern`);
      }
    } catch (err) {
      issues.push(`Invalid regex pattern configured for part ${partNo || ""}`);
    }
  }

  return {
    barcode: cleanBarcode,
    result: issues.length ? "NOK" : "OK",
    issues,
  };
};

const getStageOperationType = (stageConfig, stageInput) => {
  const routeStep = stageConfig?.routeStep || stageInput?.routeStep || {};

  return safeString(
    routeStep.operation_type ||
    routeStep.stage_type ||
    stageInput.stage_type ||
    stageInput.operation_type
  ).toUpperCase();
};

const getProcessInputValues = (stageInput, recipeItem, recipeIndex) => {
  const raw =
    stageInput.process_values ||
    stageInput.entered_values ||
    stageInput.values ||
    [];

  if (Array.isArray(raw)) {
    if (!raw.length) return [];

    if (
      typeof raw[0] === "number" ||
      typeof raw[0] === "string" ||
      raw[0] === null
    ) {
      return raw;
    }

    const matched =
      raw.find(
        (item) =>
          item?.tool_id === recipeItem?.tool_id ||
          Number(item?.program_no) === Number(recipeItem?.program_no) ||
          Number(item?.program_id) === Number(recipeItem?.program_id)
      ) || raw[recipeIndex];

    if (!matched) return [];

    if (Array.isArray(matched.values)) return matched.values;
    if (Array.isArray(matched.entered_values)) return matched.entered_values;
    if (Array.isArray(matched.process_values)) return matched.process_values;

    if (matched.value !== undefined) return [matched.value];
    if (matched.torque !== undefined) return [matched.torque];
    if (matched.reading !== undefined) return [matched.reading];

    return [];
  }

  if (raw && typeof raw === "object") {
    const keyOptions = [
      recipeItem?.tool_id,
      recipeItem?.program_no,
      recipeItem?.program_id,
      recipeItem?.program_name,
    ]
      .filter(Boolean)
      .map(String);

    for (const key of keyOptions) {
      if (raw[key] !== undefined) {
        if (Array.isArray(raw[key])) return raw[key];
        return [raw[key]];
      }
    }

    if (Array.isArray(raw.values)) return raw.values;
    if (raw.value !== undefined) return [raw.value];
  }

  return [];
};

const updateManualOfflineReworkStatusIfCompleted = async ({ client, engineNo }) => {
  const cleanEngineNo = safeString(engineNo);

  if (!cleanEngineNo) {
    return {
      checked: false,
      completed: false,
      reason: "ENGINE_NO_REQUIRED",
    };
  }

  const result = await client.query(
    `
      WITH pending_rework AS (
        SELECT
          rework_id,
          engine_no,
          stage_payload
        FROM public.t_stage_rework
        WHERE engine_no = $1
          AND UPPER(COALESCE(rework_type, '')) IN ('OFFLINE', 'MANUAL')
          AND UPPER(COALESCE(status, '')) = 'PENDING'
        ORDER BY rework_datetime DESC, rework_id DESC
        LIMIT 1
      ),

      payload_stages AS (
        SELECT
          prw.rework_id,
          prw.engine_no,
          x.stage_code,
          x.stage_name
        FROM pending_rework prw
        CROSS JOIN LATERAL jsonb_to_recordset(prw.stage_payload -> 'stages') AS x(
          stage_code text,
          stage_name text
        )
      ),

      process_latest AS (
        SELECT DISTINCT ON (pr.route_step_id)
          pr.route_step_id,
          UPPER(pr.result::text) AS result,
          pr.event_ts
        FROM public.t_process_result pr
        WHERE pr.vin_no = $1
        ORDER BY pr.route_step_id, pr.event_ts DESC, pr.result_id DESC
      ),

      part_latest AS (
        SELECT DISTINCT ON (ps.route_step_id)
          ps.route_step_id,
          UPPER(ps.result::text) AS result,
          ps.event_ts
        FROM public.t_part_scan ps
        WHERE ps.vin_no = $1
        ORDER BY ps.route_step_id, ps.event_ts DESC, ps.scan_id DESC
      ),

      stage_result_candidates AS (
        SELECT
          ps.rework_id,
          ps.engine_no,
          ps.stage_code,
          ps.stage_name,
          rs.route_step_id,
          COALESCE(pl.result, pal.result) AS latest_result,
          GREATEST(
            COALESCE(pl.event_ts, '1900-01-01'::timestamptz),
            COALESCE(pal.event_ts, '1900-01-01'::timestamptz)
          ) AS latest_ts
        FROM payload_stages ps
        LEFT JOIN public.m_stage s
          ON UPPER(s.stage_code) = UPPER(ps.stage_code)
        LEFT JOIN public.m_route_step rs
          ON rs.stage_id = s.stage_id
        LEFT JOIN process_latest pl
          ON pl.route_step_id = rs.route_step_id
        LEFT JOIN part_latest pal
          ON pal.route_step_id = rs.route_step_id
      ),

      stage_status AS (
        SELECT DISTINCT ON (rework_id, stage_code)
          rework_id,
          engine_no,
          stage_code,
          stage_name,
          route_step_id,
          latest_result
        FROM stage_result_candidates
        ORDER BY
          rework_id,
          stage_code,
          CASE WHEN latest_result IS NOT NULL THEN 0 ELSE 1 END,
          latest_ts DESC
      ),

      completion_check AS (
        SELECT
          rework_id,
          COUNT(*)::int AS total_stages,
          COUNT(*) FILTER (WHERE latest_result = 'OK')::int AS ok_stages,
          COUNT(*) FILTER (
            WHERE latest_result IS NULL OR latest_result <> 'OK'
          )::int AS not_ok_stages,
          jsonb_agg(
            jsonb_build_object(
              'stage_code', stage_code,
              'stage_name', stage_name,
              'route_step_id', route_step_id,
              'latest_result', latest_result
            )
            ORDER BY stage_code
          ) AS stage_status
        FROM stage_status
        GROUP BY rework_id
      ),

      updated AS (
        UPDATE public.t_stage_rework tr
SET
  status = 'COMPLETED',
  completed_at = LOCALTIMESTAMP
FROM completion_check cc
WHERE tr.rework_id = cc.rework_id
  AND cc.total_stages > 0
  AND cc.ok_stages = cc.total_stages
  AND cc.not_ok_stages = 0
  AND UPPER(COALESCE(tr.rework_type, '')) IN ('OFFLINE', 'MANUAL')
  AND UPPER(COALESCE(tr.status, '')) = 'PENDING'
RETURNING
  tr.rework_id,
  tr.engine_no,
  tr.rework_type,
  tr.status,
  tr.completed_at
      )

      SELECT
  cc.*,
  CASE
    WHEN u.rework_id IS NOT NULL
    THEN true
    ELSE false
  END AS completed,
  u.status AS updated_status,
  u.completed_at AS completed_at
FROM completion_check cc
LEFT JOIN updated u
  ON u.rework_id = cc.rework_id
    `,
    [cleanEngineNo]
  );

  const row = result.rows[0];

  if (!row) {
    return {
      checked: true,
      completed: false,
      reason: "NO_PENDING_OFFLINE_OR_MANUAL_REWORK_FOUND",
    };
  }

  return {
    checked: true,

    completed:
      row.completed === true,

    completed_at:
      row.completed_at || null,

    reason:
      row.completed === true
        ? "ALL_OFFLINE_OR_MANUAL_REWORK_STAGES_OK"
        : "ALL_OFFLINE_OR_MANUAL_REWORK_STAGES_NOT_OK_YET",

    total_stages:
      Number(row.total_stages || 0),

    ok_stages:
      Number(row.ok_stages || 0),

    not_ok_stages:
      Number(row.not_ok_stages || 0),

    stage_status:
      row.stage_status || [],
  };
};

/* =====================================================
   1. DETECT MODEL FOR REWORK
   Body:
   {
     "line_id": "...",
     "line_type": "ENGINE" | "FRAME",
     "identifier": "ENGINE_NO_OR_VIN_NO"
   }
===================================================== */

exports.detectReworkModel = async (req, res) => {
  const client = await pool.connect();

  try {
    const { line_id, line_type, identifier, engine_no, vin_no } = req.body;

    const typedIdentifier = safeString(identifier || engine_no || vin_no);

    if (!typedIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Engine No / VIN No is required",
      });
    }

    let finalLineType = normalizeLineType(line_type);

    if (!finalLineType && line_id) {
      finalLineType = await getLineTypeByLineId(client, line_id);
    }

    if (!finalLineType) {
      return res.status(400).json({
        success: false,
        message: "Valid line type is required. Use ENGINE or FRAME.",
      });
    }

    /*
      Validate the scanned identifier against production scan tables.
    
      ENGINE => t_engine_scan
      FRAME  => t_vin_scan
    */
    const productionIdentifier = await validateProductionIdentifier({
      client,
      identifier: typedIdentifier,
      lineType: finalLineType,
    });

    let modelResult;

    if (finalLineType === "ENGINE") {
      modelResult = await client.query(
        `
          SELECT
            emm.id AS mapping_id,
            emm.model_name AS mapping_model_name,
            emm.model_code AS mapping_model_code,
            emm.no_of_characters,
            emm.model_identifier,

            m.model_id,
            COALESCE(m.model_name, emm.model_name) AS model_name,
            COALESCE(m.model_code, emm.model_code) AS model_code,
            m.is_active AS model_is_active,
            m.created_at AS model_created_at

          FROM public.engine_model_mapping emm
          LEFT JOIN public.m_model m
            ON LOWER(m.model_code) = LOWER(emm.model_code)
            OR LOWER(m.model_name) = LOWER(emm.model_name)

          WHERE emm.is_active = true
            AND (
              LEFT($1, emm.no_of_characters) = emm.model_identifier
              OR $1 ILIKE '%' || emm.model_identifier || '%'
            )

          ORDER BY emm.no_of_characters DESC, emm.id DESC
          LIMIT 1
        `,
        [typedIdentifier]
      );
    } else {
      modelResult = await client.query(
        `
          SELECT
            vim.id AS mapping_id,
            vim.identifier AS model_identifier,
            vim.model_id,
            vim.model_name,
            vim.model_code,
            vim.is_active,
            vim.created_at

          FROM public.vin_identifier_master vim
          WHERE vim.is_active = true
            AND $1 ILIKE '%' || vim.identifier || '%'

          ORDER BY LENGTH(vim.identifier) DESC, vim.id DESC
          LIMIT 1
        `,
        [typedIdentifier]
      );
    }

    if (!modelResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: `No active model mapping found for ${finalLineType} identifier`,
        line_type: finalLineType,
        identifier: typedIdentifier,
      });
    }

    const model = modelResult.rows[0];

    if (!model.model_id) {
      return res.status(404).json({
        success: false,
        message:
          "Model mapping found, but model_id was not found in m_model. Please check model_code/model_name mapping.",
        line_type: finalLineType,
        identifier: typedIdentifier,
        mapping: model,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        finalLineType === "ENGINE"
          ? "Engine Number validated successfully"
          : "Frame Number validated successfully",

      line_type: finalLineType,
      identifier: typedIdentifier,

      identifier_validation: {
        exists: true,
        source_table: productionIdentifier.source_table,
        identifier_type: productionIdentifier.identifier_type,
      },

      production_data: productionIdentifier.production_data,

      model: {
        model_id: model.model_id,
        model_name: model.model_name,
        model_code: model.model_code,
        model_identifier: model.model_identifier,
        mapping_id: model.mapping_id,
      },
    });
  } catch (error) {
    

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      code: error.code || "MODEL_DETECTION_FAILED",
      message:
        statusCode < 500
          ? error.message
          : "Failed to detect model for rework",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* =====================================================
   2. GET VALID REWORK ROUTE STAGES
===================================================== */

exports.getReworkRouteStages = async (req, res) => {
  const client = await pool.connect();

  try {
    const { line_id, model_id } = req.body;

    if (!line_id || !isUuid(line_id)) {
      return res.status(400).json({
        success: false,
        message: "Valid line_id is required",
      });
    }

    if (!model_id || !isUuid(model_id)) {
      return res.status(400).json({
        success: false,
        message: "Valid model_id is required",
      });
    }

    const result = await client.query(
      `
        SELECT
          rs.route_step_id,
          rs.route_id,
          rs.seq_no,
          rs.stage_id,
          rs.operation_id,
          rs.mandatory,
          rs.allow_bypass,
          rs.allow_repeat,
          rs.max_retries,

          r.model_id,

          s.line_id,
          s.stage_no,
          s.stage_code,
          s.stage_name,
          s.stage_type,
          s.is_active AS stage_is_active

        FROM public.m_route_step rs
        INNER JOIN public.m_route r
          ON r.route_id = rs.route_id
        INNER JOIN public.m_stage s
          ON s.stage_id = rs.stage_id

        WHERE r.model_id = $1
          AND r.is_active = true
          AND s.line_id = $2
          AND s.is_active = true
          AND UPPER(COALESCE(s.stage_type, '')) <> 'UNRESERVED'

        ORDER BY rs.seq_no ASC, s.stage_no ASC
      `,
      [model_id, line_id]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
 
    return res.status(500).json({
      success: false,
      message: "Failed to fetch rework route stages",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* =====================================================
   3. SAVE MANUAL REWORK
===================================================== */

exports.saveManualRework = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      line_id,
      line_type,
      rework_type = "MANUAL",
      identifier,
      engine_no,
      vin_no,
      stages,
      created_by,
    } = req.body;

    const finalIdentifier = safeString(identifier || engine_no || vin_no);

    if (!finalIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Engine No / VIN No is required",
      });
    }

    if (!Array.isArray(stages) || stages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one rework stage is required",
      });
    }

    let finalLineType = normalizeLineType(line_type);

    if (!finalLineType && line_id) {
      finalLineType = await getLineTypeByLineId(client, line_id);
    }

    if (!finalLineType) {
      return res.status(400).json({
        success: false,
        message: "Valid line type is required. Use ENGINE or FRAME.",
      });
    }

    /*
      Final protection in case someone directly calls the Manual Save API
      without first calling the Detect Model API.
    */
    const productionIdentifier = await validateProductionIdentifier({
      client,
      identifier: finalIdentifier,
      lineType: finalLineType,
    });

    await client.query("BEGIN");

    const saved = [];

    for (const stageInput of stages) {
      const stageConfig =
        stageInput.config ||
        stageInput.stage_config ||
        stageInput.getVinByModelResponse ||
        {};

      const routeStep = stageConfig.routeStep || stageInput.routeStep || {};
      const unitData = stageConfig.unitData || stageInput.unitData || {};

      const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
      const unitId = unitData.unit_id || stageInput.unit_id;

      if (!routeStepId || !isUuid(routeStepId)) {
        throw new Error(
          `route_step_id is missing for stage ${stageInput.stage_no || ""}`
        );
      }

      if (!unitId || !isUuid(unitId)) {
        throw new Error(
          `unit_id is missing for stage ${stageInput.stage_no || routeStep.stage_no || ""}`
        );
      }

      const operationType = getStageOperationType(stageConfig, stageInput);

      if (operationType === "PART_SCAN") {
        const partResult = await savePartScanRework({
          client,
          stageInput,
          stageConfig,
          routeStep,
          unitData,
          identifier: finalIdentifier,
          lineType: finalLineType,
          reworkType: safeString(rework_type).toUpperCase() || "MANUAL",
          createdBy: created_by || null,
        });

        saved.push(partResult);
      } else {
        const processResult = await saveProcessRework({
          client,
          stageInput,
          stageConfig,
          routeStep,
          unitData,
          identifier: finalIdentifier,
          lineType: finalLineType,
          reworkType: safeString(rework_type).toUpperCase() || "MANUAL",
          createdBy: created_by || null,
        });

        saved.push(processResult);
      }
    }

    const reworkCompletionCheck = await updateManualOfflineReworkStatusIfCompleted({
      client,
      engineNo: finalIdentifier,
    });

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Manual rework saved successfully",
      identifier: finalIdentifier,
      line_type: finalLineType,
      rework_type: safeString(rework_type).toUpperCase() || "MANUAL",
      saved_count: saved.length,
      saved,
      rework_completion_check: reworkCompletionCheck,
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
    
    }

    

    const statusCode = error.statusCode || 500;
    const isExpectedError = statusCode < 500;

    return res.status(statusCode).json({
      success: false,
      code: error.code || "REWORK_SAVE_FAILED",
      message: isExpectedError
        ? error.message
        : "Failed to save manual rework",
      error: error.message,
    });
  } finally {
    client.release();
  }
};


/* =====================================================
   VALIDATE MI STATION INLINE REWORK
===================================================== */

exports.validateInlineReworkPlan = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      identifier,
      engine_no,
      vin_no,
    } = req.body;

    const finalIdentifier = safeString(
      identifier || engine_no || vin_no
    );

    if (!finalIdentifier) {
      return res.status(400).json({
        success: false,
        code: "IDENTIFIER_REQUIRED",
        message: "Engine No / Frame No is required",
      });
    }

    const existingPlan = await client.query(
      `
        SELECT
          inline_rework_id,
          identifier,
          identifier_type,
          engine_no,
          vin_no,
          line_id,
          line_type,
          model_id,
          model_code,
          model_name,
          inline_name,
          status,
          payload,
          created_by,
          created_at,
          updated_at
        FROM public.t_inline_rework_plan
        WHERE UPPER(TRIM(identifier)) = UPPER(TRIM($1))
          AND UPPER(COALESCE(status, 'PENDING')) <> 'COMPLETED'
          AND is_active = true
        ORDER BY created_at DESC
        LIMIT 1
      `,
      [finalIdentifier]
    );

    if (existingPlan.rows.length > 0) {
      return res.status(409).json({
        success: false,
        code: "INLINE_REWORK_ALREADY_PENDING",
        message:
          "An MI Station Rework is already pending for this Engine / Frame. Please complete or edit the existing rework plan.",
        existing_plan: existingPlan.rows[0],
      });
    }

    return res.status(200).json({
      success: true,
      available: true,
      identifier: finalIdentifier,
      message: "Engine / Frame is available for MI Station Rework.",
    });
  } catch (error) {
  

    return res.status(500).json({
      success: false,
      code: "INLINE_REWORK_VALIDATION_FAILED",
      message: "Failed to validate MI Station Rework",
      error: error.message,
    });
  } finally {
    client.release();
  }
};


exports.saveInlineRework = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      line_id,
      line_type,
      identifier,
      identifier_type,
      engine_no,
      vin_no,
      model_id,
      model_code,
      model_name,
      stages,
      created_by,
    } = req.body;

    const finalIdentifier = safeString(identifier || engine_no || vin_no);
    const finalIdentifierType = safeString(identifier_type).toUpperCase();

    if (!finalIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Engine No / VIN No is required",
      });
    }

    if (!["ENGINE", "VIN"].includes(finalIdentifierType)) {
      return res.status(400).json({
        success: false,
        message: "identifier_type is required. Use ENGINE or VIN.",
      });
    }

    if (!Array.isArray(stages) || stages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one stage for inline rework.",
      });
    }

    let finalLineType = normalizeLineType(line_type);

    if (!finalLineType && line_id) {
      finalLineType = await getLineTypeByLineId(client, line_id);
    }

    if (!finalLineType) {
      return res.status(400).json({
        success: false,
        message: "Valid line type is required. Use ENGINE or FRAME.",
      });
    }

    /*
      Final protection for direct Inline Save API calls.
    */
    const productionIdentifier = await validateProductionIdentifier({
      client,
      identifier: finalIdentifier,
      lineType: finalLineType,
    });

    // =====================================================
    // CHECK EXISTING ACTIVE MI STATION INLINE REWORK
    // =====================================================

    const existingInlineRework = await client.query(
      `
    SELECT
      inline_rework_id,
      identifier,
      status,
      created_at
    FROM public.t_inline_rework_plan
    WHERE UPPER(TRIM(identifier)) = UPPER(TRIM($1))
      AND UPPER(COALESCE(status, 'PENDING')) <> 'COMPLETED'
      AND is_active = true
    ORDER BY created_at DESC
    LIMIT 1
  `,
      [finalIdentifier]
    );

    if (existingInlineRework.rows.length > 0) {
      return res.status(409).json({
        success: false,
        code: "INLINE_REWORK_ALREADY_PENDING",
        message:
          "An MI Station Rework is already pending for this Engine / Frame. Please complete or edit the existing rework plan.",
        existing_plan: existingInlineRework.rows[0],
      });
    }

    const selectedReworkStages = stages.map((stage) => ({
      route_step_id: stage.route_step_id || null,
      route_id: stage.route_id || null,
      stage_id: stage.stage_id || null,
      operation_id: stage.operation_id || null,
      seq_no: stage.seq_no || null,
      stage_no: stage.stage_no || null,
      stage_code: stage.stage_code || null,
      stage_name: stage.stage_name || null,
      stage_type: stage.stage_type || null,
      mandatory: stage.mandatory || false,
      allow_bypass: stage.allow_bypass || false,
      allow_repeat: stage.allow_repeat || false,
      max_retries: stage.max_retries || null,

      // New meaning
      rework_required: true,
      bypass_on_main_line: false,
    }));

    const allStagesResult = await client.query(
      `
    SELECT
      rs.route_step_id,
      rs.route_id,
      rs.seq_no,
      rs.stage_id,
      rs.operation_id,
      rs.mandatory,
      rs.allow_bypass,
      rs.allow_repeat,
      rs.max_retries,

      s.line_id,
      s.stage_no,
      s.stage_code,
      s.stage_name,
      s.stage_type

    FROM public.m_route_step rs
    INNER JOIN public.m_route r
      ON r.route_id = rs.route_id
    INNER JOIN public.m_stage s
      ON s.stage_id = rs.stage_id

    WHERE r.model_id = $1
      AND r.is_active = true
      AND s.line_id = $2
      AND s.is_active = true
      AND UPPER(COALESCE(s.stage_type, '')) <> 'UNRESERVED'

    ORDER BY rs.seq_no ASC, s.stage_no ASC
  `,
      [model_id, line_id]
    );

    const allRouteStages = allStagesResult.rows || [];

    const selectedRouteStepIds = new Set(
      selectedReworkStages
        .map((stage) => stage.route_step_id)
        .filter(Boolean)
    );

    const isFullInlineRework =
      allRouteStages.length > 0 &&
      selectedRouteStepIds.size === allRouteStages.length;

    const bypassStages = isFullInlineRework
      ? []
      : allRouteStages
        .filter((stage) => !selectedRouteStepIds.has(stage.route_step_id))
        .map((stage) => ({
          route_step_id: stage.route_step_id || null,
          route_id: stage.route_id || null,
          stage_id: stage.stage_id || null,
          operation_id: stage.operation_id || null,
          seq_no: stage.seq_no || null,
          stage_no: stage.stage_no || null,
          stage_code: stage.stage_code || null,
          stage_name: stage.stage_name || null,
          stage_type: stage.stage_type || null,
          mandatory: stage.mandatory || false,
          allow_bypass: stage.allow_bypass || false,
          allow_repeat: stage.allow_repeat || false,
          max_retries: stage.max_retries || null,

          rework_required: false,
          bypass_on_main_line: true,
        }));

    const payload = {
      rework_type: "INLINE",
      identifier: finalIdentifier,
      identifier_type: finalIdentifierType,
      line_id: line_id || null,
      line_type: finalLineType,
      model_id: model_id || null,
      model_code: model_code || null,
      model_name: model_name || null,

      selected_rework_stages: selectedReworkStages,

      // Keep this only if your old scanner/PLC logic reads this key
      bypass_on_main_line_stages: bypassStages,

      selected_stage_count: selectedReworkStages.length,
      total_route_stage_count: allRouteStages.length,
      bypass_stage_count: bypassStages.length,

      is_full_inline_rework: isFullInlineRework,
      control_mode: isFullInlineRework
        ? "FULL_VIN_EIN_REMAKE_WITHOUT_BYPASS"
        : "SELECTED_STAGE_INLINE_REWORK",

      created_by: created_by || null,
      saved_at: new Date().toISOString(),
    };

    // const result = await client.query(
    //   `
    //     INSERT INTO public.t_inline_rework_plan
    //     (
    //       identifier,
    //       identifier_type,
    //       engine_no,
    //       vin_no,
    //       line_id,
    //       line_type,
    //       model_id,
    //       model_code,
    //       model_name,
    //       inline_name,
    //       payload,
    //       is_active,
    //       created_by,
    //       updated_at
    //     )
    //     VALUES
    //     (
    //       $1,
    //       $2,
    //       $3,
    //       $4,
    //       $5,
    //       $6,
    //       $7,
    //       $8,
    //       $9,
    //       $10,
    //       $11::jsonb,
    //       true,
    //       $12,
    //       CURRENT_TIMESTAMP
    //     )
    //     ON CONFLICT (identifier)
    //     DO UPDATE SET
    //       identifier_type = EXCLUDED.identifier_type,
    //       engine_no = EXCLUDED.engine_no,
    //       vin_no = EXCLUDED.vin_no,
    //       line_id = EXCLUDED.line_id,
    //       line_type = EXCLUDED.line_type,
    //       model_id = EXCLUDED.model_id,
    //       model_code = EXCLUDED.model_code,
    //       model_name = EXCLUDED.model_name,
    //       inline_name = EXCLUDED.inline_name,
    //       payload = EXCLUDED.payload,
    //       is_active = true,
    //       created_by = EXCLUDED.created_by,
    //       updated_at = CURRENT_TIMESTAMP
    //     RETURNING *
    //   `,
    //   [
    //     finalIdentifier,
    //     finalIdentifierType,
    //     finalIdentifierType === "ENGINE" ? finalIdentifier : null,
    //     finalIdentifierType === "VIN" ? finalIdentifier : null,
    //     line_id || null,
    //     finalLineType,
    //     model_id || null,
    //     model_code || null,
    //     model_name || null,
    //     "INLINE_REWORK",
    //     JSON.stringify(payload),
    //     created_by || null,
    //   ]
    // );

    const result = await client.query(
      `
    INSERT INTO public.t_inline_rework_plan
    (
      identifier,
      identifier_type,
      engine_no,
      vin_no,
      line_id,
      line_type,
      model_id,
      model_code,
      model_name,
      inline_name,
      payload,
      status,
      is_active,
      created_by,
      updated_at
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
      $11::jsonb,
      'PENDING',
      true,
      $12,
      CURRENT_TIMESTAMP
    )
    RETURNING *
  `,
      [
        finalIdentifier,
        finalIdentifierType,
        finalIdentifierType === "ENGINE" ? finalIdentifier : null,
        finalIdentifierType === "VIN" ? finalIdentifier : null,
        line_id || null,
        finalLineType,
        model_id || null,
        model_code || null,
        model_name || null,
        "INLINE_REWORK",
        JSON.stringify(payload),
        created_by || null,
      ]
    );


    return res.status(200).json({
      success: true,
      message: "Inline rework plan saved successfully",
      identifier: finalIdentifier,
      identifier_type: finalIdentifierType,
      line_type: finalLineType,
      selected_stage_count: selectedReworkStages.length,
      bypass_stage_count: bypassStages.length,
      is_full_inline_rework: isFullInlineRework,
      control_mode: payload.control_mode,
      data: result.rows[0],
    });
  } catch (error) {
   

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      code: error.code || "INLINE_REWORK_SAVE_FAILED",
      message:
        statusCode < 500
          ? error.message
          : "Failed to save inline rework plan",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

const parseJsonObject = (value) => {
  if (!value) return {};

  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
};

const getExistingPartBarcode = (existingPayload, existingDbBarcode, req) => {
  const parts = Array.isArray(existingPayload?.parts)
    ? existingPayload.parts
    : [];

  const matchedPart =
    parts.find(
      (p) =>
        (req?.part_id && p?.part_id === req.part_id) ||
        (req?.part_no && p?.part_no === req.part_no) ||
        (req?.part_name && p?.part_name === req.part_name)
    ) || parts[0];

  return (
    matchedPart?.current_barcode ||
    matchedPart?.last_rework_barcode ||
    matchedPart?.barcode ||
    matchedPart?.original_barcode ||
    existingDbBarcode ||
    null
  );
};

const mergePartScanReworkPayload = ({
  existingPayload,
  existingDbBarcode,
  identifier,
  routeStep,
  routeStepId,
  validationDetails,
  validationErrors,
  finalResult,
  firstBarcode,
}) => {
  const nowIso = new Date().toISOString();

  const oldPayload = parseJsonObject(existingPayload);

  const oldParts = Array.isArray(oldPayload.parts) ? oldPayload.parts : [];

  const newReworkAttempts = [];
  const updatedParts = [];

  validationDetails.forEach((detail, index) => {
    const oldPart =
      oldParts.find(
        (p) =>
          (detail?.part_id && p?.part_id === detail.part_id) ||
          (detail?.part_no && p?.part_no === detail.part_no) ||
          (detail?.part_name && p?.part_name === detail.part_name)
      ) ||
      oldParts[index] ||
      {};

    const scans = Array.isArray(oldPart.scans) ? oldPart.scans : [];
    const reworks = Array.isArray(oldPart.reworks) ? oldPart.reworks : [];

    const firstNewScan =
      Array.isArray(detail.scans) && detail.scans.length
        ? detail.scans.find((s) => s.barcode) || detail.scans[0]
        : null;

    const newBarcode = firstNewScan?.barcode || firstBarcode || null;

    const previousBarcode =
      oldPart.current_barcode ||
      oldPart.last_rework_barcode ||
      oldPart.barcode ||
      oldPart.original_barcode ||
      existingDbBarcode ||
      null;

    const originalBarcode =
      oldPart.original_barcode ||
      oldPart.barcode ||
      previousBarcode ||
      newBarcode ||
      null;

    const reworkEntry = {
      type: "REWORK",
      regex: detail.regex_pattern || null,
      result: detail.result || finalResult,
      barcode: newBarcode,
      is_rework: true,
      timestamp: nowIso,
      previous_barcode: previousBarcode,
    };

    const topReworkAttempt = {
      type: "REWORK",
      reason: "REWORK",
      result: detail.result || finalResult,
      barcode: newBarcode,
      part_id: detail.part_id || null,
      part_no: detail.part_no || null,
      part_name: detail.part_name || null,
      timestamp: nowIso,
      route_step_id: routeStepId,
      previous_barcode: previousBarcode,
    };

    newReworkAttempts.push(topReworkAttempt);

    updatedParts.push({
      ...oldPart,

      scans: [...scans, reworkEntry],
      reworks: [...reworks, reworkEntry],

      reason: "REWORK",
      result: detail.result || finalResult,

      part_id: detail.part_id || oldPart.part_id || null,
      part_no: detail.part_no || oldPart.part_no || null,
      part_name: detail.part_name || oldPart.part_name || null,

      barcode: oldPart.barcode || originalBarcode,
      original_barcode: originalBarcode,
      current_barcode: newBarcode,
      last_rework_barcode: newBarcode,

      is_reworked: true,
      reworked_at: nowIso,
      scanned_qty: oldPart.scanned_qty || detail.scans?.length || 1,
      required_qty: oldPart.required_qty || detail.qty_required || 1,
      rework_count: Number(oldPart.rework_count || 0) + 1,
    });
  });

  const untouchedOldParts = oldParts.filter((oldPart) => {
    return !updatedParts.some(
      (updatedPart) =>
        (oldPart?.part_id && oldPart.part_id === updatedPart.part_id) ||
        (oldPart?.part_no && oldPart.part_no === updatedPart.part_no)
    );
  });

  return {
    ...oldPayload,

    vin: oldPayload.vin || identifier,
    result: finalResult === "OK" ? "PASS" : "FAIL",
    stage_no: routeStep.stage_no,
    route_step_id: routeStepId,

    parts: [...updatedParts, ...untouchedOldParts],

    is_reworked: true,
    completed_at: nowIso,
    last_rework_at: nowIso,

    wrong_attempts: Array.isArray(oldPayload.wrong_attempts)
      ? oldPayload.wrong_attempts
      : [],

    rework_attempts: [
      ...(Array.isArray(oldPayload.rework_attempts)
        ? oldPayload.rework_attempts
        : []),
      ...newReworkAttempts,
    ],

    validation_errors: validationErrors,
  };
};


const savePartScanRework = async ({
  client,
  stageInput,
  stageConfig,
  routeStep,
  unitData,
  identifier,
  lineType,
  reworkType,
  createdBy,
}) => {
  const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
  const unitId = unitData.unit_id || stageInput.unit_id;
  const shiftNo = stageConfig.shift_no || stageInput.shift_no || null;

  const partRequirements = Array.isArray(stageConfig.partRequirements)
    ? stageConfig.partRequirements
    : [];

  const providedScans = Array.isArray(stageInput.part_scans)
    ? stageInput.part_scans
    : Array.isArray(stageInput.scans)
      ? stageInput.scans
      : [];

  const existingResult = await client.query(
    `
    SELECT
      scan_id,
      unit_id,
      route_step_id,
      part_id,
      barcode_value,
      result,
      vin_no,
      shift_no,
      payload
    FROM public.t_part_scan
    WHERE vin_no = $1
      AND route_step_id = $2
    ORDER BY event_ts DESC, scan_id DESC
    LIMIT 1
  `,
    [identifier, routeStepId]
  );

  const existingRow = existingResult.rows[0] || null;

  if (existingRow && safeString(existingRow.vin_no) !== safeString(identifier)) {
    const err = new Error(
      `VIN/Engine mismatch. Entered ${identifier}, but matched DB row belongs to ${existingRow.vin_no}. Rework stopped.`
    );
    err.statusCode = 409;
    err.code = "VIN_ENGINE_MISMATCH";
    throw err;
  }

  if (!existingRow) {
    throwFreshEngineVinError({
      identifier,
      stageNo: routeStep.stage_no || stageInput.stage_no,
      stageName: routeStep.stage_name || stageInput.stage_name,
      tableName: "part scan",
    });
  }

  const existingPayload = parseJsonObject(existingRow.payload);
  const existingDbBarcode = existingRow.barcode_value || null;

  const validationDetails = [];
  const validationErrors = [];

  let firstPartId = existingRow.part_id || null;
  let firstBarcode = safeString(stageInput.barcode_value || stageInput.barcode);

  if (partRequirements.length > 0) {
    partRequirements.forEach((req, reqIndex) => {
      const qtyRequired = Number(req.qty_required || 1);

      const matchedInput =
        providedScans.find(
          (scan) =>
            scan?.part_id === req.part_id ||
            scan?.req_id === req.req_id ||
            scan?.part_no === req.part_no
        ) ||
        providedScans[reqIndex] ||
        {};

      let barcodes = [];

      if (Array.isArray(matchedInput.barcodes)) {
        barcodes = matchedInput.barcodes;
      } else if (Array.isArray(matchedInput.barcode_values)) {
        barcodes = matchedInput.barcode_values;
      } else if (Array.isArray(matchedInput.scans)) {
        barcodes = matchedInput.scans.map(
          (x) => x?.barcode_value || x?.barcode || x
        );
      } else {
        const singleBarcode =
          matchedInput.barcode_value ||
          matchedInput.barcode ||
          matchedInput.value ||
          stageInput.barcode_value ||
          stageInput.barcode;

        if (singleBarcode) barcodes = [singleBarcode];
      }

      if (!firstPartId && req.part_id) firstPartId = req.part_id;
      if (!firstBarcode && barcodes[0]) firstBarcode = safeString(barcodes[0]);

      if (req.mandatory && barcodes.length < qtyRequired) {
        validationErrors.push(
          `${req.part_name || req.part_no || "Part"} requires ${qtyRequired} scan(s)`
        );
      }

      const checkedBarcodes = [];

      for (let i = 0; i < Math.max(qtyRequired, barcodes.length); i++) {
        const barcode = barcodes[i] || "";
        const check = validateBarcodeWithRequirement(barcode, req);

        if (check.issues.length) {
          validationErrors.push(
            `${req.part_name || req.part_no || "Part"}: ${check.issues.join(", ")}`
          );
        }

        checkedBarcodes.push({
          index: i + 1,
          regex: req.regex_pattern || null,
          barcode: check.barcode,
          result: check.result,
          issues: check.issues,
        });
      }

      validationDetails.push({
        req_id: req.req_id,
        part_id: req.part_id,
        part_no: req.part_no,
        part_name: req.part_name,
        qty_required: qtyRequired,
        regex_pattern: req.regex_pattern,
        min_len: req.min_len,
        max_len: req.max_len,
        allow_duplicate: req.allow_duplicate,
        mandatory: req.mandatory,
        result: checkedBarcodes.some((x) => x.result === "NOK") ? "NOK" : "OK",
        scans: checkedBarcodes,
      });
    });
  } else {
    if (!firstBarcode) {
      validationErrors.push("Barcode is required");
    }

    const previousBarcode = getExistingPartBarcode(
      existingPayload,
      existingDbBarcode,
      null
    );

    validationDetails.push({
      part_id: existingRow.part_id || null,
      part_no: null,
      part_name: null,
      qty_required: 1,
      regex_pattern: null,
      result: firstBarcode ? "OK" : "NOK",
      scans: [
        {
          index: 1,
          barcode: firstBarcode,
          result: firstBarcode ? "OK" : "NOK",
          issues: firstBarcode ? [] : ["Barcode is required"],
          previous_barcode: previousBarcode,
        },
      ],
    });
  }

  const finalResult = validationErrors.length ? "NOK" : "OK";

  const mergedPayload = mergePartScanReworkPayload({
    existingPayload,
    existingDbBarcode,
    identifier,
    routeStep,
    routeStepId,
    validationDetails,
    validationErrors,
    finalResult,
    firstBarcode,
  });

  const result = await client.query(
    `
      UPDATE public.t_part_scan
      SET
        event_ts = now(),
        unit_id = COALESCE(unit_id, $1),
        part_id = COALESCE($2, part_id),
        barcode_value = COALESCE($3, barcode_value),
        result = $4,
        reason = 'REWORK',
        line_status = 'REWORK',
        shift_no = COALESCE($5, shift_no),
        payload = $6::jsonb
      WHERE scan_id = $7
      RETURNING
        scan_id,
        unit_id,
        vin_no,
        route_step_id,
        result,
        line_status,
        barcode_value,
        payload
    `,
    [
      existingRow.unit_id || unitId,
      firstPartId,
      firstBarcode || existingDbBarcode || null,
      finalResult,
      shiftNo,
      JSON.stringify(mergedPayload),
      existingRow.scan_id,
    ]
  );

  return {
    table: "t_part_scan",
    action: "REWORK_UPDATE_ONLY",
    stage_no: routeStep.stage_no || stageInput.stage_no,
    stage_name: routeStep.stage_name || stageInput.stage_name,
    result: finalResult,
    validation_errors: validationErrors,
    previous_barcode: existingDbBarcode,
    current_barcode: firstBarcode || existingDbBarcode || null,
    row: result.rows[0],
  };
};


const getExistingProcessValues = (oldPayload) => {
  if (!oldPayload || typeof oldPayload !== "object") return [];

  if (Array.isArray(oldPayload.current_values)) {
    return oldPayload.current_values;
  }

  if (Array.isArray(oldPayload.last_rework_values)) {
    return oldPayload.last_rework_values;
  }

  if (Array.isArray(oldPayload.entered_values)) {
    return oldPayload.entered_values;
  }

  if (Array.isArray(oldPayload.values)) {
    return oldPayload.values;
  }

  if (Array.isArray(oldPayload.attempts)) {
    return oldPayload.attempts;
  }

  return [];
};

const mergeProcessReworkPayload = ({
  existingPayload,
  identifier,
  routeStep,
  routeStepId,
  recipeProcess,
  enteredValuesPayload,
  validationErrors,
  finalResult,
  lineType,
  reworkType,
  createdBy,
}) => {
  const nowIso = new Date().toISOString();

  const oldPayload = parseJsonObject(existingPayload);

  const previousValues = getExistingProcessValues(oldPayload);

  const reworkEnteredValues = enteredValuesPayload.map((item) => ({
    ...item,
    type: "REWORK",
    is_rework: true,
    timestamp: nowIso,
  }));

  const reworkAttempt = {
    type: "REWORK",
    reason: "REWORK",
    result: finalResult,
    is_rework: true,
    timestamp: nowIso,

    identifier,
    line_type: lineType,
    rework_type: reworkType,
    created_by: createdBy,

    route_step_id: routeStepId,
    stage_no: routeStep.stage_no || null,
    stage_name: routeStep.stage_name || null,
    operation_type: routeStep.operation_type || "PROCESS",
    process_type: routeStep.process_type || null,

    previous_values: previousValues,
    new_values: reworkEnteredValues,
    validation_errors: validationErrors,
  };

  return {
    ...oldPayload,

    rework: true,
    remark: "REWORK",
    is_reworked: true,

    identifier,
    line_type: lineType,
    rework_type: reworkType,
    created_by: createdBy,

    route_step_id: routeStepId,
    stage_no: routeStep.stage_no || oldPayload.stage_no || null,
    stage_name: routeStep.stage_name || oldPayload.stage_name || null,
    operation_type:
      routeStep.operation_type || oldPayload.operation_type || "PROCESS",
    process_type: routeStep.process_type || oldPayload.process_type || null,

    result: finalResult,
    last_result: finalResult,

    recipe_process: oldPayload.recipe_process || recipeProcess,

    original_values:
      oldPayload.original_values ||
      oldPayload.first_values ||
      previousValues ||
      [],

    previous_values: previousValues,
    current_values: reworkEnteredValues,
    last_rework_values: reworkEnteredValues,

    entered_values: [
      ...(Array.isArray(oldPayload.entered_values)
        ? oldPayload.entered_values
        : []),
      ...reworkEnteredValues,
    ],

    rework_attempts: [
      ...(Array.isArray(oldPayload.rework_attempts)
        ? oldPayload.rework_attempts
        : []),
      reworkAttempt,
    ],

    rework_count: Number(oldPayload.rework_count || 0) + 1,
    reworked_at: oldPayload.reworked_at || nowIso,
    last_rework_at: nowIso,
    completed_at: nowIso,

    validation_errors: validationErrors,
    saved_at: nowIso,
  };
};

/* =====================================================
   PROCESS REWORK UPSERT
===================================================== */
const saveProcessRework = async ({
  client,
  stageInput,
  stageConfig,
  routeStep,
  unitData,
  identifier,
  lineType,
  reworkType,
  createdBy,
}) => {
  const routeStepId = routeStep.route_step_id || stageInput.route_step_id;
  const unitId = unitData.unit_id || stageInput.unit_id;
  const shiftNo = stageConfig.shift_no || stageInput.shift_no || null;

  const recipeProcess = Array.isArray(stageConfig.recipeProcess)
    ? stageConfig.recipeProcess
    : [];

  if (!recipeProcess.length) {
    throw new Error(
      `recipeProcess is missing for process stage ${routeStep.stage_no || stageInput.stage_no
      }`
    );
  }

  /* =====================================================
     1. FETCH EXISTING PROCESS RESULT
     Important:
     t_process_result has no unique key on vin_no + route_step_id,
     so we select latest row and update only that result_id.
  ====================================================== */

  const existingResult = await client.query(
    `
    SELECT
      result_id,
      unit_id,
      route_step_id,
      value_payload,
      result,
      lsl,
      usl,
      program_no,
      tool_id,
      vin_no,
      shift_no
    FROM public.t_process_result
    WHERE vin_no = $1
      AND route_step_id = $2
    ORDER BY event_ts DESC, result_id DESC
    LIMIT 1
  `,
    [identifier, routeStepId]
  );

  const existingRow = existingResult.rows[0] || null;

  if (existingRow && safeString(existingRow.vin_no) !== safeString(identifier)) {
    const err = new Error(
      `VIN/Engine mismatch. Entered ${identifier}, but matched DB row belongs to ${existingRow.vin_no}. Rework stopped.`
    );
    err.statusCode = 409;
    err.code = "VIN_ENGINE_MISMATCH";
    throw err;
  }

  if (!existingRow) {
    throwFreshEngineVinError({
      identifier,
      stageNo: routeStep.stage_no || stageInput.stage_no,
      stageName: routeStep.stage_name || stageInput.stage_name,
      tableName: "process result",
    });
  }

  const existingPayload = parseJsonObject(existingRow.value_payload);

  /* =====================================================
     2. VALIDATE NEW REWORK VALUES
  ====================================================== */

  const enteredValuesPayload = [];
  const validationErrors = [];

  recipeProcess.forEach((recipeItem, recipeIndex) => {
    const defaultLsl = toNumberOrNull(recipeItem.lsl);
    const defaultUsl = toNumberOrNull(recipeItem.usl);

    const tighteningCount = Number(recipeItem.tightening_cnt || 1);
    const inputValues = getProcessInputValues(
      stageInput,
      recipeItem,
      recipeIndex
    );

    if (inputValues.length < tighteningCount) {
      validationErrors.push(
        `${recipeItem.program_name || recipeItem.tool_code || "Process"
        } requires ${tighteningCount} value(s)`
      );
    }

    const finalCount = Math.max(tighteningCount, inputValues.length);

    for (let i = 0; i < finalCount; i++) {
      const rawValue = inputValues[i];
      const value = toNumberOrNull(rawValue);

      const { lsl, usl } = getTorqueRangeByIndex({
        recipeItem,
        valueIndex: i,
        routeStep,
        lineType,
      });

      const issues = [];

      if (value === null) {
        issues.push("Value is required");
      } else {
        if (lsl !== null && value < lsl) {
          issues.push(`Value is below LSL ${lsl}`);
        }

        if (usl !== null && value > usl) {
          issues.push(`Value is above USL ${usl}`);
        }
      }

      if (issues.length) {
        validationErrors.push(
          `${recipeItem.program_name || recipeItem.tool_code || "Process"} Value ${i + 1
          }: ${issues.join(", ")}`
        );
      }

      enteredValuesPayload.push({
        tool_id: recipeItem.tool_id || null,
        tool_code: recipeItem.tool_code || null,
        tool_type: recipeItem.tool_type || null,
        program_id: recipeItem.program_id || null,
        program_no: recipeItem.program_no || null,
        program_name: recipeItem.program_name || null,

        index: i + 1,
        value,
        unit: recipeItem.unit || null,
        lsl,
        usl,

        result: issues.length ? "NOK" : "OK",
        issues,
      });
    }
  });

  const finalResult = validationErrors.length ? "NOK" : "OK";

  const firstRecipe = recipeProcess[0];

  const dbToolId = firstRecipe?.tool_id || existingRow?.tool_id || null;

  const dbProgramNo = firstRecipe?.program_no
    ? Number(firstRecipe.program_no)
    : existingRow?.program_no || null;

  const dbLsl =
    toNumberOrNull(firstRecipe?.lsl) !== null
      ? toNumberOrNull(firstRecipe?.lsl)
      : existingRow?.lsl || null;

  const dbUsl =
    toNumberOrNull(firstRecipe?.usl) !== null
      ? toNumberOrNull(firstRecipe?.usl)
      : existingRow?.usl || null;

  /* =====================================================
     3. MERGE OLD PAYLOAD + NEW REWORK VALUES
  ====================================================== */

  const mergedPayload = mergeProcessReworkPayload({
    existingPayload,
    identifier,
    routeStep,
    routeStepId,
    recipeProcess,
    enteredValuesPayload,
    validationErrors,
    finalResult,
    lineType,
    reworkType,
    createdBy,
  });

  /* =====================================================
     4. UPDATE EXISTING LATEST ROW OR INSERT NEW
  ====================================================== */

  if (existingRow) {
    const updateResult = await client.query(
      `
        UPDATE public.t_process_result
SET
  event_ts = now(),
  unit_id = COALESCE(unit_id, $1),
  tool_id = $2,
          program_no = $3,
          result = $4,
          value_payload = $5::jsonb,
          lsl = $6,
          usl = $7,
          line_status = 'REWORK',
          shift_no = $8
        WHERE result_id = $9
        RETURNING
          result_id,
          vin_no,
          route_step_id,
          result,
          line_status,
          value_payload
      `,
      [
        existingRow.unit_id || unitId,
        dbToolId,
        dbProgramNo,
        finalResult,
        JSON.stringify(mergedPayload),
        dbLsl,
        dbUsl,
        shiftNo,
        existingRow.result_id,
      ]
    );

    return {
      table: "t_process_result",
      action: "REWORK_MERGE_UPDATE",
      stage_no: routeStep.stage_no || stageInput.stage_no,
      stage_name: routeStep.stage_name || stageInput.stage_name,
      result: finalResult,
      validation_errors: validationErrors,
      previous_values: getExistingProcessValues(existingPayload),
      current_values: enteredValuesPayload,
      row: updateResult.rows[0],
    };
  }



  return {
    table: "t_process_result",
    action: "REWORK_INSERT",
    stage_no: routeStep.stage_no || stageInput.stage_no,
    stage_name: routeStep.stage_name || stageInput.stage_name,
    result: finalResult,
    validation_errors: validationErrors,
    previous_values: [],
    current_values: enteredValuesPayload,
    row: insertResult.rows[0],
  };
};



/* =====================================================
   GET ALL MI STATION INLINE REWORK PLANS
===================================================== */

// exports.getAllInlineReworkPlans = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const result = await client.query(`
//       SELECT
//         inline_rework_id,
//         identifier,
//         identifier_type,
//         engine_no,
//         vin_no,
//         line_id,
//         line_type,
//         model_id,
//         model_code,
//         model_name,
//         inline_name,
//         payload,
//         status,
//         is_active,
//         created_by,
//         created_at,
//         updated_at
//       FROM public.t_inline_rework_plan
//       ORDER BY created_at DESC
//     `);

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("getAllInlineReworkPlans error:", error);

//     return res.status(500).json({
//       success: false,
//       code: "INLINE_REWORK_FETCH_FAILED",
//       message: "Failed to fetch MI Station Inline Rework plans",
//       error: error.message,
//     });
//   } finally {
//     client.release();
//   }
// };


exports.getAllInlineReworkPlans = async (req, res) => {
  const client = await pool.connect();

  try {
    const result = await client.query(`
      SELECT
        inline_rework_id,
        identifier,
        identifier_type,
        engine_no,
        vin_no,
        line_id,
        line_type,
        model_id,
        model_code,
        model_name,
        inline_name,
        payload,
        status,
        is_active,
        created_by,
        created_at,
        updated_at,
        completed_at
      FROM public.t_inline_rework_plan
      ORDER BY created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });

  } catch (error) {
   

    return res.status(500).json({
      success: false,
      code: "INLINE_REWORK_FETCH_FAILED",
      message: "Failed to fetch MI Station Inline Rework plans",
      error: error.message,
    });

  } finally {
    client.release();
  }
};

/* =====================================================
   UPDATE EXISTING MI STATION INLINE REWORK PLAN
===================================================== */

exports.updateInlineReworkPlan = async (req, res) => {
  const client = await pool.connect();

  try {
    const { inline_rework_id } = req.params;

    const {
      stages,
      updated_by,
    } = req.body;

    /* =====================================================
       BASIC VALIDATION
    ===================================================== */

    if (!inline_rework_id || !isUuid(inline_rework_id)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_INLINE_REWORK_ID",
        message: "Valid inline_rework_id is required",
      });
    }

    if (!Array.isArray(stages) || stages.length === 0) {
      return res.status(400).json({
        success: false,
        code: "STAGES_REQUIRED",
        message: "Please select at least one rework stage.",
      });
    }

    await client.query("BEGIN");

    /* =====================================================
       GET EXISTING PLAN
    ===================================================== */

    const existingResult = await client.query(
      `
        SELECT
          inline_rework_id,
          identifier,
          identifier_type,
          engine_no,
          vin_no,
          line_id,
          line_type,
          model_id,
          model_code,
          model_name,
          inline_name,
          payload,
          status,
          is_active,
          created_by,
          created_at,
          updated_at
        FROM public.t_inline_rework_plan
        WHERE inline_rework_id = $1
        LIMIT 1
        FOR UPDATE
      `,
      [inline_rework_id]
    );

    if (!existingResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        code: "INLINE_REWORK_NOT_FOUND",
        message: "MI Station Inline Rework plan not found.",
      });
    }

    const existingPlan = existingResult.rows[0];

    /* =====================================================
       ONLY PENDING PLAN CAN BE EDITED
    ===================================================== */

    const currentStatus = safeString(
      existingPlan.status || "PENDING"
    ).toUpperCase();

    if (currentStatus === "COMPLETED") {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        code: "INLINE_REWORK_COMPLETED",
        message:
          "Completed MI Station Inline Rework plan cannot be edited.",
      });
    }

    /* =====================================================
       BUILD SELECTED REWORK STAGES
    ===================================================== */

    const selectedReworkStages = stages.map((stage) => ({
      route_step_id: stage.route_step_id || null,
      route_id: stage.route_id || null,
      stage_id: stage.stage_id || null,
      operation_id: stage.operation_id || null,
      seq_no: stage.seq_no || null,

      stage_no: stage.stage_no || null,
      stage_code: stage.stage_code || null,
      stage_name: stage.stage_name || null,
      stage_type: stage.stage_type || null,

      mandatory: stage.mandatory || false,
      allow_bypass: stage.allow_bypass || false,
      allow_repeat: stage.allow_repeat || false,
      max_retries: stage.max_retries || null,

      rework_required: true,
      bypass_on_main_line: false,
    }));

    /* =====================================================
       GET COMPLETE MODEL ROUTE
    ===================================================== */

    const allStagesResult = await client.query(
      `
        SELECT
          rs.route_step_id,
          rs.route_id,
          rs.seq_no,
          rs.stage_id,
          rs.operation_id,
          rs.mandatory,
          rs.allow_bypass,
          rs.allow_repeat,
          rs.max_retries,

          s.line_id,
          s.stage_no,
          s.stage_code,
          s.stage_name,
          s.stage_type

        FROM public.m_route_step rs

        INNER JOIN public.m_route r
          ON r.route_id = rs.route_id

        INNER JOIN public.m_stage s
          ON s.stage_id = rs.stage_id

        WHERE r.model_id = $1
          AND r.is_active = true
          AND s.line_id = $2
          AND s.is_active = true
          AND UPPER(COALESCE(s.stage_type, '')) <> 'UNRESERVED'

        ORDER BY
          rs.seq_no ASC,
          s.stage_no ASC
      `,
      [
        existingPlan.model_id,
        existingPlan.line_id,
      ]
    );

    const allRouteStages = allStagesResult.rows || [];

    /* =====================================================
       FIND SELECTED ROUTE STEP IDS
    ===================================================== */

    const selectedRouteStepIds = new Set(
      selectedReworkStages
        .map((stage) => stage.route_step_id)
        .filter(Boolean)
    );

    /* =====================================================
       FULL INLINE REWORK CHECK
    ===================================================== */

    const isFullInlineRework =
      allRouteStages.length > 0 &&
      selectedRouteStepIds.size === allRouteStages.length;

    /* =====================================================
       RECALCULATE BYPASS STAGES

       Selected Stage
         => Rework Required
         => No Main Line Bypass

       Non-selected Stage
         => Rework Not Required
         => Main Line Bypass
    ===================================================== */

    const bypassStages = isFullInlineRework
      ? []
      : allRouteStages
        .filter(
          (stage) =>
            !selectedRouteStepIds.has(stage.route_step_id)
        )
        .map((stage) => ({
          route_step_id: stage.route_step_id || null,
          route_id: stage.route_id || null,
          stage_id: stage.stage_id || null,
          operation_id: stage.operation_id || null,
          seq_no: stage.seq_no || null,

          stage_no: stage.stage_no || null,
          stage_code: stage.stage_code || null,
          stage_name: stage.stage_name || null,
          stage_type: stage.stage_type || null,

          mandatory: stage.mandatory || false,
          allow_bypass: stage.allow_bypass || false,
          allow_repeat: stage.allow_repeat || false,
          max_retries: stage.max_retries || null,

          rework_required: false,
          bypass_on_main_line: true,
        }));

    /* =====================================================
       KEEP OLD PAYLOAD DATA
    ===================================================== */

    let oldPayload = {};

    if (existingPlan.payload) {
      if (typeof existingPlan.payload === "object") {
        oldPayload = existingPlan.payload;
      } else {
        try {
          oldPayload = JSON.parse(existingPlan.payload);
        } catch {
          oldPayload = {};
        }
      }
    }

    /* =====================================================
       BUILD UPDATED PAYLOAD
    ===================================================== */

    const updatedPayload = {
      ...oldPayload,

      rework_type: "INLINE",

      identifier: existingPlan.identifier,
      identifier_type: existingPlan.identifier_type,

      line_id: existingPlan.line_id,
      line_type: existingPlan.line_type,

      model_id: existingPlan.model_id,
      model_code: existingPlan.model_code,
      model_name: existingPlan.model_name,

      selected_rework_stages: selectedReworkStages,

      bypass_on_main_line_stages: bypassStages,

      selected_stage_count: selectedReworkStages.length,

      total_route_stage_count: allRouteStages.length,

      bypass_stage_count: bypassStages.length,

      is_full_inline_rework: isFullInlineRework,

      control_mode: isFullInlineRework
        ? "FULL_VIN_EIN_REMAKE_WITHOUT_BYPASS"
        : "SELECTED_STAGE_INLINE_REWORK",

      last_updated_by: updated_by || null,

      last_updated_at: new Date().toISOString(),
    };

    /* =====================================================
       UPDATE SAME EXISTING ROW
    ===================================================== */

    const updateResult = await client.query(
      `
        UPDATE public.t_inline_rework_plan
        SET
          payload = $1::jsonb,
          updated_at = CURRENT_TIMESTAMP
        WHERE inline_rework_id = $2
        RETURNING *
      `,
      [
        JSON.stringify(updatedPayload),
        inline_rework_id,
      ]
    );

    await client.query("COMMIT");

    /* =====================================================
       RESPONSE
    ===================================================== */

    return res.status(200).json({
      success: true,

      message:
        "MI Station Inline Rework plan updated successfully.",

      inline_rework_id,

      identifier: existingPlan.identifier,

      selected_stage_count:
        selectedReworkStages.length,

      bypass_stage_count:
        bypassStages.length,

      is_full_inline_rework:
        isFullInlineRework,

      control_mode:
        updatedPayload.control_mode,

      data: updateResult.rows[0],
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      
    }

 
    return res.status(
      error.statusCode || 500
    ).json({
      success: false,

      code:
        error.code ||
        "INLINE_REWORK_UPDATE_FAILED",

      message:
        error.statusCode && error.statusCode < 500
          ? error.message
          : "Failed to update MI Station Inline Rework plan",

      error: error.message,
    });
  } finally {
    client.release();
  }
};