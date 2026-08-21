// // controllers/stageController.js
// const db = require("../db");

// /* ===============================
//    GET ALL STAGES
// ================================ */
// exports.getAllStages = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT stage_id, line_id, stage_no, stage_code, stage_name,
//              stage_type, is_active, created_at
//       FROM public.m_stage
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching stages" });
//   }
// };


// /* ===============================
//    GET STAGE BY ID
// ================================ */
// exports.getStageById = async (req, res) => {
//   try {
//     const { stage_id } = req.params;

//     const result = await db.query(
//       `SELECT stage_id, line_id, stage_no, stage_code, stage_name,
//               stage_type, is_active, created_at
//        FROM public.m_stage
//        WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Stage not found" });
//     }

//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching stage" });
//   }
// };


// /* ===============================
//    CREATE STAGE
//    FK CHECK: line_id must exist
// ================================ */
// exports.createStage = async (req, res) => {
//   try {
//     const {
//       line_id,
//       stage_no,
//       stage_code,
//       stage_name,
//       stage_type
//     } = req.body;

//     // FK CHECK
//     const lineCheck = await db.query(
//       `SELECT line_id FROM public.m_line WHERE line_id = $1`,
//       [line_id]
//     );

//     if (lineCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid line_id (Line does not exist)" });
//     }

//     const result = await db.query(
//       `INSERT INTO public.m_stage
//        (line_id, stage_no, stage_code, stage_name, stage_type)
//        VALUES ($1, $2, $3, $4, $5)
//        RETURNING *`,
//       [line_id, stage_no, stage_code, stage_name, stage_type]
//     );

//     res.status(201).json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating stage" });
//   }
// };


// /* ===============================
//    UPDATE STAGE
//    FK CHECK if line_id updated
// ================================ */
// exports.updateStage = async (req, res) => {
//   try {
//     const { stage_id } = req.params;
//     const {
//       line_id,
//       stage_no,
//       stage_code,
//       stage_name,
//       stage_type,
//       is_active
//     } = req.body;

//     // FK CHECK
//     const lineCheck = await db.query(
//       `SELECT line_id FROM public.m_line WHERE line_id = $1`,
//       [line_id]
//     );

//     if (lineCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid line_id (Line does not exist)" });
//     }

//     const result = await db.query(
//       `UPDATE public.m_stage
//        SET line_id = $1,
//            stage_no = $2,
//            stage_code = $3,
//            stage_name = $4,
//            stage_type = $5,
//            is_active = $6
//        WHERE stage_id = $7
//        RETURNING *`,
//       [
//         line_id,
//         stage_no,
//         stage_code,
//         stage_name,
//         stage_type,
//         is_active,
//         stage_id
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Stage not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error updating stage" });
//   }
// };


// /* ===============================
//    DELETE STAGE
// ================================ */
// exports.deleteStage = async (req, res) => {
//   try {
//     const { stage_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_stage
//        WHERE stage_id = $1
//        RETURNING *`,
//       [stage_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Stage not found" });
//     }

//     res.json({ message: "Stage deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting stage" });
//   }
// };



// exports.getStageDetailsByStageNo = async (req, res) => {
//   const { stage_no } = req.params;

//   if (!stage_no) {
//     return res.status(400).json({
//       success: false,
//       message: "stage_no is required"
//     });
//   }

//   try {
//     // 1️⃣ Get Stage Basic Info (with Line + Plant)
//     const stageQuery = `
//       SELECT 
//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         l.line_id,
//         l.line_name,
//         p.plant_id,
//         p.plant_name
//       FROM public.m_stage s
//       JOIN public.m_line l ON s.line_id = l.line_id
//       JOIN public.m_plant p ON l.plant_id = p.plant_id
//       WHERE s.stage_no = $1
//       AND s.is_active = true;
//     `;

//     const stageResult = await db.query(stageQuery, [stage_no]);

//     if (stageResult.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stage not found"
//       });
//     }

//     const stage = stageResult.rows[0];

//     // 2️⃣ Get Route Steps + Operation + Recipe + Tool
//     const routeQuery = `
//       SELECT 
//         rs.route_step_id,
//         rs.seq_no,
//         rs.mandatory,
//         rs.allow_bypass,
//         o.operation_id,
//         o.operation_name,
//         o.operation_type,
//         o.process_type,
//         r.recipe_id,
//         rp.tool_id,
//         t.tool_code,
//         tp.program_no
//       FROM public.m_route_step rs
//       JOIN public.m_operation o ON rs.operation_id = o.operation_id
//       LEFT JOIN public.m_recipe r ON r.route_step_id = rs.route_step_id
//       LEFT JOIN public.m_recipe_process rp ON rp.recipe_id = r.recipe_id
//       LEFT JOIN public.m_tool t ON t.tool_id = rp.tool_id
//       LEFT JOIN public.m_tool_program tp ON tp.program_id = rp.program_id
//       WHERE rs.stage_id = $1;
//     `;

//     const routeResult = await db.query(routeQuery, [stage.stage_id]);

//     // 3️⃣ Get MQTT Signals
//     const mqttQuery = `
//       SELECT 
//         mqtt_signal_id,
//         logical_name,
//         topic,
//         payload_format,
//         json_key,
//         success_value,
//         fail_value
//       FROM public.m_mqtt_signal_master
//       WHERE stage_id = $1
//       AND active = true;
//     `;

//     const mqttResult = await db.query(mqttQuery, [stage.stage_id]);

//     // 4️⃣ Get PLC Tags
//     const plcQuery = `
//       SELECT 
//         tag_id,
//         logical_name,
//         register_address,
//         bit_position,
//         data_type,
//         scaling_factor,
//         offset_
//       FROM public.m_plc_tag_master
//       WHERE stage_id = $1
//       AND active = true;
//     `;

//     const plcResult = await db.query(plcQuery, [stage.stage_id]);

//     const recipeIds = routeResult.rows
//   .map(row => row.recipe_id)
//   .filter(id => id !== null);

//     let recipeDetails = [];

// if (recipeIds.length > 0) {
//   const recipeQuery = `
//     SELECT 
//       r.recipe_id,

//       -- PROCESS
//       rp.set_torque,
//       rp.set_angle,
//       rp.set_pressure,
//       rp.lsl,
//       rp.usl,
//       rp.unit,
//       rp.tightening_cnt,

//       -- PARTSCAN
//       ps.enforce_all_parts,
//       ps.allow_manual_entry,
//       ps.allow_supervisor_override,

//       -- POKAYOKE
//       py.ok_tag_id,
//       py.nok_tag_id,
//       py.evaluation_rule,
//       py.hold_on_nok

//     FROM public.m_recipe r
//     LEFT JOIN public.m_recipe_process rp 
//       ON rp.recipe_id = r.recipe_id
//     LEFT JOIN public.m_recipe_partscan ps 
//       ON ps.recipe_id = r.recipe_id
//     LEFT JOIN public.m_recipe_pokayoke py 
//       ON py.recipe_id = r.recipe_id

//     WHERE r.recipe_id = ANY($1::uuid[]);
//   `;

//   const recipeResult = await db.query(recipeQuery, [recipeIds]);

//   recipeDetails = recipeResult.rows;
// }

//     // ==========================================
//     // FINAL RESPONSE STRUCTURE
//     // ==========================================
//     return res.status(200).json({
//       success: true,
//       data: {
//         stage,
//         route_steps: routeResult.rows,
//         recipe_details: recipeDetails, 
//         mqtt_signals: mqttResult.rows,
//         plc_tags: plcResult.rows
//       }
//     });

//   } catch (error) {
//     console.error("Error fetching stage details:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error",
//       error: error.message
//     });
//   }
// };



// controllers/stageController.js
const db = require("../db");
const mqtt = require("mqtt");

/* ===============================
   MQTT CLIENT
================================ */
const mqttClient = mqtt.connect("mqtt://localhost:1883", {
  username: "mqttuser",
  password: "Theta@123",
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  clean: true,
});

function getStageStatusTopic(stageNo) {
  return `ST${stageNo}_StageStatus`;
}

function getStageStatusPayload(isActive) {
  return isActive ? "1" : "0";
}

function publishStageStatus(stageNo, isActive) {
  return new Promise((resolve, reject) => {
    if (!mqttClient.connected) {
      return reject(new Error("MQTT not connected"));
    }

    const topic = getStageStatusTopic(stageNo);
    const payload = getStageStatusPayload(isActive);

    mqttClient.publish(topic, payload, { qos: 1, retain: true }, (err) => {
      if (err) return reject(err);

     
      resolve({ topic, payload });
    });
  });
}

async function publishAllStageStatusesOnStartup() {
  try {
    const result = await db.query(`
      SELECT stage_no, is_active
      FROM public.m_stage
      ORDER BY stage_no ASC
    `);

    for (const row of result.rows) {
      try {
        await publishStageStatus(row.stage_no, row.is_active);
      } catch (publishError) {
        
      }
    }

    
  } catch (error) {
  
  }
}

mqttClient.on("connect", async () => {
 

  // Publish all stage statuses once on initial MQTT connection / reconnect
  await publishAllStageStatusesOnStartup();
});

mqttClient.on("reconnect", () => {
  console.log("MQTT reconnecting...");
});

mqttClient.on("close", () => {
  console.log("MQTT connection closed");
});

mqttClient.on("offline", () => {
  console.log("MQTT offline");
});

mqttClient.on("error", (error) => {
  
});

/* ===============================
   GET ALL STAGES
================================ */
exports.getAllStages = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT stage_id, line_id, stage_no, stage_code, stage_name,
             stage_type, is_active, created_at
      FROM public.m_stage
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
   
    res.status(500).json({ message: "Error fetching stages" });
  }
};

/* ===============================
   GET STAGE BY ID
================================ */
exports.getStageById = async (req, res) => {
  try {
    const { stage_id } = req.params;

    const result = await db.query(
      `SELECT stage_id, line_id, stage_no, stage_code, stage_name,
              stage_type, is_active, created_at
       FROM public.m_stage
       WHERE stage_id = $1`,
      [stage_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stage not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
  
    res.status(500).json({ message: "Error fetching stage" });
  }
};

/* ===============================
   CREATE STAGE
   FK CHECK: line_id must exist
================================ */
exports.createStage = async (req, res) => {
  try {
    const {
      line_id,
      stage_no,
      stage_code,
      stage_name,
      stage_type
    } = req.body;

    const lineCheck = await db.query(
      `SELECT line_id FROM public.m_line WHERE line_id = $1`,
      [line_id]
    );

    if (lineCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid line_id (Line does not exist)" });
    }

    const result = await db.query(
      `INSERT INTO public.m_stage
       (line_id, stage_no, stage_code, stage_name, stage_type)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [line_id, stage_no, stage_code, stage_name, stage_type]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(400).json({
        message: "Stage No or Stage Code already exists for this line"
      });
    }

    res.status(500).json({ message: "Error creating stage" });
  }
};

/* ===============================
   UPDATE STAGE
   FK CHECK if line_id updated
   MQTT publish after successful DB update
================================ */
exports.updateStage = async (req, res) => {
  try {
    const { stage_id } = req.params;
    const {
      line_id,
      stage_no,
      stage_code,
      stage_name,
      stage_type,
      is_active
    } = req.body;

    const lineCheck = await db.query(
      `SELECT line_id FROM public.m_line WHERE line_id = $1`,
      [line_id]
    );

    if (lineCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid line_id (Line does not exist)" });
    }

    const result = await db.query(
      `UPDATE public.m_stage
       SET line_id = $1,
           stage_no = $2,
           stage_code = $3,
           stage_name = $4,
           stage_type = $5,
           is_active = $6
       WHERE stage_id = $7
       RETURNING *`,
      [
        line_id,
        stage_no,
        stage_code,
        stage_name,
        stage_type,
        is_active,
        stage_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stage not found" });
    }

    const updatedStage = result.rows[0];

    try {
      const mqttResult = await publishStageStatus(
        updatedStage.stage_no,
        updatedStage.is_active
      );

      return res.json({
        ...updatedStage,
        mqtt: {
          success: true,
          topic: mqttResult.topic,
          payload: mqttResult.payload
        }
      });
    } catch (mqttError) {
  

      return res.status(200).json({
        ...updatedStage,
        mqtt: {
          success: false,
          message: "Stage updated in DB, but MQTT publish failed",
          error: mqttError.message
        }
      });
    }

  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(400).json({
        message: "Stage No or Stage Code already exists for this line"
      });
    }

    res.status(500).json({ message: "Error updating stage" });
  }
};

/* ===============================
   DELETE STAGE
================================ */
exports.deleteStage = async (req, res) => {
  try {
    const { stage_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.m_stage
       WHERE stage_id = $1
       RETURNING *`,
      [stage_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stage not found" });
    }

    res.json({ message: "Stage deleted successfully" });

  } catch (error) {
   
    res.status(500).json({ message: "Error deleting stage" });
  }
};

exports.getStageDetailsByStageNo = async (req, res) => {
  const { stage_no } = req.params;

  if (!stage_no) {
    return res.status(400).json({
      success: false,
      message: "stage_no is required"
    });
  }

  try {
    const stageQuery = `
      SELECT 
        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        l.line_id,
        l.line_name,
        p.plant_id,
        p.plant_name
      FROM public.m_stage s
      JOIN public.m_line l ON s.line_id = l.line_id
      JOIN public.m_plant p ON l.plant_id = p.plant_id
      WHERE s.stage_no = $1
      AND s.is_active = true;
    `;

    const stageResult = await db.query(stageQuery, [stage_no]);

    if (stageResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stage not found"
      });
    }

    const stage = stageResult.rows[0];

    const routeQuery = `
      SELECT 
        rs.route_step_id,
        rs.seq_no,
        rs.mandatory,
        rs.allow_bypass,
        o.operation_id,
        o.operation_name,
        o.operation_type,
        o.process_type,
        r.recipe_id,
        rp.tool_id,
        t.tool_code,
        tp.program_no
      FROM public.m_route_step rs
      JOIN public.m_operation o ON rs.operation_id = o.operation_id
      LEFT JOIN public.m_recipe r ON r.route_step_id = rs.route_step_id
      LEFT JOIN public.m_recipe_process rp ON rp.recipe_id = r.recipe_id
      LEFT JOIN public.m_tool t ON t.tool_id = rp.tool_id
      LEFT JOIN public.m_tool_program tp ON tp.program_id = rp.program_id
      WHERE rs.stage_id = $1;
    `;

    const routeResult = await db.query(routeQuery, [stage.stage_id]);

    const mqttQuery = `
      SELECT 
        mqtt_signal_id,
        logical_name,
        topic,
        payload_format,
        json_key,
        success_value,
        fail_value
      FROM public.m_mqtt_signal_master
      WHERE stage_id = $1
      AND active = true;
    `;

    const mqttResult = await db.query(mqttQuery, [stage.stage_id]);

    const plcQuery = `
      SELECT 
        tag_id,
        logical_name,
        register_address,
        bit_position,
        data_type,
        scaling_factor,
        offset_
      FROM public.m_plc_tag_master
      WHERE stage_id = $1
      AND active = true;
    `;

    const plcResult = await db.query(plcQuery, [stage.stage_id]);

    const recipeIds = routeResult.rows
      .map((row) => row.recipe_id)
      .filter((id) => id !== null);

    let recipeDetails = [];

    if (recipeIds.length > 0) {
      const recipeQuery = `
        SELECT 
          r.recipe_id,

          -- PROCESS
          rp.set_torque,
          rp.set_angle,
          rp.set_pressure,
          rp.lsl,
          rp.usl,
          rp.unit,
          rp.tightening_cnt,

          -- PARTSCAN
          ps.enforce_all_parts,
          ps.allow_manual_entry,
          ps.allow_supervisor_override,

          -- POKAYOKE
          py.ok_tag_id,
          py.nok_tag_id,
          py.evaluation_rule,
          py.hold_on_nok

        FROM public.m_recipe r
        LEFT JOIN public.m_recipe_process rp 
          ON rp.recipe_id = r.recipe_id
        LEFT JOIN public.m_recipe_partscan ps 
          ON ps.recipe_id = r.recipe_id
        LEFT JOIN public.m_recipe_pokayoke py 
          ON py.recipe_id = r.recipe_id

        WHERE r.recipe_id = ANY($1::uuid[]);
      `;

      const recipeResult = await db.query(recipeQuery, [recipeIds]);
      recipeDetails = recipeResult.rows;
    }

    return res.status(200).json({
      success: true,
      data: {
        stage,
        route_steps: routeResult.rows,
        recipe_details: recipeDetails,
        mqtt_signals: mqttResult.rows,
        plc_tags: plcResult.rows
      }
    });

  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};