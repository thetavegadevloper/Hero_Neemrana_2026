// controllers/operationController.js
const db = require("../db");

/* ===============================
   GET ALL OPERATIONS
================================ */
exports.getAllOperations = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT operation_id, operation_code, operation_name,
             operation_type, process_type, is_ctq,
             qgate_stage_id, is_active, created_at
      FROM public.m_operation
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
  
    res.status(500).json({ message: "Error fetching operations" });
  }
};


/* ===============================
   GET OPERATION BY ID
================================ */
exports.getOperationById = async (req, res) => {
  try {
    const { operation_id } = req.params;

    const result = await db.query(
      `SELECT operation_id, operation_code, operation_name,
              operation_type, process_type, is_ctq,
              qgate_stage_id, is_active, created_at
       FROM public.m_operation
       WHERE operation_id = $1`,
      [operation_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Operation not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching operation" });
  }
};


/* ===============================
   CREATE OPERATION
   FK CHECK: qgate_stage_id (if provided)
================================ */
exports.createOperation = async (req, res) => {
  try {
    const {
      operation_code,
      operation_name,
      operation_type,
      process_type,
      is_ctq,
      qgate_stage_id
    } = req.body;

    // FK CHECK (if qgate_stage_id provided)
    if (qgate_stage_id) {
      const stageCheck = await db.query(
        `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
        [qgate_stage_id]
      );

      if (stageCheck.rows.length === 0) {
        return res.status(400).json({ message: "Invalid qgate_stage_id (Stage does not exist)" });
      }
    }

    const result = await db.query(
      `INSERT INTO public.m_operation
       (operation_code, operation_name, operation_type,
        process_type, is_ctq, qgate_stage_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        operation_code,
        operation_name,
        operation_type,
        process_type,
        is_ctq,
        qgate_stage_id
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
  
    res.status(500).json({ message: "Error creating operation" });
  }
};


/* ===============================
   UPDATE OPERATION
   FK CHECK if qgate_stage_id updated
================================ */
exports.updateOperation = async (req, res) => {
  try {
    const { operation_id } = req.params;
    const {
      operation_code,
      operation_name,
      operation_type,
      process_type,
      is_ctq,
      qgate_stage_id,
      is_active
    } = req.body;

    // FK CHECK (if qgate_stage_id provided)
    if (qgate_stage_id) {
      const stageCheck = await db.query(
        `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
        [qgate_stage_id]
      );

      if (stageCheck.rows.length === 0) {
        return res.status(400).json({ message: "Invalid qgate_stage_id (Stage does not exist)" });
      }
    }

    const result = await db.query(
      `UPDATE public.m_operation
       SET operation_code = $1,
           operation_name = $2,
           operation_type = $3,
           process_type = $4,
           is_ctq = $5,
           qgate_stage_id = $6,
           is_active = $7
       WHERE operation_id = $8
       RETURNING *`,
      [
        operation_code,
        operation_name,
        operation_type,
        process_type,
        is_ctq,
        qgate_stage_id,
        is_active,
        operation_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Operation not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error updating operation" });
  }
};


/* ===============================
   DELETE OPERATION
================================ */
exports.deleteOperation = async (req, res) => {
  try {
    const { operation_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_operation
       WHERE operation_id = $1
       RETURNING *`,
      [operation_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Operation not found" });
    }

    res.json({ message: "Operation deleted successfully" });

  } catch (error) {

    res.status(500).json({ message: "Error deleting operation" });
  }
};
