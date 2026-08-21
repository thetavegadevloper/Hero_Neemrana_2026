// const pool = require("../db"); 


// const TABLE_NAME = "public.m_data_register";

// const ENTITY_TYPES = ["PANEL", "TOOL", "CONTROLLER"];
// const DATA_TYPES = ["BOOL", "INT", "DINT", "REAL", "STRING", "WORD", "DWORD"];
// const READ_MODES = ["READ", "WRITE", "READ_WRITE"];

// const toNull = (value) => {
//   if (value === undefined || value === null || value === "") return null;
//   return value;
// };

// const toNumberOrNull = (value) => {
//   if (value === undefined || value === null || value === "") return null;
//   const numberValue = Number(value);
//   return Number.isNaN(numberValue) ? null : numberValue;
// };

// const validatePayload = (body, isUpdate = false) => {
//   const errors = [];

//   const entity_type = String(body.entity_type || "").trim().toUpperCase();
//   const entity_name = String(body.entity_name || "").trim();
//   const register_address = String(body.register_address || "").trim();
//   const data_type = String(body.data_type || "").trim().toUpperCase();
//   const read_mode = String(body.read_mode || "READ").trim().toUpperCase();

//   const bit_position = toNumberOrNull(body.bit_position);
//   const adr_length = toNumberOrNull(body.adr_length);

//   if (!entity_type) errors.push("Entity type is required");
//   if (!entity_name) errors.push("Entity name is required");
//   if (!register_address) errors.push("Register address is required");
//   if (!data_type) errors.push("Data type is required");

//   if (entity_type && !ENTITY_TYPES.includes(entity_type)) {
//     errors.push("Entity type must be PANEL or TOOL OR CONTROLLER");
//   }

//   if (data_type && !DATA_TYPES.includes(data_type)) {
//     errors.push("Invalid data type");
//   }

//   if (read_mode && !READ_MODES.includes(read_mode)) {
//     errors.push("Invalid read mode");
//   }

//   if (bit_position !== null && (bit_position < 0 || bit_position > 15)) {
//     errors.push("Bit position must be between 0 and 15");
//   }

//   if (adr_length !== null && adr_length <= 0) {
//     errors.push("Address length must be greater than 0");
//   }

//   return errors;
// };

// /* ================= GET ALL ================= */

// const getAllPlcTags = async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT
//         plc_register_id,
//         entity_type,
//         entity_name,
//         entity_code,
//         register_address,
//         bit_position,
//         adr_length,
//         data_type,
//         mqtt_topic,
//         read_mode,
//         active,
//         created_at,
//         updated_at
//       FROM ${TABLE_NAME}
//       ORDER BY created_at DESC
//     `);

//     return res.status(200).json(result.rows);
//   } catch (error) {
//     console.error("getAllPlcTags error:", error);
//     return res.status(500).json({
//       message: "Failed to fetch PLC tag records",
//       error: error.message,
//     });
//   }
// };

// /* ================= GET BY ID ================= */

// const getPlcTagById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await pool.query(
//       `
//       SELECT
//         plc_register_id,
//         entity_type,
//         entity_name,
//         entity_code,
//         register_address,
//         bit_position,
//         adr_length,
//         data_type,
//         mqtt_topic,
//         read_mode,
//         active,
//         created_at,
//         updated_at
//       FROM ${TABLE_NAME}
//       WHERE plc_register_id = $1
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         message: "PLC tag record not found",
//       });
//     }

//     return res.status(200).json(result.rows[0]);
//   } catch (error) {
//     console.error("getPlcTagById error:", error);
//     return res.status(500).json({
//       message: "Failed to fetch PLC tag record",
//       error: error.message,
//     });
//   }
// };

// /* ================= CREATE ================= */

// const createPlcTag = async (req, res) => {
//   try {
//     const errors = validatePayload(req.body);

//     if (errors.length > 0) {
//       return res.status(400).json({
//         message: errors[0],
//         errors,
//       });
//     }

//     const {
//       entity_name,
//       entity_code,
//       register_address,
//       mqtt_topic,
//     } = req.body;

//     const entity_type = String(req.body.entity_type).trim().toUpperCase();
//     const data_type = String(req.body.data_type).trim().toUpperCase();
//     const read_mode = String(req.body.read_mode || "READ").trim().toUpperCase();

//     const bit_position = toNumberOrNull(req.body.bit_position);
//     const adr_length = toNumberOrNull(req.body.adr_length) || 1;
//     const active =
//       req.body.active === undefined || req.body.active === null
//         ? true
//         : Boolean(req.body.active);

//     const result = await pool.query(
//       `
//       INSERT INTO ${TABLE_NAME}
//       (
//         entity_type,
//         entity_name,
//         entity_code,
//         register_address,
//         bit_position,
//         adr_length,
//         data_type,
//         mqtt_topic,
//         read_mode,
//         active
//       )
//       VALUES
//       (
//         $1, $2, $3, $4, $5,
//         $6, $7, $8, $9, $10
//       )
//       RETURNING *
//       `,
//       [
//         entity_type,
//         String(entity_name).trim(),
//         toNull(entity_code),
//         String(register_address).trim(),
//         bit_position,
//         adr_length,
//         data_type,
//         toNull(mqtt_topic),
//         read_mode,
//         active,
//       ]
//     );

//     return res.status(201).json({
//       message: "PLC tag record created successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("createPlcTag error:", error);
//     return res.status(500).json({
//       message: "Failed to create PLC tag record",
//       error: error.message,
//     });
//   }
// };

// /* ================= UPDATE ================= */

// const updatePlcTag = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const errors = validatePayload(req.body, true);

//     if (errors.length > 0) {
//       return res.status(400).json({
//         message: errors[0],
//         errors,
//       });
//     }

//     const {
//       entity_name,
//       entity_code,
//       register_address,
//       mqtt_topic,
//     } = req.body;

//     const entity_type = String(req.body.entity_type).trim().toUpperCase();
//     const data_type = String(req.body.data_type).trim().toUpperCase();
//     const read_mode = String(req.body.read_mode || "READ").trim().toUpperCase();

//     const bit_position = toNumberOrNull(req.body.bit_position);
//     const adr_length = toNumberOrNull(req.body.adr_length) || 1;
//     const active =
//       req.body.active === undefined || req.body.active === null
//         ? true
//         : Boolean(req.body.active);

//     const result = await pool.query(
//       `
//       UPDATE ${TABLE_NAME}
//       SET
//         entity_type = $1,
//         entity_name = $2,
//         entity_code = $3,
//         register_address = $4,
//         bit_position = $5,
//         adr_length = $6,
//         data_type = $7,
//         mqtt_topic = $8,
//         read_mode = $9,
//         active = $10,
//         updated_at = now()
//       WHERE plc_register_id = $11
//       RETURNING *
//       `,
//       [
//         entity_type,
//         String(entity_name).trim(),
//         toNull(entity_code),
//         String(register_address).trim(),
//         bit_position,
//         adr_length,
//         data_type,
//         toNull(mqtt_topic),
//         read_mode,
//         active,
//         id,
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         message: "PLC tag record not found",
//       });
//     }

//     return res.status(200).json({
//       message: "PLC tag record updated successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("updatePlcTag error:", error);
//     return res.status(500).json({
//       message: "Failed to update PLC tag record",
//       error: error.message,
//     });
//   }
// };

// /* ================= DELETE ================= */

// const deletePlcTag = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await pool.query(
//       `
//       DELETE FROM ${TABLE_NAME}
//       WHERE plc_register_id = $1
//       RETURNING plc_register_id
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         message: "PLC tag record not found",
//       });
//     }

//     return res.status(200).json({
//       message: "PLC tag record deleted successfully",
//     });
//   } catch (error) {
//     console.error("deletePlcTag error:", error);
//     return res.status(500).json({
//       message: "Failed to delete PLC tag record",
//       error: error.message,
//     });
//   }
// };

// module.exports = {
//   getAllPlcTags,
//   getPlcTagById,
//   createPlcTag,
//   updatePlcTag,
//   deletePlcTag,
// };



const pool = require("../db");

const TABLE_NAME = "public.m_data_register";

const DATA_TYPES = ["BOOL", "INT", "DINT", "REAL", "STRING", "WORD", "DWORD"];
const READ_MODES = ["READ", "WRITE", "READ_WRITE"];

const toNull = (value) => {
  if (value === undefined || value === null || value === "") return null;
  return value;
};

const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? null : numberValue;
};

const validatePayload = (body, isUpdate = false) => {
  const errors = [];

  const line_id = String(body.line_id || "").trim();
  const entity_type = String(body.entity_type || "").trim();
  const entity_name = String(body.entity_name || "").trim();
  const register_address = String(body.register_address || "").trim();
  const data_type = String(body.data_type || "").trim().toUpperCase();
  const read_mode = String(body.read_mode || "READ").trim().toUpperCase();

  const bit_position = toNumberOrNull(body.bit_position);
  const adr_length = toNumberOrNull(body.adr_length);

  if (!line_id) errors.push("Line is required");
  if (!entity_type) errors.push("Entity type is required");
  if (!entity_name) errors.push("Entity name is required");
  if (!register_address) errors.push("Register address is required");
  if (!data_type) errors.push("Data type is required");

  if (data_type && !DATA_TYPES.includes(data_type)) {
    errors.push("Invalid data type");
  }

  if (read_mode && !READ_MODES.includes(read_mode)) {
    errors.push("Invalid read mode");
  }

  if (bit_position !== null && (bit_position < 0 || bit_position > 15)) {
    errors.push("Bit position must be between 0 and 15");
  }

  if (adr_length !== null && adr_length <= 0) {
    errors.push("Address length must be greater than 0");
  }

  return errors;
};

/* ================= GET ALL ================= */

const getAllPlcTags = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        dr.plc_register_id,
        dr.line_id,
        ml.line_code,
        ml.line_name,
        dr.entity_type,
        dr.entity_name,
        dr.entity_code,
        dr.register_address,
        dr.bit_position,
        dr.adr_length,
        dr.data_type,
        dr.mqtt_topic,
        dr.read_mode,
        dr.active,
        dr.created_at,
        dr.updated_at
      FROM ${TABLE_NAME} dr
      LEFT JOIN public.m_line ml
        ON ml.line_id = dr.line_id
      ORDER BY dr.created_at DESC
    `);

    return res.status(200).json(result.rows);
  } catch (error) {
   
    return res.status(500).json({
      message: "Failed to fetch PLC tag records",
      error: error.message,
    });
  }
};

/* ================= GET BY ID ================= */

const getPlcTagById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        dr.plc_register_id,
        dr.line_id,
        ml.line_code,
        ml.line_name,
        dr.entity_type,
        dr.entity_name,
        dr.entity_code,
        dr.register_address,
        dr.bit_position,
        dr.adr_length,
        dr.data_type,
        dr.mqtt_topic,
        dr.read_mode,
        dr.active,
        dr.created_at,
        dr.updated_at
      FROM ${TABLE_NAME} dr
      LEFT JOIN public.m_line ml
        ON ml.line_id = dr.line_id
      WHERE dr.plc_register_id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "PLC tag record not found",
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
  
    return res.status(500).json({
      message: "Failed to fetch PLC tag record",
      error: error.message,
    });
  }
};

/* ================= CREATE ================= */

const createPlcTag = async (req, res) => {
  try {
    const errors = validatePayload(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: errors[0],
        errors,
      });
    }

    const {
      line_id,
      entity_name,
      entity_code,
      register_address,
      mqtt_topic,
    } = req.body;

    const entity_type = String(req.body.entity_type).trim();
    const data_type = String(req.body.data_type).trim().toUpperCase();
    const read_mode = String(req.body.read_mode || "READ").trim().toUpperCase();

    const bit_position = toNumberOrNull(req.body.bit_position);
    const adr_length = toNumberOrNull(req.body.adr_length) || 1;
    const active =
      req.body.active === undefined || req.body.active === null
        ? true
        : Boolean(req.body.active);

    const result = await pool.query(
      `
      INSERT INTO ${TABLE_NAME}
      (
        line_id,
        entity_type,
        entity_name,
        entity_code,
        register_address,
        bit_position,
        adr_length,
        data_type,
        mqtt_topic,
        read_mode,
        active
      )
      VALUES
      (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, $11
      )
      RETURNING *
      `,
      [
        line_id,
        entity_type,
        String(entity_name).trim(),
        toNull(entity_code),
        String(register_address).trim(),
        bit_position,
        adr_length,
        data_type,
        toNull(mqtt_topic),
        read_mode,
        active,
      ]
    );

    return res.status(201).json({
      message: "PLC tag record created successfully",
      data: result.rows[0],
    });
  } catch (error) {
   
    return res.status(500).json({
      message: "Failed to create PLC tag record",
      error: error.message,
    });
  }
};

/* ================= UPDATE ================= */

const updatePlcTag = async (req, res) => {
  try {
    const { id } = req.params;

    const errors = validatePayload(req.body, true);

    if (errors.length > 0) {
      return res.status(400).json({
        message: errors[0],
        errors,
      });
    }

    const {
      line_id,
      entity_name,
      entity_code,
      register_address,
      mqtt_topic,
    } = req.body;

    const entity_type = String(req.body.entity_type).trim();
    const data_type = String(req.body.data_type).trim().toUpperCase();
    const read_mode = String(req.body.read_mode || "READ").trim().toUpperCase();

    const bit_position = toNumberOrNull(req.body.bit_position);
    const adr_length = toNumberOrNull(req.body.adr_length) || 1;
    const active =
      req.body.active === undefined || req.body.active === null
        ? true
        : Boolean(req.body.active);

    const result = await pool.query(
      `
      UPDATE ${TABLE_NAME}
      SET
        line_id = $1,
        entity_type = $2,
        entity_name = $3,
        entity_code = $4,
        register_address = $5,
        bit_position = $6,
        adr_length = $7,
        data_type = $8,
        mqtt_topic = $9,
        read_mode = $10,
        active = $11,
        updated_at = now()
      WHERE plc_register_id = $12
      RETURNING *
      `,
      [
        line_id,
        entity_type,
        String(entity_name).trim(),
        toNull(entity_code),
        String(register_address).trim(),
        bit_position,
        adr_length,
        data_type,
        toNull(mqtt_topic),
        read_mode,
        active,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "PLC tag record not found",
      });
    }

    return res.status(200).json({
      message: "PLC tag record updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
   
    return res.status(500).json({
      message: "Failed to update PLC tag record",
      error: error.message,
    });
  }
};

/* ================= DELETE ================= */

const deletePlcTag = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM ${TABLE_NAME}
      WHERE plc_register_id = $1
      RETURNING plc_register_id
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "PLC tag record not found",
      });
    }

    return res.status(200).json({
      message: "PLC tag record deleted successfully",
    });
  } catch (error) {
  
    return res.status(500).json({
      message: "Failed to delete PLC tag record",
      error: error.message,
    });
  }
};

module.exports = {
  getAllPlcTags,
  getPlcTagById,
  createPlcTag,
  updatePlcTag,
  deletePlcTag,
};