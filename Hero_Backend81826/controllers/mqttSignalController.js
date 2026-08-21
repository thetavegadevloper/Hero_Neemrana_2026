// const db = require("../db");

// /* ============================================================
//    CREATE MQTT SIGNAL
// ============================================================ */
// exports.createMqttSignal = async (req, res) => {
//   try {
//     const {
//       stage_id,
//       logical_name,
//       topic,
//       payload_format = "RAW",
//       json_key,
//       success_value,
//       fail_value,
//       signal_type = "RESULT",
//       data_type = "STRING",
//       comparison_operator,
//       threshold_min,
//       threshold_max,
//       qos = 0,
//       retain = false,
//       device_name,
//       active = true,
//     } = req.body;

//     if (!stage_id || !logical_name || !topic) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_id, logical_name and topic are required",
//       });
//     }

//     const query = `
//       INSERT INTO m_mqtt_signal_master
//       (
//         stage_id,
//         logical_name,
//         topic,
//         payload_format,
//         json_key,
//         success_value,
//         fail_value,
//         signal_type,
//         data_type,
//         comparison_operator,
//         threshold_min,
//         threshold_max,
//         qos,
//         retain,
//         device_name,
//         active
//       )
//       VALUES (
//         $1,$2,$3,$4,$5,$6,$7,
//         $8,$9,$10,$11,$12,
//         $13,$14,$15,$16
//       )
//       RETURNING *;
//     `;

//     const values = [
//       stage_id,
//       logical_name,
//       topic,
//       payload_format,
//       json_key,
//       success_value,
//       fail_value,
//       signal_type,
//       data_type,
//       comparison_operator,
//       threshold_min,
//       threshold_max,
//       qos,
//       retain,
//       device_name,
//       active,
//     ];

//     const result = await db.query(query, values);

//     res.status(201).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Create MQTT Signal Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// /* ============================================================
//    GET ALL (OPTIONAL FILTER BY STAGE)
// ============================================================ */
// exports.getAllMqttSignals = async (req, res) => {
//   try {
//     const { stage_id } = req.query;

//     let query = `SELECT * FROM m_mqtt_signal_master`;
//     let values = [];

//     if (stage_id) {
//       query += ` WHERE stage_id = $1`;
//       values.push(stage_id);
//     }

//     query += ` ORDER BY created_at DESC`;

//     const result = await db.query(query, values);

//     res.json({
//       success: true,
//       count: result.rowCount,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Fetch MQTT Signals Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// /* ============================================================
//    GET BY ID
// ============================================================ */
// exports.getMqttSignalById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await db.query(
//       `SELECT * FROM m_mqtt_signal_master WHERE mqtt_signal_id = $1`,
//       [id]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Signal not found",
//       });
//     }

//     res.json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Get MQTT Signal Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// /* ============================================================
//    UPDATE
// ============================================================ */
// exports.updateMqttSignal = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const fields = req.body;
//     const keys = Object.keys(fields);

//     if (keys.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "No fields provided for update",
//       });
//     }

//     const setQuery = keys
//       .map((key, index) => `${key} = $${index + 1}`)
//       .join(", ");

//     const values = Object.values(fields);

//     const query = `
//       UPDATE m_mqtt_signal_master
//       SET ${setQuery}
//       WHERE mqtt_signal_id = $${keys.length + 1}
//       RETURNING *;
//     `;

//     const result = await db.query(query, [...values, id]);

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Signal not found",
//       });
//     }

//     res.json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Update MQTT Signal Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// /* ============================================================
//    DELETE (HARD DELETE)
// ============================================================ */
// exports.deleteMqttSignal = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await db.query(
//       `DELETE FROM m_mqtt_signal_master WHERE mqtt_signal_id = $1 RETURNING *`,
//       [id]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Signal not found",
//       });
//     }

//     res.json({
//       success: true,
//       message: "Signal deleted successfully",
//     });
//   } catch (error) {
//     console.error("Delete MQTT Signal Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// /* ============================================================
//    TOGGLE ACTIVE
// ============================================================ */
// exports.toggleActive = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await db.query(
//       `
//       UPDATE m_mqtt_signal_master
//       SET active = NOT active
//       WHERE mqtt_signal_id = $1
//       RETURNING *;
//       `,
//       [id]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Signal not found",
//       });
//     }

//     res.json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Toggle Active Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };



// // const db = require("../db");

// /* ============================================================
//    GET ACTIVE MQTT SIGNALS USING STAGE_NO ONLY
// ============================================================ */
// exports.getSignalsByStageNo = async (req, res) => {
//   try {
//     const { stage_no } = req.params;

//     if (!stage_no) {
//       return res.status(400).json({
//         success: false,
//         message: "stage_no is required",
//       });
//     }

//     /* ------------------------------------------------------------
//        JOIN m_stage + m_mqtt_signal_master
//     ------------------------------------------------------------ */
//     const query = `
//       SELECT 
//         st.stage_id,
//         st.stage_no,
//         st.stage_name,
//         ms.mqtt_signal_id,
//         ms.logical_name,
//         ms.topic,
//         ms.payload_format,
//         ms.json_key,
//         ms.success_value,
//         ms.fail_value,
//         ms.active,
//         ms.created_at
//       FROM m_stage st
//       LEFT JOIN m_mqtt_signal_master ms
//         ON st.stage_id = ms.stage_id
//       WHERE st.stage_no = $1
//         AND st.is_active = true
//         AND (ms.active = true OR ms.active IS NULL)
//       ORDER BY ms.topic ASC, ms.logical_name ASC;
//     `;

//     const result = await db.query(query, [stage_no]);

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage not found",
//       });
//     }

//     /* ------------------------------------------------------------
//        Extract Stage Info (same for all rows)
//     ------------------------------------------------------------ */
//     const stageInfo = {
//       stage_id: result.rows[0].stage_id,
//       stage_no: result.rows[0].stage_no,
//       stage_name: result.rows[0].stage_name,
//     };

//     /* ------------------------------------------------------------
//        Extract Signals
//     ------------------------------------------------------------ */
//     const signals = result.rows
//       .filter(row => row.mqtt_signal_id !== null)
//       .map(row => ({
//         mqtt_signal_id: row.mqtt_signal_id,
//         logical_name: row.logical_name,
//         topic: row.topic,
//         payload_format: row.payload_format,
//         json_key: row.json_key,
//         success_value: row.success_value,
//         fail_value: row.fail_value,
//         active: row.active,
//         created_at: row.created_at,
//       }));

//     return res.status(200).json({
//       success: true,
//       stage: stageInfo,
//       signal_count: signals.length,
//       signals: signals,
//     });

//   } catch (error) {
//     console.error("Get Signals By Stage No Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error",
//       error: error.message,
//     });
//   }
// };

const db = require("../db");

/* ============================================================
   CREATE
============================================================ */
const createMqttSignal = async (req, res) => {
  try {
    const {
      stage_id,
      logical_name,
      topic,
      payload_format = "RAW",
      json_key,
      success_value,
      fail_value,
      active = true,
    } = req.body;

    if (!stage_id || !logical_name || !topic) {
      return res.status(400).json({
        success: false,
        message: "stage_id, logical_name and topic are required",
      });
    }

    const query = `
      INSERT INTO m_mqtt_signal_master
      (stage_id, logical_name, topic, payload_format, json_key, success_value, fail_value, active)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *;
    `;

    const values = [
      stage_id,
      logical_name,
      topic,
      payload_format,
      json_key,
      success_value,
      fail_value,
      active,
    ];

    const result = await db.query(query, values);

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
   
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   GET ALL
============================================================ */
const getAllMqttSignals = async (req, res) => {
  try {
    const { stage_id } = req.query;

    let query = `SELECT * FROM m_mqtt_signal_master`;
    let values = [];

    if (stage_id) {
      query += ` WHERE stage_id = $1`;
      values.push(stage_id);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await db.query(query, values);

    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });

  } catch (error) {
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   GET BY UUID
============================================================ */
const getMqttSignalById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT * FROM m_mqtt_signal_master WHERE mqtt_signal_id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Signal not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
   
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   UPDATE
============================================================ */
const updateMqttSignal = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "logical_name",
      "topic",
      "payload_format",
      "json_key",
      "success_value",
      "fail_value",
      "active",
    ];

    const updates = Object.keys(req.body)
      .filter(key => allowedFields.includes(key));

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    const setQuery = updates
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ");

    const values = updates.map(key => req.body[key]);

    const query = `
      UPDATE m_mqtt_signal_master
      SET ${setQuery}
      WHERE mqtt_signal_id = $${updates.length + 1}
      RETURNING *;
    `;

    const result = await db.query(query, [...values, id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Signal not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
   
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   DELETE
============================================================ */
const deleteMqttSignal = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `DELETE FROM m_mqtt_signal_master WHERE mqtt_signal_id = $1 RETURNING *`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Signal not found",
      });
    }

    res.json({
      success: true,
      message: "Signal deleted successfully",
    });

  } catch (error) {
    
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   TOGGLE ACTIVE
============================================================ */
const toggleActive = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE m_mqtt_signal_master
       SET active = NOT active
       WHERE mqtt_signal_id = $1
       RETURNING *`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Signal not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
    
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   GET BY STAGE NO
============================================================ */
const getSignalsByStageNo = async (req, res) => {
  try {
    const { stage_no } = req.params;

    const query = `
      SELECT 
        st.stage_id,
        st.stage_no,
        st.stage_name,
        ms.*
      FROM m_stage st
      LEFT JOIN m_mqtt_signal_master ms
        ON st.stage_id = ms.stage_id
      WHERE st.stage_no = $1
        AND st.is_active = true
        AND (ms.active = true OR ms.active IS NULL)
      ORDER BY ms.topic ASC;
    `;

    const result = await db.query(query, [stage_no]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage not found",
      });
    }

    const stageInfo = {
      stage_id: result.rows[0].stage_id,
      stage_no: result.rows[0].stage_no,
      stage_name: result.rows[0].stage_name,
    };

    const signals = result.rows
      .filter(r => r.mqtt_signal_id)
      .map(r => ({
        mqtt_signal_id: r.mqtt_signal_id,
        logical_name: r.logical_name,
        topic: r.topic,
        payload_format: r.payload_format,
        json_key: r.json_key,
        success_value: r.success_value,
        fail_value: r.fail_value,
        active: r.active,
        created_at: r.created_at,
      }));

    res.json({
      success: true,
      stage: stageInfo,
      signal_count: signals.length,
      signals,
    });

  } catch (error) {
    
    
    res.status(500).json({ success: false, message: error.message });
  }
};


/* ============================================================
   EXPORT ALL (IMPORTANT)
============================================================ */
module.exports = {
  createMqttSignal,
  getAllMqttSignals,
  getMqttSignalById,
  updateMqttSignal,
  deleteMqttSignal,
  toggleActive,
  getSignalsByStageNo,
};