// controllers/recipeProcessController.js
const db = require("../db");

/* ===============================
   GET ALL RECIPE PROCESS
================================ */
// exports.getAllRecipeProcess = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT recipe_id, tool_id, program_id,
//              set_torque, set_angle, set_pressure,
//              set_leak_limit, lsl, usl, unit,
//              tightening_cnt, created_at
//       FROM public.m_recipe_process
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching recipe process data" });
//   }
// };
exports.getAllRecipeProcess = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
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
        rp.created_at,
        mr.recipe_name,
        mm.model_name
      FROM public.m_recipe_process rp
      LEFT JOIN public.m_recipe mr
        ON rp.recipe_id = mr.recipe_id
      LEFT JOIN public.m_route_step rs
        ON mr.route_step_id = rs.route_step_id
      LEFT JOIN public.m_route r
        ON rs.route_id = r.route_id
      LEFT JOIN public.m_model mm
        ON r.model_id = mm.model_id
      ORDER BY rp.created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching recipe process data" });
  }
};

/* ===============================
   GET BY RECIPE ID
================================ */
exports.getRecipeProcessByRecipeId = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `SELECT recipe_id, tool_id, program_id,
              set_torque, set_angle, set_pressure,
              set_leak_limit, lsl, usl, unit,
              tightening_cnt, created_at
       FROM public.m_recipe_process
       WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe process not found" });
    }

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching recipe process" });
  }
};


/* ===============================
   CREATE RECIPE PROCESS
   FK CHECKS
================================ */
exports.createRecipeProcess = async (req, res) => {
  try {
    const {
      recipe_id,
      tool_id,
      program_id,
      set_torque,
      set_angle,
      set_pressure,
      set_leak_limit,
      lsl,
      usl,
      unit,
      tightening_cnt
    } = req.body;

    // FK CHECK: recipe_id
    const recipeCheck = await db.query(
      `SELECT recipe_id FROM public.m_recipe WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (recipeCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid recipe_id (Recipe does not exist)" });
    }

    // FK CHECK: tool_id
    const toolCheck = await db.query(
      `SELECT tool_id FROM public.m_tool WHERE tool_id = $1`,
      [tool_id]
    );

    if (toolCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid tool_id (Tool does not exist)" });
    }

    // FK CHECK: program_id
    const programCheck = await db.query(
      `SELECT program_id FROM public.m_tool_program WHERE program_id = $1`,
      [program_id]
    );

    if (programCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid program_id (Tool Program does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_recipe_process
       (recipe_id, tool_id, program_id,
        set_torque, set_angle, set_pressure,
        set_leak_limit, lsl, usl, unit,
        tightening_cnt)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        recipe_id,
        tool_id,
        program_id,
        set_torque,
        set_angle,
        set_pressure,
        set_leak_limit,
        lsl,
        usl,
        unit,
        tightening_cnt
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating recipe process" });
  }
};


/* ===============================
   UPDATE RECIPE PROCESS
================================ */
exports.updateRecipeProcess = async (req, res) => {
  try {
    const { recipe_id } = req.params;
    const {
      tool_id,
      program_id,
      set_torque,
      set_angle,
      set_pressure,
      set_leak_limit,
      lsl,
      usl,
      unit,
      tightening_cnt
    } = req.body;

    const result = await db.query(
      `UPDATE public.m_recipe_process
       SET tool_id = $1,
           program_id = $2,
           set_torque = $3,
           set_angle = $4,
           set_pressure = $5,
           set_leak_limit = $6,
           lsl = $7,
           usl = $8,
           unit = $9,
           tightening_cnt = $10
       WHERE recipe_id = $11
       RETURNING *`,
      [
        tool_id,
        program_id,
        set_torque,
        set_angle,
        set_pressure,
        set_leak_limit,
        lsl,
        usl,
        unit,
        tightening_cnt,
        recipe_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe process not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating recipe process" });
  }
};


/* ===============================
   DELETE RECIPE PROCESS
================================ */
exports.deleteRecipeProcess = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_recipe_process
       WHERE recipe_id = $1
       RETURNING *`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe process not found" });
    }

    res.json({ message: "Recipe process deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting recipe process" });
  }
};
