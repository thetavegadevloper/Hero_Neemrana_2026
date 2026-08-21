
// const db = require("../db");
// const fs = require("fs");
// const path = require("path");
// const multer = require("multer");
// const mqtt = require("mqtt");
// const {
//   deleteMemoryBypassPlansByEngineNo,
//   createMemoryBypassPlanInternal,
// } = require("./engineStageBypassController");

// const mqttClient = mqtt.connect("mqtt://localhost:1883");

// mqttClient.on("connect", () => {
  
// });

// mqttClient.on("error", (err) => {
  
// });
// /* ===============================
//    MQTT HELPERS
// ================================ */
// function safeJson(value, fallback = {}) {
//   if (!value) return fallback;

//   if (typeof value === "string") {
//     try {
//       return JSON.parse(value);
//     } catch {
//       return fallback;
//     }
//   }

//   return value;
// }

// function getPayloadStages(stagePayload) {
//   const payload = safeJson(stagePayload, {});

//   if (Array.isArray(payload)) return payload;
//   if (Array.isArray(payload.stages)) return payload.stages;
//   if (Array.isArray(payload.selected_stages)) return payload.selected_stages;
//   if (Array.isArray(payload.selectedStages)) return payload.selectedStages;

//   return [];
// }

// function getSelectedStageIds(stagePayload) {
//   return getPayloadStages(stagePayload)
//     .map(
//       (stage) =>
//         stage.stage_id ||
//         stage.stageId ||
//         stage.id
//     )
//     .filter(Boolean);
// }

// function cleanStageCode(stageCode) {
//   if (!stageCode) return null;
//   return String(stageCode).trim().replace(/^ST/i, "");
// }

// function publishInlineReworkEnable(stagePayload) {
//   const stages = getPayloadStages(stagePayload);

//   stages.forEach((stage) => {
//     const rawStageCode =
//       stage.stage_code ||
//       stage.stageCode ||
//       stage.stage_no ||
//       stage.stageNo ||
//       stage.code;

//     const stageCode = cleanStageCode(rawStageCode);
//     if (!stageCode) return;

//     const topic = `ST${stageCode}_EnableRework`;

//     mqttClient.publish(topic, "1", { qos: 1, retain: false }, (err) => {
//       if (err) {
       
//       } else {
     
//       }
//     });
//   });
// }

// /* ===============================
//    ENSURE UPLOAD FOLDER EXISTS
// ================================ */
// const uploadDir = path.join(__dirname, "..", "uploads");

// if (!fs.existsSync(uploadDir)) {
//   fs.mkdirSync(uploadDir, { recursive: true });
// }

// /* ===============================
//    MULTER CONFIG FOR ASSETS IMAGE
// ================================ */
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadDir);
//   },
//   filename: function (req, file, cb) {
//     const ext = path.extname(file.originalname);
//     const uniqueName = `rework_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
//     cb(null, uniqueName);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (file.mimetype && file.mimetype.startsWith("image/")) {
//     cb(null, true);
//   } else {
//     cb(new Error("Only image files are allowed"), false);
//   }
// };

// exports.uploadAsset = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 5 * 1024 * 1024 },
// }).single("assets");

// /* ===============================
//    GET ALL REWORK RECORDS
// ================================ */
// exports.getAllReworks = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT rework_id,
//              engine_no,
//              engine_sku,
//              engine_model,
//              remarks,
//              stage_code,
//              route_step_id,
//              rework_datetime,
//              rework_type,
//              assets,
//              stage_payload,
//              status,
//              completed_at,
//       FROM public.t_stage_rework
//       ORDER BY rework_datetime DESC
//     `);

//     res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
  
//     res.status(500).json({
//       success: false,
//       message: "Error fetching rework records",
//     });
//   }
// };

// /* ===============================
//    GET REWORK BY ID
// ================================ */
// exports.getReworkById = async (req, res) => {
//   try {
//     const { rework_id } = req.params;

//     const result = await db.query(
//       `
//       SELECT rework_id,
//              engine_no,
//              engine_sku,
//              engine_model,
//              remarks,
//              stage_code,
//              route_step_id,
//              rework_datetime,
//              rework_type,
//              assets,
//              stage_payload,
//              status,
//              completed_at
//       FROM public.t_stage_rework
//       WHERE rework_id = $1
//       `,
//       [rework_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Rework record not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
    
//     res.status(500).json({
//       success: false,
//       message: "Error fetching rework record",
//     });
//   }
// };

// /* ===============================
//    GET REWORK BY ENGINE NO
// ================================ */
// exports.getReworksByEngineNo = async (req, res) => {
//   try {
//     const { engine_no } = req.params;

//     const result = await db.query(
//       `
//       SELECT rework_id,
//              engine_no,
//              engine_sku,
//              engine_model,
//              remarks,
//              stage_code,
//              route_step_id,
//              rework_datetime,
//              rework_type,
//              assets,
//              stage_payload,
//              status,
//              completed_at
//       FROM public.t_stage_rework
//       WHERE engine_no = $1
//       ORDER BY rework_datetime DESC
//       `,
//       [engine_no]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No rework records found for this engine_no",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
    
//     res.status(500).json({
//       success: false,
//       message: "Error fetching rework records by engine_no",
//     });
//   }
// };


// exports.createRework = async (req, res) => {
//   const requestId = `REWORK-${Date.now()}-${Math.floor(
//     Math.random() * 1000
//   )}`;

//   const startedAt = Date.now();

//   const log = (message, details) => {
//     if (details === undefined) {
      
//     } else {
      
//     }
//   };

//   const logError = (message, error, extra = {}) => {
   
//   };

//   try {
//     log("========================================");

//     log("[CREATE-REWORK] Request received", {
//       time: new Date().toISOString(),
//       method: req.method,
//       url: req.originalUrl,
//       contentType: req.headers["content-type"],
//       body: req.body,
//       file: req.file
//         ? {
//             filename: req.file.filename,
//             originalname: req.file.originalname,
//             mimetype: req.file.mimetype,
//             size: req.file.size,
//           }
//         : null,
//       authenticatedUser:
//         req.user ||
//         req.userData ||
//         req.authUser ||
//         null,
//     });

//     const {
//       engine_no,
//       engine_sku,
//       engine_model,
//       remarks,
//       stage_code,
//       rework_datetime,
//       rework_type,
//       stage_payload,
//     } = req.body || {};

//     /*
//      * 1. Validate required values
//      */
//     const missingFields = [];

//     if (!engine_no) missingFields.push("engine_no");
//     if (!engine_sku) missingFields.push("engine_sku");
//     if (!stage_code) missingFields.push("stage_code");
//     if (!rework_type) missingFields.push("rework_type");

//     if (missingFields.length > 0) {
//       log("[CREATE-REWORK] Validation failed", {
//         missingFields,
//       });

//       return res.status(400).json({
//         success: false,
//         message:
//           "engine_no, engine_sku, stage_code and rework_type are required",
//         missing_fields: missingFields,
//         request_id: requestId,
//       });
//     }

//     /*
//      * 2. Normalize incoming values
//      */
//     const selectedEngineNo = String(engine_no).trim();
//     const selectedModelCode = String(engine_sku).trim();

//     const selectedStageCode = String(stage_code).trim();

//     const selectedStageNo = Number(
//       selectedStageCode.replace(/^ST/i, "")
//     );

//     const normalizedReworkType = String(rework_type)
//       .trim()
//       .toUpperCase();

//     const payloadToSave = safeJson(stage_payload, {});

//     if (
//       !Number.isInteger(selectedStageNo) ||
//       selectedStageNo <= 0
//     ) {
//       log("[CREATE-REWORK] Invalid stage number", {
//         receivedStageCode: selectedStageCode,
//         parsedStageNo: selectedStageNo,
//       });

//       return res.status(400).json({
//         success: false,
//         message: "Invalid stage_code received",
//         received: {
//           stage_code: selectedStageCode,
//         },
//         request_id: requestId,
//       });
//     }

//     log("[CREATE-REWORK] Normalized request", {
//       selectedEngineNo,
//       selectedModelCode,
//       selectedStageCode,
//       selectedStageNo,
//       normalizedReworkType,
//       payloadToSave,
//     });

//     /*
//      * 3. Log PostgreSQL pool status
//      */
//     log("[CREATE-REWORK] DB pool state", {
//       totalCount:
//         typeof db.totalCount === "number"
//           ? db.totalCount
//           : "not-available",
//       idleCount:
//         typeof db.idleCount === "number"
//           ? db.idleCount
//           : "not-available",
//       waitingCount:
//         typeof db.waitingCount === "number"
//           ? db.waitingCount
//           : "not-available",
//     });


//     /*
//      * 4. Route-step lookup
//      *
//      * Android sends values such as:
//      * model: RAAB BASE
//      * stage_code: 91
//      *
//      * Therefore, match directly using model_code/model_name
//      * and numeric stage_no.
//      */
//     const routeStepQueryStartedAt = Date.now();

//     log("[CREATE-REWORK] Searching route step", {
//       modelCode: selectedModelCode,
//       stageNo: selectedStageNo,
//     });

//     const routeStepResult = await db.query({
//   text: `
//     SELECT
//       rs.route_step_id,
//       rs.route_id,
//       rs.seq_no,
//       rs.stage_id,
//       rs.operation_id,
//       s.stage_no,
//       s.stage_code,
//       s.stage_name,
//       m.model_code,
//       m.model_name
//     FROM public.m_route_step rs
//     INNER JOIN public.m_route r
//       ON r.route_id = rs.route_id
//     INNER JOIN public.m_model m
//       ON m.model_id = r.model_id
//     INNER JOIN public.m_stage s
//       ON s.stage_id = rs.stage_id
//     WHERE
//       (
//         TRIM(UPPER(m.model_code)) =
//           TRIM(UPPER($1))
//         OR
//         TRIM(UPPER(m.model_name)) =
//           TRIM(UPPER($1))
//       )
//       AND s.stage_no = $2
//     ORDER BY rs.seq_no ASC
//     LIMIT 1
//   `,
//   values: [
//     selectedModelCode,
//     selectedStageNo,
//   ],
//   query_timeout: 10000,
// });

//     log("[CREATE-REWORK] Route-step query completed", {
//       durationMs:
//         Date.now() - routeStepQueryStartedAt,
//       rowCount: routeStepResult.rowCount,
//       row: routeStepResult.rows[0] || null,
//     });

//     if (
//       !routeStepResult.rows ||
//       routeStepResult.rows.length === 0
//     ) {
//       log("[CREATE-REWORK] Route step not found", {
//         selectedModelCode,
//         selectedStageNo,
//       });

//       return res.status(404).json({
//         success: false,
//         message:
//           "Route step not found for selected model and stage",
//         received: {
//           engine_sku: selectedModelCode,
//           stage_code: selectedStageCode,
//           stage_no: selectedStageNo,
//         },
//         request_id: requestId,
//       });
//     }

//     const routeStep = routeStepResult.rows[0];

//     /*
//      * 5. Insert into t_stage_rework
//      */
//     const assetsPath = req.file
//       ? `/uploads/${req.file.filename}`
//       : null;

//     const insertValues = [
//       selectedEngineNo,
//       selectedModelCode,
//       engine_model ||
//         routeStep.model_name ||
//         selectedModelCode,
//       remarks || null,

//       // Save a consistent stage code.
//       routeStep.stage_code ||
//         `ST${selectedStageNo}`,

//       routeStep.route_step_id,
//       rework_datetime || null,
//       normalizedReworkType,
//       assetsPath,
//       JSON.stringify(payloadToSave),
//     ];

//     log("[CREATE-REWORK] Starting database insert", {
//       engineNo: insertValues[0],
//       engineSku: insertValues[1],
//       engineModel: insertValues[2],
//       remarks: insertValues[3],
//       stageCode: insertValues[4],
//       routeStepId: insertValues[5],
//       reworkDatetime: insertValues[6],
//       reworkType: insertValues[7],
//       assetsPath: insertValues[8],
//       stagePayload: payloadToSave,
//     });

//     const insertStartedAt = Date.now();

//     const result = await db.query(
//       `
//       INSERT INTO public.t_stage_rework
//       (
//         engine_no,
//         engine_sku,
//         engine_model,
//         remarks,
//         stage_code,
//         route_step_id,
//         rework_datetime,
//         rework_type,
//         assets,
//         stage_payload,
//         status
//       )
//       VALUES
//       (
//         $1,
//         $2,
//         $3,
//         $4,
//         $5,
//         $6,
//         COALESCE(
//           $7::timestamptz,
//           NOW()
//         ),
//         $8,
//         $9,
//         $10::jsonb,
//         'PENDING'
//       )
//       RETURNING
//         rework_id,
//         engine_no,
//         engine_sku,
//         engine_model,
//         remarks,
//         stage_code,
//         route_step_id,
//         rework_datetime,
//         rework_type,
//         assets,
//         stage_payload,
//         status,
//         completed_at
//       `,
//       insertValues
//     );

//     log("[CREATE-REWORK] Insert query completed", {
//       durationMs:
//         Date.now() - insertStartedAt,
//       rowCount: result.rowCount,
//       savedRow: result.rows[0] || null,
//     });

//     if (
//       !result.rows ||
//       result.rows.length === 0
//     ) {
//       throw new Error(
//         "Insert completed without returning the saved rework record"
//       );
//     }

//     const savedRework = result.rows[0];

//     /*
//      * 6. INLINE processing
//      *
//      * The DB record is already saved.
//      * MQTT failure is returned as a warning only.
//      */
//     if (normalizedReworkType === "INLINE") {
//       log(
//         "[CREATE-REWORK][INLINE] Starting inline publish",
//         {
//           reworkId: savedRework.rework_id,
//           engineNo: selectedEngineNo,
//           stageCode: routeStep.stage_code,
//           payload: payloadToSave,
//         }
//       );

//       try {
//         const inlinePublishResult =
//           await Promise.resolve(
//             publishInlineReworkEnable(
//               payloadToSave
//             )
//           );

//         savedRework.inline_publish_success =
//           true;

//         log(
//           "[CREATE-REWORK][INLINE] Publish completed",
//           {
//             result:
//               inlinePublishResult ?? null,
//           }
//         );
//       } catch (publishError) {
//         savedRework.inline_publish_success =
//           false;

//         savedRework.inline_publish_warning =
//           publishError.message;

//         logError(
//           "[CREATE-REWORK][INLINE] Publish failed after DB save",
//           publishError,
//           {
//             reworkId:
//               savedRework.rework_id,
//           }
//         );
//       }
//     }

//     /*
//      * 7. MI rework processing
//      */
//     const isMiRework = [
//       "MI",
//       "MI_REWORK",
//       "MI STATION",
//       "MI_STATION",
//     ].includes(normalizedReworkType);

//     if (isMiRework) {
//       log(
//         "[CREATE-REWORK][MI] Starting memory bypass processing"
//       );

//       let selectedStageIds = [];

//       try {
//         selectedStageIds =
//           getSelectedStageIds(payloadToSave);

//         log(
//           "[CREATE-REWORK][MI] Selected stage IDs",
//           {
//             selectedStageIds,
//             payloadStages:
//               payloadToSave?.stages || [],
//           }
//         );
//       } catch (stageIdError) {
//         logError(
//           "[CREATE-REWORK][MI] Failed to read selected stage IDs",
//           stageIdError
//         );

//         savedRework.memory_bypass_success =
//           false;

//         savedRework.memory_bypass_warning =
//           stageIdError.message;
//       }

//       if (selectedStageIds.length === 0) {
//         /*
//          * Do not throw here because the DB record
//          * has already been saved.
//          */
//         savedRework.memory_bypass_success =
//           false;

//         savedRework.memory_bypass_warning =
//           "Rework saved, but selected stage IDs were not received for MI bypass.";

//         log(
//           "[CREATE-REWORK][MI] No stage IDs received",
//           {
//             payload: payloadToSave,
//           }
//         );
//       } else {
//         const identifierType = String(
//           payloadToSave.identifier_type ||
//             payloadToSave.identifierType ||
//             req.body.identifier_type ||
//             req.body.identifierType ||
//             "ENGINE"
//         )
//           .trim()
//           .toUpperCase();

//         const bypassUser =
//           req.user ||
//           req.userData ||
//           req.authUser ||
//           {};

//         const bypassedBy =
//           bypassUser.user_id ||
//           bypassUser.id ||
//           req.body.bypassed_by ||
//           req.body.user_id ||
//           null;

//         const bypassedByName =
//           bypassUser.full_name ||
//           bypassUser.fullName ||
//           bypassUser.username ||
//           bypassUser.name ||
//           req.body.bypassed_by_name ||
//           req.body.user_name ||
//           "Android User";

//         // const memoryPlanInput = {
//         //   identifier: selectedEngineNo,
//         //   identifierType,
//         //   selectedStageIds,
//         //   reason:
//         //     remarks ||
//         //     payloadToSave.reason ||
//         //     "MI rework bypass from Android scanner",
//         //   modelCode: selectedModelCode,
//         //   bypassedBy,
//         //   bypassedByName,
//         // };


//         const memoryPlanInput = {
//   identifier: selectedEngineNo,
//   identifierType,
//   selectedStageIds,

//   reason:
//     remarks ||
//     payloadToSave.reason ||
//     "MI rework bypass from Android scanner",

//   modelCode: selectedModelCode,

//   bypassedBy,
//   bypassedByName,

//   source: "ANDROID_HANDHELD",
//   bypassLogs: [],
// };

//         log(
//           "[CREATE-REWORK][MI] Creating memory bypass plan",
//           memoryPlanInput
//         );

//         try {
//           const memoryPlan =
//             await createMemoryBypassPlanInternal(
//               memoryPlanInput
//             );

//           savedRework.memory_bypass_plan =
//             memoryPlan;

//           savedRework.memory_bypass_success =
//             true;

//           log(
//             "[CREATE-REWORK][MI] Memory bypass plan created",
//             {
//               memoryPlan,
//             }
//           );
//         } catch (memoryPlanError) {
//           savedRework.memory_bypass_success =
//             false;

//           savedRework.memory_bypass_warning =
//             memoryPlanError.message;

//           logError(
//             "[CREATE-REWORK][MI] Memory bypass failed after DB save",
//             memoryPlanError,
//             {
//               reworkId:
//                 savedRework.rework_id,
//               memoryPlanInput,
//             }
//           );
//         }
//       }
//     }

//     /*
//      * 8. Return success
//      */
//     const durationMs =
//       Date.now() - startedAt;

//     log("[CREATE-REWORK] Success response", {
//       durationMs,
//       reworkId: savedRework.rework_id,
//       engineNo: savedRework.engine_no,
//       routeStepId:
//         savedRework.route_step_id,
//       reworkType:
//         savedRework.rework_type,
//       inlinePublishSuccess:
//         savedRework.inline_publish_success,
//       memoryBypassSuccess:
//         savedRework.memory_bypass_success,
//     });

//     log("========================================");

//     return res.status(201).json({
//       success: true,
//       message:
//         "Rework record created successfully",
//       request_id: requestId,
//       duration_ms: durationMs,
//       route_step: {
//         route_step_id:
//           routeStep.route_step_id,
//         route_id: routeStep.route_id,
//         stage_id: routeStep.stage_id,
//         operation_id:
//           routeStep.operation_id,
//         stage_no: routeStep.stage_no,
//         stage_code: routeStep.stage_code,
//         stage_name: routeStep.stage_name,
//         model_code: routeStep.model_code,
//         model_name: routeStep.model_name,
//       },
//       data: savedRework,
//     });
//   } catch (error) {
//     logError(
//       "[CREATE-REWORK] Controller failed",
//       error,
//       {
//         durationMs:
//           Date.now() - startedAt,
//         requestBody: req.body,
//         poolState: {
//           totalCount:
//             typeof db.totalCount === "number"
//               ? db.totalCount
//               : "not-available",
//           idleCount:
//             typeof db.idleCount === "number"
//               ? db.idleCount
//               : "not-available",
//           waitingCount:
//             typeof db.waitingCount === "number"
//               ? db.waitingCount
//               : "not-available",
//         },
//       }
//     );

//     log("========================================");

//     return res.status(500).json({
//       success: false,
//       message:
//         "Error creating rework record",
//       error: error.message,
//       code: error.code || null,
//       detail: error.detail || null,
//       constraint:
//         error.constraint || null,
//       request_id: requestId,
//       duration_ms:
//         Date.now() - startedAt,
//     });
//   }
// };

// /* ===============================
//    DELETE REWORK BY ID
// ================================ */
// exports.deleteReworkById = async (req, res) => {
//   try {
//     const { rework_id } = req.params;

//     if (!rework_id) {
//       return res.status(400).json({
//         success: false,
//         message: "rework_id is required",
//       });
//     }

//     /*
//       Step 1:
//       Check record exists before delete.
//       Need engine_no (to find linked memory bypass plans)
//       and assets path (to remove uploaded image).
//     */
//     const existingResult = await db.query(
//       `
//       SELECT rework_id, engine_no, assets
//       FROM public.t_stage_rework
//       WHERE rework_id = $1
//       `,
//       [rework_id]
//     );

//     if (existingResult.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Rework record not found",
//       });
//     }

//     const existingRecord = existingResult.rows[0];

//     /*
//       Step 2:
//       Delete any ACTIVE (not-yet-completed) in-memory bypass plan
//       linked to this engine_no. Completed plans are skipped and
//       kept as history. This cancels pending MQTT publishes and
//       restores stages to their normal allow_bypass state — so
//       nothing stays subscribed/bypassed.
//     */
//     const memoryBypassResult = await deleteMemoryBypassPlansByEngineNo(
//       existingRecord.engine_no
//     );

//     /*
//       Step 3:
//       Delete rework record from DB.
//     */
//     const deleteResult = await db.query(
//       `
//       DELETE FROM public.t_stage_rework
//       WHERE rework_id = $1
//       RETURNING rework_id
//       `,
//       [rework_id]
//     );

//     /*
//       Step 4:
//       Delete uploaded asset image if present.
//     */
//     if (existingRecord.assets) {
//       try {
//         const fileName = path.basename(existingRecord.assets);
//         const filePath = path.join(uploadDir, fileName);

//         if (fs.existsSync(filePath)) {
//           fs.unlinkSync(filePath);
//         }
//       } catch (fileError) {
//         console.error("Error deleting rework asset file:", fileError.message);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         "Rework record deleted successfully and related active memory bypass plans removed.",
//       deleted_rework_id: deleteResult.rows[0].rework_id,
//       deleted_memory_bypass_plan_count: memoryBypassResult.deleted.length,
//       deleted_memory_bypass_plans: memoryBypassResult.deleted,
//       skipped_completed_plan_count:
//         memoryBypassResult.skipped_completed.length,
//       skipped_completed_plans: memoryBypassResult.skipped_completed,
//     });
//   } catch (error) {
//     console.error("Error deleting rework record:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error deleting rework record",
//       error: error.message,
//     });
//   }
// };




const db = require("../db");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mqtt = require("mqtt");
const {
  deleteMemoryBypassPlansByEngineNo,
  createMemoryBypassPlanInternal,
} = require("./engineStageBypassController");

const mqttClient = mqtt.connect("mqtt://localhost:1883");

mqttClient.on("connect", () => {

});

mqttClient.on("error", (err) => {

});
/* ===============================
   MQTT HELPERS
================================ */
function safeJson(value, fallback = {}) {
  if (!value) return fallback;

  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  return value;
}

function getPayloadStages(stagePayload) {
  const payload = safeJson(stagePayload, {});

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.stages)) return payload.stages;
  if (Array.isArray(payload.selected_stages)) return payload.selected_stages;
  if (Array.isArray(payload.selectedStages)) return payload.selectedStages;

  return [];
}

function getSelectedStageIds(stagePayload) {
  return getPayloadStages(stagePayload)
    .map(
      (stage) =>
        stage.stage_id ||
        stage.stageId ||
        stage.id
    )
    .filter(Boolean);
}

function cleanStageCode(stageCode) {
  if (!stageCode) return null;
  return String(stageCode).trim().replace(/^ST/i, "");
}

function publishInlineReworkEnable(stagePayload) {
  const stages = getPayloadStages(stagePayload);

  stages.forEach((stage) => {
    const rawStageCode =
      stage.stage_code ||
      stage.stageCode ||
      stage.stage_no ||
      stage.stageNo ||
      stage.code;

    const stageCode = cleanStageCode(rawStageCode);
    if (!stageCode) return;

    const topic = `ST${stageCode}_EnableRework`;

    mqttClient.publish(topic, "1", { qos: 1, retain: false }, (err) => {
      if (err) {

      } else {

      }
    });
  });
}

/* ===============================
   ENSURE UPLOAD FOLDER EXISTS
================================ */
const uploadDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/* ===============================
   MULTER CONFIG FOR ASSETS IMAGE
================================ */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueName = `rework_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

exports.uploadAsset = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).single("assets");

/* ===============================
   GET ALL REWORK RECORDS
================================ */
exports.getAllReworks = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT rework_id,
             engine_no,
             engine_sku,
             engine_model,
             remarks,
             stage_code,
             route_step_id,
             rework_datetime,
             rework_type,
             assets,
             stage_payload,
             status,
             completed_at
      FROM public.t_stage_rework
      ORDER BY rework_datetime DESC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Error fetching rework records",
    });
  }
};

/* ===============================
   GET REWORK BY ID
================================ */
exports.getReworkById = async (req, res) => {
  try {
    const { rework_id } = req.params;

    const result = await db.query(
      `
      SELECT rework_id,
             engine_no,
             engine_sku,
             engine_model,
             remarks,
             stage_code,
             route_step_id,
             rework_datetime,
             rework_type,
             assets,
             stage_payload,
             status,
             completed_at
      FROM public.t_stage_rework
      WHERE rework_id = $1
      `,
      [rework_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rework record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Error fetching rework record",
    });
  }
};

/* ===============================
   GET REWORK BY ENGINE NO
================================ */
exports.getReworksByEngineNo = async (req, res) => {
  try {
    const { engine_no } = req.params;

    const result = await db.query(
      `
      SELECT rework_id,
             engine_no,
             engine_sku,
             engine_model,
             remarks,
             stage_code,
             route_step_id,
             rework_datetime,
             rework_type,
             assets,
             stage_payload,
             status,
             completed_at
      FROM public.t_stage_rework
      WHERE engine_no = $1
      ORDER BY rework_datetime DESC
      `,
      [engine_no]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No rework records found for this engine_no",
      });
    }

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Error fetching rework records by engine_no",
    });
  }
};


exports.createRework = async (req, res) => {
  const requestId = `REWORK-${Date.now()}-${Math.floor(
    Math.random() * 1000
  )}`;

  const startedAt = Date.now();

  const log = (message, details) => {
    if (details === undefined) {

    } else {

    }
  };

  const logError = (message, error, extra = {}) => {

  };

  try {
    log("========================================");

    log("[CREATE-REWORK] Request received", {
      time: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      contentType: req.headers["content-type"],
      body: req.body,
      file: req.file
        ? {
          filename: req.file.filename,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
        : null,
      authenticatedUser:
        req.user ||
        req.userData ||
        req.authUser ||
        null,
    });

    const {
      engine_no,
      engine_sku,
      engine_model,
      remarks,
      stage_code,
      rework_datetime,
      rework_type,
      stage_payload,
    } = req.body || {};

    /*
     * 1. Validate required values
     */
    const missingFields = [];

    if (!engine_no) missingFields.push("engine_no");
    if (!engine_sku) missingFields.push("engine_sku");
    if (!stage_code) missingFields.push("stage_code");
    if (!rework_type) missingFields.push("rework_type");

    if (missingFields.length > 0) {
      log("[CREATE-REWORK] Validation failed", {
        missingFields,
      });

      return res.status(400).json({
        success: false,
        message:
          "engine_no, engine_sku, stage_code and rework_type are required",
        missing_fields: missingFields,
        request_id: requestId,
      });
    }

    /*
     * 2. Normalize incoming values
     */
    const selectedEngineNo = String(engine_no).trim();
    const selectedModelCode = String(engine_sku).trim();

    const selectedStageCode = String(stage_code).trim();

    const selectedStageNo = Number(
      selectedStageCode.replace(/^ST/i, "")
    );

    const normalizedReworkType = String(rework_type)
      .trim()
      .toUpperCase();

    const payloadToSave = safeJson(stage_payload, {});

    if (
      !Number.isInteger(selectedStageNo) ||
      selectedStageNo <= 0
    ) {
      log("[CREATE-REWORK] Invalid stage number", {
        receivedStageCode: selectedStageCode,
        parsedStageNo: selectedStageNo,
      });

      return res.status(400).json({
        success: false,
        message: "Invalid stage_code received",
        received: {
          stage_code: selectedStageCode,
        },
        request_id: requestId,
      });
    }

    log("[CREATE-REWORK] Normalized request", {
      selectedEngineNo,
      selectedModelCode,
      selectedStageCode,
      selectedStageNo,
      normalizedReworkType,
      payloadToSave,
    });

    /*
     * 3. Log PostgreSQL pool status
     */
    log("[CREATE-REWORK] DB pool state", {
      totalCount:
        typeof db.totalCount === "number"
          ? db.totalCount
          : "not-available",
      idleCount:
        typeof db.idleCount === "number"
          ? db.idleCount
          : "not-available",
      waitingCount:
        typeof db.waitingCount === "number"
          ? db.waitingCount
          : "not-available",
    });


    /*
     * 4. Route-step lookup
     *
     * Android sends values such as:
     * model: RAAB BASE
     * stage_code: 91
     *
     * Therefore, match directly using model_code/model_name
     * and numeric stage_no.
     */
    const routeStepQueryStartedAt = Date.now();

    log("[CREATE-REWORK] Searching route step", {
      modelCode: selectedModelCode,
      stageNo: selectedStageNo,
    });

    const routeStepResult = await db.query({
      text: `
    SELECT
      rs.route_step_id,
      rs.route_id,
      rs.seq_no,
      rs.stage_id,
      rs.operation_id,
      s.stage_no,
      s.stage_code,
      s.stage_name,
      m.model_code,
      m.model_name
    FROM public.m_route_step rs
    INNER JOIN public.m_route r
      ON r.route_id = rs.route_id
    INNER JOIN public.m_model m
      ON m.model_id = r.model_id
    INNER JOIN public.m_stage s
      ON s.stage_id = rs.stage_id
    WHERE
      (
        TRIM(UPPER(m.model_code)) =
          TRIM(UPPER($1))
        OR
        TRIM(UPPER(m.model_name)) =
          TRIM(UPPER($1))
      )
      AND s.stage_no = $2
    ORDER BY rs.seq_no ASC
    LIMIT 1
  `,
      values: [
        selectedModelCode,
        selectedStageNo,
      ],
      query_timeout: 10000,
    });

    log("[CREATE-REWORK] Route-step query completed", {
      durationMs:
        Date.now() - routeStepQueryStartedAt,
      rowCount: routeStepResult.rowCount,
      row: routeStepResult.rows[0] || null,
    });

    if (
      !routeStepResult.rows ||
      routeStepResult.rows.length === 0
    ) {
      log("[CREATE-REWORK] Route step not found", {
        selectedModelCode,
        selectedStageNo,
      });

      return res.status(404).json({
        success: false,
        message:
          "Route step not found for selected model and stage",
        received: {
          engine_sku: selectedModelCode,
          stage_code: selectedStageCode,
          stage_no: selectedStageNo,
        },
        request_id: requestId,
      });
    }

    const routeStep = routeStepResult.rows[0];

    /*
     * 5. Insert into t_stage_rework
     */
    const assetsPath = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const insertValues = [
      selectedEngineNo,
      selectedModelCode,
      engine_model ||
      routeStep.model_name ||
      selectedModelCode,
      remarks || null,

      // Save a consistent stage code.
      routeStep.stage_code ||
      `ST${selectedStageNo}`,

      routeStep.route_step_id,
      rework_datetime || null,
      normalizedReworkType,
      assetsPath,
      JSON.stringify(payloadToSave),
    ];

    log("[CREATE-REWORK] Starting database insert", {
      engineNo: insertValues[0],
      engineSku: insertValues[1],
      engineModel: insertValues[2],
      remarks: insertValues[3],
      stageCode: insertValues[4],
      routeStepId: insertValues[5],
      reworkDatetime: insertValues[6],
      reworkType: insertValues[7],
      assetsPath: insertValues[8],
      stagePayload: payloadToSave,
    });

    const insertStartedAt = Date.now();
    const result = await db.query(
      `
      INSERT INTO public.t_stage_rework
      (
        engine_no,
        engine_sku,
        engine_model,
        remarks,
        stage_code,
        route_step_id,
        rework_datetime,
        rework_type,
        assets,
        stage_payload,
        status
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        COALESCE(
          $7::timestamptz,
          NOW()
        ),
        $8,
        $9,
        $10::jsonb,
        'PENDING'
      )
      RETURNING
        rework_id,
        engine_no,
        engine_sku,
        engine_model,
        remarks,
        stage_code,
        route_step_id,
        rework_datetime,
        rework_type,
        assets,
        stage_payload,
        status,
        completed_at
      `,
      insertValues
    );

    log("[CREATE-REWORK] Insert query completed", {
      durationMs:
        Date.now() - insertStartedAt,
      rowCount: result.rowCount,
      savedRow: result.rows[0] || null,
    });

    if (
      !result.rows ||
      result.rows.length === 0
    ) {
      throw new Error(
        "Insert completed without returning the saved rework record"
      );
    }

    const savedRework = result.rows[0];

    /*
     * 6. INLINE processing
     *
     * The DB record is already saved.
     * MQTT failure is returned as a warning only.
     */
    if (normalizedReworkType === "INLINE") {
      log(
        "[CREATE-REWORK][INLINE] Starting inline publish",
        {
          reworkId: savedRework.rework_id,
          engineNo: selectedEngineNo,
          stageCode: routeStep.stage_code,
          payload: payloadToSave,
        }
      );

      try {
        const inlinePublishResult =
          await Promise.resolve(
            publishInlineReworkEnable(
              payloadToSave
            )
          );

        savedRework.inline_publish_success =
          true;

        log(
          "[CREATE-REWORK][INLINE] Publish completed",
          {
            result:
              inlinePublishResult ?? null,
          }
        );
      } catch (publishError) {
        savedRework.inline_publish_success =
          false;

        savedRework.inline_publish_warning =
          publishError.message;

        logError(
          "[CREATE-REWORK][INLINE] Publish failed after DB save",
          publishError,
          {
            reworkId:
              savedRework.rework_id,
          }
        );
      }
    }

    /*
     * 7. MI rework processing
     */
    const isMiRework = [
      "MI",
      "MI_REWORK",
      "MI STATION",
      "MI_STATION",
    ].includes(normalizedReworkType);

    if (isMiRework) {
      log(
        "[CREATE-REWORK][MI] Starting memory bypass processing"
      );

      let selectedStageIds = [];

      try {
        selectedStageIds =
          getSelectedStageIds(payloadToSave);

        log(
          "[CREATE-REWORK][MI] Selected stage IDs",
          {
            selectedStageIds,
            payloadStages:
              payloadToSave?.stages || [],
          }
        );
      } catch (stageIdError) {
        logError(
          "[CREATE-REWORK][MI] Failed to read selected stage IDs",
          stageIdError
        );

        savedRework.memory_bypass_success =
          false;

        savedRework.memory_bypass_warning =
          stageIdError.message;
      }

      if (selectedStageIds.length === 0) {
        /*
         * Do not throw here because the DB record
         * has already been saved.
         */
        savedRework.memory_bypass_success =
          false;

        savedRework.memory_bypass_warning =
          "Rework saved, but selected stage IDs were not received for MI bypass.";

        log(
          "[CREATE-REWORK][MI] No stage IDs received",
          {
            payload: payloadToSave,
          }
        );
      } else {
        const identifierType = String(
          payloadToSave.identifier_type ||
          payloadToSave.identifierType ||
          req.body.identifier_type ||
          req.body.identifierType ||
          "ENGINE"
        )
          .trim()
          .toUpperCase();

        const bypassUser =
          req.user ||
          req.userData ||
          req.authUser ||
          {};

        const bypassedBy =
          bypassUser.user_id ||
          bypassUser.id ||
          req.body.bypassed_by ||
          req.body.user_id ||
          null;

        const bypassedByName =
          bypassUser.full_name ||
          bypassUser.fullName ||
          bypassUser.username ||
          bypassUser.name ||
          req.body.bypassed_by_name ||
          req.body.user_name ||
          "Android User";

        // const memoryPlanInput = {
        //   identifier: selectedEngineNo,
        //   identifierType,
        //   selectedStageIds,
        //   reason:
        //     remarks ||
        //     payloadToSave.reason ||
        //     "MI rework bypass from Android scanner",
        //   modelCode: selectedModelCode,
        //   bypassedBy,
        //   bypassedByName,
        // };


        const memoryPlanInput = {
          identifier: selectedEngineNo,
          identifierType,
          selectedStageIds,

          reason:
            remarks ||
            payloadToSave.reason ||
            "MI rework bypass from Android scanner",

          modelCode: selectedModelCode,

          bypassedBy,
          bypassedByName,

          source: "ANDROID_HANDHELD",
          bypassLogs: [],
        };

        log(
          "[CREATE-REWORK][MI] Creating memory bypass plan",
          memoryPlanInput
        );

        try {
          const memoryPlan =
            await createMemoryBypassPlanInternal(
              memoryPlanInput
            );

          savedRework.memory_bypass_plan =
            memoryPlan;

          savedRework.memory_bypass_success =
            true;

          log(
            "[CREATE-REWORK][MI] Memory bypass plan created",
            {
              memoryPlan,
            }
          );
        } catch (memoryPlanError) {
          savedRework.memory_bypass_success =
            false;

          savedRework.memory_bypass_warning =
            memoryPlanError.message;

          logError(
            "[CREATE-REWORK][MI] Memory bypass failed after DB save",
            memoryPlanError,
            {
              reworkId:
                savedRework.rework_id,
              memoryPlanInput,
            }
          );
        }
      }
    }

    /*
     * 8. Return success
     */
    const durationMs =
      Date.now() - startedAt;

    log("[CREATE-REWORK] Success response", {
      durationMs,
      reworkId: savedRework.rework_id,
      engineNo: savedRework.engine_no,
      routeStepId:
        savedRework.route_step_id,
      reworkType:
        savedRework.rework_type,
      inlinePublishSuccess:
        savedRework.inline_publish_success,
      memoryBypassSuccess:
        savedRework.memory_bypass_success,
    });

    log("========================================");

    return res.status(201).json({
      success: true,
      message:
        "Rework record created successfully",
      request_id: requestId,
      duration_ms: durationMs,
      route_step: {
        route_step_id:
          routeStep.route_step_id,
        route_id: routeStep.route_id,
        stage_id: routeStep.stage_id,
        operation_id:
          routeStep.operation_id,
        stage_no: routeStep.stage_no,
        stage_code: routeStep.stage_code,
        stage_name: routeStep.stage_name,
        model_code: routeStep.model_code,
        model_name: routeStep.model_name,
      },
      data: savedRework,
    });
  } catch (error) {
    logError(
      "[CREATE-REWORK] Controller failed",
      error,
      {
        durationMs:
          Date.now() - startedAt,
        requestBody: req.body,
        poolState: {
          totalCount:
            typeof db.totalCount === "number"
              ? db.totalCount
              : "not-available",
          idleCount:
            typeof db.idleCount === "number"
              ? db.idleCount
              : "not-available",
          waitingCount:
            typeof db.waitingCount === "number"
              ? db.waitingCount
              : "not-available",
        },
      }
    );

    log("========================================");

    return res.status(500).json({
      success: false,
      message:
        "Error creating rework record",
      error: error.message,
      code: error.code || null,
      detail: error.detail || null,
      constraint:
        error.constraint || null,
      request_id: requestId,
      duration_ms:
        Date.now() - startedAt,
    });
  }
};

/* ===============================
   DELETE REWORK BY ID
================================ */
exports.deleteReworkById = async (req, res) => {
  try {
    const { rework_id } = req.params;

    if (!rework_id) {
      return res.status(400).json({
        success: false,
        message: "rework_id is required",
      });
    }

    /*
      Step 1:
      Check record exists before delete.
      Need engine_no (to find linked memory bypass plans)
      and assets path (to remove uploaded image).
    */
    const existingResult = await db.query(
      `
      SELECT rework_id, engine_no, assets
      FROM public.t_stage_rework
      WHERE rework_id = $1
      `,
      [rework_id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rework record not found",
      });
    }

    const existingRecord = existingResult.rows[0];

    /*
      Step 2:
      Delete any ACTIVE (not-yet-completed) in-memory bypass plan
      linked to this engine_no. Completed plans are skipped and
      kept as history. This cancels pending MQTT publishes and
      restores stages to their normal allow_bypass state — so
      nothing stays subscribed/bypassed.
    */
    const memoryBypassResult = await deleteMemoryBypassPlansByEngineNo(
      existingRecord.engine_no
    );

    /*
      Step 3:
      Delete rework record from DB.
    */
    const deleteResult = await db.query(
      `
      DELETE FROM public.t_stage_rework
      WHERE rework_id = $1
      RETURNING rework_id
      `,
      [rework_id]
    );

    /*
      Step 4:
      Delete uploaded asset image if present.
    */
    if (existingRecord.assets) {
      try {
        const fileName = path.basename(existingRecord.assets);
        const filePath = path.join(uploadDir, fileName);

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileError) {
        console.error("Error deleting rework asset file:", fileError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Rework record deleted successfully and related active memory bypass plans removed.",
      deleted_rework_id: deleteResult.rows[0].rework_id,
      deleted_memory_bypass_plan_count: memoryBypassResult.deleted.length,
      deleted_memory_bypass_plans: memoryBypassResult.deleted,
      skipped_completed_plan_count:
        memoryBypassResult.skipped_completed.length,
      skipped_completed_plans: memoryBypassResult.skipped_completed,
    });
  } catch (error) {
    console.error("Error deleting rework record:", error);

    return res.status(500).json({
      success: false,
      message: "Error deleting rework record",
      error: error.message,
    });
  }
};