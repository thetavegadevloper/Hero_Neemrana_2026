const db = require("../db");

/* ===============================
   GET ALL SHIFTS
================================ */
exports.getAllShifts = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        shift_id,
        shift_no,
        shift_name,
        shift_start_time,
        shift_end_time,
        is_overnight,
        is_active,
        created_at
      FROM public.m_shift_master
      ORDER BY shift_no ASC
    `);

    res.json(result.rows);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching shifts" });
  }
};



/* ===============================
   GET SHIFT BY ID
================================ */
exports.getShiftById = async (req, res) => {
  try {

    const { shift_id } = req.params;

    const result = await db.query(
      `SELECT * 
       FROM public.m_shift_master
       WHERE shift_id = $1`,
      [shift_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Shift not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching shift" });
  }
};



/* ===============================
   CREATE SHIFT
================================ */
exports.createShift = async (req, res) => {

  try {

    const {
      shift_no,
      shift_name,
      shift_start_time,
      shift_end_time,
      is_overnight,
      is_active
    } = req.body;

    if (!shift_no || !shift_name || !shift_start_time || !shift_end_time) {
      return res.status(400).json({
        message: "Shift number, name, start time and end time are required"
      });
    }

    const result = await db.query(
      `
      INSERT INTO public.m_shift_master
      (
        shift_no,
        shift_name,
        shift_start_time,
        shift_end_time,
        is_overnight,
        is_active
      )
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING *
      `,
      [
        shift_no,
        shift_name,
        shift_start_time,
        shift_end_time,
        is_overnight ?? false,
        is_active ?? true
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    if (error.code === "23505") {
      return res.status(400).json({
        message: "Shift number already exists"
      });
    }

  
    res.status(500).json({ message: "Error creating shift" });
  }
};



/* ===============================
   UPDATE SHIFT
================================ */
exports.updateShift = async (req, res) => {

  try {

    const { shift_id } = req.params;

    const {
      shift_no,
      shift_name,
      shift_start_time,
      shift_end_time,
      is_overnight,
      is_active
    } = req.body;

    const result = await db.query(
      `
      UPDATE public.m_shift_master
      SET
        shift_no = $1,
        shift_name = $2,
        shift_start_time = $3,
        shift_end_time = $4,
        is_overnight = $5,
        is_active = $6,
        updated_at = NOW()
      WHERE shift_id = $7
      RETURNING *
      `,
      [
        shift_no,
        shift_name,
        shift_start_time,
        shift_end_time,
        is_overnight,
        is_active,
        shift_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Shift not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    if (error.code === "23505") {
      return res.status(400).json({
        message: "Shift number already exists"
      });
    }

  
    res.status(500).json({ message: "Error updating shift" });
  }
};



/* ===============================
   DELETE SHIFT
================================ */
exports.deleteShift = async (req, res) => {

  try {

    const { shift_id } = req.params;

    const result = await db.query(
      `
      DELETE FROM public.m_shift_master
      WHERE shift_id = $1
      RETURNING *
      `,
      [shift_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Shift not found" });
    }

    res.json({ message: "Shift deleted successfully" });

  } catch (error) {
  
    res.status(500).json({ message: "Error deleting shift" });
  }
};


const toSeconds = (time) => {
  if (!time) return 0;

  const [h = 0, m = 0, s = 0] = time.split(":").map(Number);
  return h * 3600 + m * 60 + s;
};

exports.getCurrentShift = async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT * 
      FROM public.m_shift_master 
      WHERE is_active = true
      ORDER BY shift_no
    `);

    const now = new Date();

    const currentSeconds =
      now.getHours() * 3600 +
      now.getMinutes() * 60 +
      now.getSeconds();

    let currentShift = null;

    for (const shift of rows) {
      const startSec = toSeconds(shift.shift_start_time);
      const endSec = toSeconds(shift.shift_end_time);

      // ✅ CASE 1: Normal shift (same day)
      if (!shift.is_overnight) {
        if (currentSeconds >= startSec && currentSeconds <= endSec) {
          currentShift = shift;
          break;
        }
      }

      // ✅ CASE 2: Overnight shift (cross midnight)
      else {
        if (currentSeconds >= startSec || currentSeconds <= endSec) {
          currentShift = shift;
          break;
        }
      }
    }

    if (!currentShift) {
      return res.status(404).json({
        message: "No shift found for current time",
        current_time: now.toTimeString()
      });
    }

    return res.json({
      message: "Current shift fetched successfully",
      current_time: now.toTimeString(),
      shift: currentShift
    });

  } catch (error) {
    
    res.status(500).json({
      message: "Internal server error"
    });
  }
};