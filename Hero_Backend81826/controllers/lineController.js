// controllers/lineController.js
const db = require("../db");

/* ===============================
   GET ALL LINES
================================ */
exports.getAllLines = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT line_id, plant_id, line_code, line_name, pitch_mm, is_active, created_at
      FROM public.m_line
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
   
    res.status(500).json({ message: "Error fetching lines" });
  }
};


/* ===============================
   GET LINE BY ID
================================ */
exports.getLineById = async (req, res) => {
  try {
    const { line_id } = req.params;

    const result = await db.query(
      `SELECT line_id, plant_id, line_code, line_name, pitch_mm, is_active, created_at
       FROM public.m_line
       WHERE line_id = $1`,
      [line_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Line not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    
    res.status(500).json({ message: "Error fetching line" });
  }
};


/* ===============================
   CREATE LINE
   FK CHECK: plant_id must exist
================================ */
exports.createLine = async (req, res) => {
  try {
    const { plant_id, line_code, line_name, pitch_mm } = req.body;

    // FK CHECK (plant_id must exist)
    const plantCheck = await db.query(
      `SELECT plant_id FROM public.m_plant WHERE plant_id = $1`,
      [plant_id]
    );

    if (plantCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid plant_id (Plant does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_line (plant_id, line_code, line_name, pitch_mm)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [plant_id, line_code, line_name, pitch_mm]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
   
    res.status(500).json({ message: "Error creating line" });
  }
};


/* ===============================
   UPDATE LINE
   FK CHECK if plant_id updated
================================ */
exports.updateLine = async (req, res) => {
  try {
    const { line_id } = req.params;
    const { plant_id, line_code, line_name, pitch_mm, is_active } = req.body;

    // FK CHECK
    const plantCheck = await db.query(
      `SELECT plant_id FROM public.m_plant WHERE plant_id = $1`,
      [plant_id]
    );

    if (plantCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid plant_id (Plant does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_line
       SET plant_id = $1,
           line_code = $2,
           line_name = $3,
           pitch_mm = $4,
           is_active = $5
       WHERE line_id = $6
       RETURNING *`,
      [plant_id, line_code, line_name, pitch_mm, is_active, line_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Line not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
   
    res.status(500).json({ message: "Error updating line" });
  }
};


/* ===============================
   DELETE LINE
================================ */
exports.deleteLine = async (req, res) => {
  try {
    const { line_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_line
       WHERE line_id = $1
       RETURNING *`,
      [line_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Line not found" });
    }

    res.json({ message: "Line deleted successfully" });
  } catch (error) {
  
    res.status(500).json({ message: "Error deleting line" });
  }
};