// controllers/routePartRequirementController.js
const db = require("../db");

/* ===============================
   GET ALL REQUIREMENTS
================================ */
exports.getAllRequirements = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT req_id, route_step_id, part_id,
             qty_required, scan_policy, mandatory
      FROM public.m_route_part_requirement
      ORDER BY req_id DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching route part requirements" });
  }
};


/* ===============================
   GET REQUIREMENT BY ID
================================ */
exports.getRequirementById = async (req, res) => {
  try {
    const { req_id } = req.params;

    const result = await db.query(
      `SELECT req_id, route_step_id, part_id,
              qty_required, scan_policy, mandatory
       FROM public.m_route_part_requirement
       WHERE req_id = $1`,
      [req_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Requirement not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching requirement" });
  }
};


/* ===============================
   CREATE REQUIREMENT
   FK CHECKS
================================ */
exports.createRequirement = async (req, res) => {
  try {
    const {
      route_step_id,
      part_id,
      qty_required,
      scan_policy,
      mandatory
    } = req.body;

    // FK CHECK: route_step_id
    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id (Route Step does not exist)" });
    }

    // FK CHECK: part_id
    const partCheck = await db.query(
      `SELECT part_id FROM public.m_part WHERE part_id = $1`,
      [part_id]
    );

    if (partCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid part_id (Part does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_route_part_requirement
       (route_step_id, part_id, qty_required, scan_policy, mandatory)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [
        route_step_id,
        part_id,
        qty_required,
        scan_policy,
        mandatory
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating requirement" });
  }
};


/* ===============================
   UPDATE REQUIREMENT
   FK CHECKS
================================ */
exports.updateRequirement = async (req, res) => {
  try {
    const { req_id } = req.params;
    const {
      route_step_id,
      part_id,
      qty_required,
      scan_policy,
      mandatory
    } = req.body;

    // FK CHECK: route_step_id
    const routeStepCheck = await db.query(
      `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
      [route_step_id]
    );

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id (Route Step does not exist)" });
    }

    // FK CHECK: part_id
    const partCheck = await db.query(
      `SELECT part_id FROM public.m_part WHERE part_id = $1`,
      [part_id]
    );

    if (partCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid part_id (Part does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_route_part_requirement
       SET route_step_id = $1,
           part_id = $2,
           qty_required = $3,
           scan_policy = $4,
           mandatory = $5
       WHERE req_id = $6
       RETURNING *`,
      [
        route_step_id,
        part_id,
        qty_required,
        scan_policy,
        mandatory,
        req_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Requirement not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating requirement" });
  }
};


/* ===============================
   DELETE REQUIREMENT
================================ */
exports.deleteRequirement = async (req, res) => {
  try {
    const { req_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_route_part_requirement
       WHERE req_id = $1
       RETURNING *`,
      [req_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Requirement not found" });
    }

    res.json({ message: "Requirement deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting requirement" });
  }
};
