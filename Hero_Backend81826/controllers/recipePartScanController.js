// controllers/recipePartScanController.js
const db = require("../db");

/* ===============================
   GET ALL RECIPE PART SCAN
================================ */
// exports.getAllRecipePartScan = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT recipe_id,
//              enforce_all_parts,
//              allow_manual_entry,
//              allow_supervisor_override,
//              created_at
//       FROM public.m_recipe_partscan
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {

//     res.status(500).json({ message: "Error fetching recipe part scan data" });
//   }
// };

exports.getAllRecipePartScan = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        rps.recipe_id,
        rps.enforce_all_parts,
        rps.allow_manual_entry,
        rps.allow_supervisor_override,
        rps.created_at,
        mr.recipe_name,
        mm.model_name
      FROM public.m_recipe_partscan rps
      LEFT JOIN public.m_recipe mr
        ON rps.recipe_id = mr.recipe_id
      LEFT JOIN public.m_route_step rs
        ON mr.route_step_id = rs.route_step_id
      LEFT JOIN public.m_route r
        ON rs.route_id = r.route_id
      LEFT JOIN public.m_model mm
        ON r.model_id = mm.model_id
      ORDER BY rps.created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {

    res.status(500).json({ message: "Error fetching recipe part scan data" });
  }
};
/* ===============================
   GET BY RECIPE ID
================================ */
exports.getRecipePartScanById = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `SELECT recipe_id,
              enforce_all_parts,
              allow_manual_entry,
              allow_supervisor_override,
              created_at
       FROM public.m_recipe_partscan
       WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe part scan config not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error fetching recipe part scan config" });
  }
};


/* ===============================
   CREATE RECIPE PART SCAN
   FK CHECK: recipe_id must exist
================================ */
exports.createRecipePartScan = async (req, res) => {
  try {
    const {
      recipe_id,
      enforce_all_parts,
      allow_manual_entry,
      allow_supervisor_override
    } = req.body;

    // FK CHECK
    const recipeCheck = await db.query(
      `SELECT recipe_id FROM public.m_recipe WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (recipeCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid recipe_id (Recipe does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_recipe_partscan
       (recipe_id, enforce_all_parts,
        allow_manual_entry, allow_supervisor_override)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [
        recipe_id,
        enforce_all_parts,
        allow_manual_entry,
        allow_supervisor_override
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error creating recipe part scan config" });
  }
};


/* ===============================
   UPDATE RECIPE PART SCAN
   FK CHECK: recipe_id must exist
================================ */
exports.updateRecipePartScan = async (req, res) => {
  try {
    const { recipe_id } = req.params;
    const {
      enforce_all_parts,
      allow_manual_entry,
      allow_supervisor_override
    } = req.body;

    const result = await db.query(
      `UPDATE public.m_recipe_partscan
       SET enforce_all_parts = $1,
           allow_manual_entry = $2,
           allow_supervisor_override = $3
       WHERE recipe_id = $4
       RETURNING *`,
      [
        enforce_all_parts,
        allow_manual_entry,
        allow_supervisor_override,
        recipe_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe part scan config not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error updating recipe part scan config" });
  }
};


/* ===============================
   DELETE RECIPE PART SCAN
================================ */
exports.deleteRecipePartScan = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_recipe_partscan
       WHERE recipe_id = $1
       RETURNING *`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe part scan config not found" });
    }

    res.json({ message: "Recipe part scan config deleted successfully" });

  } catch (error) {
  
    res.status(500).json({ message: "Error deleting recipe part scan config" });
  }
};
