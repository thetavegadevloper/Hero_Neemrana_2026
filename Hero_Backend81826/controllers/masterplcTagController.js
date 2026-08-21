// controllers/plcTagController.js
const pool = require("../db");

/* ===========================================================
   CREATE PLC TAG
=========================================================== */
exports.createPlcTag = async (req, res) => {
  try {
    const {
      stage_id,
      logical_name,
      register_address,
      bit_position,
      adr_length,
      data_type,
      scaling_factor,
      offset_,
      read_mode,
      active,
    } = req.body;

    if (!stage_id || !logical_name || !register_address || !data_type) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    const query = `
      INSERT INTO public.m_plc_tag_master
      (stage_id, logical_name, register_address, bit_position, adr_length,
       data_type, scaling_factor, offset_, read_mode, active)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *;
    `;

    const values = [
      stage_id,
      logical_name,
      register_address,
      bit_position || null,
      adr_length || null,
      data_type,
      scaling_factor || null,
      offset_ || null,
      read_mode || null,
      active !== undefined ? active : true,
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
  
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================================================
   GET ALL PLC TAGS
=========================================================== */
exports.getAllPlcTags = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, s.stage_name
      FROM public.m_plc_tag_master t
      LEFT JOIN public.m_stage s ON t.stage_id = s.stage_id
      ORDER BY t.created_at DESC
    `);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (error) {
  
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================================================
   GET BY STAGE ID
=========================================================== */
exports.getPlcTagsByStage = async (req, res) => {
  try {
    const { stageId } = req.params;

    const result = await pool.query(
      `SELECT * FROM public.m_plc_tag_master
       WHERE stage_id = $1 AND active = true
       ORDER BY logical_name ASC`,
      [stageId]
    );

    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
  
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================================================
   GET SINGLE TAG
=========================================================== */
exports.getPlcTagById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT * FROM public.m_plc_tag_master WHERE tag_id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "PLC Tag not found",
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
   
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================================================
   UPDATE PLC TAG
=========================================================== */
exports.updatePlcTag = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      logical_name,
      register_address,
      bit_position,
      adr_length,
      data_type,
      scaling_factor,
      offset_,
      read_mode,
      active,
    } = req.body;

    const query = `
      UPDATE public.m_plc_tag_master
      SET logical_name = $1,
          register_address = $2,
          bit_position = $3,
          adr_length = $4,
          data_type = $5,
          scaling_factor = $6,
          offset_ = $7,
          read_mode = $8,
          active = $9
      WHERE tag_id = $10
      RETURNING *;
    `;

    const values = [
      logical_name,
      register_address,
      bit_position,
      adr_length,
      data_type,
      scaling_factor,
      offset_,
      read_mode,
      active,
      id,
    ];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "PLC Tag not found",
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================================================
   DELETE PLC TAG
=========================================================== */
exports.deletePlcTag = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Deleting PLC Tag with ID:", id);

    const result = await pool.query(
      `DELETE FROM public.m_plc_tag_master WHERE tag_id = $1 RETURNING *`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "PLC Tag not found",
      });
    }

    res.json({ success: true, message: "PLC Tag deleted successfully" });
  } catch (error) {
 
    res.status(500).json({ success: false, message: error.message });
  }
};