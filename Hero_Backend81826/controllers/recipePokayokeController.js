// controllers/recipePokayokeController.js
const db = require("../db");

/* ===============================
   GET ALL RECIPE POKAYOKE
================================ */
exports.getAllRecipePokayoke = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT recipe_id,
             ok_tag_id,
             nok_tag_id,
             ok_value,
             nok_value,
             evaluation_rule,
             hold_on_nok,
             created_at
      FROM public.m_recipe_pokayoke
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching recipe pokayoke data" });
  }
};


/* ===============================
   GET BY RECIPE ID
================================ */
exports.getRecipePokayokeById = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `SELECT recipe_id,
              ok_tag_id,
              nok_tag_id,
              ok_value,
              nok_value,
              evaluation_rule,
              hold_on_nok,
              created_at
       FROM public.m_recipe_pokayoke
       WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe pokayoke config not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching recipe pokayoke config" });
  }
};


/* ===============================
   CREATE RECIPE POKAYOKE
   FK CHECKS
================================ */
exports.createRecipePokayoke = async (req, res) => {
  try {
    const {
      recipe_id,
      ok_tag_id,
      nok_tag_id,
      ok_value,
      nok_value,
      evaluation_rule,
      hold_on_nok
    } = req.body;

    // FK CHECK: recipe_id
    const recipeCheck = await db.query(
      `SELECT recipe_id FROM public.m_recipe WHERE recipe_id = $1`,
      [recipe_id]
    );

    if (recipeCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid recipe_id (Recipe does not exist)" });
    }

    // FK CHECK: ok_tag_id
    const okTagCheck = await db.query(
      `SELECT tag_id FROM public.m_plc_tag WHERE tag_id = $1`,
      [ok_tag_id]
    );

    if (okTagCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid ok_tag_id (PLC Tag does not exist)" });
    }

    // FK CHECK: nok_tag_id
    const nokTagCheck = await db.query(
      `SELECT tag_id FROM public.m_plc_tag WHERE tag_id = $1`,
      [nok_tag_id]
    );

    if (nokTagCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid nok_tag_id (PLC Tag does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_recipe_pokayoke
       (recipe_id, ok_tag_id, nok_tag_id,
        ok_value, nok_value,
        evaluation_rule, hold_on_nok)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        recipe_id,
        ok_tag_id,
        nok_tag_id,
        ok_value,
        nok_value,
        evaluation_rule,
        hold_on_nok
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating recipe pokayoke config" });
  }
};


/* ===============================
   UPDATE RECIPE POKAYOKE
================================ */
exports.updateRecipePokayoke = async (req, res) => {
  try {
    const { recipe_id } = req.params;
    const {
      ok_tag_id,
      nok_tag_id,
      ok_value,
      nok_value,
      evaluation_rule,
      hold_on_nok
    } = req.body;

    const result = await db.query(
      `UPDATE public.m_recipe_pokayoke
       SET ok_tag_id = $1,
           nok_tag_id = $2,
           ok_value = $3,
           nok_value = $4,
           evaluation_rule = $5,
           hold_on_nok = $6
       WHERE recipe_id = $7
       RETURNING *`,
      [
        ok_tag_id,
        nok_tag_id,
        ok_value,
        nok_value,
        evaluation_rule,
        hold_on_nok,
        recipe_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe pokayoke config not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating recipe pokayoke config" });
  }
};


/* ===============================
   DELETE RECIPE POKAYOKE
================================ */
exports.deleteRecipePokayoke = async (req, res) => {
  try {
    const { recipe_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_recipe_pokayoke
       WHERE recipe_id = $1
       RETURNING *`,
      [recipe_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recipe pokayoke config not found" });
    }

    res.json({ message: "Recipe pokayoke config deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting recipe pokayoke config" });
  }
};
