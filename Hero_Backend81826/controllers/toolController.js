// controllers/toolController.js
const db = require("../db");

/* ===============================
   GET ALL TOOLS
================================ */
exports.getAllTools = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT tool_id, tool_code, tool_type,
             make, model, protocol,
             ip_address, is_active, created_at
      FROM public.m_tool
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
  
    res.status(500).json({ message: "Error fetching tools" });
  }
};


/* ===============================
   GET TOOL BY ID
================================ */
exports.getToolById = async (req, res) => {
  try {
    const { tool_id } = req.params;

    const result = await db.query(
      `SELECT tool_id, tool_code, tool_type,
              make, model, protocol,
              ip_address, is_active, created_at
       FROM public.m_tool
       WHERE tool_id = $1`,
      [tool_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error fetching tool" });
  }
};


/* ===============================
   CREATE TOOL
================================ */
exports.createTool = async (req, res) => {
  try {
    const {
      tool_code,
      tool_type,
      make,
      model,
      protocol,
      ip_address
    } = req.body;

    const result = await db.query(
      `INSERT INTO public.m_tool
       (tool_code, tool_type, make, model, protocol, ip_address)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        tool_code,
        tool_type,
        make,
        model,
        protocol,
        ip_address
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error creating tool" });
  }
};


/* ===============================
   UPDATE TOOL
================================ */
exports.updateTool = async (req, res) => {
  try {
    const { tool_id } = req.params;
    const {
      tool_code,
      tool_type,
      make,
      model,
      protocol,
      ip_address,
      is_active
    } = req.body;

    const result = await db.query(
      `UPDATE public.m_tool
       SET tool_code = $1,
           tool_type = $2,
           make = $3,
           model = $4,
           protocol = $5,
           ip_address = $6,
           is_active = $7
       WHERE tool_id = $8
       RETURNING *`,
      [
        tool_code,
        tool_type,
        make,
        model,
        protocol,
        ip_address,
        is_active,
        tool_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error updating tool" });
  }
};


/* ===============================
   DELETE TOOL
================================ */
exports.deleteTool = async (req, res) => {
  try {
    const { tool_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_tool
       WHERE tool_id = $1
       RETURNING *`,
      [tool_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool not found" });
    }

    res.json({ message: "Tool deleted successfully" });

  } catch (error) {
  
    res.status(500).json({ message: "Error deleting tool" });
  }
};
