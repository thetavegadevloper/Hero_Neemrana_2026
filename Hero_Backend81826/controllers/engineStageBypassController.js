
// const mqtt = require("mqtt");
// const crypto = require("crypto");
// const pool = require("../db");

// /* =========================================================
//    MQTT CONFIG
// ========================================================= */

// const MQTT_URL = "mqtt://localhost:1883";

// const MQTT_OPTIONS = {
//   username: "mqttuser",
//   password: "Theta@123",
//   reconnectPeriod: 5000,
//   connectTimeout: 30000,
//   clean: true,
// };

// const PITCH_CHECK_DELAY_MS = Number(
//   process.env.PITCH_CHECK_DELAY_MS || 3000
// );

// const ENGINE_PITCH_TOPIC = "PITCH";
// const FRAME_PITCH_TOPIC = "FramePITCH";

// const PITCH_TOPICS = [
//   ENGINE_PITCH_TOPIC,
//   FRAME_PITCH_TOPIC,
// ];

// /* =========================================================
//    MEMORY STORE
// ========================================================= */

// const activeBypassPlans = new Map();

// const pendingPublishKeys = new Set();
// const pendingPublishTimers = new Map();

// let mqttClient = null;
// let mqttConnected = false;
// let watcherStarted = false;
// const checkingTypes = new Set();
// const pitchCheckTimers = new Map();
// const pitchCheckPendingTypes = new Set();

// /* =========================================================
//    HELPERS
// ========================================================= */

// function cleanText(value) {
//   return String(value || "").trim();
// }

// function normalizeType(value) {
//   const v = String(value || "").trim().toUpperCase();

//   if (v === "ENGINE") return "ENGINE";
//   if (v === "VIN") return "VIN";

//   return null;
// }

// function createId() {
//   if (crypto.randomUUID) return crypto.randomUUID();
//   return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
// }

// function getTopic(stageNo) {
//   return `ST${stageNo}_StageBypass`;
// }

// function getPublishKey(planId, stageId) {
//   return `${planId}:${stageId}`;
// }

// function cancelPendingForPlan(planId) {
//   const prefix = `${planId}:`;

//   for (const [key, timer] of pendingPublishTimers.entries()) {
//     if (key.startsWith(prefix)) {
//       clearTimeout(timer);
//       pendingPublishTimers.delete(key);
//       pendingPublishKeys.delete(key);
//     }
//   }
// }

// function cancelAllPendingPublishes() {
//   for (const timer of pendingPublishTimers.values()) {
//     clearTimeout(timer);
//   }

//   pendingPublishTimers.clear();
//   pendingPublishKeys.clear();
// }

// function getSafeUserForLog(user) {
//   if (!user || typeof user !== "object") {
//     return null;
//   }

//   return {
//     user_id: user.user_id || user.id || null,
//     username: user.username || null,
//     full_name: user.full_name || user.fullName || null,
//     role: user.role || null,
//   };
// }

// function getLoggedInUserFromRequest(req) {
//   const body = req.body || {};
//   const authUser =
//     req.user ||
//     req.userData ||
//     req.authUser ||
//     req.currentUser ||
//     {};

//   const validValue = (value) => {
//     const text = cleanText(value);

//     if (!text) return "";
//     if (text.toUpperCase() === "UNKNOWN") return "";

//     return text;
//   };

//   const bypassedBy =
//     validValue(authUser.user_id) ||
//     validValue(authUser.id) ||
//     validValue(authUser.username) ||
//     validValue(authUser.email) ||
//     validValue(body.bypassed_by) ||
//     validValue(body.user_id);

//   const bypassedByName =
//     validValue(authUser.full_name) ||
//     validValue(authUser.fullName) ||
//     validValue(authUser.username) ||
//     validValue(authUser.name) ||
//     validValue(body.bypassed_by_name) ||
//     validValue(body.full_name) ||
//     validValue(body.user_name);

//   return {
//     bypassed_by: bypassedBy || null,
//     bypassed_by_name: bypassedByName || null,
//   };
// }

// function ensureMqttClient() {
//   if (mqttClient) return mqttClient;

//   mqttClient = mqtt.connect(MQTT_URL, MQTT_OPTIONS);

//   mqttClient.on("connect", () => {
//     mqttConnected = true;

  

//     mqttClient.subscribe(
//       PITCH_TOPICS,
//       { qos: 1 },
//       (error, granted) => {
//         if (error) {
         
          
//           return;
//         }

       
//       }
//     );
//   });

//   mqttClient.on("message", (topic, message) => {
//     if (!PITCH_TOPICS.includes(topic)) {
//       return;
//     }

//     handlePitchEvent(topic, message);
//   });

//   mqttClient.on("reconnect", () => {
//     mqttConnected = false;
//   });

//   mqttClient.on("close", () => {
//     mqttConnected = false;
//   });

//   mqttClient.on("error", (error) => {
//     mqttConnected = false;

    
    
//   });

//   return mqttClient;
// }

// function publishMqtt(topic, payload = "1") {
//   return new Promise((resolve, reject) => {
//     const client = ensureMqttClient();

//     client.publish(
//       topic,
//       payload,
//       {
//         qos: 1,
//         retain: false,
//       },
//       (err) => {
//         if (err) return reject(err);
//         resolve();
//       }
//     );
//   });
// }


// async function createMemoryBypassPlanInternal({
//   identifier,
//   identifierType,
//   selectedStageIds,
//   reason,
//   modelCode,
//   bypassedBy,
//   bypassedByName,
// }) {
//   const cleanIdentifier = cleanText(identifier);
//   const cleanType = normalizeType(identifierType);
//   const cleanReason = cleanText(reason);

//   if (!cleanIdentifier) {
//     throw new Error("Engine No / VIN No is required.");
//   }

//   if (!cleanType) {
//     throw new Error("identifierType must be ENGINE or VIN.");
//   }

//   if (!Array.isArray(selectedStageIds) || selectedStageIds.length === 0) {
//     throw new Error("At least one stage must be selected.");
//   }

//   const current = await findCurrentPosition(
//     cleanIdentifier,
//     cleanType
//   );

//   if (!current) {
//     throw new Error("EIN/VIN is not currently available on the line.");
//   }

//   const selectedStages = await getStagesByIds(selectedStageIds);

//   const currentStageNumbers = Array.isArray(current.current_stage_nos)
//     ? current.current_stage_nos.map(Number)
//     : [Number(current.stage_no)];

//   const minimumCurrentStage = Math.min(...currentStageNumbers);

//   const validStages = selectedStages.filter(
//     (stage) =>
//       String(stage.line_id) === String(current.line_id) &&
//       Number(stage.stage_no) >= minimumCurrentStage
//   );

//   if (validStages.length === 0) {
//     throw new Error(
//       "Selected stages are invalid for the current line or position."
//     );
//   }

//   /*
//     Remove any previous active plan for the same EIN/VIN.
//   */
//   for (const [existingPlanId, existingPlan] of activeBypassPlans.entries()) {
//     const sameIdentifier =
//       cleanText(existingPlan.identifier_value).toLowerCase() ===
//       cleanIdentifier.toLowerCase();

//     const sameType =
//       normalizeType(existingPlan.identifier_type) === cleanType;

//     if (sameIdentifier && sameType) {
//       cancelPendingForPlan(existingPlanId);
//       activeBypassPlans.delete(existingPlanId);
//     }
//   }

//   const planId = createId();

//   const plan = {
//     plan_id: planId,

//     identifier_type: cleanType,
//     identifier_value: cleanIdentifier,

//     from_stage_id: current.stage_id,
//     from_stage_no: current.stage_no,
//     from_stage_code: current.stage_code,
//     from_stage_name: current.stage_name,

//     current_positions: current.current_positions || [],
//     current_stage_ids: current.current_stage_ids || [],
//     current_stage_nos: current.current_stage_nos || [],

//     selected_stages: validStages,

//     published_stage_ids: [],
//     pending_stage_ids: [],
//     restored_stage_ids: [],

//     last_publish: null,
//     last_restore: null,

//     reason: cleanReason || "MI rework bypass",

//     model_code: cleanText(modelCode) || null,

//     bypassed_by: bypassedBy || null,
//     bypassed_by_name: bypassedByName || null,

//     bypass_logs: [],

//     source: "ANDROID_REWORK",

//     created_at: new Date().toISOString(),
//   };

//   activeBypassPlans.set(planId, plan);

  

//   setImmediate(() => {
//   checkActiveBypassPlans(cleanType).catch((error) => {
//   });
// });

//   return plan;
// }

// /* =========================================================
//    CURRENT ENGINE / VIN POSITION
// ========================================================= */

// async function findCurrentPositions(identifier, identifierType = null) {
//   const cleanIdentifier = cleanText(identifier);

//   if (!cleanIdentifier) return [];

//   const params = [cleanIdentifier];

//   let typeFilter = "";

//   if (identifierType === "ENGINE" || identifierType === "VIN") {
//     params.push(identifierType);
//     typeFilter = `WHERE identifier_type = $2`;
//   }

//   const query = `
//     WITH matches AS (
//       SELECT
//         'ENGINE'::text AS identifier_type,
//         sei.engine_no AS identifier_value,
//         s.stage_id,
//         s.line_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         s.is_active,
//         sei.updated_at
//       FROM public.t_stage_engine_index sei
//       JOIN public.m_stage s
//         ON s.stage_id = sei.stage_id
//       WHERE lower(btrim(sei.engine_no)) = lower(btrim($1))

//       UNION ALL

//       SELECT
//         'VIN'::text AS identifier_type,
//         svi.vin_no AS identifier_value,
//         s.stage_id,
//         s.line_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         s.is_active,
//         svi.updated_at
//       FROM public.t_stage_vin_index svi
//       JOIN public.m_stage s
//         ON s.stage_id = svi.stage_id
//       WHERE lower(btrim(svi.vin_no)) = lower(btrim($1))
//     )
//     SELECT *
//     FROM matches
//     ${typeFilter}
//     ORDER BY stage_no ASC, updated_at DESC
//   `;

//   const result = await pool.query(query, params);
//   return result.rows || [];
// }

// async function findCurrentPosition(identifier, identifierType = null) {
//   const positions = await findCurrentPositions(identifier, identifierType);

//   if (!positions.length) return null;

//   const basePosition = positions[0];

//   return {
//     ...basePosition,
//     current_positions: positions,
//     current_stage_ids: positions.map((p) => String(p.stage_id)),
//     current_stage_nos: positions.map((p) => Number(p.stage_no)),
//   };
// }

// async function getStagesByIds(stageIds) {
//   if (!Array.isArray(stageIds) || stageIds.length === 0) return [];

//   const result = await pool.query(
//     `
//     SELECT
//       stage_id,
//       line_id,
//       stage_no,
//       stage_code,
//       stage_name,
//       stage_type,
//       is_active
//     FROM public.m_stage
//     WHERE stage_id = ANY($1::uuid[])
//       AND is_active = true
//       AND COALESCE(stage_type, '') <> 'UNRESERVED'
//     ORDER BY stage_no ASC
//     `,
//     [stageIds]
//   );

//   return result.rows;
// }


// async function getStageDefaultBypassStatus(stageId, routeStepId = null) {
//   // Prefer exact route_step_id row if available
//   if (routeStepId) {
//     const exactResult = await pool.query(
//       `
//       SELECT
//         COALESCE(allow_bypass, false) AS allow_bypass
//       FROM public.m_route_step
//       WHERE route_step_id = $1::uuid
//       LIMIT 1
//       `,
//       [routeStepId]
//     );

//     if (exactResult.rows.length > 0) {
//       return Boolean(exactResult.rows[0].allow_bypass);
//     }
//   }

//   // Fallback: stage-wise status
//   const result = await pool.query(
//     `
//     SELECT
//       COALESCE(bool_or(allow_bypass), false) AS allow_bypass
//     FROM public.m_route_step
//     WHERE stage_id = $1::uuid
//     `,
//     [stageId]
//   );

//   return Boolean(result.rows?.[0]?.allow_bypass);
// }

// /* =========================================================
//    STAGE BYPASS LOG INSERT
// ========================================================= */

// async function insertStageBypassLogs(client, payload) {
//   const {
//     selectedStages,
//     reason,
//     bypassedBy,
//     bypassedByName,
//     engineNo,
//     modelCode,
//   } = payload;

//   const stageIds = selectedStages.map((stage) => String(stage.stage_id));

//   if (!stageIds.length) return [];

//   const routeStepResult = await client.query(
//     `
//     SELECT DISTINCT ON (s.stage_id)
//       rs.route_step_id,
//       s.line_id,
//       s.stage_no,
//       s.stage_code,
//       s.stage_name,
//       COALESCE(s.stage_type, '') AS operation_name
//     FROM public.m_stage s
//     JOIN public.m_route_step rs
//       ON rs.stage_id = s.stage_id
//     WHERE s.stage_id = ANY($1::uuid[])
//       AND s.is_active = true
//       AND COALESCE(s.stage_type, '') <> 'UNRESERVED'
//     ORDER BY s.stage_id, rs.route_step_id
//     `,
//     [stageIds]
//   );

//   const rowsToLog = routeStepResult.rows || [];

//   if (!rowsToLog.length) {
//     throw new Error(
//       "No route_step_id found for selected stages. Please check m_route_step mapping."
//     );
//   }

//   const foundStageNos = new Set(rowsToLog.map((row) => Number(row.stage_no)));

//   const missingStages = selectedStages.filter(
//     (stage) => !foundStageNos.has(Number(stage.stage_no))
//   );

//   if (missingStages.length > 0) {
//     const missingText = missingStages
//       .map((stage) => `ST${stage.stage_no} - ${stage.stage_name}`)
//       .join(", ");

//     throw new Error(`Route step mapping missing for: ${missingText}`);
//   }

//   const insertResult = await client.query(
//     `
//     INSERT INTO public.stage_bypass_logs
//     (
//       route_step_id,
//       line_id,
//       model_code,
//       stage_no,
//       stage_code,
//       stage_name,
//       operation_name,
//       allow_bypass,
//       reason,
//       bypassed_by,
//       bypassed_by_name,
//       bypassed_at,
//       created_at,
//       engine_no
//     )
//     SELECT
//       x.route_step_id,
//       x.line_id,
//       $2::varchar,
//       x.stage_no,
//       x.stage_code,
//       x.stage_name,
//       x.operation_name,
//       true,
//       $3::text,
//       $4::varchar,
//       $5::varchar,
//       now(),
//       now(),
//       $6::text
//     FROM (
//       SELECT DISTINCT ON (s.stage_id)
//         rs.route_step_id,
//         s.line_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         COALESCE(s.stage_type, '') AS operation_name
//       FROM public.m_stage s
//       JOIN public.m_route_step rs
//         ON rs.stage_id = s.stage_id
//       WHERE s.stage_id = ANY($1::uuid[])
//         AND s.is_active = true
//         AND COALESCE(s.stage_type, '') <> 'UNRESERVED'
//       ORDER BY s.stage_id, rs.route_step_id
//     ) x
//     RETURNING
//       bypass_log_id,
//       route_step_id,
//       stage_no,
//       stage_name,
//       reason,
//       bypassed_by,
//       bypassed_by_name,
//       engine_no,
//       bypassed_at
//     `,
//     [
//       stageIds,
//       cleanText(modelCode) || null,
//       reason,
//       bypassedBy,
//       bypassedByName,
//       engineNo,
//     ]
//   );

//   return insertResult.rows || [];
// }

// async function restoreBypassStatusForDeletedPlan(plan) {
//   if (!plan) return;

//   const publishedStageIds = Array.isArray(plan.published_stage_ids)
//     ? plan.published_stage_ids.map(String)
//     : [];

//   if (publishedStageIds.length === 0) {
//     return;
//   }

//   const selectedStages = Array.isArray(plan.selected_stages)
//     ? plan.selected_stages
//     : [];

//   for (const stage of selectedStages) {
//     const stageId = String(stage.stage_id);

//     if (!publishedStageIds.includes(stageId)) continue;

//     const allowBypass = await getStageDefaultBypassStatus(stageId);

//     const topic = getTopic(stage.stage_no);
//     const payload = allowBypass ? "1" : "0";

//     await publishMqtt(topic, payload);
//   }
// }

// async function restoreStageBypassAfterEngineLeaves(
//   planId,
//   matchedStage
// ) {
//   const latestPlan = activeBypassPlans.get(planId);

//   if (!latestPlan) return;

//   const matchedStageId = String(matchedStage.stage_id);

//   latestPlan.published_stage_ids = Array.isArray(
//     latestPlan.published_stage_ids
//   )
//     ? latestPlan.published_stage_ids.map(String)
//     : [];

//   latestPlan.restored_stage_ids = Array.isArray(
//     latestPlan.restored_stage_ids
//   )
//     ? latestPlan.restored_stage_ids.map(String)
//     : [];

//   /*
//     Restore only if the stage was previously memory-bypassed.
//   */
//   if (
//     !latestPlan.published_stage_ids.includes(
//       matchedStageId
//     )
//   ) {
//     return;
//   }

//   /*
//     Do not restore repeatedly after the model-based
//     restoration is completed.
//   */
//   if (
//     latestPlan.restored_stage_ids.includes(
//       matchedStageId
//     )
//   ) {
//     return;
//   }

//   /*
//     Find which EIN/VIN is currently present at the
//     previous stage.

//     ENGINE plan -> t_stage_engine_index
//     VIN plan    -> t_stage_vin_index
//   */
//   const currentIdentifier = await getCurrentIdentifierAtStage(
//   matchedStage.stage_id,
//   latestPlan.identifier_type,
//   latestPlan.identifier_value
// );

//   /*
//     No new EIN/VIN has reached the stage yet.

//     Keep the previous stage interlocked temporarily,
//     but do not mark restoration completed.
//   */
//   if (!currentIdentifier?.identifier_value) {
//     const topic = getTopic(matchedStage.stage_no);

//     await publishMqtt(topic, "0");

//     latestPlan.last_restore = {
//       topic,
//       payload: "0",
//       stage_no: matchedStage.stage_no,
//       stage_name: matchedStage.stage_name,
//       current_identifier: null,
//       current_model_code: null,
//       allow_bypass: false,
//       completed: false,
//       restored_at: new Date().toISOString(),
//       reason:
//         "No current EIN/VIN found at stage; temporary interlock published",
//     };

//     activeBypassPlans.set(planId, latestPlan);

//     return;
//   }

//   /*
//     Fetch model according to line:

//     ENGINE:
//       t_engine_scan.engine_no -> sku

//     VIN:
//       t_vin_scan.vin_no -> model_code
//   */
//   const currentModelCode =
//     await getIdentifierModel(
//       currentIdentifier.identifier_value,
//       currentIdentifier.identifier_type
//     );

//   /*
//     If EIN/VIN exists at the stage but its model cannot
//     be found, keep the stage interlocked and retry later.
//   */
//   if (!currentModelCode) {
//     const topic = getTopic(matchedStage.stage_no);

//     await publishMqtt(topic, "0");

//     latestPlan.last_restore = {
//       topic,
//       payload: "0",
//       stage_no: matchedStage.stage_no,
//       stage_name: matchedStage.stage_name,
//       current_identifier:
//         currentIdentifier.identifier_value,
//       current_identifier_type:
//         currentIdentifier.identifier_type,
//       current_model_code: null,
//       allow_bypass: false,
//       completed: false,
//       restored_at: new Date().toISOString(),
//       reason:
//         "Current EIN/VIN model not found; temporary interlock published",
//     };

//     activeBypassPlans.set(planId, latestPlan);

   
    

//     return;
//   }

//   /*
//     Check allow_bypass for the CURRENT model at this
//     previous stage.
//   */
//   const allowBypass =
//     await getModelStageAllowBypass(
//       matchedStage.stage_id,
//       currentModelCode
//     );

//   const topic = getTopic(matchedStage.stage_no);
//   const payload = allowBypass ? "1" : "0";

//   await publishMqtt(topic, payload);

//   const updatedPlan =
//     activeBypassPlans.get(planId);

//   if (!updatedPlan) return;

//   updatedPlan.restored_stage_ids = Array.isArray(
//     updatedPlan.restored_stage_ids
//   )
//     ? updatedPlan.restored_stage_ids.map(String)
//     : [];

//   if (
//     !updatedPlan.restored_stage_ids.includes(
//       matchedStageId
//     )
//   ) {
//     updatedPlan.restored_stage_ids.push(
//       matchedStageId
//     );
//   }

//   updatedPlan.last_restore = {
//     topic,
//     payload,
//     stage_no: matchedStage.stage_no,
//     stage_name: matchedStage.stage_name,

//     current_identifier:
//       currentIdentifier.identifier_value,

//     current_identifier_type:
//       currentIdentifier.identifier_type,

//     current_model_code: currentModelCode,

//     allow_bypass: allowBypass,
//     completed: true,

//     restored_at: new Date().toISOString(),

//     reason:
//       "Stage restored according to the model of the current EIN/VIN",
//   };

//   activeBypassPlans.set(planId, updatedPlan);


//   deleteMemoryBypassPlanIfCompleted(planId);
// }

// async function getCurrentIdentifierAtStage(
//   stageId,
//   identifierType,
//   excludeIdentifier = null
// ) {
//   const cleanType = normalizeType(identifierType);
//   const cleanExcludeIdentifier = cleanText(excludeIdentifier);

//   if (cleanType === "ENGINE") {
//     const result = await pool.query(
//       `
//       SELECT
//         engine_no AS identifier_value,
//         'ENGINE'::text AS identifier_type,
//         stage_id,
//         updated_at
//       FROM public.t_stage_engine_index
//       WHERE stage_id = $1::uuid
//         AND (
//           $2::text IS NULL
//           OR lower(btrim(engine_no)) <> lower(btrim($2))
//         )
//       LIMIT 1
//       `,
//       [stageId, cleanExcludeIdentifier || null]
//     );

//     return result.rows[0] || null;
//   }

//   if (cleanType === "VIN") {
//     const result = await pool.query(
//       `
//       SELECT
//         vin_no AS identifier_value,
//         'VIN'::text AS identifier_type,
//         stage_id,
//         updated_at
//       FROM public.t_stage_vin_index
//       WHERE stage_id = $1::uuid
//         AND (
//           $2::text IS NULL
//           OR lower(btrim(vin_no)) <> lower(btrim($2))
//         )
//       LIMIT 1
//       `,
//       [stageId, cleanExcludeIdentifier || null]
//     );

//     return result.rows[0] || null;
//   }

//   return null;
// }


// function isMemoryBypassPlanCompleted(plan) {
//   if (!plan) return false;

//   const selectedStageIds = Array.isArray(plan.selected_stages)
//     ? plan.selected_stages.map((stage) => String(stage.stage_id))
//     : [];

//   if (selectedStageIds.length === 0) return false;

//   const publishedStageIds = new Set(
//     Array.isArray(plan.published_stage_ids)
//       ? plan.published_stage_ids.map(String)
//       : []
//   );

//   const restoredStageIds = new Set(
//     Array.isArray(plan.restored_stage_ids)
//       ? plan.restored_stage_ids.map(String)
//       : []
//   );

//   const pendingStageIds = new Set(
//     Array.isArray(plan.pending_stage_ids)
//       ? plan.pending_stage_ids.map(String)
//       : []
//   );

//   return selectedStageIds.every(
//     (stageId) =>
//       publishedStageIds.has(stageId) &&
//       restoredStageIds.has(stageId) &&
//       !pendingStageIds.has(stageId)
//   );
// }

// function deleteMemoryBypassPlanIfCompleted(planId) {
//   const plan = activeBypassPlans.get(planId);

//   if (!plan) return false;

//   if (!isMemoryBypassPlanCompleted(plan)) return false;

//   cancelPendingForPlan(planId);
//   activeBypassPlans.delete(planId);


//   return true;
// }

// /* =========================================================
//    DELAYED PUBLISH LOGIC
// ========================================================= */

// async function publishMatchedStage(planId, matchedStage) {
//   const matchedStageId = String(matchedStage.stage_id);
//   const publishKey = getPublishKey(planId, matchedStageId);

//   if (pendingPublishKeys.has(publishKey)) {
//     return;
//   }

//   const latestPlan = activeBypassPlans.get(planId);

//   if (!latestPlan) {
//     return;
//   }

//   latestPlan.published_stage_ids = Array.isArray(
//     latestPlan.published_stage_ids
//   )
//     ? latestPlan.published_stage_ids.map(String)
//     : [];

//   if (
//     latestPlan.published_stage_ids.includes(
//       matchedStageId
//     )
//   ) {
//     return;
//   }

//   pendingPublishKeys.add(publishKey);

//   try {
//     const latestPositions = await findCurrentPositions(
//       latestPlan.identifier_value,
//       latestPlan.identifier_type
//     );

//     const latestStageIdSet = new Set(
//       latestPositions.map((position) =>
//         String(position.stage_id)
//       )
//     );

//     if (!latestStageIdSet.has(matchedStageId)) {
     
      

//       return;
//     }

//     const topic = getTopic(matchedStage.stage_no);

//     await publishMqtt(topic, "1");

//     latestPlan.published_stage_ids.push(
//       matchedStageId
//     );

//     latestPlan.pending_stage_ids = (
//       latestPlan.pending_stage_ids || []
//     ).filter(
//       (id) => String(id) !== matchedStageId
//     );

//     latestPlan.last_publish = {
//       topic,
//       payload: "1",
//       stage_id: matchedStageId,
//       stage_no: matchedStage.stage_no,
//       stage_name: matchedStage.stage_name,
//       published_at: new Date().toISOString(),
//     };

//     activeBypassPlans.set(planId, latestPlan);

//   } catch (error) {
    
    
//   } finally {
//     pendingPublishKeys.delete(publishKey);
//   }
// }

// function handlePitchEvent(topic, message) {
//   const payload = cleanText(message?.toString());

//   if (payload !== "1") {
//     return;
//   }

//   let identifierType = null;

//   if (topic === ENGINE_PITCH_TOPIC) {
//     identifierType = "ENGINE";
//   } else if (topic === FRAME_PITCH_TOPIC) {
//     identifierType = "VIN";
//   } else {
//     return;
//   }


//   schedulePitchCheck(identifierType, topic);
// }

// function schedulePitchCheck(identifierType, topic) {
//   const cleanType = normalizeType(identifierType);

//   if (!cleanType) {
//     return;
//   }

//   if (pitchCheckPendingTypes.has(cleanType)) {
//     return;
//   }

//   pitchCheckPendingTypes.add(cleanType);

//   const timer = setTimeout(async () => {
//     try {
//       const result = await checkActiveBypassPlans(cleanType);

//       // console.log("[AUTO-BYPASS] Pitch-based check completed", {
//       //   topic,
//       //   identifier_type: cleanType,
//       //   executed: result?.executed,
//       //   reason: result?.reason,
//       //   error: result?.error || null,
//       // });
//     } catch (error) {
//       // console.error("[AUTO-BYPASS] Pitch-based check failed", {
//       //   topic,
//       //   identifier_type: cleanType,
//       //   error: error.message,
//       // });
//     } finally {
//       pitchCheckPendingTypes.delete(cleanType);
//       pitchCheckTimers.delete(cleanType);
//     }
//   }, PITCH_CHECK_DELAY_MS);

//   pitchCheckTimers.set(cleanType, timer);
// }

// /* =========================================================
//    WATCHER
// ========================================================= */

// async function checkActiveBypassPlans(identifierTypeFilter = null) {
//   const cleanFilterType =
//     normalizeType(identifierTypeFilter) || "ALL";

//   if (checkingTypes.has(cleanFilterType)) {
//     return {
//       executed: false,
//       reason: "CHECK_ALREADY_RUNNING",
//       identifier_type: cleanFilterType,
//     };
//   }

//   if (activeBypassPlans.size === 0) {
//     return {
//       executed: false,
//       reason: "NO_ACTIVE_PLANS",
//     };
//   }

//   const matchingPlanExists = Array.from(
//     activeBypassPlans.values()
//   ).some((plan) => {
//     if (cleanFilterType === "ALL") {
//       return true;
//     }

//     return (
//       normalizeType(plan.identifier_type) ===
//       cleanFilterType
//     );
//   });

//   if (!matchingPlanExists) {
//     return {
//       executed: false,
//       reason: "NO_MATCHING_ACTIVE_PLANS",
//       identifier_type: cleanFilterType,
//     };
//   }

//   checkingTypes.add(cleanFilterType);

//   try {
//     // console.log("[AUTO-BYPASS] Checking plans", {
//     //   count: activeBypassPlans.size,
//     // });

//     for (const [planId, plan] of activeBypassPlans.entries()) {
//   if (
//     cleanFilterType !== "ALL" &&
//     normalizeType(plan.identifier_type) !==
//       cleanFilterType
//   ) {
//     continue;
//   }

//       const currentPositions = await findCurrentPositions(
//         plan.identifier_value,
//         plan.identifier_type
//       );

//       const currentStageIdSet = new Set(
//         currentPositions.map((position) => String(position.stage_id))
//       );

//       // Update the plan with the latest live position
//       plan.current_positions = currentPositions;
//       plan.current_stage_ids = currentPositions.map((position) =>
//         String(position.stage_id)
//       );
//       plan.current_stage_nos = currentPositions.map((position) =>
//         Number(position.stage_no)
//       );

//       activeBypassPlans.set(planId, plan);

//       // console.log("[AUTO-BYPASS] Live position", {
//       //   plan_id: planId,
//       //   identifier: plan.identifier_value,
//       //   current_stages: currentPositions.map((position) => ({
//       //     stage_id: String(position.stage_id),
//       //     stage_no: Number(position.stage_no),
//       //     stage_name: position.stage_name,
//       //   })),
//       //   selected_stages: (plan.selected_stages || []).map((stage) => ({
//       //     stage_id: String(stage.stage_id),
//       //     stage_no: Number(stage.stage_no),
//       //     stage_name: stage.stage_name,
//       //   })),
//       // });

//       for (const matchedStage of plan.selected_stages || []) {
//         const matchedStageId = String(matchedStage.stage_id);

//         const isEngineCurrentlyOnThisStage =
//           currentStageIdSet.has(matchedStageId);

//         const alreadyPublished = (
//           plan.published_stage_ids || []
//         ).map(String).includes(matchedStageId);

//         const alreadyRestored = (
//           plan.restored_stage_ids || []
//         ).map(String).includes(matchedStageId);

//         const publishKey = getPublishKey(planId, matchedStageId);

//         // console.log("[AUTO-BYPASS] Stage check", {
//         //   plan_id: planId,
//         //   stage_no: matchedStage.stage_no,
//         //   matched: isEngineCurrentlyOnThisStage,
//         //   published: alreadyPublished,
//         //   restored: alreadyRestored,
//         //   pending: pendingPublishKeys.has(publishKey),
//         // });

//         if (isEngineCurrentlyOnThisStage) {
//           if (alreadyPublished) continue;
//           if (alreadyRestored) continue;
//           if (pendingPublishKeys.has(publishKey)) continue;

//           // console.log("[AUTO-BYPASS] Selected stage matched", {
//           //   plan_id: planId,
//           //   stage_no: matchedStage.stage_no,
//           //   topic: getTopic(matchedStage.stage_no),
//           // });

//           await publishMatchedStage(planId, matchedStage);
// continue;
//         }

//         if (alreadyPublished && !alreadyRestored) {
//           if (pendingPublishKeys.has(publishKey)) {
//             const timer = pendingPublishTimers.get(publishKey);

//             if (timer) {
//               clearTimeout(timer);
//             }

//             pendingPublishTimers.delete(publishKey);
//             pendingPublishKeys.delete(publishKey);
//           }

//           await restoreStageBypassAfterEngineLeaves(
//             planId,
//             matchedStage
//           );
//         }
//       }
//     }

//     return {
//       executed: true,
//       reason: "CHECK_COMPLETED",
//     };
//   } catch (error) {
    
    

//     return {
//       executed: false,
//       reason: "CHECK_FAILED",
//       error: error.message,
//     };
//   } finally {
//   checkingTypes.delete(cleanFilterType);
// }
// }

// async function getIdentifierModel(
//   identifierValue,
//   identifierType
// ) {
//   const cleanIdentifier = cleanText(identifierValue);
//   const cleanType = normalizeType(identifierType);

//   if (!cleanIdentifier || !cleanType) {
//     return null;
//   }

//   /*
//     ENGINE LINE:
//     t_engine_scan.engine_no -> sku
//   */
//   if (cleanType === "ENGINE") {
//     const result = await pool.query(
//       `
//       SELECT
//         engine_no,
//         sku AS model_code
//       FROM public.t_engine_scan
//       WHERE lower(btrim(engine_no)) =
//             lower(btrim($1))
//       LIMIT 1
//       `,
//       [cleanIdentifier]
//     );

//     return result.rows[0]?.model_code || null;
//   }

//   /*
//     FRAME LINE:
//     t_vin_scan.vin_no -> model_code
//   */
//   if (cleanType === "VIN") {
//     const result = await pool.query(
//       `
//       SELECT
//         vin_no,
//         model_code
//       FROM public.t_vin_scan
//       WHERE lower(btrim(vin_no)) =
//             lower(btrim($1))
//       LIMIT 1
//       `,
//       [cleanIdentifier]
//     );

//     return result.rows[0]?.model_code || null;
//   }

//   return null;
// }

// async function getModelStageAllowBypass(stageId, modelCode) {
//   const cleanModelCode = cleanText(modelCode);

//   if (!stageId || !cleanModelCode) {
    
    

//     // Safe default: interlock
//     return false;
//   }

//   const result = await pool.query(
//   `
//   SELECT
//     rs.route_step_id,
//     COALESCE(rs.allow_bypass, false) AS allow_bypass
//   FROM public.m_route_step rs
//   INNER JOIN public.m_route r
//     ON r.route_id = rs.route_id
//   INNER JOIN public.m_model m
//     ON m.model_id = r.model_id
//   WHERE rs.stage_id = $1::uuid
//     AND lower(btrim(m.model_code)) =
//         lower(btrim($2))
//   ORDER BY rs.seq_no ASC
//   LIMIT 1
//   `,
//   [stageId, cleanModelCode]
// );

//   if (!result.rows.length) {
    
    

//     return false;
//   }

//   return Boolean(result.rows[0].allow_bypass);
// }

// function startMemoryBypassWatcher() {
//   if (watcherStarted) {
//     return;
//   }

//   watcherStarted = true;

//   // console.log("[AUTO-BYPASS] Event-based watcher started", {
//   //   engine_pitch_topic: ENGINE_PITCH_TOPIC,
//   //   frame_pitch_topic: FRAME_PITCH_TOPIC,
//   //   pitch_check_delay_ms: PITCH_CHECK_DELAY_MS,
//   // });

//   ensureMqttClient();
// }

// startMemoryBypassWatcher();

// /* =========================================================
//    CONTROLLER METHODS
// ========================================================= */

// exports.getCurrentPosition = async (req, res) => {
//   try {
//     const { identifier, identifier_type } = req.body;

//     const cleanIdentifier = cleanText(identifier);
//     const cleanType = normalizeType(identifier_type);

//     if (!cleanIdentifier) {
//       return res.status(400).json({
//         success: false,
//         message: "Engine No / VIN No is required.",
//       });
//     }

//     const current = await findCurrentPosition(cleanIdentifier, cleanType);

//     if (!current) {
//       return res.status(404).json({
//         success: false,
//         message: "Engine/VIN not found in current stage.",
//       });
//     }

//     return res.json({
//       success: true,
//       current,
//       current_positions: current.current_positions || [],
//     });
//   } catch (error) {
    

//     return res.status(500).json({
//       success: false,
//       message: "Failed to get current position.",
//       error: error.message,
//     });
//   }
// };

// exports.createMemoryBypassPlan = async (req, res) => {
//   const client = await pool.connect();

//   try {
//     const {
//       identifier,
//       identifier_type,
//       selected_stage_ids,
//       reason,
//       model_code,
//     } = req.body;

//     const cleanIdentifier = cleanText(identifier);
//     const cleanType = normalizeType(identifier_type);
//     const cleanReason = cleanText(reason);

//     if (!cleanIdentifier) {
//       return res.status(400).json({
//         success: false,
//         message: "Engine No / VIN No is required.",
//       });
//     }

//     if (!cleanType) {
//       return res.status(400).json({
//         success: false,
//         message: "identifier_type should be ENGINE or VIN.",
//       });
//     }

//     if (!Array.isArray(selected_stage_ids) || selected_stage_ids.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select at least one stage.",
//       });
//     }

//     if (!cleanReason) {
//       return res.status(400).json({
//         success: false,
//         message: "Bypass reason is required.",
//       });
//     }

//     if (cleanReason.length < 3) {
//       return res.status(400).json({
//         success: false,
//         message: "Bypass reason should be at least 3 characters.",
//       });
//     }

//     const current = await findCurrentPosition(cleanIdentifier, cleanType);

//     if (!current) {
//       return res.status(404).json({
//         success: false,
//         message: "EIN/VIN is not on the Line.",
//       });
//     }

//     const selectedStages = await getStagesByIds(selected_stage_ids);

//     const validStages = selectedStages.filter(
//       (stage) =>
//         String(stage.line_id) === String(current.line_id) &&
//         Number(stage.stage_no) >= Number(current.stage_no)
//     );

//     if (validStages.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Selected stages is invalid. Select base stage and further stages.",
//       });
//     }

// //     console.log("[AUTO-BYPASS] User information received", {
// //   authorization_present: Boolean(req.headers.authorization),
// //   decoded_user: getSafeUserForLog(req.user),
// //   body_user: {
// //     bypassed_by: req.body?.bypassed_by,
// //     bypassed_by_name: req.body?.bypassed_by_name,
// //     user_id: req.body?.user_id,
// //     user_name: req.body?.user_name,
// //     full_name: req.body?.full_name,
// //   },
// // });

// const { bypassed_by, bypassed_by_name } =
//   getLoggedInUserFromRequest(req);

// // console.log("[AUTO-BYPASS] Final bypass user", {
// //   bypassed_by,
// //   bypassed_by_name,
// // });

// if (!bypassed_by || !bypassed_by_name) {
//   return res.status(401).json({
//     success: false,
//     message:
//       "Logged-in user details were not received. Please log in again.",
//   });
// }

// await client.query("BEGIN");

//     const bypassLogRows = await insertStageBypassLogs(client, {
//       selectedStages: validStages,
//       reason: cleanReason,
//       bypassedBy: bypassed_by,
//       bypassedByName: bypassed_by_name,
//       engineNo: cleanIdentifier,
//       modelCode: model_code || current.model_code || current.model_sku || null,
//     });

//     await client.query("COMMIT");

//     for (const [planId, plan] of activeBypassPlans.entries()) {
//       if (
//         plan.identifier_type === cleanType &&
//         plan.identifier_value.toLowerCase() === cleanIdentifier.toLowerCase()
//       ) {
//         cancelPendingForPlan(planId);
//         activeBypassPlans.delete(planId);
//       }
//     }

//     const planId = createId();

//     const plan = {
//       plan_id: planId,
//       identifier_type: cleanType,
//       identifier_value: cleanIdentifier,
//       from_stage_id: current.stage_id,
//       from_stage_no: current.stage_no,
//       from_stage_code: current.stage_code,
//       from_stage_name: current.stage_name,
//       current_positions: current.current_positions || [],
//       current_stage_ids: current.current_stage_ids || [],
//       current_stage_nos: current.current_stage_nos || [],
//       selected_stages: validStages,
//       published_stage_ids: [],
//       pending_stage_ids: [],
//       last_publish: null,
//       restored_stage_ids: [],
// last_restore: null,

//       reason: cleanReason,
//       bypassed_by,
//       bypassed_by_name,
//       bypass_logs: bypassLogRows,

//       created_at: new Date().toISOString(),
//     };

//     activeBypassPlans.set(planId, plan);

// //     console.log("[AUTO-BYPASS] Plan stored", {
// //   plan_id: planId,
// //   identifier: plan.identifier_value,
// //   selected_stage_nos: plan.selected_stages.map(
// //     (stage) => Number(stage.stage_no)
// //   ),
// // });

// setImmediate(() => {
//   checkActiveBypassPlans(cleanType).catch((error) => {
    
//   });
// });

//     return res.json({
//       success: true,
//       message:
//         "Memory bypass plan created successfully and bypass reason logged.",
//       plan,
//       bypass_logs: bypassLogRows,
//     });
//   } catch (error) {
//     try {
//       await client.query("ROLLBACK");
//     } catch (_) {}

    

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create memory bypass plan.",
//       error: error.message,
//     });
//   } finally {
//     client.release();
//   }
// };

// exports.getMemoryBypassPlans = async (req, res) => {
//   try {
//     return res.json({
//       success: true,
//       mqtt_connected: mqttConnected,
//       count: activeBypassPlans.size,
//       data: Array.from(activeBypassPlans.values()),
//     });
//   } catch (error) {
   

//     return res.status(500).json({
//       success: false,
//       message: "Failed to get memory bypass plans.",
//       error: error.message,
//     });
//   }
// };

// exports.deleteMemoryBypassPlan = async (req, res) => {
//   try {
//     const { planId } = req.params;

//     const plan = activeBypassPlans.get(planId);

//     if (!plan) {
//       return res.status(404).json({
//         success: false,
//         message: "Memory bypass plan not found.",
//       });
//     }

//     cancelPendingForPlan(planId);

//     await restoreBypassStatusForDeletedPlan(plan);

//     activeBypassPlans.delete(planId);

//     return res.json({
//       success: true,
//       message:
//         "Memory bypass plan removed and stages are now in the normal state.",
//     });
//   } catch (error) {
    

//     return res.status(500).json({
//       success: false,
//       message: "Failed to delete memory bypass plan.",
//       error: error.message,
//     });
//   }
// };

// exports.clearMemoryBypassPlans = async (req, res) => {
//   try {
//     cancelAllPendingPublishes();

//     for (const [, plan] of activeBypassPlans.entries()) {
//       await restoreBypassStatusForDeletedPlan(plan);
//     }

//     activeBypassPlans.clear();

//     return res.json({
//       success: true,
//       message:
//         "All memory bypass plans cleared and published stages restored from route step allow_bypass.",
//     });
//   } catch (error) {
    

//     return res.status(500).json({
//       success: false,
//       message: "Failed to clear memory bypass plans.",
//       error: error.message,
//     });
//   }
// };

// exports.forceCheckNow = async (req, res) => {
//   try {
//     const result = await checkActiveBypassPlans();

//     return res.json({
//       success: true,
//       executed: result?.executed || false,
//       reason: result?.reason || "UNKNOWN",
//       error: result?.error || null,
//       mqtt_connected: mqttConnected,
//       data: Array.from(activeBypassPlans.values()),
//     });
//   } catch (error) {
    

//     return res.status(500).json({
//       success: false,
//       message: "Force check failed.",
//       error: error.message,
//     });
//   }
// };


// async function deleteMemoryBypassPlansByEngineNo(engineNo) {
//   if (!engineNo) return { deleted: [], skipped_completed: [] };

//   const targetEngine = String(engineNo).trim().toLowerCase();

//   const matchingPlans = Array.from(activeBypassPlans.entries()).filter(
//     ([, plan]) =>
//       String(plan.identifier_value || "").trim().toLowerCase() ===
//       targetEngine
//   );

//   const deletedPlans = [];
//   const skippedCompletedPlans = [];

//   for (const [planId, plan] of matchingPlans) {
//     // Skip plans that are already completed — keep them as history
//     if (isMemoryBypassPlanCompleted(plan)) {
//       skippedCompletedPlans.push({
//         planId,
//         identifier_type: plan.identifier_type,
//         identifier_value: plan.identifier_value,
//       });
//       continue;
//     }

//     try {
//       // Stop any pending 3-sec delayed MQTT publish for this plan
//       cancelPendingForPlan(planId);

//       // Restore stages to their original allow_bypass status,
//       // so nothing stays stuck bypassed / no stale state left behind
//       await restoreBypassStatusForDeletedPlan(plan);

//       // Remove from memory
//       activeBypassPlans.delete(planId);

//       deletedPlans.push({
//         planId,
//         identifier_type: plan.identifier_type,
//         identifier_value: plan.identifier_value,
//       });
//     } catch (error) {
  
//       throw error;
//     }
//   }

//   return {
//     deleted: deletedPlans,
//     skipped_completed: skippedCompletedPlans,
//   };
// }

// exports.deleteMemoryBypassPlansByEngineNo = deleteMemoryBypassPlansByEngineNo;

// exports.createMemoryBypassPlanInternal =
//   createMemoryBypassPlanInternal;





const mqtt = require("mqtt");
const crypto = require("crypto");
const pool = require("../db");

/* =========================================================
   MQTT CONFIG
========================================================= */

const MQTT_URL = "mqtt://localhost:1883";

const MQTT_OPTIONS = {
  username: "mqttuser",
  password: "Theta@123",
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  clean: true,
};

const PITCH_CHECK_DELAY_MS = Number(
  process.env.PITCH_CHECK_DELAY_MS || 3000
);

const ENGINE_PITCH_TOPIC = "PITCH";
const FRAME_PITCH_TOPIC = "FramePITCH";

const PITCH_TOPICS = [
  ENGINE_PITCH_TOPIC,
  FRAME_PITCH_TOPIC,
];

/* =========================================================
   MEMORY STORE
========================================================= */

const activeBypassPlans = new Map();

const pendingPublishKeys = new Set();
const pendingPublishTimers = new Map();

let mqttClient = null;
let mqttConnected = false;
let watcherStarted = false;
const checkingTypes = new Set();
const pitchCheckQueues = new Map();

/* =========================================================
   HELPERS
========================================================= */

function cleanText(value) {
  return String(value || "").trim();
}

function normalizeType(value) {
  const v = String(value || "").trim().toUpperCase();

  if (v === "ENGINE") return "ENGINE";
  if (v === "VIN") return "VIN";

  return null;
}

function createId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getTopic(stageNo) {
  return `ST${stageNo}_StageBypass`;
}

function getPublishKey(planId, stageId) {
  return `${planId}:${stageId}`;
}

function cancelPendingForPlan(planId) {
  const prefix = `${planId}:`;

  for (const [key, timer] of pendingPublishTimers.entries()) {
    if (key.startsWith(prefix)) {
      clearTimeout(timer);
      pendingPublishTimers.delete(key);
      pendingPublishKeys.delete(key);
    }
  }
}

function cancelAllPendingPublishes() {
  for (const timer of pendingPublishTimers.values()) {
    clearTimeout(timer);
  }

  pendingPublishTimers.clear();
  pendingPublishKeys.clear();
}

function getSafeUserForLog(user) {
  if (!user || typeof user !== "object") {
    return null;
  }

  return {
    user_id: user.user_id || user.id || null,
    username: user.username || null,
    full_name: user.full_name || user.fullName || null,
    role: user.role || null,
  };
}

function getLoggedInUserFromRequest(req) {
  const body = req.body || {};
  const authUser =
    req.user ||
    req.userData ||
    req.authUser ||
    req.currentUser ||
    {};

  const validValue = (value) => {
    const text = cleanText(value);

    if (!text) return "";
    if (text.toUpperCase() === "UNKNOWN") return "";

    return text;
  };

  const bypassedBy =
    validValue(authUser.user_id) ||
    validValue(authUser.id) ||
    validValue(authUser.username) ||
    validValue(authUser.email) ||
    validValue(body.bypassed_by) ||
    validValue(body.user_id);

  const bypassedByName =
    validValue(authUser.full_name) ||
    validValue(authUser.fullName) ||
    validValue(authUser.username) ||
    validValue(authUser.name) ||
    validValue(body.bypassed_by_name) ||
    validValue(body.full_name) ||
    validValue(body.user_name);

  return {
    bypassed_by: bypassedBy || null,
    bypassed_by_name: bypassedByName || null,
  };
}

function ensureMqttClient() {
  if (mqttClient) return mqttClient;

  mqttClient = mqtt.connect(MQTT_URL, MQTT_OPTIONS);

  mqttClient.on("connect", () => {
    mqttConnected = true;

  

    mqttClient.subscribe(
      PITCH_TOPICS,
      { qos: 1 },
      (error, granted) => {
        if (error) {
         
          
          return;
        }

       
      }
    );
  });

  mqttClient.on("message", (topic, message) => {
    if (!PITCH_TOPICS.includes(topic)) {
      return;
    }

    handlePitchEvent(topic, message);
  });

  mqttClient.on("reconnect", () => {
    mqttConnected = false;
  });

  mqttClient.on("close", () => {
    mqttConnected = false;
  });

  mqttClient.on("error", (error) => {
    mqttConnected = false;

    
    
  });

  return mqttClient;
}

function publishMqtt(topic, payload = "1") {
  return new Promise((resolve, reject) => {
    const client = ensureMqttClient();

    client.publish(
      topic,
      payload,
      {
        qos: 1,
        retain: false,
      },
      (err) => {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}


async function createMemoryBypassPlanInternal({
  identifier,
  identifierType,
  selectedStageIds,
  reason,
  modelCode,
  bypassedBy,
  bypassedByName,

  // Only identifies where the request came from.
  // It does not change bypass behaviour.
  source = "UNKNOWN",

  // Web creates database audit logs before creating the plan.
  bypassLogs = [],
}) {
  const cleanIdentifier = cleanText(identifier);
  const cleanType = normalizeType(identifierType);
  const cleanReason = cleanText(reason);

  if (!cleanIdentifier) {
    throw new Error("Engine No / VIN No is required.");
  }

  if (!cleanType) {
    throw new Error("identifierType must be ENGINE or VIN.");
  }

  if (!Array.isArray(selectedStageIds) || selectedStageIds.length === 0) {
    throw new Error("At least one stage must be selected.");
  }

  const current = await findCurrentPosition(
    cleanIdentifier,
    cleanType
  );

  if (!current) {
    throw new Error("EIN/VIN is not currently available on the line.");
  }

  const selectedStages = await getStagesByIds(selectedStageIds);

  const currentStageNumbers = Array.isArray(current.current_stage_nos)
    ? current.current_stage_nos.map(Number)
    : [Number(current.stage_no)];

  const minimumCurrentStage = Math.min(...currentStageNumbers);

  const validStages = selectedStages.filter(
    (stage) =>
      String(stage.line_id) === String(current.line_id) &&
      Number(stage.stage_no) >= minimumCurrentStage
  );

  if (validStages.length === 0) {
    throw new Error(
      "Selected stages are invalid for the current line or position."
    );
  }

  /*
    Remove any previous active plan for the same EIN/VIN.
  */
  for (const [existingPlanId, existingPlan] of activeBypassPlans.entries()) {
    const sameIdentifier =
      cleanText(existingPlan.identifier_value).toLowerCase() ===
      cleanIdentifier.toLowerCase();

    const sameType =
      normalizeType(existingPlan.identifier_type) === cleanType;

    if (sameIdentifier && sameType) {
  cancelPendingForPlan(existingPlanId);

  /*
   * Restore stages owned by the previous plan
   * before replacing that same engine/VIN plan.
   */
  try {
    await restoreBypassStatusForDeletedPlan(
      existingPlan
    );
  } catch (restoreError) {
  
  }

  activeBypassPlans.delete(
    existingPlanId
  );
}
  }

  const planId = createId();

  const plan = {
  plan_id: planId,

  identifier_type: cleanType,
  identifier_value: cleanIdentifier,

  from_stage_id: current.stage_id,
  from_stage_no: current.stage_no,
  from_stage_code: current.stage_code,
  from_stage_name: current.stage_name,

  current_positions:
    current.current_positions || [],

  current_stage_ids:
    current.current_stage_ids || [],

  current_stage_nos:
    current.current_stage_nos || [],

  selected_stages: validStages,

  published_stage_ids: [],
  pending_stage_ids: [],
  restored_stage_ids: [],

  last_publish: null,
  last_restore: null,

  reason:
    cleanReason ||
    "Memory stage bypass",

  model_code:
    cleanText(modelCode) || null,

  bypassed_by:
    bypassedBy || null,

  bypassed_by_name:
    bypassedByName || null,

  bypass_logs: Array.isArray(bypassLogs)
    ? bypassLogs
    : [],

  source:
    cleanText(source) || "UNKNOWN",

  created_at: new Date().toISOString(),
};

ensureMqttClient();

activeBypassPlans.set(planId, plan);

setImmediate(() => {
  checkActiveBypassPlans(cleanType).catch(
    (error) => {
     
    }
  );
});

return plan;
}

/* =========================================================
   CURRENT ENGINE / VIN POSITION
========================================================= */

async function findCurrentPositions(identifier, identifierType = null) {
  const cleanIdentifier = cleanText(identifier);

  if (!cleanIdentifier) return [];

  const params = [cleanIdentifier];

  let typeFilter = "";

  if (identifierType === "ENGINE" || identifierType === "VIN") {
    params.push(identifierType);
    typeFilter = `WHERE identifier_type = $2`;
  }

  const query = `
    WITH matches AS (
      SELECT
        'ENGINE'::text AS identifier_type,
        sei.engine_no AS identifier_value,
        s.stage_id,
        s.line_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        s.is_active,
        sei.updated_at
      FROM public.t_stage_engine_index sei
      JOIN public.m_stage s
        ON s.stage_id = sei.stage_id
      WHERE lower(btrim(sei.engine_no)) = lower(btrim($1))

      UNION ALL

      SELECT
        'VIN'::text AS identifier_type,
        svi.vin_no AS identifier_value,
        s.stage_id,
        s.line_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        s.is_active,
        svi.updated_at
      FROM public.t_stage_vin_index svi
      JOIN public.m_stage s
        ON s.stage_id = svi.stage_id
      WHERE lower(btrim(svi.vin_no)) = lower(btrim($1))
    )
    SELECT *
    FROM matches
    ${typeFilter}
    ORDER BY stage_no ASC, updated_at DESC
  `;

  const result = await pool.query(query, params);
  return result.rows || [];
}

async function findCurrentPosition(identifier, identifierType = null) {
  const positions = await findCurrentPositions(identifier, identifierType);

  if (!positions.length) return null;

  const basePosition = positions[0];

  return {
    ...basePosition,
    current_positions: positions,
    current_stage_ids: positions.map((p) => String(p.stage_id)),
    current_stage_nos: positions.map((p) => Number(p.stage_no)),
  };
}

async function getStagesByIds(stageIds) {
  if (!Array.isArray(stageIds) || stageIds.length === 0) return [];

  const result = await pool.query(
    `
    SELECT
      stage_id,
      line_id,
      stage_no,
      stage_code,
      stage_name,
      stage_type,
      is_active
    FROM public.m_stage
    WHERE stage_id = ANY($1::uuid[])
      AND is_active = true
      AND COALESCE(stage_type, '') <> 'UNRESERVED'
    ORDER BY stage_no ASC
    `,
    [stageIds]
  );

  return result.rows;
}


async function getStageDefaultBypassStatus(stageId, routeStepId = null) {
  // Prefer exact route_step_id row if available
  if (routeStepId) {
    const exactResult = await pool.query(
      `
      SELECT
        COALESCE(allow_bypass, false) AS allow_bypass
      FROM public.m_route_step
      WHERE route_step_id = $1::uuid
      LIMIT 1
      `,
      [routeStepId]
    );

    if (exactResult.rows.length > 0) {
      return Boolean(exactResult.rows[0].allow_bypass);
    }
  }

  // Fallback: stage-wise status
  const result = await pool.query(
    `
    SELECT
      COALESCE(bool_or(allow_bypass), false) AS allow_bypass
    FROM public.m_route_step
    WHERE stage_id = $1::uuid
    `,
    [stageId]
  );

  return Boolean(result.rows?.[0]?.allow_bypass);
}

/* =========================================================
   STAGE BYPASS LOG INSERT
========================================================= */

async function insertStageBypassLogs(client, payload) {
  const {
    selectedStages,
    reason,
    bypassedBy,
    bypassedByName,
    engineNo,
    modelCode,
  } = payload;

  const stageIds = selectedStages.map((stage) => String(stage.stage_id));

  if (!stageIds.length) return [];

  const routeStepResult = await client.query(
    `
    SELECT DISTINCT ON (s.stage_id)
      rs.route_step_id,
      s.line_id,
      s.stage_no,
      s.stage_code,
      s.stage_name,
      COALESCE(s.stage_type, '') AS operation_name
    FROM public.m_stage s
    JOIN public.m_route_step rs
      ON rs.stage_id = s.stage_id
    WHERE s.stage_id = ANY($1::uuid[])
      AND s.is_active = true
      AND COALESCE(s.stage_type, '') <> 'UNRESERVED'
    ORDER BY s.stage_id, rs.route_step_id
    `,
    [stageIds]
  );

  const rowsToLog = routeStepResult.rows || [];

  if (!rowsToLog.length) {
    throw new Error(
      "No route_step_id found for selected stages. Please check m_route_step mapping."
    );
  }

  const foundStageNos = new Set(rowsToLog.map((row) => Number(row.stage_no)));

  const missingStages = selectedStages.filter(
    (stage) => !foundStageNos.has(Number(stage.stage_no))
  );

  if (missingStages.length > 0) {
    const missingText = missingStages
      .map((stage) => `ST${stage.stage_no} - ${stage.stage_name}`)
      .join(", ");

    throw new Error(`Route step mapping missing for: ${missingText}`);
  }

  const insertResult = await client.query(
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
      bypassed_by,
      bypassed_by_name,
      bypassed_at,
      created_at,
      engine_no
    )
    SELECT
      x.route_step_id,
      x.line_id,
      $2::varchar,
      x.stage_no,
      x.stage_code,
      x.stage_name,
      x.operation_name,
      true,
      $3::text,
      $4::varchar,
      $5::varchar,
      now(),
      now(),
      $6::text
    FROM (
      SELECT DISTINCT ON (s.stage_id)
        rs.route_step_id,
        s.line_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        COALESCE(s.stage_type, '') AS operation_name
      FROM public.m_stage s
      JOIN public.m_route_step rs
        ON rs.stage_id = s.stage_id
      WHERE s.stage_id = ANY($1::uuid[])
        AND s.is_active = true
        AND COALESCE(s.stage_type, '') <> 'UNRESERVED'
      ORDER BY s.stage_id, rs.route_step_id
    ) x
    RETURNING
      bypass_log_id,
      route_step_id,
      stage_no,
      stage_name,
      reason,
      bypassed_by,
      bypassed_by_name,
      engine_no,
      bypassed_at
    `,
    [
      stageIds,
      cleanText(modelCode) || null,
      reason,
      bypassedBy,
      bypassedByName,
      engineNo,
    ]
  );

  return insertResult.rows || [];
}

async function restoreBypassStatusForDeletedPlan(plan) {
  if (!plan) return;

  const publishedStageIds = Array.isArray(plan.published_stage_ids)
    ? plan.published_stage_ids.map(String)
    : [];

  if (publishedStageIds.length === 0) {
    return;
  }

  const selectedStages = Array.isArray(plan.selected_stages)
    ? plan.selected_stages
    : [];

  for (const stage of selectedStages) {
    const stageId = String(stage.stage_id);

    if (!publishedStageIds.includes(stageId)) continue;

    const allowBypass = await getStageDefaultBypassStatus(stageId);

    const topic = getTopic(stage.stage_no);
    const payload = allowBypass ? "1" : "0";

    await publishMqtt(topic, payload);
  }
}

function findActiveBypassPlanForIdentifierAtStage(
  identifierValue,
  identifierType,
  stageId,
  excludePlanId = null
) {
  const cleanIdentifier =
    cleanText(identifierValue).toLowerCase();

  const cleanType =
    normalizeType(identifierType);

  const cleanStageId =
    String(stageId || "");

  if (
    !cleanIdentifier ||
    !cleanType ||
    !cleanStageId
  ) {
    return null;
  }

  for (
    const [planId, plan]
    of activeBypassPlans.entries()
  ) {
    if (
      excludePlanId &&
      String(planId) ===
        String(excludePlanId)
    ) {
      continue;
    }

    const sameIdentifier =
      cleanText(
        plan.identifier_value
      ).toLowerCase() ===
      cleanIdentifier;

    const sameType =
      normalizeType(
        plan.identifier_type
      ) === cleanType;

    if (!sameIdentifier || !sameType) {
      continue;
    }

    const stageSelected = (
      plan.selected_stages || []
    ).some(
      (stage) =>
        String(stage.stage_id) ===
        cleanStageId
    );

    if (!stageSelected) {
      continue;
    }

    const alreadyRestored = (
      plan.restored_stage_ids || []
    )
      .map(String)
      .includes(cleanStageId);

    if (alreadyRestored) {
      continue;
    }

    return {
      plan_id: planId,
      plan,
    };
  }

  return null;
}

async function restoreStageBypassAfterEngineLeaves(
  planId,
  matchedStage
) {
  const latestPlan = activeBypassPlans.get(planId);

  if (!latestPlan) return;

  const matchedStageId = String(matchedStage.stage_id);

  latestPlan.published_stage_ids = Array.isArray(
    latestPlan.published_stage_ids
  )
    ? latestPlan.published_stage_ids.map(String)
    : [];

  latestPlan.restored_stage_ids = Array.isArray(
    latestPlan.restored_stage_ids
  )
    ? latestPlan.restored_stage_ids.map(String)
    : [];

  /*
    Restore only if the stage was previously memory-bypassed.
  */
  if (
    !latestPlan.published_stage_ids.includes(
      matchedStageId
    )
  ) {
    return;
  }

  /*
    Do not restore repeatedly after the model-based
    restoration is completed.
  */
  if (
    latestPlan.restored_stage_ids.includes(
      matchedStageId
    )
  ) {
    return;
  }

  /*
    Find which EIN/VIN is currently present at the
    previous stage.

    ENGINE plan -> t_stage_engine_index
    VIN plan    -> t_stage_vin_index
  */
  const currentIdentifier = await getCurrentIdentifierAtStage(
  matchedStage.stage_id,
  latestPlan.identifier_type,
  latestPlan.identifier_value
);

  /*
    No new EIN/VIN has reached the stage yet.

    Keep the previous stage interlocked temporarily,
    but do not mark restoration completed.
  */
  if (!currentIdentifier?.identifier_value) {
    const topic = getTopic(matchedStage.stage_no);

    await publishMqtt(topic, "0");

    latestPlan.last_restore = {
      topic,
      payload: "0",
      stage_no: matchedStage.stage_no,
      stage_name: matchedStage.stage_name,
      current_identifier: null,
      current_model_code: null,
      allow_bypass: false,
      completed: false,
      restored_at: new Date().toISOString(),
      reason:
        "No current EIN/VIN found at stage; temporary interlock published",
    };

    activeBypassPlans.set(planId, latestPlan);

    return;
  }


  /*
 * Check whether the next engine/VIN currently at
 * this stage also has an active memory bypass plan
 * selecting the same stage.
 *
 * In that case, do not restore/interlock the stage.
 * Transfer bypass ownership to the next plan.
 */
const nextActiveBypass =
  findActiveBypassPlanForIdentifierAtStage(
    currentIdentifier.identifier_value,
    currentIdentifier.identifier_type,
    matchedStage.stage_id,
    planId
  );

if (nextActiveBypass) {
  const topic =
    getTopic(matchedStage.stage_no);

  /*
   * Keep the stage bypassed for the next engine/VIN.
   */
  await publishMqtt(topic, "1");

  if (
    !latestPlan.restored_stage_ids.includes(
      matchedStageId
    )
  ) {
    latestPlan.restored_stage_ids.push(
      matchedStageId
    );
  }

  latestPlan.last_restore = {
    topic,
    payload: "1",

    stage_no:
      matchedStage.stage_no,

    stage_name:
      matchedStage.stage_name,

    current_identifier:
      currentIdentifier.identifier_value,

    current_identifier_type:
      currentIdentifier.identifier_type,

    next_plan_id:
      nextActiveBypass.plan_id,

    next_plan_source:
      nextActiveBypass.plan.source,

    allow_bypass: true,
    completed: true,

    restored_at:
      new Date().toISOString(),

    reason:
      "Stage remained bypassed because the next EIN/VIN has an active bypass plan",
  };

  activeBypassPlans.set(
    planId,
    latestPlan
  );

  deleteMemoryBypassPlanIfCompleted(
    planId
  );

  return;
}

  const currentModelCode =
    await getIdentifierModel(
      currentIdentifier.identifier_value,
      currentIdentifier.identifier_type
    );

  /*
    If EIN/VIN exists at the stage but its model cannot
    be found, keep the stage interlocked and retry later.
  */
  if (!currentModelCode) {
    const topic = getTopic(matchedStage.stage_no);

    await publishMqtt(topic, "0");

    latestPlan.last_restore = {
      topic,
      payload: "0",
      stage_no: matchedStage.stage_no,
      stage_name: matchedStage.stage_name,
      current_identifier:
        currentIdentifier.identifier_value,
      current_identifier_type:
        currentIdentifier.identifier_type,
      current_model_code: null,
      allow_bypass: false,
      completed: false,
      restored_at: new Date().toISOString(),
      reason:
        "Current EIN/VIN model not found; temporary interlock published",
    };

    activeBypassPlans.set(planId, latestPlan);

   
    

    return;
  }

  /*
    Check allow_bypass for the CURRENT model at this
    previous stage.
  */
  const allowBypass =
    await getModelStageAllowBypass(
      matchedStage.stage_id,
      currentModelCode
    );

  const topic = getTopic(matchedStage.stage_no);
  const payload = allowBypass ? "1" : "0";

  await publishMqtt(topic, payload);

  const updatedPlan =
    activeBypassPlans.get(planId);

  if (!updatedPlan) return;

  updatedPlan.restored_stage_ids = Array.isArray(
    updatedPlan.restored_stage_ids
  )
    ? updatedPlan.restored_stage_ids.map(String)
    : [];

  if (
    !updatedPlan.restored_stage_ids.includes(
      matchedStageId
    )
  ) {
    updatedPlan.restored_stage_ids.push(
      matchedStageId
    );
  }

  updatedPlan.last_restore = {
    topic,
    payload,
    stage_no: matchedStage.stage_no,
    stage_name: matchedStage.stage_name,

    current_identifier:
      currentIdentifier.identifier_value,

    current_identifier_type:
      currentIdentifier.identifier_type,

    current_model_code: currentModelCode,

    allow_bypass: allowBypass,
    completed: true,

    restored_at: new Date().toISOString(),

    reason:
      "Stage restored according to the model of the current EIN/VIN",
  };

  activeBypassPlans.set(planId, updatedPlan);


  deleteMemoryBypassPlanIfCompleted(planId);
}

async function getCurrentIdentifierAtStage(
  stageId,
  identifierType,
  excludeIdentifier = null
) {
  const cleanType = normalizeType(identifierType);
  const cleanExcludeIdentifier = cleanText(excludeIdentifier);

  if (cleanType === "ENGINE") {
    const result = await pool.query(
      `
      SELECT
        engine_no AS identifier_value,
        'ENGINE'::text AS identifier_type,
        stage_id,
        updated_at
      FROM public.t_stage_engine_index
     WHERE stage_id = $1::uuid
  AND (
    $2::text IS NULL
    OR lower(btrim(engine_no)) <> lower(btrim($2))
  )
ORDER BY updated_at DESC
LIMIT 1
      `,
      [stageId, cleanExcludeIdentifier || null]
    );

    return result.rows[0] || null;
  }

  if (cleanType === "VIN") {
    const result = await pool.query(
      `
      SELECT
        vin_no AS identifier_value,
        'VIN'::text AS identifier_type,
        stage_id,
        updated_at
      FROM public.t_stage_vin_index
     WHERE stage_id = $1::uuid
  AND (
    $2::text IS NULL
    OR lower(btrim(vin_no)) <> lower(btrim($2))
  )
ORDER BY updated_at DESC
LIMIT 1
      `,
      [stageId, cleanExcludeIdentifier || null]
    );

    return result.rows[0] || null;
  }

  return null;
}


function isMemoryBypassPlanCompleted(plan) {
  if (!plan) return false;

  const selectedStageIds = Array.isArray(plan.selected_stages)
    ? plan.selected_stages.map((stage) => String(stage.stage_id))
    : [];

  if (selectedStageIds.length === 0) return false;

  const publishedStageIds = new Set(
    Array.isArray(plan.published_stage_ids)
      ? plan.published_stage_ids.map(String)
      : []
  );

  const restoredStageIds = new Set(
    Array.isArray(plan.restored_stage_ids)
      ? plan.restored_stage_ids.map(String)
      : []
  );

  const pendingStageIds = new Set(
    Array.isArray(plan.pending_stage_ids)
      ? plan.pending_stage_ids.map(String)
      : []
  );

  return selectedStageIds.every(
    (stageId) =>
      publishedStageIds.has(stageId) &&
      restoredStageIds.has(stageId) &&
      !pendingStageIds.has(stageId)
  );
}

function deleteMemoryBypassPlanIfCompleted(planId) {
  const plan = activeBypassPlans.get(planId);

  if (!plan) return false;

  if (!isMemoryBypassPlanCompleted(plan)) return false;

  cancelPendingForPlan(planId);
  activeBypassPlans.delete(planId);


  return true;
}

/* =========================================================
   DELAYED PUBLISH LOGIC
========================================================= */

async function publishMatchedStage(planId, matchedStage) {
  const matchedStageId = String(matchedStage.stage_id);
  const publishKey = getPublishKey(planId, matchedStageId);

  if (pendingPublishKeys.has(publishKey)) {
    return;
  }

  const latestPlan = activeBypassPlans.get(planId);

  if (!latestPlan) {
    return;
  }

  latestPlan.published_stage_ids = Array.isArray(
    latestPlan.published_stage_ids
  )
    ? latestPlan.published_stage_ids.map(String)
    : [];

  if (
    latestPlan.published_stage_ids.includes(
      matchedStageId
    )
  ) {
    return;
  }

  pendingPublishKeys.add(publishKey);

  try {
    const latestPositions = await findCurrentPositions(
      latestPlan.identifier_value,
      latestPlan.identifier_type
    );

    const latestStageIdSet = new Set(
      latestPositions.map((position) =>
        String(position.stage_id)
      )
    );

    if (!latestStageIdSet.has(matchedStageId)) {
     
      

      return;
    }

    const topic = getTopic(matchedStage.stage_no);

    await publishMqtt(topic, "1");

    latestPlan.published_stage_ids.push(
      matchedStageId
    );

    latestPlan.pending_stage_ids = (
      latestPlan.pending_stage_ids || []
    ).filter(
      (id) => String(id) !== matchedStageId
    );

    latestPlan.last_publish = {
      topic,
      payload: "1",
      stage_id: matchedStageId,
      stage_no: matchedStage.stage_no,
      stage_name: matchedStage.stage_name,
      published_at: new Date().toISOString(),
    };

    activeBypassPlans.set(planId, latestPlan);

  } catch (error) {
    
    
  } finally {
    pendingPublishKeys.delete(publishKey);
  }
}

function handlePitchEvent(topic, message) {
  const payload = cleanText(message?.toString());

  if (payload !== "1") {
    return;
  }

  let identifierType = null;

  if (topic === ENGINE_PITCH_TOPIC) {
    identifierType = "ENGINE";
  } else if (topic === FRAME_PITCH_TOPIC) {
    identifierType = "VIN";
  } else {
    return;
  }


  schedulePitchCheck(identifierType, topic);
}

function schedulePitchCheck(
  identifierType,
  topic
) {
  const cleanType =
    normalizeType(identifierType);

  if (!cleanType) {
    return;
  }

  /*
   * Every pitch receives its own delayed check.
   */
  setTimeout(() => {
    const previousQueue =
      pitchCheckQueues.get(cleanType) ||
      Promise.resolve();

    const currentQueue =
      previousQueue
        .catch(() => {
          /*
           * A previous failure must not stop
           * future pitch checks.
           */
        })
        .then(async () => {
          const result =
            await checkActiveBypassPlans(
              cleanType
            );
          
          return result;
        })
        .finally(() => {
          if (
            pitchCheckQueues.get(
              cleanType
            ) === currentQueue
          ) {
            pitchCheckQueues.delete(
              cleanType
            );
          }
        });

    pitchCheckQueues.set(
      cleanType,
      currentQueue
    );
  }, PITCH_CHECK_DELAY_MS);
}

/* =========================================================
   WATCHER
========================================================= */

async function checkActiveBypassPlans(identifierTypeFilter = null) {
  const cleanFilterType =
    normalizeType(identifierTypeFilter) || "ALL";

  if (checkingTypes.has(cleanFilterType)) {
    return {
      executed: false,
      reason: "CHECK_ALREADY_RUNNING",
      identifier_type: cleanFilterType,
    };
  }

  if (activeBypassPlans.size === 0) {
    return {
      executed: false,
      reason: "NO_ACTIVE_PLANS",
    };
  }

  const matchingPlanExists = Array.from(
    activeBypassPlans.values()
  ).some((plan) => {
    if (cleanFilterType === "ALL") {
      return true;
    }

    return (
      normalizeType(plan.identifier_type) ===
      cleanFilterType
    );
  });

  if (!matchingPlanExists) {
    return {
      executed: false,
      reason: "NO_MATCHING_ACTIVE_PLANS",
      identifier_type: cleanFilterType,
    };
  }

  checkingTypes.add(cleanFilterType);

  try {
    // console.log("[AUTO-BYPASS] Checking plans", {
    //   count: activeBypassPlans.size,
    // });

    for (const [planId, plan] of activeBypassPlans.entries()) {
  if (
    cleanFilterType !== "ALL" &&
    normalizeType(plan.identifier_type) !==
      cleanFilterType
  ) {
    continue;
  }

      const currentPositions = await findCurrentPositions(
        plan.identifier_value,
        plan.identifier_type
      );

      const currentStageIdSet = new Set(
        currentPositions.map((position) => String(position.stage_id))
      );

      // Update the plan with the latest live position
      plan.current_positions = currentPositions;
      plan.current_stage_ids = currentPositions.map((position) =>
        String(position.stage_id)
      );
      plan.current_stage_nos = currentPositions.map((position) =>
        Number(position.stage_no)
      );

      activeBypassPlans.set(planId, plan);

      // console.log("[AUTO-BYPASS] Live position", {
      //   plan_id: planId,
      //   identifier: plan.identifier_value,
      //   current_stages: currentPositions.map((position) => ({
      //     stage_id: String(position.stage_id),
      //     stage_no: Number(position.stage_no),
      //     stage_name: position.stage_name,
      //   })),
      //   selected_stages: (plan.selected_stages || []).map((stage) => ({
      //     stage_id: String(stage.stage_id),
      //     stage_no: Number(stage.stage_no),
      //     stage_name: stage.stage_name,
      //   })),
      // });

      for (const matchedStage of plan.selected_stages || []) {
        const matchedStageId = String(matchedStage.stage_id);

        const isEngineCurrentlyOnThisStage =
          currentStageIdSet.has(matchedStageId);

        const alreadyPublished = (
          plan.published_stage_ids || []
        ).map(String).includes(matchedStageId);

        const alreadyRestored = (
          plan.restored_stage_ids || []
        ).map(String).includes(matchedStageId);

        const publishKey = getPublishKey(planId, matchedStageId);

        // console.log("[AUTO-BYPASS] Stage check", {
        //   plan_id: planId,
        //   stage_no: matchedStage.stage_no,
        //   matched: isEngineCurrentlyOnThisStage,
        //   published: alreadyPublished,
        //   restored: alreadyRestored,
        //   pending: pendingPublishKeys.has(publishKey),
        // });

        if (isEngineCurrentlyOnThisStage) {
          if (alreadyPublished) continue;
          if (alreadyRestored) continue;
          if (pendingPublishKeys.has(publishKey)) continue;

          // console.log("[AUTO-BYPASS] Selected stage matched", {
          //   plan_id: planId,
          //   stage_no: matchedStage.stage_no,
          //   topic: getTopic(matchedStage.stage_no),
          // });

          await publishMatchedStage(planId, matchedStage);
continue;
        }

        if (alreadyPublished && !alreadyRestored) {
          if (pendingPublishKeys.has(publishKey)) {
            const timer = pendingPublishTimers.get(publishKey);

            if (timer) {
              clearTimeout(timer);
            }

            pendingPublishTimers.delete(publishKey);
            pendingPublishKeys.delete(publishKey);
          }

          await restoreStageBypassAfterEngineLeaves(
            planId,
            matchedStage
          );
        }
      }
    }

    return {
      executed: true,
      reason: "CHECK_COMPLETED",
    };
  } catch (error) {
    
    

    return {
      executed: false,
      reason: "CHECK_FAILED",
      error: error.message,
    };
  } finally {
  checkingTypes.delete(cleanFilterType);
}
}

async function getIdentifierModel(
  identifierValue,
  identifierType
) {
  const cleanIdentifier = cleanText(identifierValue);
  const cleanType = normalizeType(identifierType);

  if (!cleanIdentifier || !cleanType) {
    return null;
  }

  /*
    ENGINE LINE:
    t_engine_scan.engine_no -> sku
  */
  if (cleanType === "ENGINE") {
    const result = await pool.query(
      `
      SELECT
        engine_no,
        sku AS model_code
      FROM public.t_engine_scan
      WHERE lower(btrim(engine_no)) =
            lower(btrim($1))
      LIMIT 1
      `,
      [cleanIdentifier]
    );

    return result.rows[0]?.model_code || null;
  }

  /*
    FRAME LINE:
    t_vin_scan.vin_no -> model_code
  */
  if (cleanType === "VIN") {
    const result = await pool.query(
      `
      SELECT
        vin_no,
        model_code
      FROM public.t_vin_scan
      WHERE lower(btrim(vin_no)) =
            lower(btrim($1))
      LIMIT 1
      `,
      [cleanIdentifier]
    );

    return result.rows[0]?.model_code || null;
  }

  return null;
}

async function getModelStageAllowBypass(stageId, modelCode) {
  const cleanModelCode = cleanText(modelCode);

  if (!stageId || !cleanModelCode) {
    
    

    // Safe default: interlock
    return false;
  }

  const result = await pool.query(
  `
  SELECT
    rs.route_step_id,
    COALESCE(rs.allow_bypass, false) AS allow_bypass
  FROM public.m_route_step rs
  INNER JOIN public.m_route r
    ON r.route_id = rs.route_id
  INNER JOIN public.m_model m
    ON m.model_id = r.model_id
  WHERE rs.stage_id = $1::uuid
    AND lower(btrim(m.model_code)) =
        lower(btrim($2))
  ORDER BY rs.seq_no ASC
  LIMIT 1
  `,
  [stageId, cleanModelCode]
);

  if (!result.rows.length) {
    
    

    return false;
  }

  return Boolean(result.rows[0].allow_bypass);
}

function startMemoryBypassWatcher() {
  if (watcherStarted) {
    return;
  }

  watcherStarted = true;

  // console.log("[AUTO-BYPASS] Event-based watcher started", {
  //   engine_pitch_topic: ENGINE_PITCH_TOPIC,
  //   frame_pitch_topic: FRAME_PITCH_TOPIC,
  //   pitch_check_delay_ms: PITCH_CHECK_DELAY_MS,
  // });

  ensureMqttClient();
}

startMemoryBypassWatcher();

/* =========================================================
   CONTROLLER METHODS
========================================================= */

exports.getCurrentPosition = async (req, res) => {
  try {
    const { identifier, identifier_type } = req.body;

    const cleanIdentifier = cleanText(identifier);
    const cleanType = normalizeType(identifier_type);

    if (!cleanIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Engine No / VIN No is required.",
      });
    }

    const current = await findCurrentPosition(cleanIdentifier, cleanType);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: "Engine/VIN not found in current stage.",
      });
    }

    return res.json({
      success: true,
      current,
      current_positions: current.current_positions || [],
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to get current position.",
      error: error.message,
    });
  }
};

exports.createMemoryBypassPlan = async (
  req,
  res
) => {
  let client = null;

  try {
    client = await pool.connect();
    const {
      identifier,
      identifier_type,
      selected_stage_ids,
      reason,
      model_code,
    } = req.body;

    const cleanIdentifier = cleanText(identifier);
    const cleanType = normalizeType(identifier_type);
    const cleanReason = cleanText(reason);

    if (!cleanIdentifier) {
      return res.status(400).json({
        success: false,
        message: "Engine No / VIN No is required.",
      });
    }

    if (!cleanType) {
      return res.status(400).json({
        success: false,
        message: "identifier_type should be ENGINE or VIN.",
      });
    }

    if (!Array.isArray(selected_stage_ids) || selected_stage_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one stage.",
      });
    }

    if (!cleanReason) {
      return res.status(400).json({
        success: false,
        message: "Bypass reason is required.",
      });
    }

    if (cleanReason.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Bypass reason should be at least 3 characters.",
      });
    }

    const current = await findCurrentPosition(cleanIdentifier, cleanType);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: "EIN/VIN is not on the Line.",
      });
    }

    const selectedStages = await getStagesByIds(selected_stage_ids);

    const validStages = selectedStages.filter(
      (stage) =>
        String(stage.line_id) === String(current.line_id) &&
        Number(stage.stage_no) >= Number(current.stage_no)
    );

    if (validStages.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Selected stages is invalid. Select base stage and further stages.",
      });
    }

const { bypassed_by, bypassed_by_name } =
  getLoggedInUserFromRequest(req);

if (!bypassed_by || !bypassed_by_name) {
  return res.status(401).json({
    success: false,
    message:
      "Logged-in user details were not received. Please log in again.",
  });
}

await client.query("BEGIN");

    const bypassLogRows = await insertStageBypassLogs(client, {
      selectedStages: validStages,
      reason: cleanReason,
      bypassedBy: bypassed_by,
      bypassedByName: bypassed_by_name,
      engineNo: cleanIdentifier,
      modelCode: model_code || current.model_code || current.model_sku || null,
    });

    await client.query("COMMIT");

    const plan =
  await createMemoryBypassPlanInternal({
    identifier: cleanIdentifier,
    identifierType: cleanType,
    selectedStageIds:
      selected_stage_ids,

    reason: cleanReason,

    modelCode:
      model_code ||
      current.model_code ||
      current.model_sku ||
      null,

    bypassedBy: bypassed_by,

    bypassedByName:
      bypassed_by_name,

    source: "WEB_UI",

    bypassLogs:
      bypassLogRows,
  });

    return res.json({
      success: true,
      message:
        "Memory bypass plan created successfully and bypass reason logged.",
      plan,
      bypass_logs: bypassLogRows,
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (_) {}

    

    return res.status(500).json({
      success: false,
      message: "Failed to create memory bypass plan.",
      error: error.message,
    });
  } finally {
  if (client) {
    client.release();
  }
}
};

exports.getMemoryBypassPlans = async (req, res) => {
  try {
    return res.json({
      success: true,
      mqtt_connected: mqttConnected,
      count: activeBypassPlans.size,
      data: Array.from(activeBypassPlans.values()),
    });
  } catch (error) {
   

    return res.status(500).json({
      success: false,
      message: "Failed to get memory bypass plans.",
      error: error.message,
    });
  }
};

exports.deleteMemoryBypassPlan = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = activeBypassPlans.get(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Memory bypass plan not found.",
      });
    }

    cancelPendingForPlan(planId);

    await restoreBypassStatusForDeletedPlan(plan);

    activeBypassPlans.delete(planId);

    return res.json({
      success: true,
      message:
        "Memory bypass plan removed and stages are now in the normal state.",
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to delete memory bypass plan.",
      error: error.message,
    });
  }
};

exports.clearMemoryBypassPlans = async (req, res) => {
  try {
    cancelAllPendingPublishes();

    for (const [, plan] of activeBypassPlans.entries()) {
      await restoreBypassStatusForDeletedPlan(plan);
    }

    activeBypassPlans.clear();

    return res.json({
      success: true,
      message:
        "All memory bypass plans cleared and published stages restored from route step allow_bypass.",
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to clear memory bypass plans.",
      error: error.message,
    });
  }
};

exports.forceCheckNow = async (req, res) => {
  try {
    const result = await checkActiveBypassPlans();

    return res.json({
      success: true,
      executed: result?.executed || false,
      reason: result?.reason || "UNKNOWN",
      error: result?.error || null,
      mqtt_connected: mqttConnected,
      data: Array.from(activeBypassPlans.values()),
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Force check failed.",
      error: error.message,
    });
  }
};


async function deleteMemoryBypassPlansByEngineNo(engineNo) {
  if (!engineNo) return { deleted: [], skipped_completed: [] };

  const targetEngine = String(engineNo).trim().toLowerCase();

  const matchingPlans = Array.from(activeBypassPlans.entries()).filter(
    ([, plan]) =>
      String(plan.identifier_value || "").trim().toLowerCase() ===
      targetEngine
  );

  const deletedPlans = [];
  const skippedCompletedPlans = [];

  for (const [planId, plan] of matchingPlans) {
    // Skip plans that are already completed — keep them as history
    if (isMemoryBypassPlanCompleted(plan)) {
      skippedCompletedPlans.push({
        planId,
        identifier_type: plan.identifier_type,
        identifier_value: plan.identifier_value,
      });
      continue;
    }

    try {
      // Stop any pending 3-sec delayed MQTT publish for this plan
      cancelPendingForPlan(planId);

      // Restore stages to their original allow_bypass status,
      // so nothing stays stuck bypassed / no stale state left behind
      await restoreBypassStatusForDeletedPlan(plan);

      // Remove from memory
      activeBypassPlans.delete(planId);

      deletedPlans.push({
        planId,
        identifier_type: plan.identifier_type,
        identifier_value: plan.identifier_value,
      });
    } catch (error) {
  
      throw error;
    }
  }

  return {
    deleted: deletedPlans,
    skipped_completed: skippedCompletedPlans,
  };
}

exports.deleteMemoryBypassPlansByEngineNo = deleteMemoryBypassPlansByEngineNo;

exports.createMemoryBypassPlanInternal =
  createMemoryBypassPlanInternal;