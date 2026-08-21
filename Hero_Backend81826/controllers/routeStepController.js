// // controllers/routeStepController.js
// const db = require("../db");

// /* ===============================
//    GET ALL ROUTE STEPS
// ================================ */
// exports.getAllRouteSteps = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT route_step_id, route_id, seq_no,
//              stage_id, operation_id,
//              mandatory, allow_bypass,
//              allow_repeat, max_retries
//       FROM public.m_route_step
//       ORDER BY seq_no ASC
//     `);

//     res.json(result.rows);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching route steps" });
//   }
// };


// /* ===============================
//    GET ROUTE STEP BY ID
// ================================ */
// exports.getRouteStepById = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `SELECT route_step_id, route_id, seq_no,
//               stage_id, operation_id,
//               mandatory, allow_bypass,
//               allow_repeat, max_retries
//        FROM public.m_route_step
//        WHERE route_step_id = $1`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching route step" });
//   }
// };


// /* ===============================
//    CREATE ROUTE STEP
//    FK CHECKS
// ================================ */
// exports.createRouteStep = async (req, res) => {
//   try {
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries
//     } = req.body;

//     // FK CHECK: route_id
//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     // FK CHECK: stage_id
//     const stageCheck = await db.query(
//       `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     // FK CHECK: operation_id
//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `INSERT INTO public.m_route_step
//        (route_id, seq_no, stage_id, operation_id,
//         mandatory, allow_bypass, allow_repeat, max_retries)
//        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries
//       ]
//     );

//     res.status(201).json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating route step" });
//   }
// };


// /* ===============================
//    UPDATE ROUTE STEP
//    FK CHECKS
// ================================ */
// exports.updateRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries
//     } = req.body;

//     // FK CHECK: route_id
//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     // FK CHECK: stage_id
//     const stageCheck = await db.query(
//       `SELECT stage_id FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     // FK CHECK: operation_id
//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `UPDATE public.m_route_step
//        SET route_id = $1,
//            seq_no = $2,
//            stage_id = $3,
//            operation_id = $4,
//            mandatory = $5,
//            allow_bypass = $6,
//            allow_repeat = $7,
//            max_retries = $8
//        WHERE route_step_id = $9
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries,
//         route_step_id
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error updating route step" });
//   }
// };


// /* ===============================
//    DELETE ROUTE STEP
// ================================ */
// exports.deleteRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_route_step
//        WHERE route_step_id = $1
//        RETURNING *`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json({ message: "Route step deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting route step" });
//   }
// };





// // code with proper working
// // controllers/routeStepController.js
// const db = require("../db");
// const mqtt = require("mqtt");

// /* ===============================
//    MQTT CLIENT
// ================================ */
// const mqttClient = mqtt.connect("mqtt://localhost:1883", {
//   username: "mqttuser",
//   password: "Theta@123",
//   reconnectPeriod: 5000,
//   connectTimeout: 30000,
//   clean: true,
// });

// mqttClient.on("connect", () => {

// });

// mqttClient.on("reconnect", () => {
//   console.log("MQTT reconnecting...");
// });

// mqttClient.on("close", () => {
//   console.log("MQTT connection closed");
// });

// mqttClient.on("offline", () => {
//   console.log("MQTT offline");
// });

// mqttClient.on("error", (error) => {
//   console.error("MQTT error:", error.message);
// });

// function getBypassTopic(stageNo) {
//   return `ST${stageNo}_StageBypass`;
// }

// function getBypassPayload(allowBypass) {
//   return allowBypass ? "1" : "0";
// }

// function publishBypassStatus(stageNo, allowBypass) {
//   return new Promise((resolve, reject) => {
//     if (!mqttClient.connected) {
//       return reject(new Error("MQTT not connected"));
//     }

//     const topic = getBypassTopic(stageNo);
//     const payload = getBypassPayload(allowBypass);

//     mqttClient.publish(topic, payload, { qos: 1, retain: true }, (err) => {
//       if (err) return reject(err);

//       console.log(`Published MQTT -> ${topic} = ${payload}`);
//       resolve({ topic, payload });
//     });
//   });
// }

// /* ===============================
//    GET ALL ROUTE STEPS
// ================================ */
// // exports.getAllRouteSteps = async (req, res) => {
// //   try {
// //     const result = await db.query(`
// //       SELECT route_step_id, route_id, seq_no,
// //              stage_id, operation_id,
// //              mandatory, allow_bypass,
// //              allow_repeat, max_retries
// //       FROM public.m_route_step
// //       ORDER BY seq_no ASC
// //     `);

// //     res.json(result.rows);

// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ message: "Error fetching route steps" });
// //   }
// // };
// exports.getAllRouteSteps = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT
//         rs.route_step_id,
//         rs.route_id,
//         rs.seq_no,
//         rs.stage_id,
//         rs.operation_id,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,

//         r.route_version,

//         m.model_id,
//         m.model_code,
//         m.model_name,

//         s.stage_no,
//         s.stage_code,
//         s.stage_name,

//         op.operation_name

//       FROM public.m_route_step rs

//       LEFT JOIN public.m_route r
//         ON rs.route_id = r.route_id

//       LEFT JOIN public.m_model m
//         ON r.model_id = m.model_id

//       LEFT JOIN public.m_stage s
//         ON rs.stage_id = s.stage_id

//       LEFT JOIN public.m_operation op
//         ON rs.operation_id = op.operation_id

//       ORDER BY
//         m.model_code ASC,
//         s.stage_no ASC,
//         rs.seq_no ASC
//     `);

//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching route steps:", error);
//     res.status(500).json({
//       message: "Error fetching route steps",
//       error: error.message,
//     });
//   }
// };

// /* ===============================
//    GET ROUTE STEP BY ID
// ================================ */
// exports.getRouteStepById = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `SELECT route_step_id, route_id, seq_no,
//               stage_id, operation_id,
//               mandatory, allow_bypass,
//               allow_repeat, max_retries
//        FROM public.m_route_step
//        WHERE route_step_id = $1`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching route step" });
//   }
// };


// /* ===============================
//    CREATE ROUTE STEP
//    FK CHECKS + MQTT PUBLISH
// ================================ */
// exports.createRouteStep = async (req, res) => {
//   try {
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries
//     } = req.body;

//     // FK CHECK: route_id
//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     // FK CHECK: stage_id + stage_no
//     const stageCheck = await db.query(
//       `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     const stageNo = stageCheck.rows[0].stage_no;

//     // FK CHECK: operation_id
//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `INSERT INTO public.m_route_step
//        (route_id, seq_no, stage_id, operation_id,
//         mandatory, allow_bypass, allow_repeat, max_retries)
//        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries
//       ]
//     );

//     const createdRow = result.rows[0];

//     try {
//       const mqttResult = await publishBypassStatus(stageNo, createdRow.allow_bypass);

//       return res.status(201).json({
//         ...createdRow,
//         mqtt: {
//           success: true,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload
//         }
//       });
//     } catch (mqttError) {
//       console.error("MQTT publish failed after create:", mqttError.message);

//       return res.status(201).json({
//         ...createdRow,
//         mqtt: {
//           success: false,
//           message: "Route step created in DB, but MQTT publish failed",
//           error: mqttError.message
//         }
//       });
//     }

//   } catch (error) {
//     console.error(error);

//     if (error.code === "23505") {
//       return res.status(400).json({
//         message: "Duplicate route step: seq_no or stage/operation already exists for this route"
//       });
//     }

//     res.status(500).json({ message: "Error creating route step" });
//   }
// };


// /* ===============================
//    UPDATE ROUTE STEP
//    FK CHECKS + MQTT PUBLISH
//    FRONTEND SAVE WILL HIT THIS
// ================================ */
// exports.updateRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries
//     } = req.body;

//     // FK CHECK: route_id
//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     // FK CHECK: stage_id + stage_no
//     const stageCheck = await db.query(
//       `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     const stageNo = stageCheck.rows[0].stage_no;

//     // FK CHECK: operation_id
//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `UPDATE public.m_route_step
//        SET route_id = $1,
//            seq_no = $2,
//            stage_id = $3,
//            operation_id = $4,
//            mandatory = $5,
//            allow_bypass = $6,
//            allow_repeat = $7,
//            max_retries = $8
//        WHERE route_step_id = $9
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries,
//         route_step_id
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     const updatedRow = result.rows[0];

//     try {
//       const mqttResult = await publishBypassStatus(stageNo, updatedRow.allow_bypass);

//       return res.json({
//         ...updatedRow,
//         mqtt: {
//           success: true,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload
//         }
//       });
//     } catch (mqttError) {
//       console.error("MQTT publish failed after update:", mqttError.message);

//       return res.status(200).json({
//         ...updatedRow,
//         mqtt: {
//           success: false,
//           message: "Route step updated in DB, but MQTT publish failed",
//           error: mqttError.message
//         }
//       });
//     }

//   } catch (error) {
//     console.error(error);

//     if (error.code === "23505") {
//       return res.status(400).json({
//         message: "Duplicate route step: seq_no or stage/operation already exists for this route"
//       });
//     }

//     res.status(500).json({ message: "Error updating route step" });
//   }
// };


// /* ===============================
//    DELETE ROUTE STEP
// ================================ */
// exports.deleteRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_route_step
//        WHERE route_step_id = $1
//        RETURNING *`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json({ message: "Route step deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting route step" });
//   }
// };




// const db = require("../db");
// const mqtt = require("mqtt");

// /* ===============================
//    MQTT CLIENT
// ================================ */
// const mqttClient = mqtt.connect("mqtt://localhost:1883", {
 
//   reconnectPeriod: 5000,
//   connectTimeout: 30000,
//   clean: true,
// });

// mqttClient.on("connect", () => {
//   console.log("MQTT connected to localhost:1883");
// });

// mqttClient.on("reconnect", () => {
//   console.log("MQTT reconnecting...");
// });

// mqttClient.on("close", () => {
//   console.log("MQTT connection closed");
// });

// mqttClient.on("offline", () => {
//   console.log("MQTT offline");
// });

// mqttClient.on("error", (error) => {
//   console.error("MQTT error:", error.message);
// });

// function getBypassTopic(stageNo) {
//   return `ST${stageNo}_StageBypass`;
// }

// function getBypassPayload(allowBypass) {
//   return allowBypass ? "1" : "0";
// }

// function publishBypassStatus(stageNo, allowBypass) {
//   return new Promise((resolve, reject) => {
//     if (!mqttClient.connected) {
//       return reject(new Error("MQTT not connected"));
//     }

//     const topic = getBypassTopic(stageNo);
//     const payload = getBypassPayload(allowBypass);

//     mqttClient.publish(topic, payload, { qos: 1, retain: true }, (err) => {
//       if (err) return reject(err);

//       console.log(`Published MQTT -> ${topic} = ${payload}`);
//       resolve({ topic, payload });
//     });
//   });
// }

// /* ===============================
//    GET ALL ROUTE STEPS
// ================================ */
// // exports.getAllRouteSteps = async (req, res) => {
// //   try {
// //     const result = await db.query(`
// //       SELECT route_step_id, route_id, seq_no,
// //              stage_id, operation_id,
// //              mandatory, allow_bypass,
// //              allow_repeat, max_retries
// //       FROM public.m_route_step
// //       ORDER BY seq_no ASC
// //     `);

// //     res.json(result.rows);
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ message: "Error fetching route steps" });
// //   }
// // };

// exports.getAllRouteSteps = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT 
//         rs.route_step_id,
//         rs.route_id,
//         rs.seq_no,
//         rs.stage_id,
//         s.stage_name,
//         rs.operation_id,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,
//         r.model_id,
//         m.model_name,
//         m.model_code
//       FROM public.m_route_step rs
//       LEFT JOIN public.m_route r 
//         ON rs.route_id = r.route_id
//       LEFT JOIN public.m_model m 
//         ON r.model_id = m.model_id
//       LEFT JOIN public.m_stage s 
//         ON rs.stage_id = s.stage_id
//       ORDER BY rs.seq_no ASC
//     `);

//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching route steps:", error);
//     res.status(500).json({ message: "Error fetching route steps" });
//   }
// };



// /* ===============================
//    GET ROUTE STEP BY ID
// ================================ */
// exports.getRouteStepById = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `SELECT route_step_id, route_id, seq_no,
//               stage_id, operation_id,
//               mandatory, allow_bypass,
//               allow_repeat, max_retries
//        FROM public.m_route_step
//        WHERE route_step_id = $1`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching route step" });
//   }
// };

// /* ===============================
//    GET DISTINCT MODELS BY LINE
//    FOR MODEL-WISE BYPASS PAGE
// ================================ */
// exports.getModelsByLine = async (req, res) => {
//   try {
//     const { lineId } = req.params;

//     const result = await db.query(
//       `
//       SELECT DISTINCT
//         mm.model_code,
//         mm.model_name
//       FROM public.m_route_step rs
//       INNER JOIN public.m_route r
//         ON r.route_id = rs.route_id
//       INNER JOIN public.m_model mm
//         ON mm.model_id = r.model_id
//       INNER JOIN public.m_stage ms
//         ON ms.stage_id = rs.stage_id
//       WHERE ms.line_id = $1
//       ORDER BY mm.model_code ASC
//       `,
//       [lineId]
//     );

//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching models by line:", error);
//     res.status(500).json({ message: "Error fetching models by line" });
//   }
// };

// /* ===============================
//    GET MODEL-WISE BYPASS DATA
//    LINE + MODEL BASED ROUTE STEPS
// ================================ */
// exports.getBypassRouteStepsByModel = async (req, res) => {
//   try {
//     const { line_id, model_code } = req.query;

//     if (!line_id || !model_code) {
//       return res.status(400).json({
//         message: "line_id and model_code are required",
//       });
//     }

//     const result = await db.query(
//       `
//       SELECT
//         rs.route_step_id,
//         rs.route_id,
//         rs.seq_no,
//         rs.stage_id,
//         rs.operation_id,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,
//         ms.stage_no,
//         ms.stage_code,
//         ms.stage_name,
//         mo.operation_name,
//         mm.model_code,
//         mm.model_name
//       FROM public.m_route_step rs
//       INNER JOIN public.m_route r
//         ON r.route_id = rs.route_id
//       INNER JOIN public.m_model mm
//         ON mm.model_id = r.model_id
//       INNER JOIN public.m_stage ms
//         ON ms.stage_id = rs.stage_id
//       LEFT JOIN public.m_operation mo
//         ON mo.operation_id = rs.operation_id
//       WHERE ms.line_id = $1
//         AND mm.model_code = $2
//       ORDER BY rs.seq_no ASC, ms.stage_no ASC
//       `,
//       [line_id, model_code]
//     );

//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching model-wise bypass route steps:", error);
//     res.status(500).json({ message: "Error fetching model-wise bypass data" });
//   }
// };

// /* ===============================
//    CREATE ROUTE STEP
//    FK CHECKS + MQTT PUBLISH
// ================================ */
// exports.createRouteStep = async (req, res) => {
//   try {
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries,
//     } = req.body;

//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     const stageCheck = await db.query(
//       `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     const stageNo = stageCheck.rows[0].stage_no;

//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `INSERT INTO public.m_route_step
//        (route_id, seq_no, stage_id, operation_id,
//         mandatory, allow_bypass, allow_repeat, max_retries)
//        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries,
//       ]
//     );

//     const createdRow = result.rows[0];

//     try {
//       const mqttResult = await publishBypassStatus(
//         stageNo,
//         createdRow.allow_bypass
//       );

//       return res.status(201).json({
//         ...createdRow,
//         mqtt: {
//           success: true,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload,
//         },
//       });
//     } catch (mqttError) {
//       console.error("MQTT publish failed after create:", mqttError.message);

//       return res.status(201).json({
//         ...createdRow,
//         mqtt: {
//           success: false,
//           message: "Route step created in DB, but MQTT publish failed",
//           error: mqttError.message,
//         },
//       });
//     }
//   } catch (error) {
//     console.error(error);

//     if (error.code === "23505") {
//       return res.status(400).json({
//         message:
//           "Duplicate route step: seq_no or stage/operation already exists for this route",
//       });
//     }

//     res.status(500).json({ message: "Error creating route step" });
//   }
// };

// /* ===============================
//    UPDATE ROUTE STEP
//    FK CHECKS + MQTT PUBLISH
//    FRONTEND SAVE WILL HIT THIS
// ================================ */
// exports.updateRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;
//     const {
//       route_id,
//       seq_no,
//       stage_id,
//       operation_id,
//       mandatory,
//       allow_bypass,
//       allow_repeat,
//       max_retries,
//     } = req.body;

//     const routeCheck = await db.query(
//       `SELECT route_id FROM public.m_route WHERE route_id = $1`,
//       [route_id]
//     );

//     if (routeCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid route_id (Route does not exist)" });
//     }

//     const stageCheck = await db.query(
//       `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
//       [stage_id]
//     );

//     if (stageCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid stage_id (Stage does not exist)" });
//     }

//     const stageNo = stageCheck.rows[0].stage_no;

//     const operationCheck = await db.query(
//       `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
//       [operation_id]
//     );

//     if (operationCheck.rows.length === 0) {
//       return res
//         .status(400)
//         .json({ message: "Invalid operation_id (Operation does not exist)" });
//     }

//     const result = await db.query(
//       `UPDATE public.m_route_step
//        SET route_id = $1,
//            seq_no = $2,
//            stage_id = $3,
//            operation_id = $4,
//            mandatory = $5,
//            allow_bypass = $6,
//            allow_repeat = $7,
//            max_retries = $8
//        WHERE route_step_id = $9
//        RETURNING *`,
//       [
//         route_id,
//         seq_no,
//         stage_id,
//         operation_id,
//         mandatory,
//         allow_bypass,
//         allow_repeat,
//         max_retries,
//         route_step_id,
//       ]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     const updatedRow = result.rows[0];

//     try {
//       const mqttResult = await publishBypassStatus(
//         stageNo,
//         updatedRow.allow_bypass
//       );

//       return res.json({
//         ...updatedRow,
//         mqtt: {
//           success: true,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload,
//         },
//       });
//     } catch (mqttError) {
//       console.error("MQTT publish failed after update:", mqttError.message);

//       return res.status(200).json({
//         ...updatedRow,
//         mqtt: {
//           success: false,
//           message: "Route step updated in DB, but MQTT publish failed",
//           error: mqttError.message,
//         },
//       });
//     }
//   } catch (error) {
//     console.error(error);

//     if (error.code === "23505") {
//       return res.status(400).json({
//         message:
//           "Duplicate route step: seq_no or stage/operation already exists for this route",
//       });
//     }

//     res.status(500).json({ message: "Error updating route step" });
//   }
// };

// /* ===============================
//    UPDATE SINGLE ROUTE STEP BYPASS ONLY
//    FOR MODEL-WISE BYPASS PAGE
// ================================ */
// exports.updateRouteStepBypass = async (req, res) => {
//   try {
//     const { routeStepId } = req.params;
//     const { allow_bypass } = req.body;

//     if (typeof allow_bypass === "undefined") {
//       return res.status(400).json({
//         message: "allow_bypass is required",
//       });
//     }

//     const result = await db.query(
//       `
//       UPDATE public.m_route_step rs
//       SET allow_bypass = $1
//       WHERE rs.route_step_id = $2
//       RETURNING rs.*
//       `,
//       [allow_bypass, routeStepId]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     const updatedRow = result.rows[0];

//     const stageResult = await db.query(
//       `
//       SELECT ms.stage_no
//       FROM public.m_route_step rs
//       INNER JOIN public.m_stage ms
//         ON ms.stage_id = rs.stage_id
//       WHERE rs.route_step_id = $1
//       `,
//       [routeStepId]
//     );

//     if (stageResult.rows.length === 0) {
//       return res.status(404).json({
//         message: "Stage not found for this route step",
//       });
//     }

//     const stageNo = stageResult.rows[0].stage_no;

//     try {
//       const mqttResult = await publishBypassStatus(stageNo, allow_bypass);

//       return res.json({
//         ...updatedRow,
//         mqtt: {
//           success: true,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload,
//         },
//       });
//     } catch (mqttError) {
//       console.error(
//         "MQTT publish failed after single bypass update:",
//         mqttError.message
//       );

//       return res.status(200).json({
//         ...updatedRow,
//         mqtt: {
//           success: false,
//           message: "Bypass updated in DB, but MQTT publish failed",
//           error: mqttError.message,
//         },
//       });
//     }
//   } catch (error) {
//     console.error("Error updating single route step bypass:", error);
//     res.status(500).json({ message: "Error updating route step bypass" });
//   }
// };

// /* ===============================
//    BULK UPDATE MODEL-WISE BYPASS
//    UPDATE DB + MQTT FOR EACH STAGE
// ================================ */
// exports.bulkUpdateRouteStepBypass = async (req, res) => {
//   const client = await db.connect();

//   try {
//     const { line_id, model_code, allow_bypass } = req.body;

//     if (!line_id || !model_code || typeof allow_bypass === "undefined") {
//       return res.status(400).json({
//         message: "line_id, model_code and allow_bypass are required",
//       });
//     }

//     await client.query("BEGIN");

//     const routeStepsResult = await client.query(
//       `
//       SELECT
//         rs.route_step_id,
//         rs.allow_bypass,
//         ms.stage_no
//       FROM public.m_route_step rs
//       INNER JOIN public.m_route r
//         ON r.route_id = rs.route_id
//       INNER JOIN public.m_model mm
//         ON mm.model_id = r.model_id
//       INNER JOIN public.m_stage ms
//         ON ms.stage_id = rs.stage_id
//       WHERE ms.line_id = $1
//         AND mm.model_code = $2
//       ORDER BY rs.seq_no ASC, ms.stage_no ASC
//       `,
//       [line_id, model_code]
//     );

//     if (routeStepsResult.rows.length === 0) {
//       await client.query("ROLLBACK");
//       return res.status(404).json({
//         message: "No route steps found for selected model and line",
//       });
//     }

//     const updateResult = await client.query(
//       `
//       UPDATE public.m_route_step rs
//       SET allow_bypass = $1
//       WHERE rs.route_step_id IN (
//         SELECT rs2.route_step_id
//         FROM public.m_route_step rs2
//         INNER JOIN public.m_route r
//           ON r.route_id = rs2.route_id
//         INNER JOIN public.m_model mm
//           ON mm.model_id = r.model_id
//         INNER JOIN public.m_stage ms
//           ON ms.stage_id = rs2.stage_id
//         WHERE ms.line_id = $2
//           AND mm.model_code = $3
//       )
//       RETURNING rs.route_step_id, rs.allow_bypass
//       `,
//       [allow_bypass, line_id, model_code]
//     );

//     await client.query("COMMIT");

//     const mqttResults = [];
//     const mqttErrors = [];

//     for (const row of routeStepsResult.rows) {
//       try {
//         const mqttResult = await publishBypassStatus(
//           row.stage_no,
//           allow_bypass
//         );

//         mqttResults.push({
//           route_step_id: row.route_step_id,
//           stage_no: row.stage_no,
//           topic: mqttResult.topic,
//           payload: mqttResult.payload,
//           success: true,
//         });
//       } catch (mqttError) {
//         console.error(
//           `MQTT publish failed for stage ${row.stage_no}:`,
//           mqttError.message
//         );

//         mqttErrors.push({
//           route_step_id: row.route_step_id,
//           stage_no: row.stage_no,
//           success: false,
//           error: mqttError.message,
//         });
//       }
//     }

//     return res.json({
//       success: true,
//       message: "Bulk route step bypass updated",
//       updatedCount: updateResult.rows.length,
//       mqtt: {
//         successCount: mqttResults.length,
//         failedCount: mqttErrors.length,
//         published: mqttResults,
//         failed: mqttErrors,
//       },
//     });
//   } catch (error) {
//     await client.query("ROLLBACK");
//     console.error("Error bulk updating route step bypass:", error);
//     res.status(500).json({ message: "Error bulk updating route step bypass" });
//   } finally {
//     client.release();
//   }
// };

// /* ===============================
//    DELETE ROUTE STEP
// ================================ */
// exports.deleteRouteStep = async (req, res) => {
//   try {
//     const { route_step_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_route_step
//        WHERE route_step_id = $1
//        RETURNING *`,
//       [route_step_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Route step not found" });
//     }

//     res.json({ message: "Route step deleted successfully" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting route step" });
//   }
// };



// controllers/routeStepController.js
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
   HELPERS
================================ */
function getBypassTopic(stageNo) {
  return `ST${stageNo}_StageBypass`;
}

function getBypassPayload(allowBypass) {
  return allowBypass ? "1" : "0";
}

function normalizeBoolean(value) {
  return value === true || value === 1 || value === "1" || value === "true";
}

function publishBypassStatus(stageNo, allowBypass) {
  return new Promise((resolve, reject) => {
    if (!mqttClient.connected) {
      return reject(new Error("MQTT not connected"));
    }

    const topic = getBypassTopic(stageNo);
    const payload = getBypassPayload(allowBypass);

    mqttClient.publish(topic, payload, { qos: 1, retain: true }, (err) => {
      if (err) return reject(err);

      
      resolve({ topic, payload });
    });
  });
}

/* ===============================
   GET ALL ROUTE STEPS
================================ */
exports.getAllRouteSteps = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        rs.route_step_id,
        rs.route_id,
        rs.seq_no,
        rs.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        rs.operation_id,
        o.operation_name,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,
        r.model_id,
        m.model_name,
        m.model_code
      FROM public.m_route_step rs
      LEFT JOIN public.m_route r 
        ON rs.route_id = r.route_id
      LEFT JOIN public.m_model m 
        ON r.model_id = m.model_id
      LEFT JOIN public.m_stage s 
        ON rs.stage_id = s.stage_id
      LEFT JOIN public.m_operation o
        ON o.operation_id = rs.operation_id
      ORDER BY rs.seq_no ASC
    `);

    return res.status(200).json(result.rows);
  } catch (error) {
   
    return res.status(500).json({
      message: "Error fetching route steps",
      error: error.message,
    });
  }
};

/* ===============================
   GET ROUTE STEP BY ID
================================ */
exports.getRouteStepById = async (req, res) => {
  try {
    const { route_step_id } = req.params;

    const result = await db.query(
      `
      SELECT 
        rs.route_step_id,
        rs.route_id,
        rs.seq_no,
        rs.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        rs.operation_id,
        o.operation_name,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,
        r.model_id,
        m.model_name,
        m.model_code
      FROM public.m_route_step rs
      LEFT JOIN public.m_route r
        ON r.route_id = rs.route_id
      LEFT JOIN public.m_model m
        ON m.model_id = r.model_id
      LEFT JOIN public.m_stage s
        ON s.stage_id = rs.stage_id
      LEFT JOIN public.m_operation o
        ON o.operation_id = rs.operation_id
      WHERE rs.route_step_id = $1
      `,
      [route_step_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route step not found" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
 
    return res.status(500).json({
      message: "Error fetching route step",
      error: error.message,
    });
  }
};

/* ===============================
   OLD API: GET DISTINCT MODELS BY LINE
   Kept for compatibility
================================ */
exports.getModelsByLine = async (req, res) => {
  try {
    const { lineId } = req.params;

    const result = await db.query(
      `
      SELECT DISTINCT
        mm.model_code,
        mm.model_name
      FROM public.m_route_step rs
      INNER JOIN public.m_route r
        ON r.route_id = rs.route_id
      INNER JOIN public.m_model mm
        ON mm.model_id = r.model_id
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      WHERE ms.line_id = $1
      ORDER BY mm.model_code ASC
      `,
      [lineId]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
  
    return res.status(500).json({
      message: "Error fetching models by line",
      error: error.message,
    });
  }
};

/* ===============================
   OLD API: GET MODEL-WISE BYPASS DATA
   Kept for compatibility
================================ */
exports.getBypassRouteStepsByModel = async (req, res) => {
  try {
    const { line_id, model_code } = req.query;

    if (!line_id || !model_code) {
      return res.status(400).json({
        message: "line_id and model_code are required",
      });
    }

    const result = await db.query(
      `
      SELECT
        rs.route_step_id,
        rs.route_id,
        rs.seq_no,
        rs.stage_id,
        rs.operation_id,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type,
        mo.operation_name,
        mm.model_code,
        mm.model_name
      FROM public.m_route_step rs
      INNER JOIN public.m_route r
        ON r.route_id = rs.route_id
      INNER JOIN public.m_model mm
        ON mm.model_id = r.model_id
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      LEFT JOIN public.m_operation mo
        ON mo.operation_id = rs.operation_id
      WHERE ms.line_id = $1
        AND mm.model_code = $2
      ORDER BY rs.seq_no ASC, ms.stage_no ASC
      `,
      [line_id, model_code]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
   
    return res.status(500).json({
      message: "Error fetching model-wise bypass data",
      error: error.message,
    });
  }
};

/* =========================================================
   NEW API: GET STAGES BY LINE FOR BYPASS MASTER

   Route:
   GET /api/route-steps/bypass/stages/by-line/:lineId

   Source of truth:
   public.m_route_step.allow_bypass

   Allowed stage types:
   TIGHTENING, PART_SCAN, OIL_FILL, LEAK_TEST

   Hidden:
   UNRESERVED and all other stage types
========================================================= */
exports.getBypassStagesByLine = async (req, res) => {
  try {
    const { lineId } = req.params;

    if (!lineId) {
      return res.status(400).json({
        success: false,
        message: "lineId is required",
      });
    }

    const result = await db.query(
      `
      SELECT
        ms.stage_id,
        ms.line_id,
        ml.line_name,
        ml.line_code,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type,

        COALESCE(
          BOOL_AND(COALESCE(rs.allow_bypass, false)),
          false
        ) AS allow_bypass,

        COUNT(DISTINCT rs.route_step_id) AS route_step_count,
        COUNT(DISTINCT mm.model_id) AS model_count,

        STRING_AGG(
          DISTINCT mo.operation_name,
          ', ' ORDER BY mo.operation_name
        ) AS operation_name,

        MIN(rs.seq_no) AS min_seq_no

      FROM public.m_stage ms

      INNER JOIN public.m_route_step rs
        ON rs.stage_id = ms.stage_id

      LEFT JOIN public.m_line ml
        ON ml.line_id = ms.line_id

      LEFT JOIN public.m_route r
        ON r.route_id = rs.route_id

      LEFT JOIN public.m_model mm
        ON mm.model_id = r.model_id

      LEFT JOIN public.m_operation mo
        ON mo.operation_id = rs.operation_id

      WHERE ms.line_id = $1
        AND COALESCE(ms.is_active, true) = true
        AND ms.stage_no IS NOT NULL
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )

      GROUP BY
        ms.stage_id,
        ms.line_id,
        ml.line_name,
        ml.line_code,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type

      ORDER BY
        ms.stage_no ASC
      `,
      [lineId]
    );

    return res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    
    return res.status(500).json({
      success: false,
      message: "Failed to fetch bypass stages by line",
      error: error.message,
    });
  }
};

/* =========================================================
   NEW API: UPDATE STAGE BYPASS FOR ALL MODELS

   Route:
   PUT /api/route-steps/bypass/stage/:stageId

   Payload:
   {
     line_id,
     allow_bypass,
     reason,
     engine_no,
     bypassed_by,
     bypassed_by_name
   }

   This will:
   1. Update public.m_route_step.allow_bypass for same stage_id
      across all models/routes.
   2. Insert only 1 stage-level bypass log.
   3. Publish MQTT ST{stageNo}_StageBypass = 1/0.
========================================================= */
exports.updateStageBypassForAllModels = async (req, res) => {
  const client = await db.connect();

  try {
    const { stageId } = req.params;
    const {
      line_id,
      allow_bypass,
      reason,
      engine_no,
      bypassed_by,
      bypassed_by_name,
    } = req.body;

    if (!stageId) {
      return res.status(400).json({
        success: false,
        message: "stageId is required",
      });
    }

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    if (typeof allow_bypass === "undefined") {
      return res.status(400).json({
        success: false,
        message: "allow_bypass is required",
      });
    }

    const normalizedAllowBypass = normalizeBoolean(allow_bypass);

    if (normalizedAllowBypass && (!reason || !String(reason).trim())) {
      return res.status(400).json({
        success: false,
        message: "Bypass reason is required",
      });
    }

    await client.query("BEGIN");

    /* -------------------------------
       Validate stage for selected line
       Only allowed stage types can be updated
    -------------------------------- */
    const stageResult = await client.query(
      `
      SELECT
        ms.stage_id,
        ms.line_id,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type,
        ml.line_name,
        ml.line_code
      FROM public.m_stage ms
      LEFT JOIN public.m_line ml
        ON ml.line_id = ms.line_id
      WHERE ms.stage_id = $1
        AND ms.line_id = $2
        AND COALESCE(ms.is_active, true) = true
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )
      LIMIT 1
      `,
      [stageId, line_id]
    );

    if (stageResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message:
          "Stage not found for selected line or stage type is not allowed for bypass",
      });
    }

    const stage = stageResult.rows[0];

    if (!stage.stage_no) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        success: false,
        message: "Selected stage has no stage_no",
      });
    }

    /* -------------------------------
       Get all route steps for this stage
       across all models/routes
    -------------------------------- */
    const affectedRouteStepsResult = await client.query(
      `
      SELECT
        rs.route_step_id,
        rs.route_id,
        rs.seq_no,
        rs.stage_id,
        rs.operation_id,
        mo.operation_name,
        mm.model_code,
        mm.model_name
      FROM public.m_route_step rs
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      INNER JOIN public.m_route r
        ON r.route_id = rs.route_id
      LEFT JOIN public.m_model mm
        ON mm.model_id = r.model_id
      LEFT JOIN public.m_operation mo
        ON mo.operation_id = rs.operation_id
      WHERE rs.stage_id = $1
        AND ms.line_id = $2
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )
      ORDER BY rs.seq_no ASC
      `,
      [stageId, line_id]
    );

    if (affectedRouteStepsResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "No route steps found for this stage",
      });
    }

    const affectedRouteSteps = affectedRouteStepsResult.rows;

    /* -------------------------------
       Update all route steps for this stage
    -------------------------------- */
    const updateRouteStepsResult = await client.query(
      `
      UPDATE public.m_route_step rs
      SET allow_bypass = $1
      FROM public.m_stage ms
      WHERE rs.stage_id = ms.stage_id
        AND rs.stage_id = $2
        AND ms.line_id = $3
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )
      RETURNING
        rs.route_step_id,
        rs.route_id,
        rs.stage_id,
        rs.operation_id,
        rs.allow_bypass
      `,
      [normalizedAllowBypass, stageId, line_id]
    );

    /* -------------------------------
       Insert only 1 stage-level log
       Not one log per model.
    -------------------------------- */
    const representativeRouteStep = affectedRouteSteps[0];

    const operationName =
      [
        ...new Set(
          affectedRouteSteps.map((x) => x.operation_name).filter(Boolean)
        ),
      ].join(", ") || null;

    const logResult = await client.query(
      `
      INSERT INTO public.stage_bypass_logs
      (
        route_step_id,
        line_id,
        model_code,
        stage_no,
        stage_code,
        stage_name,
        operation_name,
        allow_bypass,
        reason,
        engine_no,
        bypassed_by,
        bypassed_by_name,
        bypassed_at
      )
      VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
      RETURNING *
      `,
      [
        representativeRouteStep.route_step_id,
        stage.line_id,
        null,
        stage.stage_no || null,
        stage.stage_code || null,
        stage.stage_name || null,
        operationName,
        normalizedAllowBypass,
        normalizedAllowBypass
          ? String(reason || "").trim()
          : String(reason || "Bypass disabled").trim(),
        engine_no || null,
        bypassed_by || null,
        bypassed_by_name || null,
      ]
    );

    await client.query("COMMIT");

    /* -------------------------------
       MQTT publish after DB commit
    -------------------------------- */
    let mqttResponse = {
      success: false,
      topic: getBypassTopic(stage.stage_no),
      payload: getBypassPayload(normalizedAllowBypass),
      message: "MQTT publish not attempted",
    };

    try {
      const mqttResult = await publishBypassStatus(
        stage.stage_no,
        normalizedAllowBypass
      );

      mqttResponse = {
        success: true,
        topic: mqttResult.topic,
        payload: mqttResult.payload,
      };
    } catch (mqttError) {
      
      mqttResponse = {
        success: false,
        topic: getBypassTopic(stage.stage_no),
        payload: getBypassPayload(normalizedAllowBypass),
        message: "DB updated, but MQTT publish failed",
        error: mqttError.message,
      };
    }

    return res.status(200).json({
      success: true,
      message: normalizedAllowBypass
        ? "Stage bypass enabled for all models"
        : "Stage interlock enabled for all models",
      stage: {
        stage_id: stage.stage_id,
        line_id: stage.line_id,
        line_name: stage.line_name,
        line_code: stage.line_code,
        stage_no: stage.stage_no,
        stage_code: stage.stage_code,
        stage_name: stage.stage_name,
        stage_type: stage.stage_type,
        allow_bypass: normalizedAllowBypass,
      },
      updatedCount: updateRouteStepsResult.rows.length,
      logCount: 1,
      log: logResult.rows[0],
      mqtt: mqttResponse,
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
     
    }

   

    return res.status(500).json({
      success: false,
      message: "Failed to update stage bypass",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* =========================================================
   NEW API: BULK UPDATE ALL ALLOWED STAGES OF LINE

   Route:
   PUT /api/route-steps/bypass/stages/bulk/update

   Payload:
   {
     line_id,
     allow_bypass,
     reason,
     engine_no,
     bypassed_by,
     bypassed_by_name
   }

   This inserts only 1 log per stage.

   Allowed stage types:
   TIGHTENING, PART_SCAN, OIL_FILL, LEAK_TEST
========================================================= */
exports.bulkUpdateStageBypassByLine = async (req, res) => {
  const client = await db.connect();

  try {
    const {
      line_id,
      allow_bypass,
      reason,
      engine_no,
      bypassed_by,
      bypassed_by_name,
    } = req.body;

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    if (typeof allow_bypass === "undefined") {
      return res.status(400).json({
        success: false,
        message: "allow_bypass is required",
      });
    }

    const normalizedAllowBypass = normalizeBoolean(allow_bypass);

    if (normalizedAllowBypass && (!reason || !String(reason).trim())) {
      return res.status(400).json({
        success: false,
        message: "Bulk bypass reason is required",
      });
    }

    await client.query("BEGIN");

    const stagesResult = await client.query(
      `
      SELECT DISTINCT
        ms.stage_id,
        ms.line_id,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type
      FROM public.m_stage ms
      INNER JOIN public.m_route_step rs
        ON rs.stage_id = ms.stage_id
      WHERE ms.line_id = $1
        AND COALESCE(ms.is_active, true) = true
        AND ms.stage_no IS NOT NULL
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )
      ORDER BY ms.stage_no ASC
      `,
      [line_id]
    );

    if (stagesResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "No allowed active stages found for selected line",
      });
    }

    const stageIds = stagesResult.rows.map((x) => x.stage_id);

    const affectedRouteStepsResult = await client.query(
      `
      SELECT
        rs.route_step_id,
        rs.route_id,
        rs.seq_no,
        rs.stage_id,
        rs.operation_id,
        ms.stage_no,
        ms.stage_code,
        ms.stage_name,
        ms.stage_type,
        mo.operation_name,
        mm.model_code,
        mm.model_name
      FROM public.m_route_step rs
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      INNER JOIN public.m_route r
        ON r.route_id = rs.route_id
      LEFT JOIN public.m_model mm
        ON mm.model_id = r.model_id
      LEFT JOIN public.m_operation mo
        ON mo.operation_id = rs.operation_id
      WHERE rs.stage_id = ANY($1::uuid[])
        AND UPPER(TRIM(COALESCE(ms.stage_type, ''))) IN
        (
          'TIGHTENING',
          'PART_SCAN',
          'OIL_FILL',
          'LEAK_TEST'
        )
      ORDER BY ms.stage_no ASC, rs.seq_no ASC
      `,
      [stageIds]
    );

    const updateRouteStepsResult = await client.query(
      `
      UPDATE public.m_route_step
      SET allow_bypass = $1
      WHERE stage_id = ANY($2::uuid[])
      RETURNING route_step_id, stage_id, allow_bypass
      `,
      [normalizedAllowBypass, stageIds]
    );

    /* -------------------------------
       Insert only 1 log per stage
    -------------------------------- */
    const insertedLogs = [];
    const groupedByStage = new Map();

    for (const row of affectedRouteStepsResult.rows) {
      if (!groupedByStage.has(row.stage_id)) {
        groupedByStage.set(row.stage_id, []);
      }

      groupedByStage.get(row.stage_id).push(row);
    }

    for (const stage of stagesResult.rows) {
      const rowsForStage = groupedByStage.get(stage.stage_id) || [];

      if (rowsForStage.length === 0) continue;

      const representativeRouteStep = rowsForStage[0];

      const operationName =
        [
          ...new Set(rowsForStage.map((x) => x.operation_name).filter(Boolean)),
        ].join(", ") || null;

      const logResult = await client.query(
        `
        INSERT INTO public.stage_bypass_logs
        (
          route_step_id,
          line_id,
          model_code,
          stage_no,
          stage_code,
          stage_name,
          operation_name,
          allow_bypass,
          reason,
          engine_no,
          bypassed_by,
          bypassed_by_name,
          bypassed_at
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
        RETURNING *
        `,
        [
          representativeRouteStep.route_step_id,
          line_id,
          null,
          stage.stage_no || null,
          stage.stage_code || null,
          stage.stage_name || null,
          operationName,
          normalizedAllowBypass,
          normalizedAllowBypass
            ? String(reason || "").trim()
            : String(reason || "Bulk bypass disabled").trim(),
          engine_no || null,
          bypassed_by || null,
          bypassed_by_name || null,
        ]
      );

      insertedLogs.push(logResult.rows[0]);
    }

    await client.query("COMMIT");

    const mqttResults = [];
    const mqttErrors = [];

    for (const stage of stagesResult.rows) {
      try {
        const mqttResult = await publishBypassStatus(
          stage.stage_no,
          normalizedAllowBypass
        );

        mqttResults.push({
          stage_id: stage.stage_id,
          stage_no: stage.stage_no,
          topic: mqttResult.topic,
          payload: mqttResult.payload,
          success: true,
        });
      } catch (mqttError) {
       

        mqttErrors.push({
          stage_id: stage.stage_id,
          stage_no: stage.stage_no,
          success: false,
          error: mqttError.message,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: normalizedAllowBypass
        ? "All allowed line stages bypass enabled"
        : "All allowed line stages interlock enabled",
      updatedCount: updateRouteStepsResult.rows.length,
      logCount: insertedLogs.length,
      stageCount: stagesResult.rows.length,
      mqtt: {
        successCount: mqttResults.length,
        failedCount: mqttErrors.length,
        published: mqttResults,
        failed: mqttErrors,
      },
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
  
    }

   

    return res.status(500).json({
      success: false,
      message: "Failed to bulk update stage bypass",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* ===============================
   CREATE ROUTE STEP
================================ */
exports.createRouteStep = async (req, res) => {
  try {
    const {
      route_id,
      seq_no,
      stage_id,
      operation_id,
      mandatory,
      allow_bypass,
      allow_repeat,
      max_retries,
    } = req.body;

    const routeCheck = await db.query(
      `SELECT route_id FROM public.m_route WHERE route_id = $1`,
      [route_id]
    );

    if (routeCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid route_id (Route does not exist)" });
    }

    const stageCheck = await db.query(
      `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
      [stage_id]
    );

    if (stageCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid stage_id (Stage does not exist)" });
    }

    const stageNo = stageCheck.rows[0].stage_no;

    const operationCheck = await db.query(
      `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
      [operation_id]
    );

    if (operationCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid operation_id (Operation does not exist)" });
    }

    const result = await db.query(
      `
      INSERT INTO public.m_route_step
      (
        route_id,
        seq_no,
        stage_id,
        operation_id,
        mandatory,
        allow_bypass,
        allow_repeat,
        max_retries
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
      `,
      [
        route_id,
        seq_no,
        stage_id,
        operation_id,
        typeof mandatory === "undefined" ? true : mandatory,
        normalizeBoolean(allow_bypass),
        typeof allow_repeat === "undefined" ? false : allow_repeat,
        typeof max_retries === "undefined" ? 0 : max_retries,
      ]
    );

    const createdRow = result.rows[0];

    try {
      const mqttResult = await publishBypassStatus(
        stageNo,
        createdRow.allow_bypass
      );

      return res.status(201).json({
        ...createdRow,
        mqtt: {
          success: true,
          topic: mqttResult.topic,
          payload: mqttResult.payload,
        },
      });
    } catch (mqttError) {
      

      return res.status(201).json({
        ...createdRow,
        mqtt: {
          success: false,
          message: "Route step created in DB, but MQTT publish failed",
          error: mqttError.message,
        },
      });
    }
  } catch (error) {


    if (error.code === "23505") {
      return res.status(400).json({
        message:
          "Duplicate route step: seq_no or stage/operation already exists for this route",
      });
    }

    return res.status(500).json({
      message: "Error creating route step",
      error: error.message,
    });
  }
};

/* ===============================
   UPDATE ROUTE STEP
================================ */
exports.updateRouteStep = async (req, res) => {
  try {
    const { route_step_id } = req.params;
    const {
      route_id,
      seq_no,
      stage_id,
      operation_id,
      mandatory,
      allow_bypass,
      allow_repeat,
      max_retries,
    } = req.body;

    const routeCheck = await db.query(
      `SELECT route_id FROM public.m_route WHERE route_id = $1`,
      [route_id]
    );

    if (routeCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid route_id (Route does not exist)" });
    }

    const stageCheck = await db.query(
      `SELECT stage_id, stage_no FROM public.m_stage WHERE stage_id = $1`,
      [stage_id]
    );

    if (stageCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid stage_id (Stage does not exist)" });
    }

    const stageNo = stageCheck.rows[0].stage_no;

    const operationCheck = await db.query(
      `SELECT operation_id FROM public.m_operation WHERE operation_id = $1`,
      [operation_id]
    );

    if (operationCheck.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Invalid operation_id (Operation does not exist)" });
    }

    const result = await db.query(
      `
      UPDATE public.m_route_step
      SET route_id = $1,
          seq_no = $2,
          stage_id = $3,
          operation_id = $4,
          mandatory = $5,
          allow_bypass = $6,
          allow_repeat = $7,
          max_retries = $8
      WHERE route_step_id = $9
      RETURNING *
      `,
      [
        route_id,
        seq_no,
        stage_id,
        operation_id,
        typeof mandatory === "undefined" ? true : mandatory,
        normalizeBoolean(allow_bypass),
        typeof allow_repeat === "undefined" ? false : allow_repeat,
        typeof max_retries === "undefined" ? 0 : max_retries,
        route_step_id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route step not found" });
    }

    const updatedRow = result.rows[0];

    try {
      const mqttResult = await publishBypassStatus(
        stageNo,
        updatedRow.allow_bypass
      );

      return res.status(200).json({
        ...updatedRow,
        mqtt: {
          success: true,
          topic: mqttResult.topic,
          payload: mqttResult.payload,
        },
      });
    } catch (mqttError) {
     
      return res.status(200).json({
        ...updatedRow,
        mqtt: {
          success: false,
          message: "Route step updated in DB, but MQTT publish failed",
          error: mqttError.message,
        },
      });
    }
  } catch (error) {
   

    if (error.code === "23505") {
      return res.status(400).json({
        message:
          "Duplicate route step: seq_no or stage/operation already exists for this route",
      });
    }

    return res.status(500).json({
      message: "Error updating route step",
      error: error.message,
    });
  }
};

/* ===============================
   OLD API: UPDATE SINGLE ROUTE STEP BYPASS ONLY
   Kept for compatibility
================================ */
exports.updateRouteStepBypass = async (req, res) => {
  try {
    const { routeStepId } = req.params;
    const { allow_bypass } = req.body;

    if (typeof allow_bypass === "undefined") {
      return res.status(400).json({
        message: "allow_bypass is required",
      });
    }

    const result = await db.query(
      `
      UPDATE public.m_route_step rs
      SET allow_bypass = $1
      WHERE rs.route_step_id = $2
      RETURNING rs.*
      `,
      [normalizeBoolean(allow_bypass), routeStepId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route step not found" });
    }

    const updatedRow = result.rows[0];

    const stageResult = await db.query(
      `
      SELECT
        ms.stage_no
      FROM public.m_route_step rs
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      WHERE rs.route_step_id = $1
      `,
      [routeStepId]
    );

    if (stageResult.rows.length === 0) {
      return res.status(404).json({
        message: "Stage not found for this route step",
      });
    }

    const stageNo = stageResult.rows[0].stage_no;

    try {
      const mqttResult = await publishBypassStatus(
        stageNo,
        normalizeBoolean(allow_bypass)
      );

      return res.status(200).json({
        ...updatedRow,
        mqtt: {
          success: true,
          topic: mqttResult.topic,
          payload: mqttResult.payload,
        },
      });
    } catch (mqttError) {
      

      return res.status(200).json({
        ...updatedRow,
        mqtt: {
          success: false,
          message: "Bypass updated in DB, but MQTT publish failed",
          error: mqttError.message,
        },
      });
    }
  } catch (error) {
  
    return res.status(500).json({
      message: "Error updating route step bypass",
      error: error.message,
    });
  }
};

/* ===============================
   OLD API: BULK UPDATE MODEL-WISE BYPASS
   Kept for compatibility
================================ */
exports.bulkUpdateRouteStepBypass = async (req, res) => {
  const client = await db.connect();

  try {
    const { line_id, model_code, allow_bypass } = req.body;

    if (!line_id || !model_code || typeof allow_bypass === "undefined") {
      return res.status(400).json({
        message: "line_id, model_code and allow_bypass are required",
      });
    }

    const normalizedAllowBypass = normalizeBoolean(allow_bypass);

    await client.query("BEGIN");

    const routeStepsResult = await client.query(
      `
      SELECT
        rs.route_step_id,
        rs.allow_bypass,
        ms.stage_no
      FROM public.m_route_step rs
      INNER JOIN public.m_route r
        ON r.route_id = rs.route_id
      INNER JOIN public.m_model mm
        ON mm.model_id = r.model_id
      INNER JOIN public.m_stage ms
        ON ms.stage_id = rs.stage_id
      WHERE ms.line_id = $1
        AND mm.model_code = $2
      ORDER BY rs.seq_no ASC, ms.stage_no ASC
      `,
      [line_id, model_code]
    );

    if (routeStepsResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "No route steps found for selected model and line",
      });
    }

    const updateResult = await client.query(
      `
      UPDATE public.m_route_step rs
      SET allow_bypass = $1
      WHERE rs.route_step_id IN (
        SELECT rs2.route_step_id
        FROM public.m_route_step rs2
        INNER JOIN public.m_route r
          ON r.route_id = rs2.route_id
        INNER JOIN public.m_model mm
          ON mm.model_id = r.model_id
        INNER JOIN public.m_stage ms
          ON ms.stage_id = rs2.stage_id
        WHERE ms.line_id = $2
          AND mm.model_code = $3
      )
      RETURNING rs.route_step_id, rs.allow_bypass
      `,
      [normalizedAllowBypass, line_id, model_code]
    );

    await client.query("COMMIT");

    const mqttResults = [];
    const mqttErrors = [];

    for (const row of routeStepsResult.rows) {
      try {
        const mqttResult = await publishBypassStatus(
          row.stage_no,
          normalizedAllowBypass
        );

        mqttResults.push({
          route_step_id: row.route_step_id,
          stage_no: row.stage_no,
          topic: mqttResult.topic,
          payload: mqttResult.payload,
          success: true,
        });
      } catch (mqttError) {
        

        mqttErrors.push({
          route_step_id: row.route_step_id,
          stage_no: row.stage_no,
          success: false,
          error: mqttError.message,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Bulk route step bypass updated",
      updatedCount: updateResult.rows.length,
      mqtt: {
        successCount: mqttResults.length,
        failedCount: mqttErrors.length,
        published: mqttResults,
        failed: mqttErrors,
      },
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
     
    }

   

    return res.status(500).json({
      message: "Error bulk updating route step bypass",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* ===============================
   DELETE ROUTE STEP
================================ */
exports.deleteRouteStep = async (req, res) => {
  try {
    const { route_step_id } = req.params;

    const result = await db.query(
      `
      DELETE FROM public.m_route_step
      WHERE route_step_id = $1
      RETURNING *
      `,
      [route_step_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Route step not found" });
    }

    return res.status(200).json({
      message: "Route step deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {

    return res.status(500).json({
      message: "Error deleting route step",
      error: error.message,
    });
  }
};