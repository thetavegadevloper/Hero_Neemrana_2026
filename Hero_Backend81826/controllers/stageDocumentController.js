const pool = require("../db");
const fs = require("fs");

// ================= UPLOAD DOCUMENTS =================
// exports.uploadDocuments = async (req, res) => {
//   try {
//     const { model_id, stage_id } = req.body;

//     if (!model_id || !stage_id) {
//       return res.status(400).json({ message: "model_id and stage_id required" });
//     }

//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({ message: "No files uploaded" });
//     }

//     const filesMetadata = req.files.map(file => ({
//       original_name: file.originalname,
//       stored_name: file.filename,
//       path: file.path,
//       mime_type: file.mimetype,
//       size: file.size,
//       uploaded_at: new Date()
//     }));

//     // Check if record exists
//     const existing = await pool.query(
//       `SELECT * FROM m_stage_documents
//        WHERE model_id = $1 AND stage_id = $2`,
//       [model_id, stage_id]
//     );

//     let result;

//     if (existing.rows.length > 0) {
//       // Append new documents
//       result = await pool.query(
//         `UPDATE m_stage_documents
//          SET documents = documents || $3::jsonb
//          WHERE model_id = $1 AND stage_id = $2
//          RETURNING *`,
//         [model_id, stage_id, JSON.stringify(filesMetadata)]
//       );
//     } else {
//       // Insert new record
//       result = await pool.query(
//         `INSERT INTO m_stage_documents (model_id, stage_id, documents)
//          VALUES ($1, $2, $3)
//          RETURNING *`,
//         [model_id, stage_id, JSON.stringify(filesMetadata)]
//       );
//     }

//     res.status(200).json({
//       message: "Documents uploaded successfully",
//       data: result.rows[0]
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: error.message });
//   }
// };

exports.uploadDocuments = async (req, res) => {
  try {
    const { model_id, stage_id } = req.body;

    if (!model_id || !stage_id) {
      return res.status(400).json({ message: "model_id and stage_id required" });
    }

    let documentsData = [];

    // 🔹 Case 1: If files uploaded via form-data
    if (req.files && req.files.length > 0) {
      documentsData = req.files.map(file => ({
        original_name: file.originalname,
        stored_name: file.filename,
        path: file.path,
        mime_type: file.mimetype,
        size: file.size,
        uploaded_at: new Date()
      }));
    }

    // 🔹 Case 2: If JSON body used
    else if (req.body.documents && Array.isArray(req.body.documents)) {
      documentsData = req.body.documents;
    }

    else {
      return res.status(400).json({ message: "No files or documents provided" });
    }

    const result = await pool.query(
      `INSERT INTO m_stage_documents (model_id, stage_id, documents)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [model_id, stage_id, JSON.stringify(documentsData)]
    );

    res.status(201).json({
      message: "Documents saved successfully",
      data: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAllStageDocuments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        d.id,
        d.model_id,
        m.model_name,
        d.stage_id,
        s.stage_name,
        d.documents,
        d.created_at
      FROM m_stage_documents d
      LEFT JOIN m_model m ON d.model_id = m.model_id
      LEFT JOIN m_stage s ON d.stage_id = s.stage_id
      ORDER BY d.created_at DESC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (error) {
    console.error("Error fetching stage documents:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
};

// ================= GET DOCUMENTS =================
exports.getDocuments = async (req, res) => {
  try {
    const { model_id, stage_id } = req.params;

    const result = await pool.query(
      `SELECT * FROM m_stage_documents
       WHERE model_id = $1 AND stage_id = $2`,
      [model_id, stage_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No documents found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



// ================= DELETE SINGLE FILE =================
exports.deleteSingleFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { stored_name } = req.body;

    const record = await pool.query(
      `SELECT documents FROM m_stage_documents WHERE id = $1`,
      [id]
    );

    if (record.rows.length === 0) {
      return res.status(404).json({ message: "Record not found" });
    }

    const documents = record.rows[0].documents;

    const fileToDelete = documents.find(
      file => file.stored_name === stored_name
    );

    if (!fileToDelete) {
      return res.status(404).json({ message: "File not found" });
    }

    // Remove physical file
    if (fs.existsSync(fileToDelete.path)) {
      fs.unlinkSync(fileToDelete.path);
    }

    const updatedDocs = documents.filter(
      file => file.stored_name !== stored_name
    );

    await pool.query(
      `UPDATE m_stage_documents
       SET documents = $1
       WHERE id = $2`,
      [JSON.stringify(updatedDocs), id]
    );

    res.json({ message: "File deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



// ================= DELETE FULL RECORD =================
exports.deleteAllDocuments = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await pool.query(
      `SELECT documents FROM m_stage_documents WHERE id = $1`,
      [id]
    );

    if (record.rows.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    const documents = record.rows[0].documents;

    documents.forEach(file => {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    });

    await pool.query(
      `DELETE FROM m_stage_documents WHERE id = $1`,
      [id]
    );

    res.json({ message: "All documents deleted successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ================= GET DOCUMENTS BY MODEL CODE + STAGE NO =================
// exports.getDocumentsByModelAndStage = async (req, res) => {
//   try {
//     const { model_code, stage_no } = req.params;

//     if (!model_code || !stage_no) {
//       return res.status(400).json({
//         success: false,
//         message: "model_code and stage_no are required"
//       });
//     }

//     const result = await pool.query(
//       `
//       SELECT
//         d.id,
//         m.model_id,
//         m.model_code,
//         m.model_name,
//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         d.documents,
//         d.created_at
//       FROM m_stage_documents d
//       INNER JOIN m_model m
//         ON d.model_id = m.model_id
//       INNER JOIN m_stage s
//         ON d.stage_id = s.stage_id
//       WHERE m.model_code = $1
//       AND s.stage_no = $2
//       `,
//       [model_code, stage_no]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No documents found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: result.rows[0]
//     });

//   } catch (error) {
//     console.error("Error fetching documents:", error);

//     res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error: error.message
//     });
//   }
// };

exports.getDocumentsByModelAndStage = async (req, res) => {
  try {
    const { model_code, stage_no } = req.params;

    if (!model_code || !stage_no) {
      return res.status(400).json({
        success: false,
        message: "model_code and stage_no are required"
      });
    }

    const result = await pool.query(
      `
      SELECT
        d.id,
        m.model_id,
        m.model_code,
        m.model_name,
        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        d.documents,
        d.created_at
      FROM m_stage_documents d
      INNER JOIN m_model m
        ON d.model_id = m.model_id
      INNER JOIN m_stage s
        ON d.stage_id = s.stage_id
      WHERE m.model_code = $1
      AND s.stage_no = $2
      ORDER BY d.created_at DESC
      `,
      [model_code, stage_no]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No documents found"
      });
    }

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (error) {
    console.error("Error fetching documents:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message
    });
  }
};