// controllers/recipeController.js
const db = require("../db");

/* ===============================
   GET ALL RECIPES
================================ */
// exports.getAllRecipes = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT recipe_id, route_step_id,
//              recipe_name, is_active, created_at
//       FROM public.m_recipe
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {

//     res.status(500).json({ message: "Error fetching recipes" });
//   }
// };

exports.getAllRecipes = async (req, res) => {
  try {
    // const result = await db.query(`
    //   SELECT 
    //     mr.recipe_id,
    //     mr.route_step_id,
    //     mr.recipe_name,
    //     mr.is_active,
    //     mr.created_at,
    //     mm.model_name
    //   FROM public.m_recipe mr
    //   LEFT JOIN public.m_route_step rs 
    //     ON mr.route_step_id = rs.route_step_id
    //   LEFT JOIN public.m_route r 
    //     ON rs.route_id = r.route_id
    //   LEFT JOIN public.m_model mm 
    //     ON r.model_id = mm.model_id
    //   ORDER BY mr.created_at DESC
    // `);
    const result = await db.query(`
  SELECT 
    mr.recipe_id,
    mr.route_step_id,
    mr.recipe_name,
    mr.is_active,
    mr.created_at,
    mm.model_name,
    mo.operation_type
  FROM public.m_recipe mr
  LEFT JOIN public.m_route_step rs
    ON mr.route_step_id = rs.route_step_id
  LEFT JOIN public.m_operation mo
    ON rs.operation_id = mo.operation_id
  LEFT JOIN public.m_route r
    ON rs.route_id = r.route_id
  LEFT JOIN public.m_model mm
    ON r.model_id = mm.model_id
  ORDER BY mr.created_at DESC
`);

    res.json(result.rows);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching recipes" });
  }
};
/* ===============================
   GET RECIPE BY ID
================================ */
exports.getRecipeById = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `SELECT recipe_id, route_step_id,
              recipe_name, is_active, created_at
       FROM public.m_recipe
       WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error fetching recipe" });
  }
};


/* ===============================
   CREATE RECIPE
   FK CHECK: route_step_id must exist
================================ */
exports.createRecipe = async (req, res) => {
  try {
    const { route_step_id, recipe_name } = req.body;

    // FK CHECK
    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id (Route Step does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_recipe
       (route_step_id, recipe_name)
       VALUES ($1,$2)
       RETURNING *`,
      [route_step_id, recipe_name]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error creating recipe" });
  }
};


/* ===============================
   UPDATE RECIPE
   FK CHECK if route_step_id updated
================================ */
exports.updateRecipe = async (req, res) => {
  try {
    const { recipe_id } = req.params;
    const { route_step_id, recipe_name, is_active } = req.body;

    // FK CHECK
    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id (Route Step does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_recipe
       SET route_step_id = $1,
           recipe_name = $2,
           is_active = $3
       WHERE recipe_id = $4
       RETURNING *`,
      [route_step_id, recipe_name, is_active, recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
  
    res.status(500).json({ message: "Error updating recipe" });
  }
};


/* ===============================
   DELETE RECIPE
================================ */
exports.deleteRecipe = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_recipe
       WHERE recipe_id = $1
       RETURNING *`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json({ message: "Recipe deleted successfully" });

  } catch (error) {
  
    res.status(500).json({ message: "Error deleting recipe" });
  }
};
