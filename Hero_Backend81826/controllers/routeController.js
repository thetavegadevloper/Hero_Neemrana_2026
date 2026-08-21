// controllers/routeController.js
const db = require("../db");

/* ===============================
   GET ALL ROUTES
================================ */
exports.getAllRoutes = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT route_id, model_id, route_version,
             is_active, created_at
      FROM public.m_route
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    
    res.status(500).json({ message: "Error fetching routes" });
  }
};


/* ===============================
   GET ROUTE BY ID
================================ */
exports.getRouteById = async (req, res) => {
  try {
    const { route_id } = req.params;

    const result = await db.query(
      `SELECT route_id, model_id, route_version,
              is_active, created_at
       FROM public.m_route
       WHERE route_id = $1`,
      [route_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error fetching route" });
  }
};


/* ===============================
   CREATE ROUTE
   FK CHECK: model_id must exist
================================ */
exports.createRoute = async (req, res) => {
  try {
    const { model_id, route_version } = req.body;

    // FK CHECK
    const modelCheck = await db.query(
      `SELECT model_id FROM public.m_model WHERE model_id = $1`,
      [model_id]
    );

    if (modelCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid model_id (Model does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_route
       (model_id, route_version)
       VALUES ($1, $2)
       RETURNING *`,
      [model_id, route_version]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error creating route" });
  }
};


/* ===============================
   UPDATE ROUTE
   FK CHECK if model_id updated
================================ */
exports.updateRoute = async (req, res) => {
  try {
    const { route_id } = req.params;
    const { model_id, route_version, is_active } = req.body;

    // FK CHECK
    const modelCheck = await db.query(
      `SELECT model_id FROM public.m_model WHERE model_id = $1`,
      [model_id]
    );

    if (modelCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid model_id (Model does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_route
       SET model_id = $1,
           route_version = $2,
           is_active = $3
       WHERE route_id = $4
       RETURNING *`,
      [model_id, route_version, is_active, route_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error updating route" });
  }
};


/* ===============================
   DELETE ROUTE
================================ */
exports.deleteRoute = async (req, res) => {
  try {
    const { route_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_route
       WHERE route_id = $1
       RETURNING *`,
      [route_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route not found" });
    }

    res.json({ message: "Route deleted successfully" });

  } catch (error) {
    
    res.status(500).json({ message: "Error deleting route" });
  }
};
