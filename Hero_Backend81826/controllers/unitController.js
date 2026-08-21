// controllers/unitController.js
const db = require("../db");

/* ===============================
   GET ALL UNITS
================================ */
exports.getAllUnits = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT unit_id, plant_id, line_id,
             model_id, route_id,
             serial_no, created_at
      FROM public.t_unit
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching units" });
  }
};


/* ===============================
   GET UNIT BY ID
================================ */
exports.getUnitById = async (req, res) => {
  try {
    const { unit_id } = req.params;

    const result = await db.query(
      `SELECT unit_id, plant_id, line_id,
              model_id, route_id,
              serial_no, created_at
       FROM public.t_unit
       WHERE unit_id = $1`,
      [unit_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Unit not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching unit" });
  }
};


/* ===============================
   CREATE UNIT
   FK CHECKS
================================ */
exports.createUnit = async (req, res) => {
  try {
    const {
      plant_id,
      line_id,
      model_id,
      route_id,
      serial_no
    } = req.body;

    // FK CHECK: plant_id
    const plantCheck = await db.query(
      `SELECT plant_id FROM public.m_plant WHERE plant_id = $1`,
      [plant_id]
    );
    if (plantCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid plant_id" });
    }

    // FK CHECK: line_id
    const lineCheck = await db.query(
      `SELECT line_id FROM public.m_line WHERE line_id = $1`,
      [line_id]
    );
    if (lineCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid line_id" });
    }

    // FK CHECK: model_id
    const modelCheck = await db.query(
      `SELECT model_id FROM public.m_model WHERE model_id = $1`,
      [model_id]
    );
    if (modelCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid model_id" });
    }

    // FK CHECK: route_id
    const routeCheck = await db.query(
      `SELECT route_id FROM public.m_route WHERE route_id = $1`,
      [route_id]
    );
    if (routeCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_id" });
    }

    const result = await db.query(
      `INSERT INTO public.t_unit
       (plant_id, line_id, model_id, route_id, serial_no)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [
        plant_id,
        line_id,
        model_id,
        route_id,
        serial_no
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating unit" });
  }
};


/* ===============================
   DELETE UNIT
================================ */
exports.deleteUnit = async (req, res) => {
  try {
    const { unit_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.t_unit
       WHERE unit_id = $1
       RETURNING *`,
      [unit_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Unit not found" });
    }

    res.json({ message: "Unit deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting unit" });
  }
};
