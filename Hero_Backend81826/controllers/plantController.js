// controllers/plantController.js
const db = require("../db");

/* ===============================
   GET ALL PLANTS
================================ */
exports.getAllPlants = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT plant_id, plant_code, plant_name, timezone, is_active, created_at
      FROM public.m_plant
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {

    res.status(500).json({ message: "Error fetching plants" });
  }
};


/* ===============================
   GET PLANT BY ID
================================ */
exports.getPlantById = async (req, res) => {
  try {
    const { plant_id } = req.params;

    const result = await db.query(
      `SELECT plant_id, plant_code, plant_name, timezone, is_active, created_at
       FROM public.m_plant
       WHERE plant_id = $1`,
      [plant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {

    res.status(500).json({ message: "Error fetching plant" });
  }
};


/* ===============================
   CREATE PLANT
================================ */
exports.createPlant = async (req, res) => {
  try {
    const { plant_code, plant_name, timezone } = req.body;

    const result = await db.query(
      `INSERT INTO public.m_plant (plant_code, plant_name, timezone)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [plant_code, plant_name, timezone]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
  
    res.status(500).json({ message: "Error creating plant" });
  }
};


/* ===============================
   UPDATE PLANT
================================ */
exports.updatePlant = async (req, res) => {
  try {
    const { plant_id } = req.params;
    const { plant_code, plant_name, timezone, is_active } = req.body;

    const result = await db.query(
      `UPDATE public.m_plant
       SET plant_code = $1,
           plant_name = $2,
           timezone = $3,
           is_active = $4
       WHERE plant_id = $5
       RETURNING *`,
      [plant_code, plant_name, timezone, is_active, plant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
   
    res.status(500).json({ message: "Error updating plant" });
  }
};


/* ===============================
   DELETE PLANT
================================ */
exports.deletePlant = async (req, res) => {
  try {
    const { plant_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_plant
       WHERE plant_id = $1
       RETURNING *`,
      [plant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.json({ message: "Plant deleted successfully" });
  } catch (error) {
  
    res.status(500).json({ message: "Error deleting plant" });
  }
};
