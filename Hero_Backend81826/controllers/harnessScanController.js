

// //code with no NOK data save in DB 

// const db = require("../db");
// const mqtt = require("mqtt");

// const FIXED_STAGE_NO = 2011;
// const BLANKPITCH_TOKEN = "BLANKPITCH";

// /* =====================================================
//    MQTT CONFIG - HARNESS ST2011
// ===================================================== */

// const mqttClient = mqtt.connect("mqtt://localhost:1883", {
//   username: "mqttuser",
//   password: "Theta@123",
//   reconnectPeriod: 5000,
//   connectTimeout: 30000,
//   clean: true,
// });

// const TOPICS = {
//   FRAME_PREPITCH: "FramePrePitch",
//   FRAME_PITCH: "FramePITCH",
//   RESULT: `ST${FIXED_STAGE_NO}_Result`,
//   STAGE_BYPASS: `ST${FIXED_STAGE_NO}_StageBypass`,
// };

// const ROUTE_STEP_BYPASS_SYNC_DELAY_MS = 3000;

// let routeStepBypassSyncTimer = null;
// let routeStepBypassSyncRunning = false;

// let lineSignals = {
//   framePrePitch: 0,
//   framePitch: 0,
//   lastFramePrePitchAt: null,
//   lastFramePitchAt: null,
//   lastPitchRisingAt: null,
//   lastPitchFallingAt: null,
// };

// let activeHarnessCycle = {
//   vin: null,
//   activityDone: false,
//   result: null,
//   lastBarcode: null,
//   updatedAt: null,
// };

// const publishedCycleValues = new Map();

// mqttClient.on("connect", () => {
  

//   mqttClient.subscribe(
//     [TOPICS.FRAME_PREPITCH, TOPICS.FRAME_PITCH],
//     { qos: 1 },
//     (err) => {
//       if (err) {
//         console.error("❌ ST2011 MQTT subscribe failed:", err.message);
//       } else {
   
//       }
//     }
//   );
// });

// mqttClient.on("message", async (topic, payload) => {
//   try {
//     const rawValue = payload.toString().trim();

//     if (topic === TOPICS.FRAME_PREPITCH) {
//       const previousPrePitch = Number(lineSignals.framePrePitch || 0);
//       const currentPrePitch = rawValue === "1" ? 1 : 0;

//       lineSignals.framePrePitch = currentPrePitch;
//       lineSignals.lastFramePrePitchAt = new Date();

   

//       /*
//         FLOW:
//         FramePrePitch 0 -> 1
//         - If harness activity already done, publish 1
//         - If harness activity not done, publish 0
//       */
//       if (previousPrePitch === 0 && currentPrePitch === 1) {
//         const valueToPublish = activeHarnessCycle.activityDone ? 1 : 0;

//         await publishOnce(
//           `ST2011|FRAME_PREPITCH_CHECK|${
//             activeHarnessCycle.vin || "NO_VIN"
//           }|${
//             lineSignals.lastFramePrePitchAt
//               ? new Date(lineSignals.lastFramePrePitchAt).getTime()
//               : Date.now()
//           }`,
//           valueToPublish
//         );

        
//       }

//       return;
//     }

//     if (topic === TOPICS.FRAME_PITCH) {
//       const previousPitch = Number(lineSignals.framePitch || 0);
//       const currentPitch = rawValue === "1" ? 1 : 0;

//       lineSignals.framePitch = currentPitch;
//       lineSignals.lastFramePitchAt = new Date();

//       /*
//         FLOW:
//         FramePITCH 0 -> 1
//         - Final result check again
//         - Route step master bypass sync after 3 sec
//       */
//       if (previousPitch === 0 && currentPitch === 1) {
//         lineSignals.lastPitchRisingAt = new Date();


//         scheduleRouteStepBypassSyncAfterPitch();

//         const valueToPublish = activeHarnessCycle.activityDone ? 1 : 0;

//         await publishOnce(
//           `ST2011|FRAME_PITCH_CHECK|${activeHarnessCycle.vin || "NO_VIN"}|${
//             lineSignals.lastPitchRisingAt
//               ? new Date(lineSignals.lastPitchRisingAt).getTime()
//               : Date.now()
//           }`,
//           valueToPublish
//         );

      
//       }

//       /*
//         FLOW:
//         FramePITCH 1 -> 0
//         Reset cycle for next frame pitch cycle
//       */
//       if (previousPitch === 1 && currentPitch === 0) {
//         lineSignals.lastPitchFallingAt = new Date();

     

//         lineSignals.framePrePitch = 0;

//         activeHarnessCycle = {
//           vin: null,
//           activityDone: false,
//           result: null,
//           lastBarcode: null,
//           updatedAt: null,
//         };

//         publishedCycleValues.clear();
//       }

//       return;
//     }
//   } catch (error) {
//     console.error("❌ ST2011 MQTT message handling error:", error.message);
//   }
// });

// mqttClient.on("error", (err) => {
//   console.error("❌ ST2011 MQTT error:", err.message);
// });

// mqttClient.on("offline", () => {
//   console.warn("⚠️ ST2011 MQTT offline");
// });

// mqttClient.on("reconnect", () => {
//   console.log("🔄 ST2011 MQTT reconnecting...");
// });

// function publishST2011Result(value) {
//   return new Promise((resolve, reject) => {
//     mqttClient.publish(
//       TOPICS.RESULT,
//       String(value),
//       { qos: 1, retain: false },
//       (err) => {
//         if (err) {
         
//           reject(err);
//           return;
//         }

       
//         resolve(true);
//       }
//     );
//   });
// }

// function publishST2011StageBypass(value) {
//   return new Promise((resolve, reject) => {
//     mqttClient.publish(
//       TOPICS.STAGE_BYPASS,
//       String(value),
//       { qos: 1, retain: false },
//       (err) => {
//         if (err) {
          
//           reject(err);
//           return;
//         }

     
//         resolve(true);
//       }
//     );
//   });
// }

// async function publishOnce(cycleKey, value) {
//   const oldValue = publishedCycleValues.get(cycleKey);

//   if (oldValue === value) {
//     return false;
//   }

//   await publishST2011Result(value);
//   publishedCycleValues.set(cycleKey, value);

//   return true;
// }

// /* =====================================================
//    ROUTE STEP MASTER BYPASS SYNC AFTER FRAME PITCH
// ===================================================== */

// function scheduleRouteStepBypassSyncAfterPitch() {
//   if (routeStepBypassSyncTimer) {
//     clearTimeout(routeStepBypassSyncTimer);
//     routeStepBypassSyncTimer = null;
//   }

 

//   routeStepBypassSyncTimer = setTimeout(async () => {
//     await syncStage2011BypassFromRouteStepMaster();
//   }, ROUTE_STEP_BYPASS_SYNC_DELAY_MS);
// }

// async function getStage2011RouteStepBypassStatus() {
//   const result = await db.query(
//     `
//     SELECT
//       COALESCE(bool_or(COALESCE(rs.allow_bypass, false)), false) AS allow_bypass
//     FROM public.m_route_step rs
//     JOIN public.m_stage st
//       ON st.stage_id = rs.stage_id
//     WHERE st.stage_no = $1
//       AND COALESCE(st.is_active, true) = true
//     `,
//     [FIXED_STAGE_NO]
//   );

//   return Boolean(result.rows?.[0]?.allow_bypass);
// }

// async function syncStage2011BypassFromRouteStepMaster() {
//   if (routeStepBypassSyncRunning) {
   
//     return;
//   }

//   routeStepBypassSyncRunning = true;

//   try {
//     const allowBypass = await getStage2011RouteStepBypassStatus();

//     const payload = allowBypass ? "1" : "0";

//     await publishST2011StageBypass(payload);

  
//   } catch (error) {
  
//   } finally {
//     routeStepBypassSyncRunning = false;
//   }
// }

// async function publishBlankPitchBypass(source = "UNKNOWN") {
//   await publishST2011StageBypass("1");


// }

// function isBeforePrePitch() {
//   return (
//     Number(lineSignals.framePrePitch || 0) === 0 &&
//     Number(lineSignals.framePitch || 0) === 0
//   );
// }

// function isWithinPrePitchToPitchWindow() {
//   return (
//     Number(lineSignals.framePrePitch || 0) === 1 &&
//     Number(lineSignals.framePitch || 0) === 0
//   );
// }

// /* =====================================================
//    HELPERS
// ===================================================== */

// const normalizeText = (value) => {
//   return String(value || "").trim().toUpperCase();
// };

// const escapeRegExp = (value) => {
//   return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// };

// const getHourFromTime = (timeValue) => {
//   if (!timeValue) return null;

//   const text =
//     typeof timeValue === "string"
//       ? timeValue
//       : String(timeValue);

//   const hour = parseInt(text.split(":")[0], 10);
//   return Number.isNaN(hour) ? null : hour;
// };

// /**
//  * Resolves model from public.vin_identifier_master.
//  * Logic:
//  * - Takes first 8 characters of VIN.
//  * - Matches with vin_identifier_master.identifier.
//  * - For BLANKPITCH, first 8 chars are BLANKPIT, so add BLANKPIT in master.
//  */
// const resolveModelFromVinInternal = async (vinNo, executor = db) => {
//   const vin = normalizeText(vinNo);

//   if (!vin || vin.length < 8) {
//     return null;
//   }

//   const identifier = vin.substring(0, 8);

//   const result = await executor.query(
//     `
//     SELECT
//       id AS vin_identifier_id,
//       model_id,
//       model_name,
//       model_code,
//       identifier,
//       remarks,
//       is_active
//     FROM public.vin_identifier_master
//     WHERE UPPER(TRIM(identifier)) = $1
//       AND COALESCE(is_active, true) = true
//     ORDER BY id DESC
//     LIMIT 1
//     `,
//     [identifier]
//   );

//   if (!result.rows.length) {
//     return null;
//   }

//   return {
//     vin,
//     identifier,
//     isBlankPitch: vin === BLANKPITCH_TOKEN,
//     ...result.rows[0],
//   };
// };

// const getCurrentShiftNo = async () => {
//   try {
//     const shiftResult = await db.query(`
//       SELECT *
//       FROM public.m_shift_master
//       WHERE is_active = true
//       ORDER BY shift_no
//     `);

//     const now = new Date(
//       new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//     );

//     const currentHour = now.getHours();

//     for (const shift of shiftResult.rows) {
//       const startHour = getHourFromTime(shift.shift_start_time);
//       const endHour = getHourFromTime(shift.shift_end_time);

//       if (startHour === null || endHour === null) continue;

//       if (!shift.is_overnight) {
//         if (currentHour >= startHour && currentHour < endHour) {
//           return shift.shift_no;
//         }
//       } else {
//         if (currentHour >= startHour || currentHour < endHour) {
//           return shift.shift_no;
//         }
//       }
//     }

//     return shiftResult.rows.length ? shiftResult.rows[0].shift_no : null;
//   } catch (err) {
    
//     return null;
//   }
// };

// /* =====================================================
//    VALIDATE VIN
// ===================================================== */

// exports.validateVin = async (req, res) => {
//   try {
//     const { vin_no } = req.body;

//     const vin = normalizeText(vin_no);

//     if (!vin) {
//       return res.status(400).json({
//         success: false,
//         message: "VIN No is required",
//       });
//     }

//     const resolvedModel = await resolveModelFromVinInternal(vin);

//     if (!resolvedModel) {
//       return res.status(400).json({
//         success: false,
//         message: `No active model found for VIN identifier: ${vin.substring(
//           0,
//           8
//         )}`,
//       });
//     }

//     /*
//       Reset activity state when VIN is accepted.
//       Activity will become true only after harness barcode OK.
//       For BLANKPITCH, mark activity done and publish bypass 1.
//     */
//     activeHarnessCycle = {
//       vin: resolvedModel.vin,
//       activityDone: resolvedModel.isBlankPitch ? true : false,
//       result: resolvedModel.isBlankPitch ? "BYPASS" : null,
//       lastBarcode: null,
//       updatedAt: new Date(),
//     };

//     let blankPitchBypassPublished = false;

//     if (resolvedModel.isBlankPitch) {
//       await publishBlankPitchBypass("validateVin");
//       blankPitchBypassPublished = true;
//     }

//     return res.status(200).json({
//       success: true,
//       vin_no: resolvedModel.vin,
//       identifier: resolvedModel.identifier,
//       model_id: resolvedModel.model_id,
//       model_name: resolvedModel.model_name,
//       model_code: resolvedModel.model_code,
//       stage_no: FIXED_STAGE_NO,
//       isBlankPitch: resolvedModel.isBlankPitch,
//       blankPitchBypassPublished,
//       bypassTopic: TOPICS.STAGE_BYPASS,
//       lineSignals,
//       activeHarnessCycle,
//       message: resolvedModel.isBlankPitch
//         ? "BLANKPITCH accepted and ST2011_StageBypass = 1 published"
//         : "VIN accepted",
//     });
//   } catch (error) {
//     console.error("validateVin error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Error validating VIN",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    GET HARNESS REQUIREMENTS
// ===================================================== */

// exports.getHarnessRequirements = async (req, res) => {
//   try {
//     const { vin_no } = req.body;

//     if (!vin_no) {
//       return res.status(400).json({
//         success: false,
//         message: "vin_no is required",
//       });
//     }

//     const vin = normalizeText(vin_no);

//     const resolvedModel = await resolveModelFromVinInternal(vin);

//     if (!resolvedModel) {
//       return res.status(400).json({
//         success: false,
//         message: `No active model found for VIN identifier: ${vin.substring(
//           0,
//           8
//         )}`,
//       });
//     }

//     /*
//       Extra safety:
//       If frontend directly calls requirements with BLANKPITCH,
//       publish bypass 1 here also.
//     */
//     let blankPitchBypassPublished = false;

//     if (resolvedModel.isBlankPitch) {
//       await publishBlankPitchBypass("getHarnessRequirements");
//       blankPitchBypassPublished = true;

//       activeHarnessCycle = {
//         vin: resolvedModel.vin,
//         activityDone: true,
//         result: "BYPASS",
//         lastBarcode: null,
//         updatedAt: new Date(),
//       };
//     }

//     const modelResult = await db.query(
//       `
//       SELECT *
//       FROM public.m_model
//       WHERE model_id = $1
//         AND is_active = true
//       LIMIT 1
//       `,
//       [resolvedModel.model_id]
//     );

//     if (!modelResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "Model not found in m_model",
//       });
//     }

//     const model = modelResult.rows[0];

//     const routeResult = await db.query(
//       `
//       SELECT *
//       FROM public.m_route
//       WHERE model_id = $1
//         AND is_active = true
//       ORDER BY created_at DESC
//       LIMIT 1
//       `,
//       [model.model_id]
//     );

//     if (!routeResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: "Route not found",
//       });
//     }

//     const route = routeResult.rows[0];

//     const routeStepResult = await db.query(
//       `
//       SELECT
//         rs.route_step_id,
//         rs.seq_no,
//         rs.mandatory,
//         rs.allow_bypass,
//         rs.allow_repeat,
//         rs.max_retries,

//         st.stage_id,
//         st.stage_name,
//         st.stage_no,

//         op.operation_id,
//         op.operation_name,
//         op.operation_type,
//         op.process_type
//       FROM public.m_route_step rs
//       JOIN public.m_stage st
//         ON rs.stage_id = st.stage_id
//       JOIN public.m_operation op
//         ON rs.operation_id = op.operation_id
//       WHERE rs.route_id = $1
//         AND st.stage_no = $2
//       LIMIT 1
//       `,
//       [route.route_id, FIXED_STAGE_NO]
//     );

//     if (!routeStepResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         message: `Stage ${FIXED_STAGE_NO} not found in route`,
//       });
//     }

//     const routeStep = routeStepResult.rows[0];

//     let unitData = null;

//     try {
//       const unitResult = await db.query(
//         `
//         SELECT
//           unit_id,
//           plant_id,
//           line_id,
//           model_id,
//           route_id,
//           serial_no,
//           created_at
//         FROM public.t_unit
//         WHERE model_id = $1
//           AND route_id = $2
//         ORDER BY created_at DESC
//         LIMIT 1
//         `,
//         [model.model_id, route.route_id]
//       );

//       unitData = unitResult.rows.length ? unitResult.rows[0] : null;
//     } catch (unitError) {
   
//     }

//     const partRequirementResult = await db.query(
//       `
//       SELECT
//         rr.req_id AS requirement_id,
//         rr.route_step_id,
//         rr.qty_required AS required_qty,
//         rr.scan_policy,
//         rr.mandatory,

//         p.part_id,
//         p.part_no,
//         p.part_name,
//         p.trace_type,

//         br.rule_id,
//         br.regex_pattern,
//         br.min_len,
//         br.max_len,
//         br.allow_duplicate,
//         br.model_pos_start,
//         br.model_pos_end,
//         br.partno_pos_start,
//         br.partno_pos_end,
//         br.structure
//       FROM public.m_route_part_requirement rr
//       JOIN public.m_part p
//         ON rr.part_id = p.part_id
//       LEFT JOIN public.m_part_barcode_rule br
//         ON br.part_id = p.part_id
//        AND br.is_active = true
//       WHERE rr.route_step_id = $1
//       ORDER BY p.part_name
//       `,
//       [routeStep.route_step_id]
//     );

//     const shift_no = await getCurrentShiftNo();

//     return res.status(200).json({
//       success: true,
//       vin_no: resolvedModel.vin,
//       identifier: resolvedModel.identifier,
//       model_id: resolvedModel.model_id,
//       model_code: resolvedModel.model_code,
//       fixed_stage_no: FIXED_STAGE_NO,
//       isBlankPitch: resolvedModel.isBlankPitch,
//       blankPitchBypassPublished,
//       model,
//       route,
//       routeStep,
//       unitData,
//       requirements: partRequirementResult.rows,
//       shift_no,
//       lineSignals,
//       activeHarnessCycle,
//       mqtt: {
//         result_topic: TOPICS.RESULT,
//         stage_bypass_topic: TOPICS.STAGE_BYPASS,
//         frame_prepitch_topic: TOPICS.FRAME_PREPITCH,
//         frame_pitch_topic: TOPICS.FRAME_PITCH,
//       },
//     });
//   } catch (error) {

//     return res.status(500).json({
//       success: false,
//       message: "Error fetching harness requirements",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    VALIDATE HARNESS PART
// ===================================================== */

// exports.validateHarnessPart = async (req, res) => {
//   const client = await db.connect();

//   try {
//     const { vin_no, barcode_value, requirement_id } = req.body;

//     if (!vin_no || !barcode_value || !requirement_id) {
//       return res.status(400).json({
//         success: false,
//         result: "NOK",
//         message: "vin_no, barcode_value and requirement_id are required",
//       });
//     }

//     const vin = normalizeText(vin_no);
//     const barcode = normalizeText(barcode_value);

//     const resolvedModel = await resolveModelFromVinInternal(vin, client);

//     if (!resolvedModel) {
//       return res.status(400).json({
//         success: false,
//         result: "NOK",
//         message: `No active model found for VIN identifier: ${vin.substring(
//           0,
//           8
//         )}`,
//       });
//     }

//     if (resolvedModel.isBlankPitch) {
//       await publishBlankPitchBypass("validateHarnessPart");

//       activeHarnessCycle = {
//         vin: resolvedModel.vin,
//         activityDone: true,
//         result: "BYPASS",
//         lastBarcode: barcode,
//         updatedAt: new Date(),
//       };

//       return res.status(200).json({
//         success: true,
//         saved: false,
//         result: "BYPASS",
//         isBlankPitch: true,
//         message: "BLANKPITCH accepted and ST2011_StageBypass = 1 published",
//         bypassTopic: TOPICS.STAGE_BYPASS,
//         lineSignals,
//         activeHarnessCycle,
//       });
//     }

//     const masterResult = await client.query(
//       `
//       SELECT
//         rr.req_id AS requirement_id,
//         rr.route_step_id,
//         rr.qty_required AS required_qty,
//         rr.scan_policy,
//         rr.mandatory,

//         rs.route_id,

//         st.stage_id,
//         st.stage_no,
//         st.stage_name,

//         m.model_id,
//         m.model_code,

//         p.part_id,
//         p.part_no,
//         p.part_name,
//         p.trace_type,

//         br.rule_id,
//         br.regex_pattern,
//         br.min_len,
//         br.max_len,
//         br.allow_duplicate,
//         br.model_pos_start,
//         br.model_pos_end,
//         br.partno_pos_start,
//         br.partno_pos_end,
//         br.structure
//       FROM public.m_route_part_requirement rr
//       JOIN public.m_route_step rs
//         ON rs.route_step_id = rr.route_step_id
//       JOIN public.m_stage st
//         ON st.stage_id = rs.stage_id
//       JOIN public.m_route r
//         ON r.route_id = rs.route_id
//       JOIN public.m_model m
//         ON m.model_id = r.model_id
//       JOIN public.m_part p
//         ON p.part_id = rr.part_id
//       LEFT JOIN public.m_part_barcode_rule br
//         ON br.part_id = p.part_id
//        AND br.is_active = true
//       WHERE rr.req_id = $1
//         AND m.model_id = $2
//         AND st.stage_no = $3
//       LIMIT 1
//       `,
//       [requirement_id, resolvedModel.model_id, FIXED_STAGE_NO]
//     );

//     if (!masterResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         result: "NOK",
//         message: `Selected requirement not found for stage ${FIXED_STAGE_NO}`,
//       });
//     }

//     const master = masterResult.rows[0];

//     const barcodeLength = barcode.length;

//     let result = "OK";
//     let reason = null;

//     if (master.min_len && barcodeLength < Number(master.min_len)) {
//   result = "WRONG_PART_SCANNED";
//   reason = `Wrong part scanned. Barcode length is less than min length ${master.min_len}`;
// }

// if (!reason && master.max_len && barcodeLength > Number(master.max_len)) {
//   result = "WRONG_PART_SCANNED";
//   reason = `Wrong part scanned. Barcode length is greater than max length ${master.max_len}`;
// }

// let effectiveRegexPattern = master.regex_pattern;

// if (!reason && master.regex_pattern) {
//   effectiveRegexPattern = String(master.regex_pattern).replace(
//     /PART_CODE/g,
//     escapeRegExp(master.part_no)
//   );

//   const regex = new RegExp(effectiveRegexPattern, "i");

//   if (!regex.test(barcode)) {
//     result = "WRONG_PART_SCANNED";
//     reason = "Wrong part scanned";
//   }
// }

// if (!reason && master.allow_duplicate === false) {
//   const duplicateResult = await client.query(
//     `
//     SELECT scan_id
//     FROM public.t_part_scan
//     WHERE barcode_value = $1
//       AND part_id = $2
//       AND result = 'OK'
//       AND NOT (
//         vin_no = $3
//         AND route_step_id = $4
//       )
//     LIMIT 1
//     `,
//     [barcode, master.part_id, vin, master.route_step_id]
//   );

//   if (duplicateResult.rows.length) {
//     result = "WRONG_PART_SCANNED";
//     reason = "Wrong part scanned. Duplicate barcode not allowed";
//   }
// }

//     if (!reason && master.allow_duplicate === false) {
//       const duplicateResult = await client.query(
//         `
//         SELECT scan_id
//         FROM public.t_part_scan
//         WHERE barcode_value = $1
//           AND part_id = $2
//           AND result = 'OK'
//           AND NOT (
//             vin_no = $3
//             AND route_step_id = $4
//           )
//         LIMIT 1
//         `,
//         [barcode, master.part_id, vin, master.route_step_id]
//       );

//       if (duplicateResult.rows.length) {
//         result = "NOK";
//         reason = "Duplicate barcode not allowed";
//       }
//     }

//     const shift_no = await getCurrentShiftNo();

//     const unitResult = await client.query(
//       `
//       SELECT unit_id
//       FROM public.t_unit
//       WHERE model_id = $1
//         AND route_id = $2
//       ORDER BY created_at DESC
//       LIMIT 1
//       `,
//       [master.model_id, master.route_id]
//     );

//     if (!unitResult.rows.length) {
//       return res.status(404).json({
//         success: false,
//         result: "NOK",
//         message: "Unit not found for this model/route",
//       });
//     }

//     const unit_id = unitResult.rows[0].unit_id;

//     const payload = {
//       vin,
//       identifier: resolvedModel.identifier,
//       vin_identifier_id: resolvedModel.vin_identifier_id,

//       stage_no: master.stage_no,
//       stage_name: master.stage_name,
//       shift_no,

//       model_id: master.model_id,
//       model_code: master.model_code,

//       requirement_id: master.requirement_id,
//       route_step_id: master.route_step_id,

//       part_id: master.part_id,
//       part_no: master.part_no,
//       part_name: master.part_name,
//       required_qty: master.required_qty,

//       scanned_barcode: barcode,
//       regex_pattern: master.regex_pattern,
//       effective_regex_pattern: effectiveRegexPattern,
//       min_len: master.min_len,
//       max_len: master.max_len,
//       allow_duplicate: master.allow_duplicate,

//       result,
//       reason,
//       completed_at: new Date().toISOString(),

//       mqtt: {
//         result_topic: TOPICS.RESULT,
//         stage_bypass_topic: TOPICS.STAGE_BYPASS,
//         frame_prepitch_topic: TOPICS.FRAME_PREPITCH,
//         frame_pitch_topic: TOPICS.FRAME_PITCH,
//         framePrePitch: lineSignals.framePrePitch,
//         framePitch: lineSignals.framePitch,
//       },
//     };

//     /* =====================================================
//    WRONG PART / NOK CASE
//    Do not save in t_part_scan
// ===================================================== */

// if (result !== "OK") {
//   activeHarnessCycle = {
//     vin,
//     activityDone: false,
//     result: "WRONG_PART_SCANNED",
//     lastBarcode: barcode,
//     updatedAt: new Date(),
//   };

//   let published = false;
//   let publishedValue = null;
//   let publishSource = null;

//   if (
//     Number(lineSignals.framePrePitch || 0) === 1 ||
//     Number(lineSignals.framePitch || 0) === 1
//   ) {
//     publishedValue = 0;
//     publishSource = "WRONG_PART_SCANNED_DURING_PREPITCH_OR_PITCH";

//     published = await publishOnce(
//       `ST2011|${publishSource}|${vin}|${barcode}|${
//         master.route_step_id
//       }|${Date.now()}`,
//       0
//     );
//   }

//   return res.status(200).json({
//     success: false,
//     saved: false,
//     result: "WRONG_PART_SCANNED",
//     displayResult: "WRONG PART SCANNED",
//     message: reason || "Wrong part scanned. Please scan correct harness barcode.",
//     scan: null,
//     master,
//     payload,
//     shift_no,
//     published,
//     publishedValue,
//     publishSource,
//     topic: TOPICS.RESULT,
//     stageBypassTopic: TOPICS.STAGE_BYPASS,
//     lineSignals,
//     activeHarnessCycle,
//   });
// }

//     const upsertResult = await client.query(
//       `
//       INSERT INTO public.t_part_scan
//       (
//         unit_id,
//         route_step_id,
//         part_id,
//         barcode_value,
//         result,
//         reason,
//         vin_no,
//         line_status,
//         shift_no,
//         payload
//       )
//       VALUES
//       (
//         $1,$2,$3,$4,$5,$6,$7,'INTERLOCK',$8,$9::jsonb
//       )
//       ON CONFLICT ON CONSTRAINT uq_t_part_scan_vin_stage
//       DO UPDATE SET
//         unit_id = EXCLUDED.unit_id,
//         part_id = EXCLUDED.part_id,
//         barcode_value = EXCLUDED.barcode_value,
//         result = EXCLUDED.result,
//         reason = EXCLUDED.reason,
//         line_status = EXCLUDED.line_status,
//         shift_no = EXCLUDED.shift_no,
//         payload = EXCLUDED.payload,
//         event_ts = NOW()
//       RETURNING scan_id, event_ts, xmax = 0 AS inserted
//       `,
//       [
//         unit_id,
//         master.route_step_id,
//         master.part_id,
//         barcode,
//         result,
//         reason,
//         vin,
//         shift_no,
//         JSON.stringify(payload),
//       ]
//     );


//     /*
//       MQTT RESULT FLOW:

//       1. Harness OK before FramePrePitch:
//          publish ST2011_Result = 1 immediately.

//       2. FramePrePitch hits and activity not done:
//          MQTT handler publishes ST2011_Result = 0.

//       3. Harness OK between FramePrePitch and FramePITCH:
//          publish ST2011_Result = 1 immediately.

//       4. FramePITCH hits:
//          MQTT handler does final check and publishes 1/0.
//     */
//     let published = false;
//     let publishedValue = null;
//     let publishSource = null;

//     if (result === "OK") {
//       activeHarnessCycle = {
//         vin,
//         activityDone: true,
//         result: "OK",
//         lastBarcode: barcode,
//         updatedAt: new Date(),
//       };

//       publishedValue = 1;

//       if (isBeforePrePitch()) {
//         publishSource = "HARNESS_OK_BEFORE_PREPITCH";
//       } else if (isWithinPrePitchToPitchWindow()) {
//         publishSource = "HARNESS_OK_WITHIN_PREPITCH_TO_PITCH";
//       } else if (Number(lineSignals.framePitch || 0) === 1) {
//         publishSource = "HARNESS_OK_AFTER_PITCH";
//       } else {
//         publishSource = "HARNESS_OK";
//       }

//       published = await publishOnce(
//         `ST2011|${publishSource}|${vin}|${barcode}|${
//           master.route_step_id
//         }|${
//           activeHarnessCycle.updatedAt
//             ? new Date(activeHarnessCycle.updatedAt).getTime()
//             : Date.now()
//         }`,
//         1
//       );

      
//     } else {
//       activeHarnessCycle = {
//         vin,
//         activityDone: false,
//         result: "NOK",
//         lastBarcode: barcode,
//         updatedAt: new Date(),
//       };

//       if (
//         Number(lineSignals.framePrePitch || 0) === 1 ||
//         Number(lineSignals.framePitch || 0) === 1
//       ) {
//         publishedValue = 0;
//         publishSource = "HARNESS_NOK_DURING_PREPITCH_OR_PITCH";

//         published = await publishOnce(
//           `ST2011|${publishSource}|${vin}|${barcode}|${
//             master.route_step_id
//           }|${Date.now()}`,
//           0
//         );

       
//       }
//     }

//     return res.status(200).json({
//       success: result === "OK",
//       saved: true,
//       result,
//       message:
//         result === "OK"
//           ? "Harness barcode accepted, saved in t_part_scan and ST2011_Result = 1 published"
//           : `${reason || "Harness barcode rejected"} and saved in t_part_scan`,
//       scan: upsertResult.rows[0],
//       master,
//       payload,
//       shift_no,
//       published,
//       publishedValue,
//       publishSource,
//       topic: TOPICS.RESULT,
//       stageBypassTopic: TOPICS.STAGE_BYPASS,
//       lineSignals,
//       activeHarnessCycle,
//     });
//   } catch (error) {
  

//     return res.status(500).json({
//       success: false,
//       result: "NOK",
//       message: "Error validating harness barcode",
//       error: error.message,
//     });
//   } finally {
//     client.release();
//   }
// };

// /* =====================================================
//    API: SIGNALS
// ===================================================== */

// exports.getSignals = async (req, res) => {
//   return res.status(200).json({
//     success: true,
//     stage_no: FIXED_STAGE_NO,
//     topics: TOPICS,
//     lineSignals,
//     activeHarnessCycle,
//   });
// };







//code with no NOK data save in DB 

const db = require("../db");
const mqtt = require("mqtt");

const FIXED_STAGE_NO = 2011;
const BLANKPITCH_TOKEN = "BLANKPITCH";

/* =====================================================
   MQTT CONFIG - HARNESS ST2011
===================================================== */

const mqttClient = mqtt.connect("mqtt://localhost:1883", {
  username: "mqttuser",
  password: "Theta@123",
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  clean: true,
});

const TOPICS = {
  FRAME_PREPITCH: "FramePrePitch",
  FRAME_PITCH: "FramePITCH",
  RESULT: `ST${FIXED_STAGE_NO}_Result`,
  STAGE_BYPASS: `ST${FIXED_STAGE_NO}_StageBypass`,
};

const ROUTE_STEP_BYPASS_SYNC_DELAY_MS = 3000;

let routeStepBypassSyncTimer = null;
let routeStepBypassSyncRunning = false;

let lineSignals = {
  framePrePitch: 0,
  framePitch: 0,
  lastFramePrePitchAt: null,
  lastFramePitchAt: null,
  lastPitchRisingAt: null,
  lastPitchFallingAt: null,
};

let activeHarnessCycle = {
  vin: null,
  activityDone: false,
  result: null,
  lastBarcode: null,
  updatedAt: null,
};

const publishedCycleValues = new Map();

mqttClient.on("connect", () => {
  

  mqttClient.subscribe(
    [TOPICS.FRAME_PREPITCH, TOPICS.FRAME_PITCH],
    { qos: 1 },
    (err) => {
      if (err) {
     
      } else {
   
      }
    }
  );
});

mqttClient.on("message", async (topic, payload) => {
  try {
    const rawValue = payload.toString().trim();

    if (topic === TOPICS.FRAME_PREPITCH) {
      const previousPrePitch = Number(lineSignals.framePrePitch || 0);
      const currentPrePitch = rawValue === "1" ? 1 : 0;

      lineSignals.framePrePitch = currentPrePitch;
      lineSignals.lastFramePrePitchAt = new Date();

   

      /*
        FLOW:
        FramePrePitch 0 -> 1
        - If harness activity already done, publish 1
        - If harness activity not done, publish 0
      */
      if (previousPrePitch === 0 && currentPrePitch === 1) {
        const valueToPublish = activeHarnessCycle.activityDone ? 1 : 0;

        await publishOnce(
          `ST2011|FRAME_PREPITCH_CHECK|${
            activeHarnessCycle.vin || "NO_VIN"
          }|${
            lineSignals.lastFramePrePitchAt
              ? new Date(lineSignals.lastFramePrePitchAt).getTime()
              : Date.now()
          }`,
          valueToPublish
        );

        
      }

      return;
    }

    if (topic === TOPICS.FRAME_PITCH) {
      const previousPitch = Number(lineSignals.framePitch || 0);
      const currentPitch = rawValue === "1" ? 1 : 0;

      lineSignals.framePitch = currentPitch;
      lineSignals.lastFramePitchAt = new Date();

      /*
        FLOW:
        FramePITCH 0 -> 1
        - Final result check again
        - Route step master bypass sync after 3 sec
      */
      if (previousPitch === 0 && currentPitch === 1) {
        lineSignals.lastPitchRisingAt = new Date();


        scheduleRouteStepBypassSyncAfterPitch();

        const valueToPublish = activeHarnessCycle.activityDone ? 1 : 0;

        await publishOnce(
          `ST2011|FRAME_PITCH_CHECK|${activeHarnessCycle.vin || "NO_VIN"}|${
            lineSignals.lastPitchRisingAt
              ? new Date(lineSignals.lastPitchRisingAt).getTime()
              : Date.now()
          }`,
          valueToPublish
        );

      
      }

      /*
        FLOW:
        FramePITCH 1 -> 0
        Reset cycle for next frame pitch cycle
      */
      if (previousPitch === 1 && currentPitch === 0) {
        lineSignals.lastPitchFallingAt = new Date();

     

        lineSignals.framePrePitch = 0;

        activeHarnessCycle = {
          vin: null,
          activityDone: false,
          result: null,
          lastBarcode: null,
          updatedAt: null,
        };

        publishedCycleValues.clear();
      }

      return;
    }
  } catch (error) {
   
  }
});

mqttClient.on("error", (err) => {
 
});

mqttClient.on("offline", () => {
  console.warn("⚠️ ST2011 MQTT offline");
});

mqttClient.on("reconnect", () => {
  console.log("🔄 ST2011 MQTT reconnecting...");
});

function publishST2011Result(value) {
  return new Promise((resolve, reject) => {
    mqttClient.publish(
      TOPICS.RESULT,
      String(value),
      { qos: 1, retain: false },
      (err) => {
        if (err) {
         
          reject(err);
          return;
        }

       
        resolve(true);
      }
    );
  });
}

function publishST2011StageBypass(value) {
  return new Promise((resolve, reject) => {
    mqttClient.publish(
      TOPICS.STAGE_BYPASS,
      String(value),
      { qos: 1, retain: false },
      (err) => {
        if (err) {
          
          reject(err);
          return;
        }

     
        resolve(true);
      }
    );
  });
}

async function publishOnce(cycleKey, value) {
  const oldValue = publishedCycleValues.get(cycleKey);

  if (oldValue === value) {
    return false;
  }

  await publishST2011Result(value);
  publishedCycleValues.set(cycleKey, value);

  return true;
}

/* =====================================================
   ROUTE STEP MASTER BYPASS SYNC AFTER FRAME PITCH
===================================================== */

function scheduleRouteStepBypassSyncAfterPitch() {
  if (routeStepBypassSyncTimer) {
    clearTimeout(routeStepBypassSyncTimer);
    routeStepBypassSyncTimer = null;
  }

 

  routeStepBypassSyncTimer = setTimeout(async () => {
    await syncStage2011BypassFromRouteStepMaster();
  }, ROUTE_STEP_BYPASS_SYNC_DELAY_MS);
}

async function getStage2011RouteStepBypassStatus() {
  const result = await db.query(
    `
    SELECT
      COALESCE(bool_or(COALESCE(rs.allow_bypass, false)), false) AS allow_bypass
    FROM public.m_route_step rs
    JOIN public.m_stage st
      ON st.stage_id = rs.stage_id
    WHERE st.stage_no = $1
      AND COALESCE(st.is_active, true) = true
    `,
    [FIXED_STAGE_NO]
  );

  return Boolean(result.rows?.[0]?.allow_bypass);
}

async function syncStage2011BypassFromRouteStepMaster() {
  if (routeStepBypassSyncRunning) {
   
    return;
  }

  routeStepBypassSyncRunning = true;

  try {
    const allowBypass = await getStage2011RouteStepBypassStatus();

    const payload = allowBypass ? "1" : "0";

    await publishST2011StageBypass(payload);

  
  } catch (error) {
  
  } finally {
    routeStepBypassSyncRunning = false;
  }
}

async function publishBlankPitchBypass(source = "UNKNOWN") {
  await publishST2011StageBypass("1");


}

function isBeforePrePitch() {
  return (
    Number(lineSignals.framePrePitch || 0) === 0 &&
    Number(lineSignals.framePitch || 0) === 0
  );
}

function isWithinPrePitchToPitchWindow() {
  return (
    Number(lineSignals.framePrePitch || 0) === 1 &&
    Number(lineSignals.framePitch || 0) === 0
  );
}

/* =====================================================
   HELPERS
===================================================== */

const normalizeText = (value) => {
  return String(value || "").trim().toUpperCase();
};

const escapeRegExp = (value) => {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getHourFromTime = (timeValue) => {
  if (!timeValue) return null;

  const text =
    typeof timeValue === "string"
      ? timeValue
      : String(timeValue);

  const hour = parseInt(text.split(":")[0], 10);
  return Number.isNaN(hour) ? null : hour;
};

/**
 * Resolves model from public.vin_identifier_master.
 * Logic:
 * - Takes first 8 characters of VIN.
 * - Matches with vin_identifier_master.identifier.
 * - For BLANKPITCH, first 8 chars are BLANKPIT, so add BLANKPIT in master.
 */
const resolveModelFromVinInternal = async (vinNo, executor = db) => {
  const vin = normalizeText(vinNo);

  if (!vin || vin.length < 8) {
    return null;
  }

  const identifier = vin.substring(0, 8);

  const result = await executor.query(
    `
    SELECT
      id AS vin_identifier_id,
      model_id,
      model_name,
      model_code,
      identifier,
      remarks,
      is_active
    FROM public.vin_identifier_master
    WHERE UPPER(TRIM(identifier)) = $1
      AND COALESCE(is_active, true) = true
    ORDER BY id DESC
    LIMIT 1
    `,
    [identifier]
  );

  if (!result.rows.length) {
    return null;
  }

  return {
    vin,
    identifier,
    isBlankPitch: vin === BLANKPITCH_TOKEN,
    ...result.rows[0],
  };
};

const getCurrentShiftNo = async () => {
  try {
    const shiftResult = await db.query(`
      SELECT *
      FROM public.m_shift_master
      WHERE is_active = true
      ORDER BY shift_no
    `);

    const now = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    const currentHour = now.getHours();

    for (const shift of shiftResult.rows) {
      const startHour = getHourFromTime(shift.shift_start_time);
      const endHour = getHourFromTime(shift.shift_end_time);

      if (startHour === null || endHour === null) continue;

      if (!shift.is_overnight) {
        if (currentHour >= startHour && currentHour < endHour) {
          return shift.shift_no;
        }
      } else {
        if (currentHour >= startHour || currentHour < endHour) {
          return shift.shift_no;
        }
      }
    }

    return shiftResult.rows.length ? shiftResult.rows[0].shift_no : null;
  } catch (err) {
    
    return null;
  }
};

/* =====================================================
   VALIDATE VIN
===================================================== */

exports.validateVin = async (req, res) => {
  try {
    const { vin_no } = req.body;

    const vin = normalizeText(vin_no);

    if (!vin) {
      return res.status(400).json({
        success: false,
        message: "VIN No is required",
      });
    }

    const resolvedModel = await resolveModelFromVinInternal(vin);

    if (!resolvedModel) {
      return res.status(400).json({
        success: false,
        message: `No active model found for VIN identifier: ${vin.substring(
          0,
          8
        )}`,
      });
    }

    /*
      Reset activity state when VIN is accepted.
      Activity will become true only after harness barcode OK.
      For BLANKPITCH, mark activity done and publish bypass 1.
    */
    activeHarnessCycle = {
      vin: resolvedModel.vin,
      activityDone: resolvedModel.isBlankPitch ? true : false,
      result: resolvedModel.isBlankPitch ? "BYPASS" : null,
      lastBarcode: null,
      updatedAt: new Date(),
    };

    let blankPitchBypassPublished = false;

    if (resolvedModel.isBlankPitch) {
      await publishBlankPitchBypass("validateVin");
      blankPitchBypassPublished = true;
    }

    return res.status(200).json({
      success: true,
      vin_no: resolvedModel.vin,
      identifier: resolvedModel.identifier,
      model_id: resolvedModel.model_id,
      model_name: resolvedModel.model_name,
      model_code: resolvedModel.model_code,
      stage_no: FIXED_STAGE_NO,
      isBlankPitch: resolvedModel.isBlankPitch,
      blankPitchBypassPublished,
      bypassTopic: TOPICS.STAGE_BYPASS,
      lineSignals,
      activeHarnessCycle,
      message: resolvedModel.isBlankPitch
        ? "BLANKPITCH accepted and ST2011_StageBypass = 1 published"
        : "VIN accepted",
    });
  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: "Error validating VIN",
      error: error.message,
    });
  }
};

/* =====================================================
   GET HARNESS REQUIREMENTS
===================================================== */

exports.getHarnessRequirements = async (req, res) => {
  try {
    const { vin_no } = req.body;

    if (!vin_no) {
      return res.status(400).json({
        success: false,
        message: "vin_no is required",
      });
    }

    const vin = normalizeText(vin_no);

    const resolvedModel = await resolveModelFromVinInternal(vin);

    if (!resolvedModel) {
      return res.status(400).json({
        success: false,
        message: `No active model found for VIN identifier: ${vin.substring(
          0,
          8
        )}`,
      });
    }

    /*
      Extra safety:
      If frontend directly calls requirements with BLANKPITCH,
      publish bypass 1 here also.
    */
    let blankPitchBypassPublished = false;

    if (resolvedModel.isBlankPitch) {
      await publishBlankPitchBypass("getHarnessRequirements");
      blankPitchBypassPublished = true;

      activeHarnessCycle = {
        vin: resolvedModel.vin,
        activityDone: true,
        result: "BYPASS",
        lastBarcode: null,
        updatedAt: new Date(),
      };
    }

    const modelResult = await db.query(
      `
      SELECT *
      FROM public.m_model
      WHERE model_id = $1
        AND is_active = true
      LIMIT 1
      `,
      [resolvedModel.model_id]
    );

    if (!modelResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Model not found in m_model",
      });
    }

    const model = modelResult.rows[0];

    const routeResult = await db.query(
      `
      SELECT *
      FROM public.m_route
      WHERE model_id = $1
        AND is_active = true
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [model.model_id]
    );

    if (!routeResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    const route = routeResult.rows[0];

    const routeStepResult = await db.query(
      `
      SELECT
        rs.route_step_id,
        rs.seq_no,
        rs.mandatory,
        rs.allow_bypass,
        rs.allow_repeat,
        rs.max_retries,

        st.stage_id,
        st.stage_name,
        st.stage_no,

        op.operation_id,
        op.operation_name,
        op.operation_type,
        op.process_type
      FROM public.m_route_step rs
      JOIN public.m_stage st
        ON rs.stage_id = st.stage_id
      JOIN public.m_operation op
        ON rs.operation_id = op.operation_id
      WHERE rs.route_id = $1
        AND st.stage_no = $2
      LIMIT 1
      `,
      [route.route_id, FIXED_STAGE_NO]
    );

    if (!routeStepResult.rows.length) {
      return res.status(404).json({
        success: false,
        message: `Stage ${FIXED_STAGE_NO} not found in route`,
      });
    }

    const routeStep = routeStepResult.rows[0];

    let unitData = null;

    try {
      const unitResult = await db.query(
        `
        SELECT
          unit_id,
          plant_id,
          line_id,
          model_id,
          route_id,
          serial_no,
          created_at
        FROM public.t_unit
        WHERE model_id = $1
          AND route_id = $2
        ORDER BY created_at DESC
        LIMIT 1
        `,
        [model.model_id, route.route_id]
      );

      unitData = unitResult.rows.length ? unitResult.rows[0] : null;
    } catch (unitError) {
   
    }

    const partRequirementResult = await db.query(
      `
      SELECT
        rr.req_id AS requirement_id,
        rr.route_step_id,
        rr.qty_required AS required_qty,
        rr.scan_policy,
        rr.mandatory,

        p.part_id,
        p.part_no,
        p.part_name,
        p.trace_type,

        br.rule_id,
        br.regex_pattern,
        br.min_len,
        br.max_len,
        br.allow_duplicate,
        br.model_pos_start,
        br.model_pos_end,
        br.partno_pos_start,
        br.partno_pos_end,
        br.structure
      FROM public.m_route_part_requirement rr
      JOIN public.m_part p
        ON rr.part_id = p.part_id
      LEFT JOIN public.m_part_barcode_rule br
        ON br.part_id = p.part_id
       AND br.is_active = true
      WHERE rr.route_step_id = $1
      ORDER BY p.part_name
      `,
      [routeStep.route_step_id]
    );

    const shift_no = await getCurrentShiftNo();

    const existingScanResult = await db.query(
  `
  SELECT
    scan_id,
    event_ts,
    unit_id,
    route_step_id,
    part_id,
    barcode_value,
    result,
    reason,
    vin_no,
    line_status,
    shift_no,
    payload
  FROM public.t_part_scan
  WHERE UPPER(TRIM(vin_no)) = $1
    AND route_step_id = $2
    AND result = 'OK'
  ORDER BY event_ts DESC
  LIMIT 1
  `,
  [vin, routeStep.route_step_id]
);

const existingScan = existingScanResult.rows.length
  ? existingScanResult.rows[0]
  : null;

const alreadyScanned = Boolean(existingScan);

    return res.status(200).json({
      success: true,
      vin_no: resolvedModel.vin,
      identifier: resolvedModel.identifier,
      model_id: resolvedModel.model_id,
      model_code: resolvedModel.model_code,
      fixed_stage_no: FIXED_STAGE_NO,
      isBlankPitch: resolvedModel.isBlankPitch,
      blankPitchBypassPublished,
      model,
      route,
      routeStep,
      unitData,
      requirements: partRequirementResult.rows,
      alreadyScanned,
existingScan,
      shift_no,
      lineSignals,
      activeHarnessCycle,
      mqtt: {
        result_topic: TOPICS.RESULT,
        stage_bypass_topic: TOPICS.STAGE_BYPASS,
        frame_prepitch_topic: TOPICS.FRAME_PREPITCH,
        frame_pitch_topic: TOPICS.FRAME_PITCH,
      },
    });
  } catch (error) {

    return res.status(500).json({
      success: false,
      message: "Error fetching harness requirements",
      error: error.message,
    });
  }
};

/* =====================================================
   VALIDATE HARNESS PART
===================================================== */

exports.validateHarnessPart = async (req, res) => {
  const client = await db.connect();

  try {
    const { vin_no, barcode_value, requirement_id } = req.body;

    if (!vin_no || !barcode_value || !requirement_id) {
      return res.status(400).json({
        success: false,
        result: "NOK",
        message: "vin_no, barcode_value and requirement_id are required",
      });
    }

    const vin = normalizeText(vin_no);
    const barcode = normalizeText(barcode_value);

    const resolvedModel = await resolveModelFromVinInternal(vin, client);

    if (!resolvedModel) {
      return res.status(400).json({
        success: false,
        result: "NOK",
        message: `No active model found for VIN identifier: ${vin.substring(
          0,
          8
        )}`,
      });
    }

    if (resolvedModel.isBlankPitch) {
      await publishBlankPitchBypass("validateHarnessPart");

      activeHarnessCycle = {
        vin: resolvedModel.vin,
        activityDone: true,
        result: "BYPASS",
        lastBarcode: barcode,
        updatedAt: new Date(),
      };

      return res.status(200).json({
        success: true,
        saved: false,
        result: "BYPASS",
        isBlankPitch: true,
        message: "BLANKPITCH accepted and ST2011_StageBypass = 1 published",
        bypassTopic: TOPICS.STAGE_BYPASS,
        lineSignals,
        activeHarnessCycle,
      });
    }

    const masterResult = await client.query(
      `
      SELECT
        rr.req_id AS requirement_id,
        rr.route_step_id,
        rr.qty_required AS required_qty,
        rr.scan_policy,
        rr.mandatory,

        rs.route_id,

        st.stage_id,
        st.stage_no,
        st.stage_name,

        m.model_id,
        m.model_code,

        p.part_id,
        p.part_no,
        p.part_name,
        p.trace_type,

        br.rule_id,
        br.regex_pattern,
        br.min_len,
        br.max_len,
        br.allow_duplicate,
        br.model_pos_start,
        br.model_pos_end,
        br.partno_pos_start,
        br.partno_pos_end,
        br.structure
      FROM public.m_route_part_requirement rr
      JOIN public.m_route_step rs
        ON rs.route_step_id = rr.route_step_id
      JOIN public.m_stage st
        ON st.stage_id = rs.stage_id
      JOIN public.m_route r
        ON r.route_id = rs.route_id
      JOIN public.m_model m
        ON m.model_id = r.model_id
      JOIN public.m_part p
        ON p.part_id = rr.part_id
      LEFT JOIN public.m_part_barcode_rule br
        ON br.part_id = p.part_id
       AND br.is_active = true
      WHERE rr.req_id = $1
        AND m.model_id = $2
        AND st.stage_no = $3
      LIMIT 1
      `,
      [requirement_id, resolvedModel.model_id, FIXED_STAGE_NO]
    );

    if (!masterResult.rows.length) {
      return res.status(404).json({
        success: false,
        result: "NOK",
        message: `Selected requirement not found for stage ${FIXED_STAGE_NO}`,
      });
    }

    const master = masterResult.rows[0];

    const barcodeLength = barcode.length;

    let result = "OK";
    let reason = null;

    if (master.min_len && barcodeLength < Number(master.min_len)) {
  result = "WRONG_PART_SCANNED";
  reason = `Wrong part scanned. Barcode length is less than min length ${master.min_len}`;
}

if (!reason && master.max_len && barcodeLength > Number(master.max_len)) {
  result = "WRONG_PART_SCANNED";
  reason = `Wrong part scanned. Barcode length is greater than max length ${master.max_len}`;
}

let effectiveRegexPattern = master.regex_pattern;

if (!reason && master.regex_pattern) {
  effectiveRegexPattern = String(master.regex_pattern).replace(
    /PART_CODE/g,
    escapeRegExp(master.part_no)
  );

  const regex = new RegExp(effectiveRegexPattern, "i");

  if (!regex.test(barcode)) {
    result = "WRONG_PART_SCANNED";
    reason = "Wrong part scanned";
  }
}

if (!reason && master.allow_duplicate === false) {
  const duplicateResult = await client.query(
    `
    SELECT scan_id
    FROM public.t_part_scan
    WHERE barcode_value = $1
      AND part_id = $2
      AND result = 'OK'
      AND NOT (
        vin_no = $3
        AND route_step_id = $4
      )
    LIMIT 1
    `,
    [barcode, master.part_id, vin, master.route_step_id]
  );

  if (duplicateResult.rows.length) {
    result = "WRONG_PART_SCANNED";
    reason = "Wrong part scanned. Duplicate barcode not allowed";
  }
}

    if (!reason && master.allow_duplicate === false) {
      const duplicateResult = await client.query(
        `
        SELECT scan_id
        FROM public.t_part_scan
        WHERE barcode_value = $1
          AND part_id = $2
          AND result = 'OK'
          AND NOT (
            vin_no = $3
            AND route_step_id = $4
          )
        LIMIT 1
        `,
        [barcode, master.part_id, vin, master.route_step_id]
      );

      if (duplicateResult.rows.length) {
        result = "NOK";
        reason = "Duplicate barcode not allowed";
      }
    }

    const shift_no = await getCurrentShiftNo();

    const unitResult = await client.query(
      `
      SELECT unit_id
      FROM public.t_unit
      WHERE model_id = $1
        AND route_id = $2
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [master.model_id, master.route_id]
    );

    if (!unitResult.rows.length) {
      return res.status(404).json({
        success: false,
        result: "NOK",
        message: "Unit not found for this model/route",
      });
    }

    const unit_id = unitResult.rows[0].unit_id;

    const alreadyScanResult = await client.query(
  `
  SELECT
    scan_id,
    event_ts,
    barcode_value,
    result,
    vin_no,
    route_step_id
  FROM public.t_part_scan
  WHERE UPPER(TRIM(vin_no)) = $1
    AND route_step_id = $2
    AND result = 'OK'
  ORDER BY event_ts DESC
  LIMIT 1
  `,
  [vin, master.route_step_id]
);

if (alreadyScanResult.rows.length) {
  const oldScan = alreadyScanResult.rows[0];

  return res.status(200).json({
    success: false,
    saved: false,
    result: "ALREADY_SCANNED",
    displayResult: "ALREADY SCANNED",
    alreadyScanned: true,
    existingScan: oldScan,
    message: `This VIN is already scanned for ST${FIXED_STAGE_NO}. Barcode: ${
      oldScan.barcode_value || "-"
    }`,
    lineSignals,
    activeHarnessCycle,
  });
}

    const payload = {
      vin,
      identifier: resolvedModel.identifier,
      vin_identifier_id: resolvedModel.vin_identifier_id,

      stage_no: master.stage_no,
      stage_name: master.stage_name,
      shift_no,

      model_id: master.model_id,
      model_code: master.model_code,

      requirement_id: master.requirement_id,
      route_step_id: master.route_step_id,

      part_id: master.part_id,
      part_no: master.part_no,
      part_name: master.part_name,
      required_qty: master.required_qty,

      scanned_barcode: barcode,
      regex_pattern: master.regex_pattern,
      effective_regex_pattern: effectiveRegexPattern,
      min_len: master.min_len,
      max_len: master.max_len,
      allow_duplicate: master.allow_duplicate,

      result,
      reason,
      completed_at: new Date().toISOString(),

      mqtt: {
        result_topic: TOPICS.RESULT,
        stage_bypass_topic: TOPICS.STAGE_BYPASS,
        frame_prepitch_topic: TOPICS.FRAME_PREPITCH,
        frame_pitch_topic: TOPICS.FRAME_PITCH,
        framePrePitch: lineSignals.framePrePitch,
        framePitch: lineSignals.framePitch,
      },
    };

    /* =====================================================
   WRONG PART / NOK CASE
   Do not save in t_part_scan
===================================================== */

if (result !== "OK") {
  activeHarnessCycle = {
    vin,
    activityDone: false,
    result: "WRONG_PART_SCANNED",
    lastBarcode: barcode,
    updatedAt: new Date(),
  };

  let published = false;
  let publishedValue = null;
  let publishSource = null;

  if (
    Number(lineSignals.framePrePitch || 0) === 1 ||
    Number(lineSignals.framePitch || 0) === 1
  ) {
    publishedValue = 0;
    publishSource = "WRONG_PART_SCANNED_DURING_PREPITCH_OR_PITCH";

    published = await publishOnce(
      `ST2011|${publishSource}|${vin}|${barcode}|${
        master.route_step_id
      }|${Date.now()}`,
      0
    );
  }

  return res.status(200).json({
    success: false,
    saved: false,
    result: "WRONG_PART_SCANNED",
    displayResult: "WRONG PART SCANNED",
    message: reason || "Wrong part scanned. Please scan correct harness barcode.",
    scan: null,
    master,
    payload,
    shift_no,
    published,
    publishedValue,
    publishSource,
    topic: TOPICS.RESULT,
    stageBypassTopic: TOPICS.STAGE_BYPASS,
    lineSignals,
    activeHarnessCycle,
  });
}

    const upsertResult = await client.query(
      `
      INSERT INTO public.t_part_scan
      (
        unit_id,
        route_step_id,
        part_id,
        barcode_value,
        result,
        reason,
        vin_no,
        line_status,
        shift_no,
        payload
      )
      VALUES
      (
        $1,$2,$3,$4,$5,$6,$7,'INTERLOCK',$8,$9::jsonb
      )
      ON CONFLICT ON CONSTRAINT uq_t_part_scan_vin_stage
      DO UPDATE SET
        unit_id = EXCLUDED.unit_id,
        part_id = EXCLUDED.part_id,
        barcode_value = EXCLUDED.barcode_value,
        result = EXCLUDED.result,
        reason = EXCLUDED.reason,
        line_status = EXCLUDED.line_status,
        shift_no = EXCLUDED.shift_no,
        payload = EXCLUDED.payload,
        event_ts = NOW()
      RETURNING scan_id, event_ts, xmax = 0 AS inserted
      `,
      [
        unit_id,
        master.route_step_id,
        master.part_id,
        barcode,
        result,
        reason,
        vin,
        shift_no,
        JSON.stringify(payload),
      ]
    );


    /*
      MQTT RESULT FLOW:

      1. Harness OK before FramePrePitch:
         publish ST2011_Result = 1 immediately.

      2. FramePrePitch hits and activity not done:
         MQTT handler publishes ST2011_Result = 0.

      3. Harness OK between FramePrePitch and FramePITCH:
         publish ST2011_Result = 1 immediately.

      4. FramePITCH hits:
         MQTT handler does final check and publishes 1/0.
    */
    let published = false;
    let publishedValue = null;
    let publishSource = null;

    if (result === "OK") {
      activeHarnessCycle = {
        vin,
        activityDone: true,
        result: "OK",
        lastBarcode: barcode,
        updatedAt: new Date(),
      };

      publishedValue = 1;

      if (isBeforePrePitch()) {
        publishSource = "HARNESS_OK_BEFORE_PREPITCH";
      } else if (isWithinPrePitchToPitchWindow()) {
        publishSource = "HARNESS_OK_WITHIN_PREPITCH_TO_PITCH";
      } else if (Number(lineSignals.framePitch || 0) === 1) {
        publishSource = "HARNESS_OK_AFTER_PITCH";
      } else {
        publishSource = "HARNESS_OK";
      }

      published = await publishOnce(
        `ST2011|${publishSource}|${vin}|${barcode}|${
          master.route_step_id
        }|${
          activeHarnessCycle.updatedAt
            ? new Date(activeHarnessCycle.updatedAt).getTime()
            : Date.now()
        }`,
        1
      );

      
    } else {
      activeHarnessCycle = {
        vin,
        activityDone: false,
        result: "NOK",
        lastBarcode: barcode,
        updatedAt: new Date(),
      };

      if (
        Number(lineSignals.framePrePitch || 0) === 1 ||
        Number(lineSignals.framePitch || 0) === 1
      ) {
        publishedValue = 0;
        publishSource = "HARNESS_NOK_DURING_PREPITCH_OR_PITCH";

        published = await publishOnce(
          `ST2011|${publishSource}|${vin}|${barcode}|${
            master.route_step_id
          }|${Date.now()}`,
          0
        );

       
      }
    }

    return res.status(200).json({
      success: result === "OK",
      saved: true,
      result,
      message:
        result === "OK"
          ? "Harness barcode accepted, saved in t_part_scan and ST2011_Result = 1 published"
          : `${reason || "Harness barcode rejected"} and saved in t_part_scan`,
      scan: upsertResult.rows[0],
      master,
      payload,
      shift_no,
      published,
      publishedValue,
      publishSource,
      topic: TOPICS.RESULT,
      stageBypassTopic: TOPICS.STAGE_BYPASS,
      lineSignals,
      activeHarnessCycle,
    });
  } catch (error) {
  

    return res.status(500).json({
      success: false,
      result: "NOK",
      message: "Error validating harness barcode",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

/* =====================================================
   API: SIGNALS
===================================================== */

exports.getSignals = async (req, res) => {
  return res.status(200).json({
    success: true,
    stage_no: FIXED_STAGE_NO,
    topics: TOPICS,
    lineSignals,
    activeHarnessCycle,
  });
};