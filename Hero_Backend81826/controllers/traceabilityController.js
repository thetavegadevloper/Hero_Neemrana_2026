// controllers/startProductionController.js
const db = require("../db");

const vinModelConfig = [
  { model_code: "X440", pattern: "^MH12ENG" },
  { model_code: "ENG200", pattern: "^MH12E20" }
];

exports.startProduction = async (req, res) => {
  try {
    const { vin_no, plant_id, line_id } = req.body;

    if (!vin_no || !plant_id || !line_id) {
      return res.status(400).json({
        message: "vin_no, plant_id and line_id are required"
      });
    }

    /* ===============================
       1️⃣ Detect Model
    =============================== */
    const matched = vinModelConfig.find(cfg =>
      new RegExp(cfg.pattern).test(vin_no)
    );

    if (!matched) {
      return res.status(400).json({
        message: "VIN does not match any configured model"
      });
    }

    /* ===============================
       2️⃣ Fetch Plant + Line
    =============================== */
    const plantResult = await db.query(
      `SELECT * FROM public.m_plant WHERE plant_id = $1`,
      [plant_id]
    );

    const lineResult = await db.query(
      `SELECT * FROM public.m_line WHERE line_id = $1`,
      [line_id]
    );

    if (!plantResult.rows.length || !lineResult.rows.length) {
      return res.status(400).json({ message: "Invalid plant or line" });
    }

    const plant = plantResult.rows[0];
    const line = lineResult.rows[0];

    /* ===============================
       3️⃣ Fetch Model
    =============================== */
    const modelResult = await db.query(
      `SELECT * FROM public.m_model
       WHERE model_code = $1 AND is_active = true`,
      [matched.model_code]
    );

    if (!modelResult.rows.length) {
      return res.status(400).json({ message: "Model not found" });
    }

    const model = modelResult.rows[0];

    /* ===============================
       4️⃣ Fetch Active Route
    =============================== */
    const routeResult = await db.query(
      `SELECT * FROM public.m_route
       WHERE model_id = $1 AND is_active = true
       LIMIT 1`,
      [model.model_id]
    );

    if (!routeResult.rows.length) {
      return res.status(400).json({ message: "Active route not found" });
    }

    const route = routeResult.rows[0];

    /* ===============================
       5️⃣ Create or Fetch Unit
    =============================== */
    let unit;
    const existing = await db.query(
      `SELECT * FROM public.t_unit WHERE serial_no = $1`,
      [vin_no]
    );

    if (existing.rows.length > 0) {
      unit = existing.rows[0];
    } else {
      const inserted = await db.query(
        `INSERT INTO public.t_unit
         (plant_id, line_id, model_id, route_id, serial_no)
         VALUES ($1,$2,$3,$4,$5)
         RETURNING *`,
        [plant_id, line_id, model.model_id, route.route_id, vin_no]
      );
      unit = inserted.rows[0];
    }

    /* ===============================
       6️⃣ Fetch All Route Steps (10 Stages)
    =============================== */
    const stagesResult = await db.query(
      `SELECT rs.route_step_id,
              rs.seq_no,
              st.stage_id,
              st.stage_name,
              st.stage_type
       FROM public.m_route_step rs
       JOIN public.m_stage st ON rs.stage_id = st.stage_id
       WHERE rs.route_id = $1
       ORDER BY rs.seq_no ASC`,
      [route.route_id]
    );

    const stages = stagesResult.rows;

    const firstStage = stages[0];

    /* ===============================
       7️⃣ Fetch Recipe for First Stage
    =============================== */
    const recipeResult = await db.query(
      `SELECT * FROM public.m_recipe
       WHERE route_step_id = $1 AND is_active = true`,
      [firstStage.route_step_id]
    );

    let recipeDetails = null;

    if (recipeResult.rows.length > 0) {
      const recipe = recipeResult.rows[0];

      const process = await db.query(
        `SELECT * FROM public.m_recipe_process
         WHERE recipe_id = $1`,
        [recipe.recipe_id]
      );

      const partscan = await db.query(
        `SELECT * FROM public.m_recipe_partscan
         WHERE recipe_id = $1`,
        [recipe.recipe_id]
      );

      const pokayoke = await db.query(
        `SELECT * FROM public.m_recipe_pokayoke
         WHERE recipe_id = $1`,
        [recipe.recipe_id]
      );

      recipeDetails = {
        recipe,
        process: process.rows,
        partscan: partscan.rows,
        pokayoke: pokayoke.rows
      };
    }

    /* ===============================
       FINAL RESPONSE
    =============================== */
    res.status(200).json({
      plant,
      line,
      unit,
      model,
      route,
      stages,
      current_stage: {
        ...firstStage,
        recipe: recipeDetails
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Production start failed"
    });
  }
};
