// controllers/productionReceiptRecipeController.js
const db = require("../db");

/* ===============================
   GET ALL RECEIPTS
================================ */
exports.getAllProductionReceipts = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT receipt_id,
             unit_id,
             route_step_id,
             recipe_id,
             process_recipe_snapshot,
             partscan_recipe_snapshot,
             pokayoke_recipe_snapshot,
             created_at
      FROM public.production_receipt_recipe
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching production receipts" });
  }
};


/* ===============================
   GET RECEIPT BY ID
================================ */
exports.getProductionReceiptById = async (req, res) => {
  try {
    const { receipt_id } = req.params;

    const result = await db.query(
      `SELECT receipt_id,
              unit_id,
              route_step_id,
              recipe_id,
              process_recipe_snapshot,
              partscan_recipe_snapshot,
              pokayoke_recipe_snapshot,
              created_at
       FROM public.production_receipt_recipe
       WHERE receipt_id = $1`,
      [receipt_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Production receipt not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching production receipt" });
  }
};


/* ===============================
   CREATE RECEIPT SNAPSHOT
   FK CHECKS
================================ */
exports.createProductionReceipt = async (req, res) => {
  try {
    const {
      unit_id,
      route_step_id,
      recipe_id,
      process_recipe_snapshot,
      partscan_recipe_snapshot,
      pokayoke_recipe_snapshot
    } = req.body;

    // FK CHECK: unit_id
    const unitCheck = await db.query(
      `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
      [unit_id]
    );
    if (unitCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid unit_id" });
    }

    // FK CHECK: route_step_id
    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );
    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id" });
    }

    // FK CHECK: recipe_id
    const recipeCheck = await db.query(
      `SELECT recipe_id FROM public.m_recipe WHERE recipe_id = $1`,
      [recipe_id]
    );
    if (recipeCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid recipe_id" });
    }

    const result = await db.query(
      `INSERT INTO public.production_receipt_recipe
       (unit_id, route_step_id, recipe_id,
        process_recipe_snapshot,
        partscan_recipe_snapshot,
        pokayoke_recipe_snapshot)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        unit_id,
        route_step_id,
        recipe_id,
        process_recipe_snapshot,
        partscan_recipe_snapshot,
        pokayoke_recipe_snapshot
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating production receipt" });
  }
};


/* ===============================
   DELETE RECEIPT
================================ */
exports.deleteProductionReceipt = async (req, res) => {
  try {
    const { receipt_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.production_receipt_recipe
       WHERE receipt_id = $1
       RETURNING *`,
      [receipt_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Production receipt not found" });
    }

    res.json({ message: "Production receipt deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting production receipt" });
  }
};
