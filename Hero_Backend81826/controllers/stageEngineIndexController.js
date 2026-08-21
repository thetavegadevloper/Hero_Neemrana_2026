// const pool = require("../db"); // change path if needed

// // ==============================
// // GET ALL STAGE ENGINE INDEX
// // ==============================
// exports.getAllStageEngineIndex = async (req, res) => {
//   try {
//     const query = `
//       SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
//       FROM t_stage_engine_index
//       ORDER BY updated_at DESC
//     `;

//     const result = await pool.query(query);

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Error fetching stage engine index data:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch stage engine index data",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // GET BY stage_engine_id
// // ==============================
// exports.getStageEngineIndexById = async (req, res) => {
//   try {
//     const { stage_engine_id } = req.params;

//     const query = `
//       SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
//       FROM t_stage_engine_index
//       WHERE stage_engine_id = $1
//     `;

//     const result = await pool.query(query, [stage_engine_id]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage engine index record not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error fetching stage engine index by ID:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch stage engine index record",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // GET BY stage_code
// // ==============================
// exports.getStageEngineIndexByStageCode = async (req, res) => {
//   try {
//     const { stage_code } = req.params;

//     const query = `
//       SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
//       FROM t_stage_engine_index
//       WHERE stage_code = $1
//     `;

//     const result = await pool.query(query, [stage_code]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No record found for this stage_code",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error fetching stage engine index by stage_code:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch stage engine index by stage_code",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // CREATE STAGE ENGINE INDEX
// // ==============================
// exports.createStageEngineIndex = async (req, res) => {
//   try {
//     const { stage_id, stage_code, engine_no } = req.body;

//     if (!stage_id || !stage_code) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id and stage_code are required",
//       });
//     }

//     const query = `
//       INSERT INTO t_stage_engine_index (stage_id, stage_code, engine_no)
//       VALUES ($1, $2, $3)
//       RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
//     `;

//     const result = await pool.query(query, [stage_id, stage_code, engine_no || null]);

//     return res.status(201).json({
//       success: true,
//       message: "Stage engine index record created successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error creating stage engine index:", error.message);

//     if (error.code === "23505") {
//       return res.status(409).json({
//         success: false,
//         message: "stage_code already exists",
//         error: error.message,
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create stage engine index record",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // UPDATE BY stage_engine_id
// // ==============================
// exports.updateStageEngineIndexById = async (req, res) => {
//   try {
//     const { stage_engine_id } = req.params;
//     const { stage_id, stage_code, engine_no } = req.body;

//     const query = `
//       UPDATE t_stage_engine_index
//       SET
//         stage_id = COALESCE($1, stage_id),
//         stage_code = COALESCE($2, stage_code),
//         engine_no = COALESCE($3, engine_no),
//         updated_at = NOW()
//       WHERE stage_engine_id = $4
//       RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
//     `;

//     const result = await pool.query(query, [
//       stage_id ?? null,
//       stage_code ?? null,
//       engine_no ?? null,
//       stage_engine_id,
//     ]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage engine index record not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Stage engine index record updated successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error updating stage engine index by ID:", error.message);

//     if (error.code === "23505") {
//       return res.status(409).json({
//         success: false,
//         message: "stage_code already exists",
//         error: error.message,
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update stage engine index record",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // UPDATE BY stage_code
// // ==============================
// exports.updateStageEngineIndexByStageCode = async (req, res) => {
//   try {
//     const { stage_code } = req.params;
//     const { stage_id, engine_no, new_stage_code } = req.body;

//     const query = `
//       UPDATE t_stage_engine_index
//       SET
//         stage_id = COALESCE($1, stage_id),
//         engine_no = COALESCE($2, engine_no),
//         stage_code = COALESCE($3, stage_code),
//         updated_at = NOW()
//       WHERE stage_code = $4
//       RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
//     `;

//     const result = await pool.query(query, [
//       stage_id ?? null,
//       engine_no ?? null,
//       new_stage_code ?? null,
//       stage_code,
//     ]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No record found for this stage_code",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Stage engine index updated successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error updating stage engine index by stage_code:", error.message);

//     if (error.code === "23505") {
//       return res.status(409).json({
//         success: false,
//         message: "stage_code already exists",
//         error: error.message,
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Failed to update stage engine index by stage_code",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // DELETE BY stage_engine_id
// // ==============================
// exports.deleteStageEngineIndexById = async (req, res) => {
//   try {
//     const { stage_engine_id } = req.params;

//     const query = `
//       DELETE FROM t_stage_engine_index
//       WHERE stage_engine_id = $1
//       RETURNING stage_engine_id, stage_code
//     `;

//     const result = await pool.query(query, [stage_engine_id]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage engine index record not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Stage engine index record deleted successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error deleting stage engine index:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to delete stage engine index record",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // GET BY engine_no
// // ==============================
// exports.getStageEngineIndexByEngineNo = async (req, res) => {
//   try {
//     const { engine_no } = req.params;

//     const query = `
//       SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
//       FROM t_stage_engine_index
//       WHERE engine_no = $1
//       ORDER BY updated_at DESC
//     `;

//     const result = await pool.query(query, [engine_no]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No records found for this engine_no",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Error fetching stage engine index by engine_no:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch stage engine index by engine_no",
//       error: error.message,
//     });
//   }
// };

// // ==============================
// // GET STAGE CODES WHERE ENGINE HAS NOT BEEN PRESENT
// // ==============================
// exports.getMissingStagesByEngineNo = async (req, res) => {
//   try {
//     const { engine_no } = req.params;

//     if (!engine_no) {
//       return res.status(400).json({
//         success: false,
//         message: "engine_no is required",
//       });
//     }

//     const query = `
//       SELECT DISTINCT stage_code
//       FROM t_stage_engine_index
//       WHERE stage_code NOT IN (
//         SELECT stage_code
//         FROM t_stage_engine_index
//         WHERE engine_no = $1
//       )
//       ORDER BY stage_code ASC
//     `;

//     const result = await pool.query(query, [engine_no]);

//     return res.status(200).json({
//       success: true,
//       engine_no,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Error fetching missing stages by engine_no:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch missing stages by engine_no",
//       error: error.message,
//     });
//   }
// };


// // ==============================
// // GET CURRENT ENGINE/VIN BY STAGE NO
// // ==============================
// exports.getCurrentStageIndexByStageNo = async (req, res) => {
//   try {
//     const { stage_no } = req.params;

//     if (!stage_no || isNaN(Number(stage_no))) {
//       return res.status(400).json({
//         success: false,
//         message: "Valid stage_no is required",
//       });
//     }

//     const query = `
//       SELECT
//         s.stage_id,
//         s.line_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         s.is_active,

//         ei.stage_engine_id,
//         ei.engine_no,
//         ei.updated_at AS engine_updated_at,

//         vi.stage_vin_id,
//         vi.vin_no,
//         vi.updated_at AS vin_updated_at

//       FROM public.m_stage s

//       LEFT JOIN public.t_stage_engine_index ei
//         ON ei.stage_id = s.stage_id

//       LEFT JOIN public.t_stage_vin_index vi
//         ON vi.stage_id = s.stage_id

//       WHERE s.stage_no = $1
//         AND s.is_active = true

//       LIMIT 1
//     `;

//     const result = await pool.query(query, [Number(stage_no)]);

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No stage index found for this stage_no",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error fetching current stage index by stage_no:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch current stage index by stage_no",
//       error: error.message,
//     });
//   }
// };





const pool = require("../db");

// ==============================
// GET LATEST STAGE ENGINE INDEX
// One latest engine record per stage
// ==============================
exports.getAllStageEngineIndex = async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT ON (stage_id)
        stage_engine_id,
        stage_id,
        stage_code,
        engine_no,
        updated_at
      FROM public.t_stage_engine_index
      ORDER BY stage_id, updated_at DESC
    `;

    const result = await pool.query(query);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching latest stage engine index:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch latest stage engine index",
      error: error.message,
    });
  }
};

// ==============================
// GET LATEST STAGE VIN INDEX
// One latest VIN record per stage for Frame Line
// Route: /api/stage-engine-index/stage-vin-index
// ==============================
exports.getAllStageVinIndex = async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT ON (stage_id)
        stage_vin_id,
        stage_id,
        stage_code,
        vin_no,
        updated_at
      FROM public.t_stage_vin_index
      ORDER BY stage_id, updated_at DESC
    `;

    const result = await pool.query(query);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching latest stage VIN index:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch latest stage VIN index",
      error: error.message,
    });
  }
};

// ==============================
// GET BY stage_engine_id
// ==============================
exports.getStageEngineIndexById = async (req, res) => {
  try {
    const { stage_engine_id } = req.params;

    const query = `
      SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
      FROM public.t_stage_engine_index
      WHERE stage_engine_id = $1
    `;

    const result = await pool.query(query, [stage_engine_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage engine index record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error fetching stage engine index by ID:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage engine index record",
      error: error.message,
    });
  }
};

// ==============================
// GET BY stage_code
// ==============================
exports.getStageEngineIndexByStageCode = async (req, res) => {
  try {
    const { stage_code } = req.params;

    const query = `
      SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
      FROM public.t_stage_engine_index
      WHERE stage_code = $1
      ORDER BY updated_at DESC
      LIMIT 1
    `;

    const result = await pool.query(query, [stage_code]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No record found for this stage_code",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error fetching stage engine index by stage_code:",
      error.message
    );
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage engine index by stage_code",
      error: error.message,
    });
  }
};

// ==============================
// CREATE STAGE ENGINE INDEX
// ==============================
exports.createStageEngineIndex = async (req, res) => {
  try {
    const { stage_id, stage_code, engine_no } = req.body;

    if (!stage_id || !stage_code) {
      return res.status(400).json({
        success: false,
        message: "stage_id and stage_code are required",
      });
    }

    const query = `
      INSERT INTO public.t_stage_engine_index
        (stage_id, stage_code, engine_no, updated_at)
      VALUES
        ($1, $2, $3, NOW())
      RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
    `;

    const result = await pool.query(query, [
      stage_id,
      stage_code,
      engine_no || null,
    ]);

    return res.status(201).json({
      success: true,
      message: "Stage engine index record created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating stage engine index:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "stage_code already exists",
        error: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create stage engine index record",
      error: error.message,
    });
  }
};

// ==============================
// UPDATE BY stage_engine_id
// ==============================
exports.updateStageEngineIndexById = async (req, res) => {
  try {
    const { stage_engine_id } = req.params;
    const { stage_id, stage_code, engine_no } = req.body;

    const query = `
      UPDATE public.t_stage_engine_index
      SET
        stage_id = COALESCE($1, stage_id),
        stage_code = COALESCE($2, stage_code),
        engine_no = COALESCE($3, engine_no),
        updated_at = NOW()
      WHERE stage_engine_id = $4
      RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
    `;

    const result = await pool.query(query, [
      stage_id ?? null,
      stage_code ?? null,
      engine_no ?? null,
      stage_engine_id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage engine index record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stage engine index record updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating stage engine index by ID:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "stage_code already exists",
        error: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update stage engine index record",
      error: error.message,
    });
  }
};

// ==============================
// UPDATE BY stage_code
// ==============================
exports.updateStageEngineIndexByStageCode = async (req, res) => {
  try {
    const { stage_code } = req.params;
    const { stage_id, engine_no, new_stage_code } = req.body;

    const query = `
      UPDATE public.t_stage_engine_index
      SET
        stage_id = COALESCE($1, stage_id),
        engine_no = COALESCE($2, engine_no),
        stage_code = COALESCE($3, stage_code),
        updated_at = NOW()
      WHERE stage_code = $4
      RETURNING stage_engine_id, stage_id, stage_code, engine_no, updated_at
    `;

    const result = await pool.query(query, [
      stage_id ?? null,
      engine_no ?? null,
      new_stage_code ?? null,
      stage_code,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No record found for this stage",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stage engine index updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error updating stage engine index by stage_code:",
      error.message
    );

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "stage_code already exists",
        error: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update stage engine index by stage_code",
      error: error.message,
    });
  }
};

// ==============================
// DELETE BY stage_engine_id
// ==============================
exports.deleteStageEngineIndexById = async (req, res) => {
  try {
    const { stage_engine_id } = req.params;

    const query = `
      DELETE FROM public.t_stage_engine_index
      WHERE stage_engine_id = $1
      RETURNING stage_engine_id, stage_code
    `;

    const result = await pool.query(query, [stage_engine_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage engine index record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stage engine index record deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error deleting stage engine index:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete stage engine index record",
      error: error.message,
    });
  }
};

// ==============================
// GET BY engine_no
// ==============================
exports.getStageEngineIndexByEngineNo = async (req, res) => {
  try {
    const { engine_no } = req.params;

    const query = `
      SELECT stage_engine_id, stage_id, stage_code, engine_no, updated_at
      FROM public.t_stage_engine_index
      WHERE engine_no = $1
      ORDER BY updated_at DESC
    `;

    const result = await pool.query(query, [engine_no]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Engine is not on the Main Line",
      });
    }

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching stage engine index by engine_no:",
      error.message
    );
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage engine index by engine_no",
      error: error.message,
    });
  }
};

// ==============================
// GET STAGE CODES WHERE ENGINE HAS NOT BEEN PRESENT
// ==============================
exports.getMissingStagesByEngineNo = async (req, res) => {
  try {
    const { engine_no } = req.params;

    if (!engine_no) {
      return res.status(400).json({
        success: false,
        message: "engine_no is required",
      });
    }

    const query = `
      SELECT DISTINCT stage_code
      FROM public.t_stage_engine_index
      WHERE stage_code NOT IN (
        SELECT stage_code
        FROM public.t_stage_engine_index
        WHERE engine_no = $1
      )
      ORDER BY stage_code ASC
    `;

    const result = await pool.query(query, [engine_no]);

    return res.status(200).json({
      success: true,
      engine_no,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching missing stages by engine_no:",
      error.message
    );
    return res.status(500).json({
      success: false,
      message: "Failed to fetch missing stages by engine_no",
      error: error.message,
    });
  }
};


exports.getMissingStagesByEngineNoGrouped = async (req, res) => {
  try {
    const { engine_no } = req.params;
    const { stage_code } = req.query;

    if (!engine_no) {
      return res.status(400).json({ success: false, message: "engine_no is required" });
    }
    if (!stage_code) {
      return res.status(400).json({ success: false, message: "stage_code is required" });
    }

    const selectedStageCode = String(stage_code).trim();

    // ─── Step 1: Resolve current rework stage from m_stage ───────────────────
    const currentStageResult = await pool.query(
      `
      SELECT
        stage_id, line_id, stage_no, stage_code, stage_name, stage_type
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
      [selectedStageCode]
    );

    if (currentStageResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Current rework stage not found in m_stage",
        received_stage_code: selectedStageCode,
      });
    }

    const currentStage = currentStageResult.rows[0];
    const currentStageNo = Number(currentStage.stage_no);
    const groupStartStageNo = Math.floor(currentStageNo / 10) * 10;

    // ─── Step 2: Resolve model_code from engine_no ───────────────────────────
    // Try t_engine_scan first, then fall back to t_vin_scan
    const engineScanResult = await pool.query(
      `
      SELECT sku AS model_code
      FROM public.t_engine_scan
      WHERE UPPER(TRIM(engine_no)) = UPPER(TRIM($1))
      LIMIT 1
      `,
      [engine_no]
    );

    let modelCode = null;

    if (engineScanResult.rows.length > 0) {
      modelCode = engineScanResult.rows[0].model_code;
    } else {
      const vinScanResult = await pool.query(
        `
        SELECT model_code
        FROM public.t_vin_scan
        WHERE UPPER(TRIM(vin_no)) = UPPER(TRIM($1))
        LIMIT 1
        `,
        [engine_no]
      );

      if (vinScanResult.rows.length > 0) {
        modelCode = vinScanResult.rows[0].model_code;
      }
    }

    if (!modelCode) {
      return res.status(404).json({
        success: false,
        message: "Engine/VIN not found in scan records",
        engine_no,
      });
    }

    // ─── Step 3: Resolve model_id from m_model ───────────────────────────────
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
        message: "Model not found or inactive in m_model",
        model_code: modelCode,
      });
    }

    const model = modelResult.rows[0];

    // ─── Step 4: Resolve active route for the model ───────────────────────────
    const routeResult = await pool.query(
      `
      SELECT route_id, route_version
      FROM public.m_route
      WHERE model_id = $1
        AND is_active = true
      ORDER BY route_version DESC
      LIMIT 1
      `,
      [model.model_id]
    );

    if (routeResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active route found for this model",
        model_code: modelCode,
        model_id: model.model_id,
      });
    }

    const route = routeResult.rows[0];

    // ─── Step 5: Fetch grouped stages filtered by route_step ─────────────────
    // INNER JOIN ensures route_step_id MUST be defined for that stage + route
    // Original stage_type and currentStage logic is preserved
    const stagesResult = await pool.query(
      `
      SELECT
        ms.stage_id,
        ms.line_id,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type,
        mrs.route_step_id,
        mrs.seq_no,
        mrs.mandatory,
        mrs.allow_bypass
      FROM public.m_stage ms
      INNER JOIN public.m_route_step mrs
        ON mrs.stage_id = ms.stage_id
        AND mrs.route_id = $4
      WHERE ms.line_id = $1
        AND COALESCE(ms.is_active, true) = true
        AND ms.stage_no >= $2
        AND (
          ms.stage_id = $3
          OR UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN (
            'TIGHTENING',
            'PART_SCAN',
            'OIL_FILL',
            'LEAK_TEST'
          )
        )
      ORDER BY mrs.seq_no ASC
      `,
      [currentStage.line_id, groupStartStageNo, currentStage.stage_id, route.route_id]
    );

    return res.status(200).json({
      success: true,
      engine_no,
      received_stage_code: selectedStageCode,
      current_stage_no: currentStageNo,
      group_start_stage_no: groupStartStageNo,
      model_code: model.model_code,
      model_name: model.model_name,
      route_id: route.route_id,
      route_version: route.route_version,
      count: stagesResult.rows.length,
      data: stagesResult.rows,
    });
  } catch (error) {
    console.error("Error fetching grouped stages by engine_no:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch grouped stages by engine_no",
      error: error.message,
    });
  }
};

// ==============================
// GET CURRENT ENGINE/VIN BY STAGE NO
// ==============================
exports.getCurrentStageIndexByStageNo = async (req, res) => {
  try {
    const { stage_no } = req.params;

    if (!stage_no || isNaN(Number(stage_no))) {
      return res.status(400).json({
        success: false,
        message: "Valid stage_no is required",
      });
    }

    const query = `
      SELECT
        s.stage_id,
        s.line_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        s.is_active,

        ei.stage_engine_id,
        ei.engine_no,
        ei.updated_at AS engine_updated_at,

        vi.stage_vin_id,
        vi.vin_no,
        vi.updated_at AS vin_updated_at

      FROM public.m_stage s

      LEFT JOIN LATERAL (
        SELECT stage_engine_id, engine_no, updated_at
        FROM public.t_stage_engine_index
        WHERE stage_id = s.stage_id
        ORDER BY updated_at DESC
        LIMIT 1
      ) ei ON true

      LEFT JOIN LATERAL (
        SELECT stage_vin_id, vin_no, updated_at
        FROM public.t_stage_vin_index
        WHERE stage_id = s.stage_id
        ORDER BY updated_at DESC
        LIMIT 1
      ) vi ON true

      WHERE s.stage_no = $1
        AND s.is_active = true

      LIMIT 1
    `;

    const result = await pool.query(query, [Number(stage_no)]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No stage index found for this stage_no",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error fetching current stage index by stage_no:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch current stage index by stage_no",
      error: error.message,
    });
  }
};