

// Final code for Engine + Frame Line
// Vaibhav Devkar
const db = require("./db");

/* ================================
   GET MODEL BY VIN (DB VERSION)
================================ */


// let getModelByVinHitCount = 0;

exports.getModelByVin = async (req, res) => {
  try {
    const { vin_no, stage_no } = req.body;


    if (!vin_no || !stage_no) {
      return res.status(400).json({
        message: "vin_no and stage_no are required",
      });
    }

    /* =====================================================
       1️⃣ VIN → MODEL_CODE (FROM t_engine_scan TABLE)
    ====================================================== */
    // const vinResult = await db.query(
    //   `SELECT engine_no AS vin_no,
    //           sku AS model_code
    //    FROM public.t_engine_scan
    //    WHERE engine_no = $1
    //    ORDER BY created_at DESC
    //    LIMIT 1`,
    //   [vin_no]
    // );

    // if (!vinResult.rows.length) {
    //   return res.status(404).json({
    //     message: "VIN not found in engine scan table",
    //   });
    // }

    // const model_code = vinResult.rows[0].model_code;


    let vinResult = await db.query(
      `SELECT sku AS model_code
   FROM public.t_engine_scan
   WHERE engine_no = $1
   ORDER BY created_at DESC
   LIMIT 1`,
      [vin_no]
    );

    /* 🔹 If NOT found → check t_vin_scan */
    if (!vinResult.rows.length) {
      vinResult = await db.query(
        `SELECT model_code
     FROM public.t_vin_scan
     WHERE vin_no = $1
     ORDER BY created_at DESC
     LIMIT 1`,
        [vin_no]
      );
    }

    /* 🔹 If still NOT found → return error */
    if (!vinResult.rows.length) {
      return res.status(404).json({
        message: "VIN not found in both tables",
      });
    }

    /* ✅ SAME variable used everywhere */
    const model_code = vinResult.rows[0].model_code;

    /* =====================================================
       2️⃣ FETCH MODEL
    ====================================================== */
    const modelResult = await db.query(
      `SELECT *
       FROM public.m_model
       WHERE model_code = $1
         AND is_active = true`,
      [model_code]
    );

    if (!modelResult.rows.length) {
      return res.status(404).json({
        message: "Model not found",
      });
    }

    const model = modelResult.rows[0];




    /* =====================================================
       3️⃣ FETCH ROUTE
    ====================================================== */
    const routeResult = await db.query(
      `SELECT *
       FROM public.m_route
       WHERE model_id = $1
         AND is_active = true
       ORDER BY created_at DESC
       LIMIT 1`,
      [model.model_id]
    );

    if (!routeResult.rows.length) {
      return res.status(404).json({
        message: "Route not found",
      });
    }

    const route = routeResult.rows[0];

    /* =====================================================
       4️⃣ FETCH ROUTE STEP BY STAGE_NO
    ====================================================== */
    const routeStepResult = await db.query(
      `SELECT
          rs.route_step_id,
          rs.seq_no,
          rs.mandatory,
          rs.allow_bypass,
          rs.allow_repeat,
          rs.max_retries,
          st.stage_id,
          st.stage_name,
          st.stage_no,
          op.operation_id,
          op.operation_name,
          op.operation_type,
          op.process_type
       FROM public.m_route_step rs
       JOIN public.m_stage st
         ON rs.stage_id = st.stage_id
       JOIN public.m_operation op
         ON rs.operation_id = op.operation_id
       WHERE rs.route_id = $1
         AND st.stage_no = $2`,
      [route.route_id, stage_no]
    );

    if (!routeStepResult.rows.length) {
      return res.status(404).json({
        message: "Stage not found in route",
      });
    }

    const routeStep = routeStepResult.rows[0];

    /* =====================================================
 3.5️⃣ FETCH UNIT DATA (SAFE VERSION)
===================================================== */

    let unitData = null;

    try {
      const unitResult = await db.query(
        `SELECT
        unit_id,
        plant_id,
        line_id,
        model_id,
        route_id,
        serial_no,
        created_at
     FROM public.t_unit
     WHERE model_id = $1
       AND route_id = $2
     ORDER BY created_at DESC
     LIMIT 1`,
        [model.model_id, route.route_id]
      );

      if (unitResult && unitResult.rows && unitResult.rows.length > 0) {
        unitData = unitResult.rows[0];
      }

    } catch (unitError) {
      console.error("Unit Fetch Error (Non-blocking):", unitError.message);
      // Do NOT throw error
      // Do NOT return
      // Just continue execution
    }

    /* =====================================================
       5️⃣ PART REQUIREMENTS + BARCODE RULES
    ====================================================== */
    const partRequirementResult = await db.query(
      `SELECT
          rr.req_id,
          rr.qty_required,
          rr.scan_policy,
          rr.mandatory,
          p.part_id,
          p.part_no,
          p.part_name,
          p.trace_type,
          br.rule_id,
          br.regex_pattern,
          br.min_len,
          br.max_len,
          br.allow_duplicate,
          br.model_pos_start,
          br.model_pos_end,
          br.partno_pos_start,
          br.partno_pos_end,
          br.structure
       FROM public.m_route_part_requirement rr
       JOIN public.m_part p
         ON rr.part_id = p.part_id
       LEFT JOIN public.m_part_barcode_rule br
         ON br.part_id = p.part_id
         AND br.is_active = true
       WHERE rr.route_step_id = $1`,
      [routeStep.route_step_id]
    );

    const partRequirements = partRequirementResult.rows;

    /* =====================================================
       6️⃣ FETCH RECIPE
    ====================================================== */
    const recipeResult = await db.query(
      `SELECT recipe_id, recipe_name, is_active, created_at
       FROM public.m_recipe
       WHERE route_step_id = $1
         AND is_active = true
       ORDER BY created_at DESC
       LIMIT 1`,
      [routeStep.route_step_id]
    );

    const recipe = recipeResult.rows.length
      ? recipeResult.rows[0]
      : null;

    /* =====================================================
       7️⃣ RECIPE PROCESS
    ====================================================== */
    let recipeProcess = [];

    if (recipe) {
      const recipeProcessResult = await db.query(
        `SELECT
            rp.recipe_id,
            rp.tool_id,
            rp.program_id,
            rp.set_torque,
            rp.set_angle,
            rp.set_pressure,
            rp.set_leak_limit,
            rp.lsl,
            rp.usl,
            rp.unit,
            rp.tightening_cnt,
            t.tool_code,
            t.tool_type,
            t.make,
            t.model AS tool_model,
            tp.program_no,
            tp.program_name
         FROM public.m_recipe_process rp
         JOIN public.m_tool t
           ON rp.tool_id = t.tool_id
         JOIN public.m_tool_program tp
           ON rp.program_id = tp.program_id
         WHERE rp.recipe_id = $1`,
        [recipe.recipe_id]
      );

      recipeProcess = recipeProcessResult.rows;
    }

    /* =====================================================
       8️⃣ RECIPE PARTSCAN
    ====================================================== */
    let recipePartscan = null;

    if (recipe) {
      const recipePartscanResult = await db.query(
        `SELECT
            recipe_id,
            enforce_all_parts,
            allow_manual_entry,
            allow_supervisor_override,
            created_at
         FROM public.m_recipe_partscan
         WHERE recipe_id = $1
         LIMIT 1`,
        [recipe.recipe_id]
      );

      recipePartscan = recipePartscanResult.rows.length
        ? recipePartscanResult.rows[0]
        : null;
    }

    /* =====================================================
       9️⃣ RECIPE POKAYOKE
    ====================================================== */
    // let recipePokayoke = [];

    // if (recipe) {
    //   const pokayokeResult = await db.query(
    //     `SELECT
    //         rp.recipe_id,
    //         rp.ok_tag_id,
    //         rp.nok_tag_id,
    //         rp.ok_value,
    //         rp.nok_value,
    //         rp.evaluation_rule,
    //         rp.hold_on_nok,
    //         rp.created_at,
    //         t_ok.tag_code AS ok_tag_code,
    //         t_nok.tag_code AS nok_tag_code
    //      FROM public.m_recipe_pokayoke rp
    //      LEFT JOIN public.m_plc_tag t_ok
    //        ON rp.ok_tag_id = t_ok.tag_id
    //      LEFT JOIN public.m_plc_tag t_nok
    //        ON rp.nok_tag_id = t_nok.tag_id
    //      WHERE rp.recipe_id = $1`,
    //     [recipe.recipe_id]
    //   );

    //   recipePokayoke = pokayokeResult.rows;
    // }

    let recipePokayoke = [];

if (recipe) {
  try {
    const pokayokeResult = await db.query(
      `
        SELECT
            rp.recipe_id,
            rp.ok_tag_id,
            rp.nok_tag_id,
            rp.ok_value,
            rp.nok_value,
            rp.evaluation_rule,
            rp.hold_on_nok,
            rp.created_at,

            NULL AS ok_tag_code,
            NULL AS nok_tag_code

        FROM public.m_recipe_pokayoke rp
        WHERE rp.recipe_id = $1
      `,
      [recipe.recipe_id]
    );

    recipePokayoke = pokayokeResult.rows;
  } catch (pokayokeError) {
    console.error(
      "Recipe Pokayoke Fetch Error (Non-blocking):",
      pokayokeError.message
    );

    recipePokayoke = [];
  }
}
    //
    // add shift details also in response
    // shift details can be fetched using current time and plant_id (from unit data)

    let shift_no = null;

    try {
      const shiftResult = await db.query(`
    SELECT *
    FROM public.m_shift_master
    WHERE is_active = true
    ORDER BY shift_no
  `);

      const now = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
      );

      const currentHour = now.getHours(); // ✅ only hour

      for (const shift of shiftResult.rows) {
        const startHour = parseInt(shift.shift_start_time.split(":")[0]);
        const endHour = parseInt(shift.shift_end_time.split(":")[0]);

        // ✅ Normal shift
        if (!shift.is_overnight) {
          if (currentHour >= startHour && currentHour < endHour) {
            shift_no = shift.shift_no;
            break;
          }
        }
        // ✅ Overnight shift
        else {
          if (currentHour >= startHour || currentHour < endHour) {
            shift_no = shift.shift_no;
            break;
          }
        }
      }

      // fallback
      if (!shift_no && shiftResult.rows.length > 0) {
        shift_no = shiftResult.rows[0].shift_no;
      }

    } catch (err) {
      console.error("Shift fetch error (non-blocking):", err.message);
    }

    /* =====================================================
       FINAL RESPONSE
    ====================================================== */


    return res.status(200).json({
      model,
      route,
      routeStep,
      unitData,
      partRequirements,
      recipe,
      recipeProcess,
      recipePartscan,
      recipePokayoke,
      shift_no
    });

  } catch (error) {
    console.error("Error in getModelByVin:", error);
    return res.status(500).json({
      message: "Error fetching stage configuration",
    });
  }
};


