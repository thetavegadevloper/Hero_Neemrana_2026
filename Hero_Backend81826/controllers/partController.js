// controllers/partController.js
const db = require("../db");

/* ===============================
   GET ALL PARTS
================================ */
exports.getAllParts = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT part_id, part_no, part_name, trace_type,
             is_active, created_at
      FROM public.m_part
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {

    res.status(500).json({ message: "Error fetching parts" });
  }
};


/* ===============================
   GET PART BY ID
================================ */
exports.getPartById = async (req, res) => {
  try {
    const { part_id } = req.params;

    const result = await db.query(
      `SELECT part_id, part_no, part_name, trace_type,
              is_active, created_at
       FROM public.m_part
       WHERE part_id = $1`,
      [part_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Part not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error fetching part" });
  }
};


/* ===============================
   CREATE PART
================================ */
exports.createPart = async (req, res) => {
  try {
    const { part_no, part_name, trace_type } = req.body;

    const result = await db.query(
      `INSERT INTO public.m_part
       (part_no, part_name, trace_type)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [part_no, part_name, trace_type]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error creating part" });
  }
};


/* ===============================
   UPDATE PART
================================ */
exports.updatePart = async (req, res) => {
  try {
    const { part_id } = req.params;
    const { part_no, part_name, trace_type, is_active } = req.body;

    const result = await db.query(
      `UPDATE public.m_part
       SET part_no = $1,
           part_name = $2,
           trace_type = $3,
           is_active = $4
       WHERE part_id = $5
       RETURNING *`,
      [part_no, part_name, trace_type, is_active, part_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Part not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error updating part" });
  }
};


/* ===============================
   DELETE PART
================================ */
exports.deletePart = async (req, res) => {
  try {
    const { part_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_part
       WHERE part_id = $1
       RETURNING *`,
      [part_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Part not found" });
    }

    res.json({ message: "Part deleted successfully" });

  } catch (error) {
   
    res.status(500).json({ message: "Error deleting part" });
  }
};
