
const db = require("../db");

/* =========================================
   GET ALL VIN IDENTIFIERS
========================================= */
exports.getAllVinIdentifiers = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        id,
        model_id,
        model_name,
        model_code,
        identifier,
        remarks,
        is_active,
        created_at,
        updated_at
      FROM public.vin_identifier_master
      ORDER BY id DESC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
 
    res.status(500).json({
      success: false,
      message: "Error fetching VIN identifiers",
      error: error.message,
    });
  }
};

/* =========================================
   GET VIN IDENTIFIERS BY MODEL ID
========================================= */
exports.getVinIdentifiersByModel = async (req, res) => {
  try {
    const { modelId } = req.params;

    const result = await db.query(
      `
      SELECT
        id,
        model_id,
        model_name,
        model_code,
        identifier,
        remarks,
        is_active,
        created_at,
        updated_at
      FROM public.vin_identifier_master
      WHERE model_id = $1
      ORDER BY id DESC
      `,
      [modelId]
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Error fetching VIN identifiers by model",
      error: error.message,
    });
  }
};

/* =========================================
   GET VIN IDENTIFIER BY ID
========================================= */
exports.getVinIdentifierById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
      SELECT
        id,
        model_id,
        model_name,
        model_code,
        identifier,
        remarks,
        is_active,
        created_at,
        updated_at
      FROM public.vin_identifier_master
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "VIN identifier not found",
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
  
    res.status(500).json({
      success: false,
      message: "Error fetching VIN identifier",
      error: error.message,
    });
  }
};

/* =========================================
   CREATE VIN IDENTIFIER
========================================= */
exports.createVinIdentifier = async (req, res) => {
  try {
    let { model_id, model_name, model_code, identifier, remarks, is_active } =
      req.body;

    if (!model_id || !model_name || !model_code || !identifier) {
      return res.status(400).json({
        success: false,
        message: "model_id, model_name, model_code and identifier are required",
      });
    }

    model_name = String(model_name).trim();
    model_code = String(model_code).trim();
    identifier = String(identifier).trim().toUpperCase();
    remarks = remarks ? String(remarks).trim() : null;

    if (identifier.length !== 8) {
      return res.status(400).json({
        success: false,
        message: "Identifier must be exactly 8 characters",
      });
    }

    const result = await db.query(
      `
      INSERT INTO public.vin_identifier_master
      (
        model_id,
        model_name,
        model_code,
        identifier,
        remarks,
        is_active,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, COALESCE($6, true), NOW(), NOW())
      RETURNING *
      `,
      [model_id, model_name, model_code, identifier, remarks, is_active]
    );

    res.status(201).json({
      success: true,
      message: "VIN identifier created successfully",
      data: result.rows[0],
    });
  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "This identifier already exists for the selected model",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error creating VIN identifier",
      error: error.message,
    });
  }
};

/* =========================================
   UPDATE VIN IDENTIFIER
========================================= */
exports.updateVinIdentifier = async (req, res) => {
  try {
    const { id } = req.params;
    let { model_id, model_name, model_code, identifier, remarks, is_active } =
      req.body;

    if (!model_id || !model_name || !model_code || !identifier) {
      return res.status(400).json({
        success: false,
        message: "model_id, model_name, model_code and identifier are required",
      });
    }

    model_name = String(model_name).trim();
    model_code = String(model_code).trim();
    identifier = String(identifier).trim().toUpperCase();
    remarks = remarks ? String(remarks).trim() : null;

    if (identifier.length !== 8) {
      return res.status(400).json({
        success: false,
        message: "Identifier must be exactly 8 characters",
      });
    }

    const result = await db.query(
      `
      UPDATE public.vin_identifier_master
      SET
        model_id = $1,
        model_name = $2,
        model_code = $3,
        identifier = $4,
        remarks = $5,
        is_active = COALESCE($6, true),
        updated_at = NOW()
      WHERE id = $7
      RETURNING *
      `,
      [model_id, model_name, model_code, identifier, remarks, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "VIN identifier not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "VIN identifier updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "This identifier already exists for the selected model",
      });
    }

    res.status(500).json({
      success: false,
      message: "Error updating VIN identifier",
      error: error.message,
    });
  }
};

/* =========================================
   DELETE VIN IDENTIFIER
========================================= */
exports.deleteVinIdentifier = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
      DELETE FROM public.vin_identifier_master
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "VIN identifier not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "VIN identifier deleted successfully",
    });
  } catch (error) {
  
    res.status(500).json({
      success: false,
      message: "Error deleting VIN identifier",
      error: error.message,
    });
  }
};

/* =========================================
   RESOLVE MODEL FROM VIN
   Takes first 8 chars of VIN
========================================= */
exports.resolveModelFromVin = async (req, res) => {
  try {
    let { vin_no } = req.body;

    if (!vin_no || String(vin_no).trim().length < 8) {
      return res.status(400).json({
        success: false,
        message: "Valid vin_no is required",
      });
    }

    vin_no = String(vin_no).trim().toUpperCase();
    const identifier = vin_no.substring(0, 8);

    const result = await db.query(
      `
      SELECT
        id,
        model_id,
        model_name,
        model_code,
        identifier,
        remarks,
        is_active
      FROM public.vin_identifier_master
      WHERE identifier = $1
        AND is_active = true
      LIMIT 1
      `,
      [identifier]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No model found for this VIN identifier",
        identifier,
      });
    }

    res.status(200).json({
      success: true,
      identifier,
      data: result.rows[0],
    });
  } catch (error) {
  
    res.status(500).json({
      success: false,
      message: "Error resolving model from VIN",
      error: error.message,
    });
  }
};
