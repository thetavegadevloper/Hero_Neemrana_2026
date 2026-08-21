// controllers/toolProgramController.js
const db = require("../db");

/* ===============================
   GET ALL TOOL PROGRAMS
================================ */
exports.getAllToolPrograms = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT program_id, tool_id,
             program_no, program_name,
             is_active, created_at
      FROM public.m_tool_program
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching tool programs" });
  }
};


/* ===============================
   GET TOOL PROGRAM BY ID
================================ */
exports.getToolProgramById = async (req, res) => {
  try {
    const { program_id } = req.params;

    const result = await db.query(
      `SELECT program_id, tool_id,
              program_no, program_name,
              is_active, created_at
       FROM public.m_tool_program
       WHERE program_id = $1`,
      [program_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool program not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching tool program" });
  }
};


/* ===============================
   CREATE TOOL PROGRAM
   FK CHECK: tool_id must exist
================================ */
exports.createToolProgram = async (req, res) => {
  try {
    const { tool_id, program_no, program_name } = req.body;

    // FK CHECK
    const toolCheck = await db.query(
      `SELECT tool_id FROM public.m_tool WHERE tool_id = $1`,
      [tool_id]
    );

    if (toolCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid tool_id (Tool does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_tool_program
       (tool_id, program_no, program_name)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [tool_id, program_no, program_name]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating tool program" });
  }
};


/* ===============================
   UPDATE TOOL PROGRAM
   FK CHECK if tool_id updated
================================ */
exports.updateToolProgram = async (req, res) => {
  try {
    const { program_id } = req.params;
    const {
      tool_id,
      program_no,
      program_name,
      is_active
    } = req.body;

    // FK CHECK
    const toolCheck = await db.query(
      `SELECT tool_id FROM public.m_tool WHERE tool_id = $1`,
      [tool_id]
    );

    if (toolCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid tool_id (Tool does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_tool_program
       SET tool_id = $1,
           program_no = $2,
           program_name = $3,
           is_active = $4
       WHERE program_id = $5
       RETURNING *`,
      [
        tool_id,
        program_no,
        program_name,
        is_active,
        program_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool program not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating tool program" });
  }
};


/* ===============================
   DELETE TOOL PROGRAM
================================ */
exports.deleteToolProgram = async (req, res) => {
  try {
    const { program_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_tool_program
       WHERE program_id = $1
       RETURNING *`,
      [program_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tool program not found" });
    }

    res.json({ message: "Tool program deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting tool program" });
  }
};
