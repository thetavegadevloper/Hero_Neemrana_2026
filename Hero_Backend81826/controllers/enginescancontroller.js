const pool = require("../db"); // change path if your db file is different

// ==============================
// GET ALL ENGINE SCANS
// ==============================
exports.getAllEngineScans = async (req, res) => {
  try {
    const query = `
      SELECT eng_id, engine_no, sku, created_at
      FROM t_engine_scan
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
  
    return res.status(500).json({
      success: false,
      message: "Failed to fetch engine scan data",
      error: error.message,
    });
  }
};

// ==============================
// GET ENGINE SCAN BY eng_id
// ==============================
exports.getEngineScanById = async (req, res) => {
  try {
    const { eng_id } = req.params;

    const query = `
      SELECT eng_id, engine_no, sku, created_at
      FROM t_engine_scan
      WHERE eng_id = $1
    `;

    const result = await pool.query(query, [eng_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Engine scan record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
  
    
    return res.status(500).json({
      success: false,
      message: "Failed to fetch engine scan record",
      error: error.message,
    });
  }
};

// ==============================
// GET ENGINE SCAN BY engine_no
// ==============================


// exports.getEngineScanByEngineNo = async (req, res) => {
//   try {
//     const { engine_no } = req.params;

//     const query = `
//       SELECT eng_id, engine_no, sku, created_at
//       FROM t_engine_scan
//       WHERE engine_no = $1
//       ORDER BY created_at DESC
//     `;

//     const result = await pool.query(query, [engine_no]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No records found for this engine number",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Error fetching engine scan by engine_no:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch engine scan data by engine number",
//       error: error.message,
//     });
//   }
// };


// exports.getEngineScanByEngineNo = async (req, res) => {
//   try {
//     const { engine_no } = req.params;
//     const { stage_code } = req.query; // ← accept stage_code from query

//     if (!engine_no) {
//       return res.status(400).json({
//         success: false,
//         message: "engine_no / vin_no is required",
//       });
//     }

//     if (!stage_code) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_code is required",
//       });
//     }

//     const cleanValue = String(engine_no).trim();
//     const cleanStageCode = String(stage_code).trim();

//     // ─── Table 1: t_engine_scan ───────────────────────────────────────────────
//     const engineScanResult = await pool.query(
//       `
//       SELECT
//         eng_id,
//         engine_no,
//         sku,
//         sku AS model_code,
//         created_at
//       FROM public.t_engine_scan
//       WHERE engine_no = $1
//       ORDER BY created_at DESC
//       `,
//       [cleanValue]
//     );

//     // ─── Table 2: t_stage_vin_index + t_vin_scan ─────────────────────────────
//     const stageVinResult = await pool.query(
//       `
//       SELECT
//         svi.stage_vin_id,
//         svi.stage_id,
//         svi.stage_code,
//         svi.vin_no,
//         vs.vin_id,
//         vs.model_code,
//         vs.model_code AS sku,
//         vs.created_at,
//         svi.updated_at
//       FROM public.t_stage_vin_index svi
//       LEFT JOIN public.t_vin_scan vs
//         ON vs.vin_no = svi.vin_no
//       WHERE svi.vin_no = $1
//       ORDER BY svi.updated_at DESC
//       `,
//       [cleanValue]
//     );

//     if (
//       engineScanResult.rows.length === 0 &&
//       stageVinResult.rows.length === 0
//     ) {
//       return res.status(404).json({
//         success: false,
//         message: `Engine/VIN '${cleanValue}' not found in scan records`,
//       });
//     }

//     // ─── Step 3: Resolve model_code ───────────────────────────────────────────
//     const modelCode =
//       engineScanResult.rows[0]?.model_code ||
//       stageVinResult.rows[0]?.model_code ||
//       null;

//     // ─── Step 4: Resolve model_id from m_model ────────────────────────────────
//     let modelInfo = null;
//     let routeInfo = null;
//     let routeStepCheck = null;

//     if (modelCode) {
//       const modelResult = await pool.query(
//         `
//         SELECT model_id, model_code, model_name
//         FROM public.m_model
//         WHERE UPPER(TRIM(model_code)) = UPPER(TRIM($1))
//           AND is_active = true
//         LIMIT 1
//         `,
//         [modelCode]
//       );

//       if (modelResult.rows.length > 0) {
//         modelInfo = modelResult.rows[0];

//         // ─── Step 5: Resolve active route for this model ──────────────────────
//         const routeResult = await pool.query(
//           `
//           SELECT route_id, route_version
//           FROM public.m_route
//           WHERE model_id = $1
//             AND is_active = true
//           ORDER BY route_version DESC
//           LIMIT 1
//           `,
//           [modelInfo.model_id]
//         );

//         if (routeResult.rows.length > 0) {
//           routeInfo = routeResult.rows[0];

//           // ─── Step 6: Resolve the given stage_code into a stage_id ────────────
//           const stageResolveResult = await pool.query(
//             `
//             SELECT stage_id, stage_no, stage_code, stage_name, stage_type
//             FROM public.m_stage
//             WHERE COALESCE(is_active, true) = true
//               AND (
//                 UPPER(TRIM(stage_code)) = UPPER(TRIM($1))
//                 OR stage_no::text = $1
//                 OR CONCAT('ST', stage_no::text) = UPPER(TRIM($1))
//                 OR REPLACE(UPPER(TRIM(stage_code)), 'ST', '') = REPLACE(UPPER(TRIM($1)), 'ST', '')
//               )
//             ORDER BY stage_no ASC
//             LIMIT 1
//             `,
//             [cleanStageCode]
//           );

//           if (stageResolveResult.rows.length === 0) {
//             return res.status(404).json({
//               success: false,
//               message: `Stage '${cleanStageCode}' does not exist in master`,
//               searched_value: cleanValue,
//               received_stage_code: cleanStageCode,
//             });
//           }

//           const resolvedStage = stageResolveResult.rows[0];

//           // ─── Step 7: Check if engine is present on this specific stage ────────
//           const engineOnStage =
//             engineScanResult.rows.length > 0
//               ? stageVinResult.rows.find(
//                   (r) => r.stage_id === resolvedStage.stage_id
//                 ) ||
//                 engineScanResult.rows.find(
//                   (r) =>
//                     String(r.stage_code ?? "").trim() ===
//                     String(resolvedStage.stage_code ?? "").trim()
//                 )
//               : stageVinResult.rows.find(
//                   (r) => r.stage_id === resolvedStage.stage_id
//                 );

//           if (!engineOnStage) {
//             return res.status(404).json({
//               success: false,
//               message: `Engine/VIN '${cleanValue}' is not present on stage '${cleanStageCode}'`,
//               searched_value: cleanValue,
//               received_stage_code: cleanStageCode,
//               resolved_stage: {
//                 stage_id: resolvedStage.stage_id,
//                 stage_code: resolvedStage.stage_code,
//                 stage_name: resolvedStage.stage_name,
//               },
//             });
//           }

//           // ─── Step 8: Check route_step_id for this specific stage ─────────────
//           const routeStepResult = await pool.query(
//             `
//             SELECT
//               mrs.route_step_id,
//               mrs.stage_id,
//               mrs.seq_no,
//               mrs.mandatory,
//               mrs.allow_bypass,
//               ms.stage_code,
//               ms.stage_name,
//               ms.stage_type
//             FROM public.m_route_step mrs
//             INNER JOIN public.m_stage ms
//               ON ms.stage_id = mrs.stage_id
//             WHERE mrs.route_id = $1
//               AND mrs.stage_id = $2
//             LIMIT 1
//             `,
//             [routeInfo.route_id, resolvedStage.stage_id]
//           );

//           if (routeStepResult.rows.length === 0) {
//             return res.status(404).json({
//               success: false,
//               message: `No program found for model '${modelInfo.model_code}' on stage '${cleanStageCode}' — route step not defined`,
//               searched_value: cleanValue,
//               received_stage_code: cleanStageCode,
//               model: {
//                 model_code: modelInfo.model_code,
//                 model_name: modelInfo.model_name,
//                 model_id: modelInfo.model_id,
//               },
//               route: {
//                 route_id: routeInfo.route_id,
//                 route_version: routeInfo.route_version,
//               },
//             });
//           }

//           routeStepCheck = {
//             checked_stage_count: 1,
//             matched_route_step_count: 1,
//             has_route_steps: true,
//             route_steps: routeStepResult.rows,
//           };
//         }
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       searched_value: cleanValue,
//       engine_scan_count: engineScanResult.rows.length,
//       stage_vin_index_count: stageVinResult.rows.length,
//       model: modelInfo
//         ? {
//             model_code: modelInfo.model_code,
//             model_name: modelInfo.model_name,
//             model_id: modelInfo.model_id,
//           }
//         : null,
//       route: routeInfo
//         ? {
//             route_id: routeInfo.route_id,
//             route_version: routeInfo.route_version,
//           }
//         : null,
//       route_step_check: routeStepCheck,
//       data: {
//         engine_scan: engineScanResult.rows,
//         stage_vin_index: stageVinResult.rows,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching engine/VIN scan data:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch engine/VIN scan data",
//       error: error.message,
//     });
//   }
// };


exports.getEngineScanByEngineNo = async (req, res) => {
  try {
    const { engine_no } = req.params;
    const { stage_code } = req.query;

    if (!engine_no) {
      return res.status(400).json({
        success: false,
        message: "engine_no / vin_no is required",
      });
    }

    if (!stage_code) {
      return res.status(400).json({
        success: false,
        message: "stage_code is required",
      });
    }

    const cleanValue = String(engine_no).trim();
    const cleanStageCode = String(stage_code).trim();

    const normalizeStage = (value) =>
      String(value || "")
        .trim()
        .toUpperCase();

    const normalizeStageNo = (value) =>
      normalizeStage(value).replace("ST", "");

    const isSameStage = (row, resolvedStage) => {
      return (
        String(row.stage_id || "") === String(resolvedStage.stage_id || "") ||
        normalizeStage(row.stage_code) === normalizeStage(resolvedStage.stage_code) ||
        normalizeStageNo(row.stage_code) === normalizeStageNo(resolvedStage.stage_code) ||
        normalizeStageNo(row.stage_code) === normalizeStageNo(cleanStageCode)
      );
    };

    // ─── Table 1: t_engine_scan ───────────────────────────────────────────────
    const engineScanResult = await pool.query(
      `
      SELECT
        eng_id,
        engine_no,
        sku,
        sku AS model_code,
        created_at
      FROM public.t_engine_scan
      WHERE engine_no = $1
      ORDER BY created_at DESC
      `,
      [cleanValue]
    );

    // ─── Table 2: t_stage_engine_index ────────────────────────────────────────
    // This is the important missing check for ENGINE number.
    const stageEngineResult = await pool.query(
      `
      SELECT
        sei.stage_engine_id,
        sei.stage_id,
        sei.stage_code,
        sei.engine_no,
        es.eng_id,
        es.sku,
        es.sku AS model_code,
        es.created_at,
        sei.updated_at
      FROM public.t_stage_engine_index sei
      LEFT JOIN public.t_engine_scan es
        ON es.engine_no = sei.engine_no
      WHERE sei.engine_no = $1
      ORDER BY sei.updated_at DESC
      `,
      [cleanValue]
    );

    // ─── Table 3: t_stage_vin_index + t_vin_scan ─────────────────────────────
    const stageVinResult = await pool.query(
      `
      SELECT
        svi.stage_vin_id,
        svi.stage_id,
        svi.stage_code,
        svi.vin_no,
        vs.vin_id,
        vs.model_code,
        vs.model_code AS sku,
        vs.created_at,
        svi.updated_at
      FROM public.t_stage_vin_index svi
      LEFT JOIN public.t_vin_scan vs
        ON vs.vin_no = svi.vin_no
      WHERE svi.vin_no = $1
      ORDER BY svi.updated_at DESC
      `,
      [cleanValue]
    );

    if (
      engineScanResult.rows.length === 0 &&
      stageEngineResult.rows.length === 0 &&
      stageVinResult.rows.length === 0
    ) {
      return res.status(404).json({
        success: false,
        message: `Engine/VIN '${cleanValue}' not found in scan records`,
      });
    }

    // ─── Step 4: Resolve model_code ───────────────────────────────────────────
    const modelCode =
      engineScanResult.rows[0]?.model_code ||
      stageEngineResult.rows[0]?.model_code ||
      stageVinResult.rows[0]?.model_code ||
      null;

    let modelInfo = null;
    let routeInfo = null;
    let routeStepCheck = null;

    if (!modelCode) {
      return res.status(404).json({
        success: false,
        message: `Model code not found for '${cleanValue}'`,
        searched_value: cleanValue,
        engine_scan_count: engineScanResult.rows.length,
        stage_engine_index_count: stageEngineResult.rows.length,
        stage_vin_index_count: stageVinResult.rows.length,
      });
    }

    // ─── Step 5: Resolve model_id from m_model ────────────────────────────────
    const modelResult = await pool.query(
      `
      SELECT model_id, model_code, model_name
      FROM public.m_model
      WHERE UPPER(TRIM(model_code)) = UPPER(TRIM($1))
        AND is_active = true
      LIMIT 1
      `,
      [modelCode]
    );

    if (modelResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Model '${modelCode}' not found in model master`,
        searched_value: cleanValue,
      });
    }

    modelInfo = modelResult.rows[0];

    // ─── Step 6: Resolve active route for this model ──────────────────────────
    const routeResult = await pool.query(
      `
      SELECT route_id, route_version
      FROM public.m_route
      WHERE model_id = $1
        AND is_active = true
      ORDER BY route_version DESC
      LIMIT 1
      `,
      [modelInfo.model_id]
    );

    if (routeResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Active route not found for model '${modelInfo.model_code}'`,
        searched_value: cleanValue,
        model: {
          model_code: modelInfo.model_code,
          model_name: modelInfo.model_name,
          model_id: modelInfo.model_id,
        },
      });
    }

    routeInfo = routeResult.rows[0];

    // ─── Step 7: Resolve given stage_code into stage_id ───────────────────────
    const stageResolveResult = await pool.query(
      `
      SELECT stage_id, stage_no, stage_code, stage_name, stage_type
      FROM public.m_stage
      WHERE COALESCE(is_active, true) = true
        AND (
          UPPER(TRIM(stage_code)) = UPPER(TRIM($1))
          OR stage_no::text = $1
          OR CONCAT('ST', stage_no::text) = UPPER(TRIM($1))
          OR REPLACE(UPPER(TRIM(stage_code)), 'ST', '') = REPLACE(UPPER(TRIM($1)), 'ST', '')
        )
      ORDER BY stage_no ASC
      LIMIT 1
      `,
      [cleanStageCode]
    );

    if (stageResolveResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Stage '${cleanStageCode}' does not exist in master`,
        searched_value: cleanValue,
        received_stage_code: cleanStageCode,
      });
    }

    const resolvedStage = stageResolveResult.rows[0];

    // ─── Step 8: Check engine/VIN present on this specific stage ──────────────
    const engineOnStage = stageEngineResult.rows.find((r) =>
      isSameStage(r, resolvedStage)
    );

    const vinOnStage = stageVinResult.rows.find((r) =>
      isSameStage(r, resolvedStage)
    );

    const presentOnStage = engineOnStage || vinOnStage;

    if (!presentOnStage) {
      return res.status(404).json({
        success: false,
        message: `Engine/VIN '${cleanValue}' is not present on stage '${cleanStageCode}'`,
        searched_value: cleanValue,
        received_stage_code: cleanStageCode,
        resolved_stage: {
          stage_id: resolvedStage.stage_id,
          stage_code: resolvedStage.stage_code,
          stage_name: resolvedStage.stage_name,
        },
        debug_counts: {
          engine_scan_count: engineScanResult.rows.length,
          stage_engine_index_count: stageEngineResult.rows.length,
          stage_vin_index_count: stageVinResult.rows.length,
        },
      });
    }

    // ─── Step 9: Check route_step_id for this stage ───────────────────────────
    const routeStepResult = await pool.query(
      `
      SELECT
        mrs.route_step_id,
        mrs.stage_id,
        mrs.seq_no,
        mrs.mandatory,
        mrs.allow_bypass,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type
      FROM public.m_route_step mrs
      INNER JOIN public.m_stage ms
        ON ms.stage_id = mrs.stage_id
      WHERE mrs.route_id = $1
        AND mrs.stage_id = $2
      LIMIT 1
      `,
      [routeInfo.route_id, resolvedStage.stage_id]
    );

    if (routeStepResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No program found for model '${modelInfo.model_code}' on stage '${cleanStageCode}' — route step not defined`,
        searched_value: cleanValue,
        received_stage_code: cleanStageCode,
        model: {
          model_code: modelInfo.model_code,
          model_name: modelInfo.model_name,
          model_id: modelInfo.model_id,
        },
        route: {
          route_id: routeInfo.route_id,
          route_version: routeInfo.route_version,
        },
      });
    }

    routeStepCheck = {
      checked_stage_count: 1,
      matched_route_step_count: 1,
      has_route_steps: true,
      route_steps: routeStepResult.rows,
    };

    return res.status(200).json({
      success: true,
      searched_value: cleanValue,
      received_stage_code: cleanStageCode,
      matched_from: engineOnStage ? "t_stage_engine_index" : "t_stage_vin_index",
      engine_scan_count: engineScanResult.rows.length,
      stage_engine_index_count: stageEngineResult.rows.length,
      stage_vin_index_count: stageVinResult.rows.length,
      model: {
        model_code: modelInfo.model_code,
        model_name: modelInfo.model_name,
        model_id: modelInfo.model_id,
      },
      route: {
        route_id: routeInfo.route_id,
        route_version: routeInfo.route_version,
      },
      resolved_stage: {
        stage_id: resolvedStage.stage_id,
        stage_code: resolvedStage.stage_code,
        stage_name: resolvedStage.stage_name,
        stage_type: resolvedStage.stage_type,
      },
      route_step_check: routeStepCheck,
      data: {
        matched_stage_record: presentOnStage,
        engine_scan: engineScanResult.rows,
        stage_engine_index: stageEngineResult.rows,
        stage_vin_index: stageVinResult.rows,
      },
    });
  } catch (error) {
  
    
    return res.status(500).json({
      success: false,
      message: "Failed to fetch engine/VIN scan data",
      error: error.message,
    });
  }
};

// ==============================
// CREATE ENGINE SCAN
// ==============================
exports.createEngineScan = async (req, res) => {
  try {
    const { engine_no, sku } = req.body;

    if (!engine_no || !sku) {
      return res.status(400).json({
        success: false,
        message: "engine_no and sku are required",
      });
    }

    const query = `
      INSERT INTO t_engine_scan (engine_no, sku)
      VALUES ($1, $2)
      RETURNING eng_id, engine_no, sku, created_at
    `;

    const result = await pool.query(query, [engine_no, sku]);

    return res.status(201).json({
      success: true,
      message: "Engine scan record created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    
    
    return res.status(500).json({
      success: false,
      message: "Failed to create engine scan record",
      error: error.message,
    });
  }
};