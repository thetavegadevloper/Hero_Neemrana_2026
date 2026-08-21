const db = require("../db");

/* ===========================================
   1️⃣ CREATE LOGICAL NAME
=========================================== */
exports.createLogicalName = async (req, res) => {
  try {
    const { logical_name } = req.body;

    if (!logical_name) {
      return res.status(400).json({
        message: "logical_name is required",
      });
    }

    const result = await db.query(
      `INSERT INTO public.m_logical_name (logical_name)
       VALUES ($1)
       RETURNING *`,
      [logical_name.trim()]
    );

    return res.status(201).json({
      message: "Logical Name created successfully",
      data: result.rows[0],
    });

  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Logical Name already exists",
      });
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};


/* ===========================================
   2️⃣ GET ALL LOGICAL NAMES
=========================================== */
exports.getAllLogicalNames = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT logical_id, logical_name, created_at
       FROM public.m_logical_name
       ORDER BY created_at DESC`
    );

    return res.status(200).json(result.rows);

  } catch (error) {
  
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};


/* ===========================================
   3️⃣ GET LOGICAL NAME BY ID
=========================================== */
exports.getLogicalNameById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT logical_id, logical_name, created_at
       FROM public.m_logical_name
       WHERE logical_id = $1`,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Logical Name not found",
      });
    }

    return res.status(200).json(result.rows[0]);

  } catch (error) {
   
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};


/* ===========================================
   4️⃣ UPDATE LOGICAL NAME
=========================================== */
exports.updateLogicalName = async (req, res) => {
  try {
    const { id } = req.params;
    const { logical_name } = req.body;

    if (!logical_name) {
      return res.status(400).json({
        message: "logical_name is required",
      });
    }

    const result = await db.query(
      `UPDATE public.m_logical_name
       SET logical_name = $1
       WHERE logical_id = $2
       RETURNING *`,
      [logical_name.trim(), id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Logical Name not found",
      });
    }

    return res.status(200).json({
      message: "Logical Name updated successfully",
      data: result.rows[0],
    });

  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Logical Name already exists",
      });
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};


/* ===========================================
   5️⃣ DELETE LOGICAL NAME
=========================================== */
exports.deleteLogicalName = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_logical_name
       WHERE logical_id = $1
       RETURNING *`,
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Logical Name not found",
      });
    }

    return res.status(200).json({
      message: "Logical Name deleted successfully",
    });

  } catch (error) {
   
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};