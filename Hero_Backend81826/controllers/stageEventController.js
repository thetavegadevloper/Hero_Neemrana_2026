

// // controllers/stageEventController.js
// const db = require("../db");

// /* =========================================================
//    HELPERS
// ========================================================= */
// function normalizeBoolean(value) {
//   return value === true || value === 1 || value === "1" || value === "true";
// }

// /* ===============================
//    GET ALL STAGE EVENTS
// ================================ */
// exports.getAllStageEvents = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT 
//         event_id,
//         event_ts,
//         unit_id,
//         stage_id,
//         route_step_id,
//         status,
//         event_type,
//         remarks,
//         created_at
//       FROM public.t_stage_event
//       ORDER BY created_at DESC
//     `);

//     return res.status(200).json(result.rows);
//   } catch (error) {
//     console.error("getAllStageEvents error:", error);
//     return res.status(500).json({
//       message: "Error fetching stage events",
//       error: error.message,
//     });
//   }
// };

// /* ===============================
//    GET STAGE EVENT BY ID
// ================================ */
// exports.getStageEventById = async (req, res) => {
//   try {
//     const { event_id } = req.params;

//     if (!event_id) {
//       return res.status(400).json({ message: "event_id is required" });
//     }

//     const result = await db.query(
//       `
//       SELECT 
//         event_id,
//         event_ts,
//         unit_id,
//         stage_id,
//         route_step_id,
//         status,
//         event_type,
//         remarks,
//         created_at
//       FROM public.t_stage_event
//       WHERE event_id = $1
//       `,
//       [event_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Stage event not found" });
//     }

//     return res.status(200).json(result.rows[0]);
//   } catch (error) {
//     console.error("getStageEventById error:", error);
//     return res.status(500).json({
//       message: "Error fetching stage event",
//       error: error.message,
//     });
//   }
// };

// /* ===============================
//    CREATE STAGE EVENT
//    FK CHECKS
// ================================ */
// exports.createStageEvent = async (req, res) => {
//   try {
//     const {
//       event_ts,
//       unit_id,
//       stage_id,
//       route_step_id,
//       status,
//       event_type,
//       remarks,
//     } = req.body;

//     if (!unit_id) {
//       return res.status(400).json({ message: "unit_id is required" });
//     }

//     if (!stage_id) {
//       return res.status(400).json({ message: "stage_id is required" });
//     }

//     if (!route_step_id) {
//       return res.status(400).json({ message: "route_step_id is required" });
//     }

//     const unitCheck = await db.query(
//       `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
//       [unit_id]
//     );

//     if (unitCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid unit_id" });
//     }

//     const stageCheck = await db.query(
//       `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid stage_id" });
//     }

//     const routeStepCheck = await db.query(
//       `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
//       [route_step_id]
//     );

//     if (routeStepCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_step_id" });
//     }

//     const result = await db.query(
//       `
//       INSERT INTO public.t_stage_event
//       (
//         event_ts,
//         unit_id,
//         stage_id,
//         route_step_id,
//         status,
//         event_type,
//         remarks
//       )
//       VALUES ($1,$2,$3,$4,$5,$6,$7)
//       RETURNING *
//       `,
//       [
//         event_ts || new Date(),
//         unit_id,
//         stage_id,
//         route_step_id,
//         status || null,
//         event_type || null,
//         remarks || null,
//       ]
//     );

//     return res.status(201).json(result.rows[0]);
//   } catch (error) {
//     console.error("createStageEvent error:", error);
//     return res.status(500).json({
//       message: "Error creating stage event",
//       error: error.message,
//     });
//   }
// };

// /* ===============================
//    DELETE STAGE EVENT
// ================================ */
// exports.deleteStageEvent = async (req, res) => {
//   try {
//     const { event_id } = req.params;

//     if (!event_id) {
//       return res.status(400).json({ message: "event_id is required" });
//     }

//     const result = await db.query(
//       `
//       DELETE FROM public.t_stage_event
//       WHERE event_id = $1
//       RETURNING *
//       `,
//       [event_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Stage event not found" });
//     }

//     return res.status(200).json({
//       message: "Stage event deleted successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("deleteStageEvent error:", error);
//     return res.status(500).json({
//       message: "Error deleting stage event",
//       error: error.message,
//     });
//   }
// };

// /* =========================================================
//    CREATE BYPASS LOG
//    Kept for old compatibility.

//    New line/stage bypass flow inserts logs inside routeStepController,
//    but this API can stay for old pages or manual log calls.
// ========================================================= */
// exports.createBypassLog = async (req, res) => {
//   try {
//     const {
//       route_step_id,
//       line_id,
//       model_code,
//       stage_no,
//       stage_code,
//       stage_name,
//       operation_name,
//       allow_bypass,
//       reason,
//       engine_no,
//       bypassed_by,
//       bypassed_by_name,
//     } = req.body;

//     if (!route_step_id) {
//       return res.status(400).json({
//         success: false,
//         message: "route_step_id is required",
//       });
//     }

//     if (typeof allow_bypass === "undefined") {
//       return res.status(400).json({
//         success: false,
//         message: "allow_bypass is required",
//       });
//     }

//     const normalizedAllowBypass = normalizeBoolean(allow_bypass);

//     if (normalizedAllowBypass && (!reason || !String(reason).trim())) {
//       return res.status(400).json({
//         success: false,
//         message: "Bypass reason is required",
//       });
//     }

//     const query = `
//       INSERT INTO public.stage_bypass_logs
//       (
//         route_step_id,
//         line_id,
//         model_code,
//         stage_no,
//         stage_code,
//         stage_name,
//         operation_name,
//         allow_bypass,
//         reason,
//         engine_no,
//         bypassed_by,
//         bypassed_by_name,
//         bypassed_at
//       )
//       VALUES
//       ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
//       RETURNING *;
//     `;

//     const values = [
//       route_step_id,
//       line_id || null,
//       model_code || null,
//       stage_no || null,
//       stage_code || null,
//       stage_name || null,
//       operation_name || null,
//       normalizedAllowBypass,
//       normalizedAllowBypass
//         ? String(reason || "").trim()
//         : String(reason || "Bypass disabled").trim(),
//       engine_no || null,
//       bypassed_by || null,
//       bypassed_by_name || null,
//     ];

//     const result = await db.query(query, values);

//     return res.status(201).json({
//       success: true,
//       message: "Bypass log saved successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("createBypassLog error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to save bypass log",
//       error: error.message,
//     });
//   }
// };

// /* =========================================================
//    GET CURRENT ENGINE BY ROUTE STEP
//    Old compatibility API.

//    GET /api/stage-events/current-engine?route_step_id=...
// ========================================================= */
// exports.getCurrentEngine = async (req, res) => {
//   try {
//     const { route_step_id } = req.query;

//     if (!route_step_id) {
//       return res.status(400).json({
//         success: false,
//         message: "route_step_id is required",
//       });
//     }

//     const query = `
//       SELECT
//         TRIM(vin_no) AS engine_no,
//         event_ts
//       FROM public.t_part_scan
//       WHERE route_step_id = $1
//         AND vin_no IS NOT NULL
//         AND TRIM(vin_no) <> ''
//       ORDER BY event_ts DESC
//       LIMIT 1
//     `;

//     const result = await db.query(query, [route_step_id]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No engine found for this route step",
//         engine_no: null,
//         event_ts: null,
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       engine_no: result.rows[0].engine_no,
//       event_ts: result.rows[0].event_ts,
//     });
//   } catch (error) {
//     console.error("getCurrentEngine error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch current engine",
//       error: error.message,
//     });
//   }
// };

// exports.getCurrentEngineByStage = async (req, res) => {
//   try {
//     const { stage_id } = req.params;

//     if (!stage_id) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id is required",
//       });
//     }

//     const query = `
//       SELECT
//         ms.stage_id,
//         ms.stage_code,
//         ms.stage_name,

//         ci.source_type,
//         ci.current_no,
//         ci.engine_no,
//         ci.vin_no,
//         ci.updated_at

//       FROM public.m_stage ms

//       LEFT JOIN LATERAL (
//         SELECT
//           x.source_type,
//           x.current_no,
//           x.engine_no,
//           x.vin_no,
//           x.updated_at
//         FROM (
//           SELECT
//             'ENGINE'::text AS source_type,
//             sei.engine_no::text AS current_no,
//             sei.engine_no::text AS engine_no,
//             NULL::text AS vin_no,
//             sei.updated_at
//           FROM public.t_stage_engine_index sei
//           WHERE sei.stage_id = ms.stage_id
//             AND sei.engine_no IS NOT NULL
//             AND TRIM(sei.engine_no) <> ''

//           UNION ALL

//           SELECT
//             'VIN'::text AS source_type,
//             svi.vin_no::text AS current_no,
//             NULL::text AS engine_no,
//             svi.vin_no::text AS vin_no,
//             svi.updated_at
//           FROM public.t_stage_vin_index svi
//           WHERE
//             (
//               svi.stage_id = ms.stage_id
//               OR svi.stage_code = ms.stage_code
//             )
//             AND svi.vin_no IS NOT NULL
//             AND TRIM(svi.vin_no) <> ''
//         ) x
//         ORDER BY x.updated_at DESC NULLS LAST
//         LIMIT 1
//       ) ci ON TRUE

//       WHERE ms.stage_id = $1
//     `;

//     const result = await db.query(query, [stage_id]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage not found",
//       });
//     }

//     const row = result.rows[0];

//     return res.status(200).json({
//       success: true,
//       stage_id: row.stage_id,
//       stage_code: row.stage_code,
//       stage_name: row.stage_name,

//       // Keep old frontend compatible
//       engine_no: row.current_no || null,

//       // Extra clear fields
//       current_no: row.current_no || null,
//       source_type: row.source_type || null, // ENGINE or VIN
//       vin_no: row.vin_no || null,
//       actual_engine_no: row.engine_no || null,

//       updated_at: row.updated_at || null,
//     });
//   } catch (error) {
//     console.error("getCurrentEngineByStage error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch engine",
//     });
//   }
// };

// exports.getAllBypassLogs = async (req, res) => {
//   try {
//     const {
//       line_id,
//       model_code,
//       route_step_id,
//       stage_no,
//       engine_no,
//       allow_bypass,
//       from_date,
//       to_date,
//     } = req.query;

//     let query = `
//       WITH filtered AS (
//         SELECT
//           *,
//           date_trunc('second', bypassed_at) AS action_time_key
//         FROM public.stage_bypass_logs
//         WHERE 1 = 1
//     `;

//     const values = [];
//     let index = 1;

//     if (line_id) {
//       query += ` AND line_id = $${index++}`;
//       values.push(line_id);
//     }

//     if (model_code) {
//       query += ` AND model_code = $${index++}`;
//       values.push(model_code);
//     }

//     if (route_step_id) {
//       query += ` AND route_step_id = $${index++}`;
//       values.push(route_step_id);
//     }

//     if (stage_no) {
//       query += ` AND stage_no = $${index++}`;
//       values.push(Number(stage_no));
//     }

//     if (engine_no) {
//       query += ` AND LOWER(TRIM(engine_no)) LIKE LOWER(TRIM($${index++}))`;
//       values.push(`%${engine_no}%`);
//     }

//     if (typeof allow_bypass !== "undefined" && allow_bypass !== "") {
//       query += ` AND allow_bypass = $${index++}`;
//       values.push(
//         allow_bypass === true ||
//           allow_bypass === 1 ||
//           allow_bypass === "1" ||
//           allow_bypass === "true"
//       );
//     }

//     if (from_date) {
//       query += ` AND bypassed_at::date >= $${index++}`;
//       values.push(from_date);
//     }

//     if (to_date) {
//       query += ` AND bypassed_at::date <= $${index++}`;
//       values.push(to_date);
//     }

//     query += `
//       ),
//       ranked AS (
//         SELECT
//           *,
//           ROW_NUMBER() OVER (
//             PARTITION BY
//               line_id,
//               stage_no,
//               allow_bypass,
//               COALESCE(reason, ''),
//               COALESCE(engine_no, ''),
//               COALESCE(bypassed_by_name, ''),
//               action_time_key
//             ORDER BY bypassed_at DESC
//           ) AS rn
//         FROM filtered
//       )
//       SELECT *
//       FROM ranked
//       WHERE rn = 1
//       ORDER BY bypassed_at DESC
//     `;

//     const result = await db.query(query, values);

//     return res.status(200).json({
//       success: true,
//       message: "Bypass logs fetched successfully",
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("getAllBypassLogs error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch bypass logs",
//       error: error.message,
//     });
//   }
// };




// controllers/stageEventController.js
const db = require("../db");

/* =========================================================
   HELPERS
========================================================= */
function normalizeBoolean(value) {
  return value === true || value === 1 || value === "1" || value === "true";
}

/* ===============================
   GET ALL STAGE EVENTS
================================ */
exports.getAllStageEvents = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        event_id,
        event_ts,
        unit_id,
        stage_id,
        route_step_id,
        status,
        event_type,
        remarks,
        created_at
      FROM public.t_stage_event
      ORDER BY created_at DESC
    `);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("getAllStageEvents error:", error);
    return res.status(500).json({
      message: "Error fetching stage events",
      error: error.message,
    });
  }
};

/* ===============================
   GET STAGE EVENT BY ID
================================ */
exports.getStageEventById = async (req, res) => {
  try {
    const { event_id } = req.params;

    if (!event_id) {
      return res.status(400).json({ message: "event_id is required" });
    }

    const result = await db.query(
      `
      SELECT 
        event_id,
        event_ts,
        unit_id,
        stage_id,
        route_step_id,
        status,
        event_type,
        remarks,
        created_at
      FROM public.t_stage_event
      WHERE event_id = $1
      `,
      [event_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stage event not found" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("getStageEventById error:", error);
    return res.status(500).json({
      message: "Error fetching stage event",
      error: error.message,
    });
  }
};

/* ===============================
   CREATE STAGE EVENT
   FK CHECKS
================================ */
exports.createStageEvent = async (req, res) => {
  try {
    const {
      event_ts,
      unit_id,
      stage_id,
      route_step_id,
      status,
      event_type,
      remarks,
    } = req.body;

    if (!unit_id) {
      return res.status(400).json({ message: "unit_id is required" });
    }

    if (!stage_id) {
      return res.status(400).json({ message: "stage_id is required" });
    }

    if (!route_step_id) {
      return res.status(400).json({ message: "route_step_id is required" });
    }

    const unitCheck = await db.query(
      `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
      [unit_id]
    );

    if (unitCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid unit_id" });
    }

    const stageCheck = await db.query(
      `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
      [stage_id]
    );

    if (stageCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid stage_id" });
    }

    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id" });
    }

    const result = await db.query(
      `
      INSERT INTO public.t_stage_event
      (
        event_ts,
        unit_id,
        stage_id,
        route_step_id,
        status,
        event_type,
        remarks
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *
      `,
      [
        event_ts || new Date(),
        unit_id,
        stage_id,
        route_step_id,
        status || null,
        event_type || null,
        remarks || null,
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("createStageEvent error:", error);
    return res.status(500).json({
      message: "Error creating stage event",
      error: error.message,
    });
  }
};

/* ===============================
   DELETE STAGE EVENT
================================ */
exports.deleteStageEvent = async (req, res) => {
  try {
    const { event_id } = req.params;

    if (!event_id) {
      return res.status(400).json({ message: "event_id is required" });
    }

    const result = await db.query(
      `
      DELETE FROM public.t_stage_event
      WHERE event_id = $1
      RETURNING *
      `,
      [event_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stage event not found" });
    }

    return res.status(200).json({
      message: "Stage event deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("deleteStageEvent error:", error);
    return res.status(500).json({
      message: "Error deleting stage event",
      error: error.message,
    });
  }
};

/* =========================================================
   CREATE BYPASS LOG
   Kept for old compatibility.

   New line/stage bypass flow inserts logs inside routeStepController,
   but this API can stay for old pages or manual log calls.
========================================================= */
exports.createBypassLog = async (req, res) => {
  try {
    const {
      route_step_id,
      line_id,
      model_code,
      stage_no,
      stage_code,
      stage_name,
      operation_name,
      allow_bypass,
      reason,
      engine_no,
      bypassed_by,
      bypassed_by_name,
    } = req.body;

    if (!route_step_id) {
      return res.status(400).json({
        success: false,
        message: "route_step_id is required",
      });
    }

    if (typeof allow_bypass === "undefined") {
      return res.status(400).json({
        success: false,
        message: "allow_bypass is required",
      });
    }

    const normalizedAllowBypass = normalizeBoolean(allow_bypass);

    if (normalizedAllowBypass && (!reason || !String(reason).trim())) {
      return res.status(400).json({
        success: false,
        message: "Bypass reason is required",
      });
    }

    const query = `
      INSERT INTO public.stage_bypass_logs
      (
        route_step_id,
        line_id,
        model_code,
        stage_no,
        stage_code,
        stage_name,
        operation_name,
        allow_bypass,
        reason,
        engine_no,
        bypassed_by,
        bypassed_by_name,
        bypassed_at
      )
      VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
      RETURNING *;
    `;

    const values = [
      route_step_id,
      line_id || null,
      model_code || null,
      stage_no || null,
      stage_code || null,
      stage_name || null,
      operation_name || null,
      normalizedAllowBypass,
      normalizedAllowBypass
        ? String(reason || "").trim()
        : String(reason || "Bypass disabled").trim(),
      engine_no || null,
      bypassed_by || null,
      bypassed_by_name || null,
    ];

    const result = await db.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Bypass log saved successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("createBypassLog error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save bypass log",
      error: error.message,
    });
  }
};

/* =========================================================
   GET CURRENT ENGINE BY ROUTE STEP
   Old compatibility API.

   GET /api/stage-events/current-engine?route_step_id=...
========================================================= */
exports.getCurrentEngine = async (req, res) => {
  try {
    const { route_step_id } = req.query;

    if (!route_step_id) {
      return res.status(400).json({
        success: false,
        message: "route_step_id is required",
      });
    }

    const query = `
      SELECT
        TRIM(vin_no) AS engine_no,
        event_ts
      FROM public.t_part_scan
      WHERE route_step_id = $1
        AND vin_no IS NOT NULL
        AND TRIM(vin_no) <> ''
      ORDER BY event_ts DESC
      LIMIT 1
    `;

    const result = await db.query(query, [route_step_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No engine found for this route step",
        engine_no: null,
        event_ts: null,
      });
    }

    return res.status(200).json({
      success: true,
      engine_no: result.rows[0].engine_no,
      event_ts: result.rows[0].event_ts,
    });
  } catch (error) {
    console.error("getCurrentEngine error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch current engine",
      error: error.message,
    });
  }
};

/* =========================================================
   GET CURRENT ENGINE BY STAGE
   Used by new line/stage bypass frontend.

   GET /api/stage-events/current-engine-by-stage/:stage_id
========================================================= */
exports.getCurrentEngineByStage = async (req, res) => {
  try {
    const { stage_id } = req.params;

    if (!stage_id) {
      return res.status(400).json({
        success: false,
        message: "stage_id is required",
      });
    }

    const query = `
      SELECT
        ms.stage_id,
        ms.stage_code,
        ms.stage_name,

        ci.source_type,
        ci.current_no,
        ci.engine_no,
        ci.vin_no,
        ci.updated_at

      FROM public.m_stage ms

      LEFT JOIN LATERAL (
        SELECT
          x.source_type,
          x.current_no,
          x.engine_no,
          x.vin_no,
          x.updated_at
        FROM (
          SELECT
            'ENGINE'::text AS source_type,
            sei.engine_no::text AS current_no,
            sei.engine_no::text AS engine_no,
            NULL::text AS vin_no,
            sei.updated_at
          FROM public.t_stage_engine_index sei
          WHERE sei.stage_id = ms.stage_id
            AND sei.engine_no IS NOT NULL
            AND TRIM(sei.engine_no) <> ''

          UNION ALL

          SELECT
            'VIN'::text AS source_type,
            svi.vin_no::text AS current_no,
            NULL::text AS engine_no,
            svi.vin_no::text AS vin_no,
            svi.updated_at
          FROM public.t_stage_vin_index svi
          WHERE
            (
              svi.stage_id = ms.stage_id
              OR svi.stage_code = ms.stage_code
            )
            AND svi.vin_no IS NOT NULL
            AND TRIM(svi.vin_no) <> ''
        ) x
        ORDER BY x.updated_at DESC NULLS LAST
        LIMIT 1
      ) ci ON TRUE

      WHERE ms.stage_id = $1
    `;

    const result = await db.query(query, [stage_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage not found",
      });
    }

    const row = result.rows[0];

    return res.status(200).json({
      success: true,
      stage_id: row.stage_id,
      stage_code: row.stage_code,
      stage_name: row.stage_name,

      // Keep old frontend compatible
      engine_no: row.current_no || null,

      // Extra clear fields
      current_no: row.current_no || null,
      source_type: row.source_type || null, // ENGINE or VIN
      vin_no: row.vin_no || null,
      actual_engine_no: row.engine_no || null,

      updated_at: row.updated_at || null,
    });
  } catch (error) {
    console.error("getCurrentEngineByStage error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch engine",
    });
  }
};

/* =========================================================
   GET ALL BYPASS LOGS — NOW PAGINATED
   Query params: page (default 1), pageSize (default 50, max 500)
========================================================= */
exports.getAllBypassLogs = async (req, res) => {
  try {
    const {
      line_id,
      model_code,
      route_step_id,
      stage_no,
      engine_no,
      allow_bypass,
      from_date,
      to_date,
      search,
      page,
      pageSize,
    } = req.query;

    // ---- Pagination params (validated / clamped) ----
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
    const offset = (pageNum - 1) * pageSizeNum;

    const values = [];
    let index = 1;
    let filterClause = "";

    if (line_id) {
      filterClause += ` AND line_id = $${index++}`;
      values.push(line_id);
    }

    if (model_code) {
      filterClause += ` AND model_code = $${index++}`;
      values.push(model_code);
    }

    if (route_step_id) {
      filterClause += ` AND route_step_id = $${index++}`;
      values.push(route_step_id);
    }

    if (stage_no) {
      filterClause += ` AND stage_no = $${index++}`;
      values.push(Number(stage_no));
    }

    if (engine_no) {
      filterClause += ` AND LOWER(TRIM(engine_no)) LIKE LOWER(TRIM($${index++}))`;
      values.push(`%${engine_no}%`);
    }

    if (typeof allow_bypass !== "undefined" && allow_bypass !== "") {
      filterClause += ` AND allow_bypass = $${index++}`;
      values.push(
        allow_bypass === true ||
          allow_bypass === 1 ||
          allow_bypass === "1" ||
          allow_bypass === "true"
      );
    }

    if (from_date) {
      filterClause += ` AND bypassed_at::date >= $${index++}`;
      values.push(from_date);
    }

    if (to_date) {
      filterClause += ` AND bypassed_at::date <= $${index++}`;
      values.push(to_date);
    }

    // General text search — matches against engine no, stage no/code/name,
    // operation, model, reason, and the user who performed the bypass.
    // This runs at the SQL level so it searches the ENTIRE filtered
    // dataset, not just whatever page happens to be loaded client-side.
    if (search && String(search).trim()) {
      filterClause += `
        AND (
          COALESCE(engine_no, '') || ' ' ||
          COALESCE(stage_no::text, '') || ' ' ||
          COALESCE(stage_code, '') || ' ' ||
          COALESCE(stage_name, '') || ' ' ||
          COALESCE(operation_name, '') || ' ' ||
          COALESCE(model_code, '') || ' ' ||
          COALESCE(reason, '') || ' ' ||
          COALESCE(bypassed_by, '') || ' ' ||
          COALESCE(bypassed_by_name, '')
        ) ILIKE $${index++}
      `;
      values.push(`%${String(search).trim()}%`);
    }

    // ---- Shared CTE body (dedupes near-duplicate bypass events) ----
    // Used by both the COUNT query and the DATA query so the "rn = 1"
    // dedup logic is identical for both — otherwise totalCount could
    // disagree with what the data query actually returns.
    const ctes = `
      WITH filtered AS (
        SELECT
          *,
          date_trunc('second', bypassed_at) AS action_time_key
        FROM public.stage_bypass_logs
        WHERE 1 = 1
        ${filterClause}
      ),
      ranked AS (
        SELECT
          *,
          ROW_NUMBER() OVER (
            PARTITION BY
              line_id,
              stage_no,
              allow_bypass,
              COALESCE(reason, ''),
              COALESCE(engine_no, ''),
              COALESCE(bypassed_by_name, ''),
              action_time_key
            ORDER BY bypassed_at DESC
          ) AS rn
        FROM filtered
      )
    `;

    // ---- 1) COUNT query (same filters/dedup, no ORDER BY/LIMIT needed) ----
    const countQuery = `
      ${ctes}
      SELECT COUNT(*) AS total
      FROM ranked
      WHERE rn = 1
    `;

    const countResult = await db.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (adds ORDER BY + LIMIT/OFFSET) ----
    const dataQuery = `
      ${ctes}
      SELECT *
      FROM ranked
      WHERE rn = 1
      ORDER BY bypassed_at DESC
      LIMIT $${index} OFFSET $${index + 1}
    `;

    const dataValues = [...values, pageSizeNum, offset];
    const result = await db.query(dataQuery, dataValues);

    return res.status(200).json({
      success: true,
      message: "Bypass logs fetched successfully",
      data: result.rows,
      pagination: {
        page: pageNum,
        pageSize: pageSizeNum,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSizeNum),
      },
    });
  } catch (error) {
    console.error("getAllBypassLogs error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch bypass logs",
      error: error.message,
    });
  }
};
