// controllers/plcTagController.js
const db = require("../db");

/* ===============================
   GET ALL PLC TAGS
================================ */
exports.getAllPlcTags = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT tag_id, plant_id, tag_code,
             description, data_type, address,
             bit_index, _scale, off_set,
             data_length, is_active, created_at
      FROM public.m_plc_tag
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
  
    res.status(500).json({ message: "Error fetching PLC tags" });
  }
};


/* ===============================
   GET PLC TAG BY ID
================================ */
exports.getPlcTagById = async (req, res) => {
  try {
    const { tag_id } = req.params;

    const result = await db.query(
      `SELECT tag_id, plant_id, tag_code,
              description, data_type, address,
              bit_index, _scale, off_set,
              data_length, is_active, created_at
       FROM public.m_plc_tag
       WHERE tag_id = $1`,
      [tag_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "PLC tag not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching PLC tag" });
  }
};


/* ===============================
   CREATE PLC TAG
   FK CHECK: plant_id must exist
================================ */
exports.createPlcTag = async (req, res) => {
  try {
    const {
      plant_id,
      tag_code,
      description,
      data_type,
      address,
      bit_index,
      _scale,
      off_set,
      data_length
    } = req.body;

    // FK CHECK
    const plantCheck = await db.query(
      `SELECT plant_id FROM public.m_plant WHERE plant_id = $1`,
      [plant_id]
    );

    if (plantCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid plant_id (Plant does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_plc_tag
       (plant_id, tag_code, description,
        data_type, address, bit_index,
        _scale, off_set, data_length)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        plant_id,
        tag_code,
        description,
        data_type,
        address,
        bit_index,
        _scale,
        off_set,
        data_length
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error creating PLC tag" });
  }
};


/* ===============================
   UPDATE PLC TAG
================================ */
exports.updatePlcTag = async (req, res) => {
  try {
    const { tag_id } = req.params;
    const {
      plant_id,
      tag_code,
      description,
      data_type,
      address,
      bit_index,
      _scale,
      off_set,
      data_length,
      is_active
    } = req.body;

    const result = await db.query(
      `UPDATE public.m_plc_tag
       SET plant_id = $1,
           tag_code = $2,
           description = $3,
           data_type = $4,
           address = $5,
           bit_index = $6,
           _scale = $7,
           off_set = $8,
           data_length = $9,
           is_active = $10
       WHERE tag_id = $11
       RETURNING *`,
      [
        plant_id,
        tag_code,
        description,
        data_type,
        address,
        bit_index,
        _scale,
        off_set,
        data_length,
        is_active,
        tag_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "PLC tag not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error updating PLC tag" });
  }
};


/* ===============================
   DELETE PLC TAG
================================ */
exports.deletePlcTag = async (req, res) => {
  try {
    const { tag_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_plc_tag
       WHERE tag_id = $1
       RETURNING *`,
      [tag_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "PLC tag not found" });
    }

    res.json({ message: "PLC tag deleted successfully" });

  } catch (error) {
   
    res.status(500).json({ message: "Error deleting PLC tag" });
  }
};
