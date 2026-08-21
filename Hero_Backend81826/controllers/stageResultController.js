//stageResultController.js
const db = require("../db");

// ==============================
// GET LATEST STAGE RESULTS BY LINE
// ==============================
exports.getLatestStageResultsByLine = async (req, res) => {
  try {
    const { line_id } = req.params;

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required"
      });
    }

    const query = `
      SELECT DISTINCT ON (stage_id)
        stage_result_id,
        stage_id,
        line_id,
        stage_no,
        stage_code,
        result_status,
        result_updated_at,
        created_at,
        updated_at
      FROM public.t_stage_result_index
      WHERE line_id = $1
      ORDER BY stage_id, result_updated_at DESC NULLS LAST
    `;

    const result = await db.query(query, [line_id]);

    return res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error("Error fetching latest stage results:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage results",
      error: error.message
    });
  }
};

// ==============================
// UPSERT STAGE RESULT
// ==============================
// exports.updateStageResult = async (req, res) => {
//   try {
//     const {
//       stage_id,
//       line_id,
//       stage_no,
//       stage_code,
//       result_status // 0=NOK, 1=OK, 2=IN_PROGRESS
//     } = req.body;

//     if (!stage_id || !line_id || !stage_no) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id, line_id, and stage_no are required"
//       });
//     }

//     // ✅ Validate result_status (0=NOK, 1=OK, 2=IN_PROGRESS)
//     if (result_status !== null && ![0, 1, 2].includes(result_status)) {
//       return res.status(400).json({
//         success: false,
//         message: "result_status must be 0 (NOK), 1 (OK), or 2 (IN PROGRESS)"
//       });
//     }

//     const query = `
//       INSERT INTO public.t_stage_result_index
//         (stage_id, line_id, stage_no, stage_code, result_status, result_updated_at)
//       VALUES
//         ($1, $2, $3, $4, $5, NOW())
//       ON CONFLICT (stage_id) 
//       DO UPDATE SET
//         result_status = EXCLUDED.result_status,
//         result_updated_at = EXCLUDED.result_updated_at,
//         updated_at = NOW()
//       WHERE t_stage_result_index.result_status IS DISTINCT FROM EXCLUDED.result_status
//       RETURNING *
//     `;

//     const result = await db.query(query, [
//       stage_id,
//       line_id,
//       stage_no,
//       stage_code,
//       result_status
//     ]);

//     return res.status(200).json({
//       success: true,
//       message: "Stage result upserted successfully",
//       data: result.rows[0]
//     });

//   } catch (error) {
//     console.error("Error upserting stage result:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to upsert stage result",
//       error: error.message
//     });
//   }
// };

// ==============================
// UPSERT INDIVIDUAL STAGE RESULT
//
// 0 = NOK
// 1 = OK
// 2 = IN PROGRESS
// ==============================
exports.updateStageResult = async (req, res) => {
  try {
    const {
      stage_id,
      line_id,
      stage_no,
      stage_code,
      result_status,
    } = req.body;

    if (!stage_id || !line_id || stage_no === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "stage_id, line_id, and stage_no are required",
      });
    }

    const normalizedResultStatus =
      result_status === null ||
      result_status === undefined
        ? null
        : Number(result_status);

    if (
      normalizedResultStatus !== null &&
      ![0, 1, 2].includes(normalizedResultStatus)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "result_status must be 0 (NOK), 1 (OK), or 2 (IN PROGRESS)",
      });
    }

    const query = `
      INSERT INTO public.t_stage_result_index
      (
        stage_id,
        line_id,
        stage_no,
        stage_code,
        result_status,
        result_updated_at,
        created_at,
        updated_at
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4,
        $5,
        NOW(),
        NOW(),
        NOW()
      )

      ON CONFLICT (stage_id)
      DO UPDATE SET
        line_id = EXCLUDED.line_id,
        stage_no = EXCLUDED.stage_no,
        stage_code = EXCLUDED.stage_code,
        result_status = EXCLUDED.result_status,
        result_updated_at = NOW(),
        updated_at = NOW()

      RETURNING *
    `;

    const result = await db.query(query, [
      stage_id,
      line_id,
      Number(stage_no),
      stage_code || null,
      normalizedResultStatus,
    ]);

    return res.status(200).json({
      success: true,
      message: "Stage result upserted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error upserting stage result:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upsert stage result",
      error: error.message,
    });
  }
};

// ==============================
// BULK SET IN PROGRESS (Called on PITCH)
// ==============================
exports.bulkSetInProgress = async (req, res) => {
  try {
    const { line_id } = req.body;

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required"
      });
    }

    // Get all active stages for this line
    const stagesQuery = `
      SELECT stage_id, stage_no, stage_code
      FROM public.m_stage
      WHERE line_id = $1 AND is_active = true
    `;
    const stages = await db.query(stagesQuery, [line_id]);

    if (stages.rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No active stages found for this line",
        data: []
      });
    }

    // Insert or update each stage with IN PROGRESS status (2)
    const results = [];
    for (const stage of stages.rows) {
      const query = `
        INSERT INTO public.t_stage_result_index
          (stage_id, line_id, stage_no, stage_code, result_status, result_updated_at)
        VALUES
          ($1, $2, $3, $4, 2, NOW())
        ON CONFLICT (stage_id) 
        DO UPDATE SET
          result_status = 2,
          result_updated_at = NOW(),
          updated_at = NOW()
        WHERE t_stage_result_index.result_status IS DISTINCT FROM 2
        RETURNING *
      `;
      const result = await db.query(query, [
        stage.stage_id,
        line_id,
        stage.stage_no,
        stage.stage_code
      ]);
      if (result.rows.length > 0) {
        results.push(result.rows[0]);
      }
    }

    return res.status(200).json({
      success: true,
      message: `All stages set to IN PROGRESS (${results.length} stages)`,
      data: results
    });

  } catch (error) {
    console.error("Error bulk setting IN PROGRESS:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to set stages to IN PROGRESS",
      error: error.message
    });
  }
};

// // ==============================
// // SET PENDING STAGES TO NOK (Called on PRE-PITCH)
// // ==============================
// exports.setPendingStagesToNok = async (req, res) => {
//   try {
//     const { line_id } = req.body;

//     if (!line_id) {
//       return res.status(400).json({
//         success: false,
//         message: "line_id is required"
//       });
//     }

//     // Get all active stages for this line
//     const stagesQuery = `
//       SELECT stage_id, stage_no, stage_code
//       FROM public.m_stage
//       WHERE line_id = $1 AND is_active = true
//     `;
//     const stages = await db.query(stagesQuery, [line_id]);

//     if (stages.rows.length === 0) {
//       return res.status(200).json({
//         success: true,
//         message: "No active stages found for this line",
//         data: []
//       });
//     }

//     // Update only stages that are IN PROGRESS (status = 2) or NULL
//     // Skip stages that already have a final result (0 or 1)
//     const results = [];
//     for (const stage of stages.rows) {
//       // Check current status
//       const checkQuery = `
//         SELECT result_status
//         FROM public.t_stage_result_index
//         WHERE stage_id = $1
//         ORDER BY result_updated_at DESC NULLS LAST
//         LIMIT 1
//       `;
//       const checkResult = await db.query(checkQuery, [stage.stage_id]);
      
//       const currentStatus = checkResult.rows[0]?.result_status;
      
//       // Skip if already has final result (OK or NOK)
//       if (currentStatus === 0 || currentStatus === 1) {
//         continue;
//       }
      
//       // Update to NOK (0) if IN PROGRESS (2) or NULL
//       const updateQuery = `
//         INSERT INTO public.t_stage_result_index
//           (stage_id, line_id, stage_no, stage_code, result_status, result_updated_at)
//         VALUES
//           ($1, $2, $3, $4, 0, NOW())
//         ON CONFLICT (stage_id) 
//         DO UPDATE SET
//           result_status = 0,
//           result_updated_at = NOW(),
//           updated_at = NOW()
//         WHERE t_stage_result_index.result_status IS DISTINCT FROM 0
//         RETURNING *
//       `;
//       const updateResult = await db.query(updateQuery, [
//         stage.stage_id,
//         line_id,
//         stage.stage_no,
//         stage.stage_code
//       ]);
//       if (updateResult.rows.length > 0) {
//         results.push(updateResult.rows[0]);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       message: `${results.length} pending stages set to NOK`,
//       data: results
//     });

//   } catch (error) {
//     console.error("Error setting pending stages to NOK:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to set pending stages to NOK",
//       error: error.message
//     });
//   }
// };


// ==============================
// SET IN-PROGRESS STAGES TO NOK
// Called on PrePitch / FramePrePitch
//
// Only:
// 2 = IN PROGRESS  → 0 = NOK
//
// Unchanged:
// 0 = NOK
// 1 = OK
// NULL = IDLE
// ==============================

exports.setPendingStagesToNok = async (req, res) => {
  try {
    const { line_id } = req.body;

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    const query = `
      UPDATE public.t_stage_result_index AS sri
      SET
        result_status = 0,
        result_updated_at = NOW(),
        updated_at = NOW()
      FROM public.m_stage AS ms
      WHERE sri.stage_id = ms.stage_id
        AND sri.line_id = $1
        AND ms.line_id = $1
        AND COALESCE(ms.is_active, true) = true
        AND sri.result_status = 2
      RETURNING
        sri.stage_id,
        sri.line_id,
        sri.stage_no,
        sri.stage_code,
        sri.result_status,
        sri.result_updated_at,
        sri.created_at,
        sri.updated_at
    `;

    const result = await db.query(query, [
      line_id,
    ]);

    return res.status(200).json({
      success: true,
      message:
        `${result.rows.length} in-progress stages changed to NOK`,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "Error changing in-progress stages to NOK:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to change in-progress stages to NOK",
      error: error.message,
    });
  }
};
// ==============================
// GET STAGE RESULT BY STAGE NUMBER
// ==============================
exports.getStageResultByStageNo = async (req, res) => {
  try {
    const { stage_no } = req.params;

    if (!stage_no) {
      return res.status(400).json({
        success: false,
        message: "stage_no is required"
      });
    }

    const query = `
      SELECT
        stage_result_id,
        stage_id,
        line_id,
        stage_no,
        stage_code,
        result_status,
        result_updated_at,
        created_at,
        updated_at
      FROM public.t_stage_result_index
      WHERE stage_no = $1
      ORDER BY result_updated_at DESC NULLS LAST
      LIMIT 1
    `;

    const result = await db.query(query, [stage_no]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Stage ${stage_no} result not found`
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Error fetching stage result:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage result",
      error: error.message
    });
  }
};