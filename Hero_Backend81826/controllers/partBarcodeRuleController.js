// // controllers/partBarcodeRuleController.js
// const db = require("../db");

// /* ===============================
//    GET ALL BARCODE RULES
// ================================ */
// exports.getAllBarcodeRules = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT rule_id, part_id, regex_pattern, min_len, max_len,
//              allow_duplicate, model_pos_start, model_pos_end,
//              partno_pos_start, partno_pos_end,
//              is_active, created_at
//       FROM public.m_part_barcode_rule
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching barcode rules" });
//   }
// };


// /* ===============================
//    GET RULE BY ID
// ================================ */
// exports.getBarcodeRuleById = async (req, res) => {
//   try {
//     const { rule_id } = req.params;

//     const result = await db.query(
//       `SELECT rule_id, part_id, regex_pattern, min_len, max_len,
//               allow_duplicate, model_pos_start, model_pos_end,
//               partno_pos_start, partno_pos_end,
//               is_active, created_at
//        FROM public.m_part_barcode_rule
//        WHERE rule_id = $1`,
//       [rule_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Barcode rule not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching barcode rule" });
//   }
// };


// /* ===============================
//    CREATE BARCODE RULE
//    FK CHECK: part_id must exist
// ================================ */
// exports.createBarcodeRule = async (req, res) => {
//   try {
//     const {
//       part_id,
//       regex_pattern,
//       min_len,
//       max_len,
//       allow_duplicate,
//       model_pos_start,
//       model_pos_end,
//       partno_pos_start,
//       partno_pos_end
//     } = req.body;

//     // FK CHECK
//     const partCheck = await db.query(
//       `SELECT part_id FROM public.m_part WHERE part_id = $1`,
//       [part_id]
//     );

//     if (partCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid part_id (Part does not exist)" });
//     }

//     const result = await db.query(
//       `INSERT INTO public.m_part_barcode_rule
//        (part_id, regex_pattern, min_len, max_len,
//         allow_duplicate, model_pos_start, model_pos_end,
//         partno_pos_start, partno_pos_end)
//        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
//        RETURNING *`,
//       [
//         part_id,
//         regex_pattern,
//         min_len,
//         max_len,
//         allow_duplicate,
//         model_pos_start,
//         model_pos_end,
//         partno_pos_start,
//         partno_pos_end
//       ]
//     );

//     res.status(201).json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating barcode rule" });
//   }
// };


// /* ===============================
//    UPDATE BARCODE RULE
//    FK CHECK if part_id updated
// ================================ */
// exports.updateBarcodeRule = async (req, res) => {
//   try {
//     const { rule_id } = req.params;
//     const {
//       part_id,
//       regex_pattern,
//       min_len,
//       max_len,
//       allow_duplicate,
//       model_pos_start,
//       model_pos_end,
//       partno_pos_start,
//       partno_pos_end,
//       is_active
//     } = req.body;

//     // FK CHECK
//     const partCheck = await db.query(
//       `SELECT part_id FROM public.m_part WHERE part_id = $1`,
//       [part_id]
//     );

//     if (partCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid part_id (Part does not exist)" });
//     }

//     const result = await db.query(
//       `UPDATE public.m_part_barcode_rule
//        SET part_id = $1,
//            regex_pattern = $2,
//            min_len = $3,
//            max_len = $4,
//            allow_duplicate = $5,
//            model_pos_start = $6,
//            model_pos_end = $7,
//            partno_pos_start = $8,
//            partno_pos_end = $9,
//            is_active = $10
//        WHERE rule_id = $11
//        RETURNING *`,
//       [
//         part_id,
//         regex_pattern,
//         min_len,
//         max_len,
//         allow_duplicate,
//         model_pos_start,
//         model_pos_end,
//         partno_pos_start,
//         partno_pos_end,
//         is_active,
//         rule_id
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Barcode rule not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error updating barcode rule" });
//   }
// };


// /* ===============================
//    DELETE BARCODE RULE
// ================================ */
// exports.deleteBarcodeRule = async (req, res) => {
//   try {
//     const { rule_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_part_barcode_rule
//        WHERE rule_id = $1
//        RETURNING *`,
//       [rule_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Barcode rule not found" });
//     }

//     res.json({ message: "Barcode rule deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting barcode rule" });
//   }
// };



// controllers/partBarcodeRuleController.js
const db = require("../db");

/* ===============================
   GET ALL BARCODE RULES
================================ */
exports.getAllBarcodeRules = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT rule_id, part_id, regex_pattern, min_len, max_len,
             allow_duplicate, model_pos_start, model_pos_end,
             partno_pos_start, partno_pos_end,
             structure,
             is_active, created_at
      FROM public.m_part_barcode_rule
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
  
    res.status(500).json({ message: "Error fetching barcode rules" });
  }
};


/* ===============================
   GET RULE BY ID
================================ */
exports.getBarcodeRuleById = async (req, res) => {
  try {
    const { rule_id } = req.params;

    const result = await db.query(
      `SELECT rule_id, part_id, regex_pattern, min_len, max_len,
              allow_duplicate, model_pos_start, model_pos_end,
              partno_pos_start, partno_pos_end,
              structure,
              is_active, created_at
       FROM public.m_part_barcode_rule
       WHERE rule_id = $1`,
      [rule_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Barcode rule not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({ message: "Error fetching barcode rule" });
  }
};


/* ===============================
   CREATE BARCODE RULE
================================ */
exports.createBarcodeRule = async (req, res) => {
  try {
    const {
      part_id,
      regex_pattern,
      min_len,
      max_len,
      allow_duplicate,
      model_pos_start,
      model_pos_end,
      partno_pos_start,
      partno_pos_end,
      structure
    } = req.body;

    // console.log("Creating barcode rule with data:", req.body);

    /* FK CHECK */
    const partCheck = await db.query(
      `SELECT part_id FROM public.m_part WHERE part_id = $1`,
      [part_id]
    );

    if (partCheck.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid part_id (Part does not exist)"
      });
    }

    const result = await db.query(
      `INSERT INTO public.m_part_barcode_rule
       (part_id, regex_pattern, min_len, max_len,
        allow_duplicate, model_pos_start, model_pos_end,
        partno_pos_start, partno_pos_end, structure)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        part_id,
        regex_pattern,
        min_len,
        max_len,
        allow_duplicate,
        model_pos_start,
        model_pos_end,
        partno_pos_start,
        partno_pos_end,
        structure || {}
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error creating barcode rule" });
  }
};


/* ===============================
   UPDATE BARCODE RULE
================================ */
exports.updateBarcodeRule = async (req, res) => {
  try {
    const { rule_id } = req.params;

    const {
      part_id,
      regex_pattern,
      min_len,
      max_len,
      allow_duplicate,
      model_pos_start,
      model_pos_end,
      partno_pos_start,
      partno_pos_end,
      structure,
      is_active
    } = req.body;

    /* FK CHECK */
    const partCheck = await db.query(
      `SELECT part_id FROM public.m_part WHERE part_id = $1`,
      [part_id]
    );

    if (partCheck.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid part_id (Part does not exist)"
      });
    }

    const result = await db.query(
      `UPDATE public.m_part_barcode_rule
       SET part_id = $1,
           regex_pattern = $2,
           min_len = $3,
           max_len = $4,
           allow_duplicate = $5,
           model_pos_start = $6,
           model_pos_end = $7,
           partno_pos_start = $8,
           partno_pos_end = $9,
           structure = $10,
           is_active = $11
       WHERE rule_id = $12
       RETURNING *`,
      [
        part_id,
        regex_pattern,
        min_len,
        max_len,
        allow_duplicate,
        model_pos_start,
        model_pos_end,
        partno_pos_start,
        partno_pos_end,
        structure || {},
        is_active,
        rule_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Barcode rule not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
  
    res.status(500).json({ message: "Error updating barcode rule" });
  }
};


/* ===============================
   DELETE BARCODE RULE
================================ */
exports.deleteBarcodeRule = async (req, res) => {
  try {
    const { rule_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_part_barcode_rule
       WHERE rule_id = $1
       RETURNING *`,
      [rule_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Barcode rule not found" });
    }

    res.json({ message: "Barcode rule deleted successfully" });

  } catch (error) {
   
    res.status(500).json({ message: "Error deleting barcode rule" });
  }
};