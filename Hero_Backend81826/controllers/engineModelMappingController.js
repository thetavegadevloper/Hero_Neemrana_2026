
const db = require("../db");

/* =========================================
   VALIDATION HELPER
========================================= */
// const validateEngineModelMapping = ({
//   model_name,
//   model_code,
//   no_of_characters,
//   model_identifier,
// }) => {
//   if (!model_name || !model_name.trim()) {
//     return "Model name is required";
//   }

//   if (!model_code || !model_code.trim()) {
//     return "Model code is required";
//   }

//   if (!no_of_characters) {
//     return "No of characters is required";
//   }

//   const lengthValue = Number(no_of_characters);

//   if (![10, 14].includes(lengthValue)) {
//     return "No of characters must be either 10 or 14";
//   }

//   if (!model_identifier || !model_identifier.trim()) {
//     return "Model identifier is required";
//   }

//   const identifier = model_identifier.trim().toUpperCase();

//   if (lengthValue === 10 && identifier.length !== 3) {
//     return "For 10 characters engine number, model identifier must be 3 characters";
//   }

//   if (lengthValue === 14 && identifier.length !== 6) {
//     return "For 14 characters engine number, model identifier must be 6 characters";
//   }

//   return null;
// };


const validateEngineModelMapping = ({
  model_name,
  model_code,
  no_of_characters,
  model_identifier,
}) => {
  if (!model_name || !model_name.trim()) {
    return "Model name is required";
  }

  if (!model_code || !model_code.trim()) {
    return "Model code is required";
  }

  if (!no_of_characters) {
    return "No of characters is required";
  }

  const lengthValue = Number(no_of_characters);

  if (![10, 14].includes(lengthValue)) {
    return "No of characters must be either 10 or 14";
  }

  if (!model_identifier || !model_identifier.trim()) {
    return "Model identifier is required";
  }

  return null;
};

/* =========================================
   CREATE
========================================= */
exports.createEngineModelMapping = async (req, res) => {
  try {
    const {
      model_name,
      model_code,
      no_of_characters,
      model_identifier,
      is_active = true,
      remarks = "",
    } = req.body;

    const validationError = validateEngineModelMapping({
      model_name,
      model_code,
      no_of_characters,
      model_identifier,
    });

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const normalizedIdentifier = model_identifier.trim().toUpperCase();
    const normalizedModelCode = model_code.trim().toUpperCase();

    const duplicateCheck = await db.query(
      `
      SELECT id
      FROM public.engine_model_mapping
      WHERE no_of_characters = $1
        AND model_identifier = $2
      LIMIT 1
      `,
      [Number(no_of_characters), normalizedIdentifier]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(409).json({
        message: "Mapping already exists for this no_of_characters and model_identifier",
      });
    }

    const result = await db.query(
      `
      INSERT INTO public.engine_model_mapping
      (
        model_name,
        model_code,
        no_of_characters,
        model_identifier,
        is_active,
        remarks,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING *
      `,
      [
        model_name.trim(),
        normalizedModelCode,
        Number(no_of_characters),
        normalizedIdentifier,
        is_active,
        remarks || "",
      ]
    );

    return res.status(201).json({
      message: "Engine model mapping created successfully",
      data: result.rows[0],
    });
  } catch (error) {
 
    return res.status(500).json({ message: "Error creating engine model mapping" });
  }
};

/* =========================================
   GET ALL
========================================= */
exports.getAllEngineModelMappings = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT *
      FROM public.engine_model_mapping
      ORDER BY id DESC
    `);

    return res.status(200).json(result.rows);
  } catch (error) {
    
    return res.status(500).json({ message: "Error fetching engine model mappings" });
  }
};

/* =========================================
   GET BY ID
========================================= */
exports.getEngineModelMappingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
      SELECT *
      FROM public.engine_model_mapping
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Engine model mapping not found" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
  
    return res.status(500).json({ message: "Error fetching engine model mapping" });
  }
};

/* =========================================
   UPDATE
========================================= */
exports.updateEngineModelMapping = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      model_name,
      model_code,
      no_of_characters,
      model_identifier,
      is_active = true,
      remarks = "",
    } = req.body;

    const validationError = validateEngineModelMapping({
      model_name,
      model_code,
      no_of_characters,
      model_identifier,
    });

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const existing = await db.query(
      `
      SELECT *
      FROM public.engine_model_mapping
      WHERE id = $1
      `,
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Engine model mapping not found" });
    }

    const normalizedIdentifier = model_identifier.trim().toUpperCase();
    const normalizedModelCode = model_code.trim().toUpperCase();

    const duplicateCheck = await db.query(
      `
      SELECT id
      FROM public.engine_model_mapping
      WHERE no_of_characters = $1
        AND model_identifier = $2
        AND id <> $3
      LIMIT 1
      `,
      [Number(no_of_characters), normalizedIdentifier, id]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(409).json({
        message: "Another mapping already exists for this no_of_characters and model_identifier",
      });
    }

    const result = await db.query(
      `
      UPDATE public.engine_model_mapping
      SET
        model_name = $1,
        model_code = $2,
        no_of_characters = $3,
        model_identifier = $4,
        is_active = $5,
        remarks = $6,
        updated_at = NOW()
      WHERE id = $7
      RETURNING *
      `,
      [
        model_name.trim(),
        normalizedModelCode,
        Number(no_of_characters),
        normalizedIdentifier,
        is_active,
        remarks || "",
        id,
      ]
    );

    return res.status(200).json({
      message: "Engine model mapping updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
  
    return res.status(500).json({ message: "Error updating engine model mapping" });
  }
};

/* =========================================
   DELETE
========================================= */
exports.deleteEngineModelMapping = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await db.query(
      `
      SELECT *
      FROM public.engine_model_mapping
      WHERE id = $1
      `,
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Engine model mapping not found" });
    }

    await db.query(
      `
      DELETE FROM public.engine_model_mapping
      WHERE id = $1
      `,
      [id]
    );

    return res.status(200).json({
      message: "Engine model mapping deleted successfully",
    });
  } catch (error) {
   
    return res.status(500).json({ message: "Error deleting engine model mapping" });
  }
};

/* =========================================
   TOGGLE STATUS
========================================= */
exports.toggleEngineModelMappingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const result = await db.query(
      `
      UPDATE public.engine_model_mapping
      SET
        is_active = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING *
      `,
      [is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Engine model mapping not found" });
    }

    return res.status(200).json({
      message: "Status updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
   
    return res.status(500).json({ message: "Error updating status" });
  }
};

/* =========================================
   FIND MODEL FROM ENGINE NUMBER
========================================= */
exports.getModelByEngineNumber = async (req, res) => {
  try {
    const { engine_no } = req.body;

    if (!engine_no || !engine_no.trim()) {
      return res.status(400).json({ message: "Engine number is required" });
    }

    const cleanEngineNo = engine_no.trim().toUpperCase();
    const engineLength = cleanEngineNo.length;

    let identifierLength = 0;

    if (engineLength === 10) {
      identifierLength = 3;
    } else if (engineLength === 14) {
      identifierLength = 6;
    } else {
      return res.status(400).json({
        message: "Unsupported engine number length. Only 10 and 14 are allowed",
      });
    }

    const extractedIdentifier = cleanEngineNo.substring(0, identifierLength);

    const result = await db.query(
      `
      SELECT *
      FROM public.engine_model_mapping
      WHERE no_of_characters = $1
        AND model_identifier = $2
        AND is_active = true
      LIMIT 1
      `,
      [engineLength, extractedIdentifier]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "No model mapping found for this engine number",
        engine_no: cleanEngineNo,
        extracted_identifier: extractedIdentifier,
      });
    }

    return res.status(200).json({
      message: "Model found successfully",
      engine_no: cleanEngineNo,
      extracted_identifier: extractedIdentifier,
      data: result.rows[0],
    });
  } catch (error) {
   
    return res.status(500).json({ message: "Error finding model by engine number" });
  }
};

