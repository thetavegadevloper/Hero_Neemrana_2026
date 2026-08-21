
// code with rework + CycleComplete + Gun Interlock
const express = require("express");
const mqtt = require("mqtt");
const pool = require("../db");

const router = express.Router();

/* =====================================================
   FIXED CONFIG
===================================================== */

const SOURCE_STAGE_NO = 2013;
const PROCESS_RESULT_STAGE_NO = 2013;
const PART_SCAN_STAGE_NO = 2012;
const BLANKPITCH_TOKEN = "BLANKPITCH";

const VIN_IDENTIFIER_API_URL =
  process.env.VIN_IDENTIFIER_API_URL ||
  "http://localhost:5003/api/vin-identifiers";

/* =====================================================
   MQTT CONFIG
===================================================== */

const mqttClient = mqtt.connect("mqtt://localhost:1883", {
  username: "mqttuser",
  password: "Theta@123",
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  clean: true,
});

const TOPICS = {
  TORQUE_1: "ST2013/Torque1",
  TORQUE_2: "ST2013/Torque2",
  TORQUE_3: "ST2013/Torque3",

  ANGLE_1: "ST2013/Angle1",
  ANGLE_2: "ST2013/Angle2",
  ANGLE_3: "ST2013/Angle3",

  FINAL_STATUS: "ST2013/FinalStatus",
  RESULT: "ST2013_Result",

  FRAME_PREPITCH: "SUBASSEMBLYFramePrePitch",
  FRAME_PITCH: "SUBASSEMBLYFramePITCH",
  STAGE_BYPASS: "ST2013_StageBypass",

  GUN_INTERLOCK: "ST2013_GunInterlock",
};

// ✅ After FramePITCH becomes 1, wait 3 sec, then sync StageBypass from m_route_step.allow_bypass
const ROUTE_STEP_BYPASS_SYNC_DELAY_MS = Number(
  process.env.ST2013_ROUTE_STEP_BYPASS_SYNC_DELAY_MS || 3000,
);

let routeStepBypassSyncTimer = null;
let routeStepBypassSyncRunning = false;

let latestTorques = {
  1: { value: null, raw: null, receivedAt: null },
  2: { value: null, raw: null, receivedAt: null },
  3: { value: null, raw: null, receivedAt: null },
};

let latestAngles = {
  1: { value: null, raw: null, receivedAt: null },
  2: { value: null, raw: null, receivedAt: null },
  3: { value: null, raw: null, receivedAt: null },
};

let latestFinalStatus = {
  value: null,
  raw: null,
  receivedAt: null,
};

let finalStatusLockedMqttSnapshot = null;
let currentMqttSignalCycleKey = null;

let lineSignals = {
  framePrePitch: 0,
  framePitch: 0,
  stageBypass: null,
  isInterlocked: true,
  lastFramePrePitchAt: null,
  lastFramePitchAt: null,
  lastPitchRisingAt: null,
  lastPitchFallingAt: null,
};

// ✅ Tracks current ST2013 validation cycle for PrePitch/Pitch result publishing
let activeStage2013Cycle = {
  vin: null,
  hecuBarcode: null,
  activityDone: false,
  result: null,
  source: null,
  updatedAt: null,
};

const publishedCycleValues = new Map();
const processResultCycleValues = new Map();
const partScanCycleValues = new Map();
const gunInterlockCycleValues = new Map();

// ✅ Timer memory for GunInterlock 1 -> 0 pulse
const gunInterlockResetTimers = new Map();

const GUN_INTERLOCK_RESET_DELAY_MS = Number(
  process.env.ST2013_GUN_INTERLOCK_RESET_DELAY_MS || 2000,
);

const torqueTopicMap = {
  [TOPICS.TORQUE_1]: 1,
  [TOPICS.TORQUE_2]: 2,
  [TOPICS.TORQUE_3]: 3,
};

const angleTopicMap = {
  [TOPICS.ANGLE_1]: 1,
  [TOPICS.ANGLE_2]: 2,
  [TOPICS.ANGLE_3]: 3,
};

/* =====================================================
   MQTT EVENTS
===================================================== */

mqttClient.on("connect", () => {
  mqttClient.subscribe(
    [
      TOPICS.TORQUE_1,
      TOPICS.TORQUE_2,
      TOPICS.TORQUE_3,
      TOPICS.ANGLE_1,
      TOPICS.ANGLE_2,
      TOPICS.ANGLE_3,
      TOPICS.FINAL_STATUS,
      TOPICS.FRAME_PREPITCH,
      TOPICS.FRAME_PITCH,
      TOPICS.STAGE_BYPASS,
    ],
    { qos: 1 },
  );
});

mqttClient.on("message", async (topic, payload) => {
  const rawValue = payload.toString().trim();

  if (torqueTopicMap[topic]) {
    const index = torqueTopicMap[topic];
    const numericValue = Number(rawValue);

    latestTorques[index] = {
      value: Number.isFinite(numericValue) ? numericValue : null,
      raw: rawValue,
      receivedAt: new Date(),
    };

    return;
  }

  if (angleTopicMap[topic]) {
    const index = angleTopicMap[topic];
    const numericValue = Number(rawValue);

    latestAngles[index] = {
      value: Number.isFinite(numericValue) ? numericValue : null,
      raw: rawValue,
      receivedAt: new Date(),
    };

    return;
  }

  if (topic === TOPICS.FINAL_STATUS) {
    const numericValue = Number(rawValue);
    const receivedAt = new Date();

    latestFinalStatus = {
      value: Number.isFinite(numericValue) ? numericValue : null,
      raw: rawValue,
      receivedAt,
    };

    // ✅ FinalStatus = 1 aate hi us moment ke latest torque/angle lock karo.
    // Iske baad agar MQTT pe new torque/angle aaye bhi, DB save me yahi locked values jayengi.
    if (Number(numericValue) === 1) {
      finalStatusLockedMqttSnapshot = buildMqttSnapshot(
        "FINAL_STATUS_1_LOCKED",
      );

      // console.log("✅ ST2013 FinalStatus=1 snapshot locked:", {
      //   torque1: finalStatusLockedMqttSnapshot.latestTorques[1]?.value,
      //   torque2: finalStatusLockedMqttSnapshot.latestTorques[2]?.value,
      //   torque3: finalStatusLockedMqttSnapshot.latestTorques[3]?.value,
      //   angle1: finalStatusLockedMqttSnapshot.latestAngles[1]?.value,
      //   angle2: finalStatusLockedMqttSnapshot.latestAngles[2]?.value,
      //   angle3: finalStatusLockedMqttSnapshot.latestAngles[3]?.value,
      //   finalStatus: finalStatusLockedMqttSnapshot.latestFinalStatus?.value,
      //   lockedAt: finalStatusLockedMqttSnapshot.lockedAt,
      // });
    }

    return;
  }

  if (topic === TOPICS.FRAME_PREPITCH) {
    const previousPrePitch = Number(lineSignals.framePrePitch || 0);
    const currentPrePitch = rawValue === "1" ? 1 : 0;

    lineSignals.framePrePitch = currentPrePitch;
    lineSignals.lastFramePrePitchAt = new Date();

    // ✅ FramePrePitch 0 -> 1
    // If activity is already done, publish 1. If not done, publish 0.
    if (previousPrePitch === 0 && currentPrePitch === 1) {
      const valueToPublish = activeStage2013Cycle.activityDone ? 1 : 0;

      await publishOnce(
        `ST2013|FRAME_PREPITCH_CHECK|${
          activeStage2013Cycle.vin || "NO_VIN"
        }|${activeStage2013Cycle.hecuBarcode || "NO_HECU"}|${
          lineSignals.lastFramePrePitchAt
            ? new Date(lineSignals.lastFramePrePitchAt).getTime()
            : Date.now()
        }`,
        valueToPublish,
      );
    }

    return;
  }

  if (topic === TOPICS.FRAME_PITCH) {
    const previousPitch = Number(lineSignals.framePitch || 0);
    const currentPitch = rawValue === "1" ? 1 : 0;

    lineSignals.framePitch = currentPitch;
    lineSignals.lastFramePitchAt = new Date();

    if (previousPitch === 0 && currentPitch === 1) {
      lineSignals.lastPitchRisingAt = new Date();

      // ✅ After FramePITCH = 1, wait 3 sec and restore StageBypass from route step master
      scheduleRouteStepBypassSyncAfterPitch();

      // ✅ Final check on FramePITCH rising
      // If activity completed before Pitch, publish 1; otherwise publish 0.
      const valueToPublish = activeStage2013Cycle.activityDone ? 1 : 0;

      await publishOnce(
        `ST2013|FRAME_PITCH_CHECK|${
          activeStage2013Cycle.vin || "NO_VIN"
        }|${activeStage2013Cycle.hecuBarcode || "NO_HECU"}|${
          lineSignals.lastPitchRisingAt
            ? new Date(lineSignals.lastPitchRisingAt).getTime()
            : Date.now()
        }`,
        valueToPublish,
      );
    }

    if (previousPitch === 1 && currentPitch === 0) {
      lineSignals.lastPitchFallingAt = new Date();

      latestTorques = {
        1: { value: null, raw: null, receivedAt: null },
        2: { value: null, raw: null, receivedAt: null },
        3: { value: null, raw: null, receivedAt: null },
      };

      latestAngles = {
        1: { value: null, raw: null, receivedAt: null },
        2: { value: null, raw: null, receivedAt: null },
        3: { value: null, raw: null, receivedAt: null },
      };

      latestFinalStatus = {
        value: null,
        raw: null,
        receivedAt: null,
      };

      lineSignals.framePrePitch = 0;

      publishedCycleValues.clear();
      processResultCycleValues.clear();
      partScanCycleValues.clear();
      gunInterlockCycleValues.clear();
      clearFinalStatusLockedMqttSnapshot();

      activeStage2013Cycle = {
        vin: null,
        hecuBarcode: null,
        activityDone: false,
        result: null,
        source: null,
        updatedAt: null,
      };
    }

    return;
  }

  if (topic === TOPICS.STAGE_BYPASS) {
    const status = Number(rawValue || 0);

    lineSignals.stageBypass = status;
    lineSignals.isInterlocked = status === 0;
  }
});

mqttClient.on("error", (err) => {

});

mqttClient.on("offline", () => {
  console.warn("⚠️ ST2013 MQTT offline");
});

mqttClient.on("reconnect", () => {
  console.log("🔄 ST2013 MQTT reconnecting...");
});

/* =====================================================
   MQTT PUBLISH
===================================================== */

function publishST2013Result(value) {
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
      },
    );
  });
}

function publishST2013StageBypass(value) {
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

        const numericValue = Number(value || 0);
        lineSignals.stageBypass = numericValue;
        lineSignals.isInterlocked = numericValue === 0;

        resolve(true);
      },
    );
  });
}



function publishST2013GunInterlock(value = 1) {
  return new Promise((resolve, reject) => {
    mqttClient.publish(
      TOPICS.GUN_INTERLOCK,
      String(value),
      { qos: 1, retain: false },
      (err) => {
        if (err) {
      
          reject(err);
          return;
        }

        resolve(true);
      },
    );
  });
}

async function publishST2013GunInterlockPulseOnce(cycleKey) {
  // ✅ Already pulsed once for this VIN + HECU cycle
  if (gunInterlockCycleValues.get(cycleKey) === "PULSED") {
    return false;
  }

  // ✅ Mark first, so repeated /validate calls cannot create multiple timers
  gunInterlockCycleValues.set(cycleKey, "PULSED");

  // ✅ First publish 1
  await publishST2013GunInterlock(1);

  // ✅ Remove old timer if somehow exists
  if (gunInterlockResetTimers.has(cycleKey)) {
    clearTimeout(gunInterlockResetTimers.get(cycleKey));
    gunInterlockResetTimers.delete(cycleKey);
  }

  // ✅ After 2 seconds publish 0
  const timer = setTimeout(async () => {
    try {
      await publishST2013GunInterlock(0);
    } catch (err) {
     
    } finally {
      gunInterlockResetTimers.delete(cycleKey);
    }
  }, GUN_INTERLOCK_RESET_DELAY_MS);

  gunInterlockResetTimers.set(cycleKey, timer);

  return true;
}

async function publishOnce(cycleKey, value) {
  const oldValue = publishedCycleValues.get(cycleKey);

  if (oldValue === value) {
    return false;
  }

  await publishST2013Result(value);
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
    await syncStage2013BypassFromRouteStepMaster();
  }, ROUTE_STEP_BYPASS_SYNC_DELAY_MS);
}

async function getStage2013RouteStepBypassStatus() {
  const result = await pool.query(
    `
    SELECT
      COALESCE(bool_or(COALESCE(rs.allow_bypass, false)), false) AS allow_bypass
    FROM public.m_route_step rs
    JOIN public.m_stage st
      ON st.stage_id = rs.stage_id
    WHERE st.stage_no::int = $1::int
      AND COALESCE(st.is_active, true) = true
    `,
    [SOURCE_STAGE_NO],
  );

  return Boolean(result.rows?.[0]?.allow_bypass);
}

async function syncStage2013BypassFromRouteStepMaster() {
  if (routeStepBypassSyncRunning) return;

  routeStepBypassSyncRunning = true;

  try {
    const allowBypass = await getStage2013RouteStepBypassStatus();
    const payload = allowBypass ? 1 : 0;

    await publishST2013StageBypass(payload);
  } catch (error) {
   
  } finally {
    routeStepBypassSyncRunning = false;
  }
}

async function publishBlankPitchBypass(source = "UNKNOWN") {
  await publishST2013StageBypass(1);

  activeStage2013Cycle = {
    vin: BLANKPITCH_TOKEN,
    hecuBarcode: BLANKPITCH_TOKEN,
    activityDone: true,
    result: "BYPASS",
    source,
    updatedAt: new Date(),
  };

  return true;
}

/* =====================================================
   HELPERS
===================================================== */

function getLineStatusForSave() {
  return "INTERLOCK";
}

function normalize(value) {
  return String(value || "").trim();
}

function normalizeUpper(value) {
  return String(value || "")
    .trim()
    .toUpperCase();
}

function escapeRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isBlankPitchScan(value) {
  const cleanValue = normalizeUpper(value).replace(/[^A-Z0-9]/g, "");

  return (
    cleanValue === BLANKPITCH_TOKEN || cleanValue.includes(BLANKPITCH_TOKEN)
  );
}

function isFreshAfterScan(receivedAt, scanStartedAt) {
  if (!receivedAt || !scanStartedAt) return false;

  return new Date(receivedAt).getTime() >= new Date(scanStartedAt).getTime();
}

function isValidMqttValue(item, scanStartedAt) {
  return (
    item?.value !== null &&
    item?.value !== undefined &&
    item?.value !== "" &&
    Number.isFinite(Number(item.value)) &&
    isFreshAfterScan(item.receivedAt, scanStartedAt)
  );
}

function cloneMqttSignal(item) {
  return {
    value: item?.value ?? null,
    raw: item?.raw ?? null,
    receivedAt: item?.receivedAt ? new Date(item.receivedAt) : null,
  };
}

function buildMqttSnapshot(source = "CURRENT") {
  return {
    source,
    lockedAt: new Date(),

    latestTorques: {
      1: cloneMqttSignal(latestTorques[1]),
      2: cloneMqttSignal(latestTorques[2]),
      3: cloneMqttSignal(latestTorques[3]),
    },

    latestAngles: {
      1: cloneMqttSignal(latestAngles[1]),
      2: cloneMqttSignal(latestAngles[2]),
      3: cloneMqttSignal(latestAngles[3]),
    },

    latestFinalStatus: cloneMqttSignal(latestFinalStatus),
  };
}

function clearFinalStatusLockedMqttSnapshot() {
  finalStatusLockedMqttSnapshot = null;
}

function resetMqttSignalsForNewCycle() {
  latestTorques = {
    1: { value: null, raw: null, receivedAt: null },
    2: { value: null, raw: null, receivedAt: null },
    3: { value: null, raw: null, receivedAt: null },
  };

  latestAngles = {
    1: { value: null, raw: null, receivedAt: null },
    2: { value: null, raw: null, receivedAt: null },
    3: { value: null, raw: null, receivedAt: null },
  };

  latestFinalStatus = {
    value: null,
    raw: null,
    receivedAt: null,
  };

  clearFinalStatusLockedMqttSnapshot();
}

function getMqttSnapshotForValidation(scanStartedAt) {
  const locked = finalStatusLockedMqttSnapshot;

  const lockedFinalStatusOk =
    Number(locked?.latestFinalStatus?.value) === 1 &&
    isFreshAfterScan(locked.latestFinalStatus.receivedAt, scanStartedAt);

  if (lockedFinalStatusOk) {
    return locked;
  }

  return buildMqttSnapshot("VALIDATE_CURRENT_FALLBACK");
}

function getTorqueAngleIssuesFromSnapshot(mqttSnapshot, scanStartedAt) {
  const issues = [];

  [1, 2, 3].forEach((no) => {
    if (!isValidMqttValue(mqttSnapshot.latestTorques[no], scanStartedAt)) {
      issues.push(`ST2013/Torque${no} value missing or old.`);
    }

    if (!isValidMqttValue(mqttSnapshot.latestAngles[no], scanStartedAt)) {
      issues.push(`ST2013/Angle${no} value missing or old.`);
    }
  });

  return issues;
}

function areAllTorquesAndAnglesOkFromSnapshot(mqttSnapshot, scanStartedAt) {
  return (
    getTorqueAngleIssuesFromSnapshot(mqttSnapshot, scanStartedAt).length === 0
  );
}

function areAllTorquesAndAnglesOk(scanStartedAt) {
  return [1, 2, 3].every(
    (no) =>
      isValidMqttValue(latestTorques[no], scanStartedAt) &&
      isValidMqttValue(latestAngles[no], scanStartedAt),
  );
}

function getTorqueAngleIssues(scanStartedAt) {
  const issues = [];

  [1, 2, 3].forEach((no) => {
    if (!isValidMqttValue(latestTorques[no], scanStartedAt)) {
      issues.push(`ST2013/Torque${no} value missing or old.`);
    }

    if (!isValidMqttValue(latestAngles[no], scanStartedAt)) {
      issues.push(`ST2013/Angle${no} value missing or old.`);
    }
  });

  return issues;
}

function getRequestStageNo(req) {
  return Number(req.body.stage_no || req.query.stage_no || PART_SCAN_STAGE_NO);
}

function getMinutesFromTime(timeValue) {
  if (!timeValue) return null;

  const text = typeof timeValue === "string" ? timeValue : String(timeValue);
  const [hh, mm] = text.split(":").map((x) => parseInt(x, 10));

  if (Number.isNaN(hh)) return null;

  return hh * 60 + (Number.isNaN(mm) ? 0 : mm);
}

async function getCurrentShiftNo() {
  try {
    const shiftResult = await pool.query(`
      SELECT *
      FROM public.m_shift_master
      WHERE is_active = true
      ORDER BY shift_no
    `);

    const now = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
    );

    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    for (const shift of shiftResult.rows) {
      const startMinutes = getMinutesFromTime(shift.shift_start_time);
      const endMinutes = getMinutesFromTime(shift.shift_end_time);

      if (startMinutes === null || endMinutes === null) continue;

      const isOvernight =
        shift.is_overnight === true ||
        shift.is_night_shift === true ||
        endMinutes <= startMinutes;

      if (!isOvernight) {
        if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
          return shift.shift_no;
        }
      } else {
        if (currentMinutes >= startMinutes || currentMinutes < endMinutes) {
          return shift.shift_no;
        }
      }
    }

    return shiftResult.rows.length ? shiftResult.rows[0].shift_no : null;
  } catch (err) {
   
    return null;
  }
}

/* =====================================================
   VIN IDENTIFIER API FLOW
===================================================== */

async function fetchVinIdentifiersFromApi() {
  const response = await fetch(VIN_IDENTIFIER_API_URL, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`VIN identifier API failed with status ${response.status}`);
  }

  const json = await response.json();

  if (!json.success || !Array.isArray(json.data)) {
    throw new Error("Invalid response from VIN identifier API");
  }

  return json.data
    .filter(
      (item) =>
        item &&
        item.is_active === true &&
        normalizeUpper(item.identifier) &&
        normalizeUpper(item.model_code),
    )
    .sort((a, b) => {
      const lenA = normalizeUpper(a.identifier).length;
      const lenB = normalizeUpper(b.identifier).length;
      return lenB - lenA;
    });
}


async function identifyVinFromApi(vin) {
  const cleanVin = normalizeUpper(vin);

  if (!cleanVin) {
    return {
      ok: false,
      vin: cleanVin,
      message: "VIN is required",
      model: null,
    };
  }

  const identifiers = await fetchVinIdentifiersFromApi();

  const matched = identifiers.find((item) => {
    const identifier = normalizeUpper(item.identifier);
    return identifier && cleanVin.includes(identifier);
  });

  if (!matched) {
    return {
      ok: false,
      vin: cleanVin,
      message: "VIN identifier not found from /api/vin-identifiers",
      model: null,
    };
  }

  return {
    ok: true,
    vin: cleanVin,
    message: `VIN identified as ${matched.model_code}`,
    model: {
      id: matched.id,
      model_id: matched.model_id,
      model_name: matched.model_name,
      model_code: matched.model_code,
      identifier: matched.identifier,
      remarks: matched.remarks,
      source: "VIN_IDENTIFIER_API",
    },
  };
}

function isValidIdentifiedModel(model) {
  return Boolean(
    model && model.model_id && model.model_code && model.identifier,
  );
}

/* =====================================================
   DYNAMIC MODEL + STAGE CONFIG
===================================================== */

async function getModelBaseConfig(stageNo, identifiedModel) {
  if (!identifiedModel?.model_id && !identifiedModel?.model_code) {
    throw new Error("Model data missing from VIN identifier API");
  }

  const modelResult = await pool.query(
    `
    SELECT *
    FROM public.m_model
    WHERE is_active = true
      AND (
        model_id = $1::uuid
        OR UPPER(TRIM(model_code)) = UPPER(TRIM($2))
      )
    ORDER BY 
      CASE WHEN model_id = $1::uuid THEN 0 ELSE 1 END,
      created_at DESC NULLS LAST
    LIMIT 1
    `,
    [identifiedModel.model_id || null, identifiedModel.model_code || null],
  );

  if (!modelResult.rows.length) {
    throw new Error(
      `Model not found in m_model for ${identifiedModel.model_code}`,
    );
  }

  const model = modelResult.rows[0];

  const routeResult = await pool.query(
    `
    SELECT *
    FROM public.m_route
    WHERE model_id = $1
      AND is_active = true
    ORDER BY created_at DESC NULLS LAST
    LIMIT 1
    `,
    [model.model_id],
  );

  if (!routeResult.rows.length) {
    throw new Error(`Route not found for model ${model.model_code}`);
  }

  const route = routeResult.rows[0];

  // const routeStepResult = await pool.query(
  //   `
  //   SELECT 
  //     rs.route_step_id,
  //     rs.seq_no,
  //     rs.mandatory,
  //     rs.allow_bypass,
  //     rs.allow_repeat,
  //     rs.max_retries,
  //     st.stage_id,
  //     st.stage_name,
  //     st.stage_no,
  //     op.operation_id,
  //     op.operation_name,
  //     op.operation_type,
  //     op.process_type
  //   FROM public.m_route_step rs
  //   JOIN public.m_stage st 
  //     ON rs.stage_id = st.stage_id
  //   JOIN public.m_operation op 
  //     ON rs.operation_id = op.operation_id
  //   WHERE rs.route_id = $1
  //     AND st.stage_no::int = $2::int
  //   LIMIT 1
  //   `,
  //   [route.route_id, Number(stageNo)],
  // );

  const routeStepResult = await pool.query(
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
    st.stage_code,
    st.stage_type,
    st.line_id AS stage_line_id,

    l.line_code AS stage_line_code,
    l.line_name AS stage_line_name,

    op.operation_id,
    op.operation_name,
    op.operation_type,
    op.process_type
  FROM public.m_route_step rs
  JOIN public.m_stage st 
    ON rs.stage_id = st.stage_id
  LEFT JOIN public.m_line l
    ON l.line_id = st.line_id
  JOIN public.m_operation op 
    ON rs.operation_id = op.operation_id
  WHERE rs.route_id = $1
    AND st.stage_no::int = $2::int
  LIMIT 1
  `,
  [route.route_id, Number(stageNo)]
);

  if (!routeStepResult.rows.length) {
    throw new Error(
      `Stage ${stageNo} not found in route for model ${model.model_code}`,
    );
  }

  const routeStep = routeStepResult.rows[0];

  if (!routeStep.stage_line_id) {
  throw new Error(
    `Line mapping missing in m_stage for stage ${stageNo}. Please set m_stage.line_id.`
  );
}

  const unitResult = await pool.query(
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
    AND line_id = $3
  ORDER BY created_at DESC NULLS LAST
  LIMIT 1
  `,
  [model.model_id, route.route_id, routeStep.stage_line_id]
);

  // if (!unitResult.rows.length) {
  //   throw new Error(`Unit data not found for model ${model.model_code}`);
  // }

  // const unitData = unitResult.rows[0];

  if (!unitResult.rows.length) {
  throw new Error(
    `Unit data not found for model ${model.model_code}, route ${route.route_id}, stage ${stageNo}, line ${routeStep.stage_line_name || routeStep.stage_line_id}`
  );
}

const unitData = unitResult.rows[0];

if (String(unitData.line_id) !== String(routeStep.stage_line_id)) {
  throw new Error(
    `Wrong unit selected. Unit line_id ${unitData.line_id} does not match stage line_id ${routeStep.stage_line_id} for stage ${stageNo}`
  );
}

  return {
    model,
    route,
    routeStep,
    unitData,
  };
}

async function getStagePartScanConfigForModel(stageNo, identifiedModel) {
  const base = await getModelBaseConfig(stageNo, identifiedModel);

  const query = `
    SELECT
      rpr.req_id,
      rpr.qty_required,
      rpr.scan_policy,
      rpr.mandatory,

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

    FROM public.m_route_part_requirement rpr

    JOIN public.m_part p
      ON p.part_id = rpr.part_id

    LEFT JOIN LATERAL (
      SELECT
        rule_id,
        regex_pattern,
        min_len,
        max_len,
        allow_duplicate,
        model_pos_start,
        model_pos_end,
        partno_pos_start,
        partno_pos_end,
        structure
      FROM public.m_part_barcode_rule br
      WHERE br.part_id = p.part_id
      ORDER BY br.created_at DESC NULLS LAST
      LIMIT 1
    ) br ON true

    WHERE rpr.route_step_id = $1
      AND COALESCE(rpr.mandatory, true) = true
      AND (
        UPPER(COALESCE(p.part_name, '')) LIKE '%HECU%'
        OR UPPER(COALESCE(p.part_no, '')) LIKE '%HECU%'
      )

    ORDER BY rpr.req_id DESC
    LIMIT 1;
  `;

  const result = await pool.query(query, [base.routeStep.route_step_id]);

  if (!result.rows.length) {
    throw new Error(
      `HECU part requirement not found for model ${base.model.model_code}, stage ${stageNo}`,
    );
  }

  const row = result.rows[0];

  if (!row.regex_pattern) {
    throw new Error(
      `Barcode rule not found for HECU part ${row.part_no}. Check m_barcode_rule for part_id ${row.part_id}`,
    );
  }

  return {
    ...base,

    part: {
      part_id: row.part_id,
      part_no: row.part_no,
      part_name: row.part_name,
      trace_type: row.trace_type,
    },

    barcodeRule: {
      req_id: row.req_id,

      qty_required:
        row.qty_required !== null && row.qty_required !== undefined
          ? Number(row.qty_required)
          : 1,

      required_qty:
        row.qty_required !== null && row.qty_required !== undefined
          ? Number(row.qty_required)
          : 1,

      scan_policy: row.scan_policy,
      mandatory: row.mandatory,

      part_id: row.part_id,
      part_no: row.part_no,
      part_name: row.part_name,
      trace_type: row.trace_type,

      rule_id: row.rule_id,
      regex_pattern: row.regex_pattern,

      min_len:
        row.min_len !== null && row.min_len !== undefined
          ? Number(row.min_len)
          : null,

      max_len:
        row.max_len !== null && row.max_len !== undefined
          ? Number(row.max_len)
          : null,

      allow_duplicate: row.allow_duplicate,
      model_pos_start: row.model_pos_start,
      model_pos_end: row.model_pos_end,
      partno_pos_start: row.partno_pos_start,
      partno_pos_end: row.partno_pos_end,
      structure: row.structure || {},
      source: "DIRECT_DB",
    },
  };
}

function buildRuntimeRegexPattern(regexPattern, partNo) {
  const rawPattern = normalize(regexPattern);

  if (!rawPattern) return null;

  return rawPattern.replace(/PART_CODE/g, escapeRegExp(partNo || ""));
}

function validateBarcodeAgainstRule(barcode, barcodeRule) {
  const cleanBarcode = normalizeUpper(barcode);

  if (!cleanBarcode) {
    return {
      ok: false,
      barcode: cleanBarcode,
      reason: "HECU barcode is required",
    };
  }

  if (isBlankPitchScan(cleanBarcode)) {
    return {
      ok: true,
      barcode: BLANKPITCH_TOKEN,
      reason: null,
      isBlankPitch: true,
    };
  }

  const minLen =
    barcodeRule?.min_len !== null && barcodeRule?.min_len !== undefined
      ? Number(barcodeRule.min_len)
      : null;

  const maxLen =
    barcodeRule?.max_len !== null && barcodeRule?.max_len !== undefined
      ? Number(barcodeRule.max_len)
      : null;

  if (Number.isFinite(minLen) && cleanBarcode.length < minLen) {
    return {
      ok: false,
      barcode: cleanBarcode,
      reason: `Barcode length ${cleanBarcode.length} is less than min ${minLen}`,
    };
  }

  if (Number.isFinite(maxLen) && cleanBarcode.length > maxLen) {
    return {
      ok: false,
      barcode: cleanBarcode,
      reason: `Barcode length ${cleanBarcode.length} is greater than max ${maxLen}`,
    };
  }

  const runtimePattern = buildRuntimeRegexPattern(
    barcodeRule?.regex_pattern,
    barcodeRule?.part_no,
  );

  if (runtimePattern) {
    try {
      const regex = new RegExp(runtimePattern, "i");

      if (!regex.test(cleanBarcode)) {
        return {
          ok: false,
          barcode: cleanBarcode,
          reason: "Barcode regex not matched",
          regex_pattern: barcodeRule.regex_pattern,
          runtime_regex_pattern: runtimePattern,
        };
      }
    } catch (error) {
      return {
        ok: false,
        barcode: cleanBarcode,
        reason: `Invalid regex configured: ${error.message}`,
        regex_pattern: barcodeRule.regex_pattern,
        runtime_regex_pattern: runtimePattern,
      };
    }
  }

  return {
    ok: true,
    barcode: cleanBarcode,
    reason: null,
    regex_pattern: barcodeRule?.regex_pattern || null,
    runtime_regex_pattern: runtimePattern,
    min_len: minLen,
    max_len: maxLen,
  };
}

/* =====================================================
   DB VALIDATION
===================================================== */

async function getLatestStiffnessStatus(hecuBarcode) {
  const query = `
    WITH latest AS (
      SELECT DISTINCT ON (station_no)
        id,
        station_no,
        result_text,
        result_timestamp,
        created_at
      FROM public.stiffness_testing_log
      WHERE 
        LOWER(TRIM(barcode)) = LOWER(TRIM($1))
        AND station_no IN (1, 2)
      ORDER BY 
        station_no,
        COALESCE(result_timestamp, created_at) DESC,
        id DESC
    )
    SELECT
      COUNT(*) AS found_count,
      COUNT(*) FILTER (
        WHERE UPPER(TRIM(COALESCE(result_text, ''))) = 'OK'
      ) AS ok_count,
      COALESCE(
        json_agg(
          json_build_object(
            'id', id,
            'station_no', station_no,
            'result_text', result_text,
            'result_timestamp', result_timestamp,
            'created_at', created_at
          )
          ORDER BY station_no
        ),
        '[]'::json
      ) AS rows
    FROM latest;
  `;

  const result = await pool.query(query, [hecuBarcode]);
  const row = result.rows[0];

  const foundCount = Number(row.found_count || 0);
  const okCount = Number(row.ok_count || 0);

  return {
    foundCount,
    okCount,
    isComplete: foundCount === 2,
    isOk: foundCount === 2 && okCount === 2,
    rows: row.rows || [],
  };
}

async function getLatestBenjoBoltStatus(hecuBarcode) {
  const query = `
    WITH latest AS (
      SELECT DISTINCT ON (gun_no)
        id,
        gun_no,
        overall_status,
        result_text,
        result_timestamp,
        created_at
      FROM public.hecu_benjo_bolt_log
      WHERE 
        LOWER(TRIM(barcode)) = LOWER(TRIM($1))
        AND gun_no IN (1, 2, 3)
      ORDER BY 
        gun_no,
        COALESCE(result_timestamp, created_at) DESC,
        id DESC
    )
    SELECT
      COUNT(*) AS found_count,
      COUNT(*) FILTER (
        WHERE UPPER(TRIM(COALESCE(overall_status, ''))) = 'OK'
      ) AS ok_count,
      COALESCE(
        json_agg(
          json_build_object(
            'id', id,
            'gun_no', gun_no,
            'overall_status', overall_status,
            'result_text', result_text,
            'result_timestamp', result_timestamp,
            'created_at', created_at
          )
          ORDER BY gun_no
        ),
        '[]'::json
      ) AS rows
    FROM latest;
  `;

  const result = await pool.query(query, [hecuBarcode]);
  const row = result.rows[0];

  const foundCount = Number(row.found_count || 0);
  const okCount = Number(row.ok_count || 0);

  return {
    foundCount,
    okCount,
    isComplete: foundCount === 3,
    isOk: foundCount === 3 && okCount === 3,
    rows: row.rows || [],
  };
}

/* =====================================================
   VALIDATION ISSUE BUILDERS
===================================================== */

function buildToolMqttIssues(scanStartedAt, mqttSnapshot = null) {
  const snapshot = mqttSnapshot || buildMqttSnapshot("ISSUES_CURRENT");

  const issues = [];

  const finalStatusIsOne =
    Number(snapshot.latestFinalStatus?.value) === 1 &&
    isFreshAfterScan(snapshot.latestFinalStatus.receivedAt, scanStartedAt);

  if (!finalStatusIsOne) {
    issues.push("ST2013/FinalStatus is not 1 or is old.");
  }

  return [
    ...issues,
    ...getTorqueAngleIssuesFromSnapshot(snapshot, scanStartedAt),
  ];
}

function buildValidationIssues({
  stiffness,
  benjoBolt,
  scanStartedAt,
  mqttSnapshot = null,
}) {
  const issues = [];

  const stiffnessRows = stiffness.rows || [];
  const benjoRows = benjoBolt.rows || [];

  [1, 2].forEach((stationNo) => {
    const row = stiffnessRows.find((x) => Number(x.station_no) === stationNo);

    if (!row) {
      issues.push(`Stiffness station ${stationNo} data missing`);
    } else if (normalizeUpper(row.result_text) !== "OK") {
      issues.push(
        `Stiffness station ${stationNo} result is ${row.result_text}`,
      );
    }
  });

  [1, 2, 3].forEach((gunNo) => {
    const row = benjoRows.find((x) => Number(x.gun_no) === gunNo);

    if (!row) {
      issues.push(`HECU Benjo Bolt gun ${gunNo} data missing`);
    } else if (normalizeUpper(row.overall_status) !== "OK") {
      issues.push(
        `HECU Benjo Bolt gun ${gunNo} status is ${row.overall_status}`,
      );
    }
  });

  return [...issues, ...buildToolMqttIssues(scanStartedAt, mqttSnapshot)];
}

/* =====================================================
   SAVE t_process_result
===================================================== */

async function getStageProcessConfigForModel(stageNo, identifiedModel) {
  const base = await getModelBaseConfig(stageNo, identifiedModel);

  const recipeResult = await pool.query(
    `
    SELECT 
      recipe_id,
      recipe_name,
      is_active,
      created_at
    FROM public.m_recipe
    WHERE route_step_id = $1
      AND is_active = true
    ORDER BY created_at DESC NULLS LAST
    LIMIT 1
    `,
    [base.routeStep.route_step_id],
  );

  if (!recipeResult.rows.length) {
    throw new Error(
      `Recipe not found for model ${base.model.model_code}, stage ${stageNo}, route_step_id ${base.routeStep.route_step_id}`,
    );
  }

  const recipe = recipeResult.rows[0];

  const recipeProcessResult = await pool.query(
    `
    SELECT 
      rp.recipe_id,
      rp.tool_id,
      rp.program_id,
      rp.set_torque,
      rp.set_angle,
      rp.set_pressure,
      rp.set_leak_limit,
      rp.lsl,
      rp.usl,
      rp.unit,
      rp.tightening_cnt,

      t.tool_code,
      t.tool_type,
      t.make,
      t.model AS tool_model,

      tp.program_no,
      tp.program_name

    FROM public.m_recipe_process rp

    JOIN public.m_tool t 
      ON rp.tool_id = t.tool_id

    LEFT JOIN public.m_tool_program tp 
      ON rp.program_id = tp.program_id

    WHERE rp.recipe_id = $1

    ORDER BY tp.program_no NULLS LAST
    LIMIT 1
    `,
    [recipe.recipe_id],
  );

  if (!recipeProcessResult.rows.length) {
    throw new Error(
      `Recipe process not found for model ${base.model.model_code}, stage ${stageNo}, recipe_id ${recipe.recipe_id}`,
    );
  }

  const processRow = recipeProcessResult.rows[0];

  if (!processRow.tool_id) {
    throw new Error(
      `Tool ID missing in m_recipe_process for model ${base.model.model_code}, stage ${stageNo}, recipe_id ${recipe.recipe_id}`,
    );
  }

  return {
    ...base,
    recipe,
    processRow,
  };
}

async function saveTorqueAngleProcessResultAgainstStage2013({
  vin,
  hecuBarcode,
  model,
  scanStartedAt,
  mqttSnapshot,
}) {
  const saveSnapshot =
    mqttSnapshot || getMqttSnapshotForValidation(scanStartedAt);

  const torquesToSave = saveSnapshot.latestTorques;
  const anglesToSave = saveSnapshot.latestAngles;
  const finalStatusToSave = saveSnapshot.latestFinalStatus;

  const finalStatusIsOne =
    Number(finalStatusToSave?.value) === 1 &&
    isFreshAfterScan(finalStatusToSave.receivedAt, scanStartedAt);

  if (!finalStatusIsOne) {
    return {
      saved: false,
      reason: "FinalStatus is not 1",
    };
  }

  const torqueAngleIssues = getTorqueAngleIssuesFromSnapshot(
    saveSnapshot,
    scanStartedAt,
  );

  if (torqueAngleIssues.length > 0) {
    return {
      saved: false,
      reason: torqueAngleIssues.join(", "),
    };
  }

  const config = await getStageProcessConfigForModel(
    PROCESS_RESULT_STAGE_NO,
    model,
  );

  const processRow = config.processRow;

  const lsl =
    processRow?.lsl !== null && processRow?.lsl !== undefined
      ? Number(processRow.lsl)
      : null;

  const usl =
    processRow?.usl !== null && processRow?.usl !== undefined
      ? Number(processRow.usl)
      : null;

  const processResult = "OK";

  const cleanVin = normalizeUpper(vin);
  const cleanHecuBarcode = normalizeUpper(hecuBarcode);

  const torqueAngleKey = [1, 2, 3]
    .map((no) => `${torquesToSave[no].value}|${anglesToSave[no].value}`)
    .join("|");

  const saveKey = `${cleanVin}|${cleanHecuBarcode}|${PROCESS_RESULT_STAGE_NO}|${finalStatusToSave.receivedAt}|${torqueAngleKey}`;

  if (processResultCycleValues.get(saveKey)) {
    return {
      saved: false,
      reason: "Torque/angle process result already saved for this cycle",
    };
  }

  processResultCycleValues.set(saveKey, true);

  const shift_no = await getCurrentShiftNo();

  const existingProcessResult = await pool.query(
    `
    SELECT
      result_id,
      unit_id,
      route_step_id,
      tool_id,
      program_no,
      result,
      value_payload,
      lsl,
      usl,
      event_ts,
      vin_no,
      line_status,
      shift_no
    FROM public.t_process_result
    WHERE UPPER(TRIM(vin_no)) = UPPER(TRIM($1))
      AND route_step_id = $2
    ORDER BY event_ts DESC, result_id DESC
    LIMIT 1;
    `,
    [cleanVin, config.routeStep.route_step_id],
  );

  const existingProcessRow = existingProcessResult.rows[0] || null;

  const existingPayload = (() => {
    try {
      if (!existingProcessRow?.value_payload) return {};
      if (typeof existingProcessRow.value_payload === "string") {
        return JSON.parse(existingProcessRow.value_payload);
      }
      return existingProcessRow.value_payload;
    } catch {
      return {};
    }
  })();

  const previousHecuBarcode = existingPayload?.hecu_barcode
    ? normalizeUpper(existingPayload.hecu_barcode)
    : null;

  const isRework =
    Boolean(existingProcessRow) &&
    Boolean(previousHecuBarcode) &&
    previousHecuBarcode !== cleanHecuBarcode;

  const isRepeatSameBarcode =
    Boolean(existingProcessRow) &&
    Boolean(previousHecuBarcode) &&
    previousHecuBarcode === cleanHecuBarcode;

  const previousReworkHistory = Array.isArray(existingPayload.rework_history)
    ? existingPayload.rework_history
    : [];

  const bolts = [1, 2, 3].map((no) => ({
    bolt_no: no,
    torque: Number(torquesToSave[no].value),
    angle: Number(anglesToSave[no].value),
    torque_raw: torquesToSave[no].raw,
    angle_raw: anglesToSave[no].raw,
    torque_received_at: torquesToSave[no].receivedAt,
    angle_received_at: anglesToSave[no].receivedAt,
    final_status: finalStatusToSave.value,
    status: processResult,
  }));

  const currentTorqueValues = {
    torque1: Number(torquesToSave[1].value),
    torque2: Number(torquesToSave[2].value),
    torque3: Number(torquesToSave[3].value),
  };

  const currentAngleValues = {
    angle1: Number(anglesToSave[1].value),
    angle2: Number(anglesToSave[2].value),
    angle3: Number(anglesToSave[3].value),
  };

  const previousProcessSnapshot = {
    hecu_barcode: previousHecuBarcode,
    result: existingProcessRow?.result || null,
    event_ts: existingProcessRow?.event_ts || null,
    torque_values: existingPayload?.torque_values || null,
    angle_values: existingPayload?.angle_values || null,
    attempts: existingPayload?.attempts || [],
    latestTorques: existingPayload?.latestTorques || null,
    latestAngles: existingPayload?.latestAngles || null,
    final_status: existingPayload?.final_status || null,
    final_status_raw: existingPayload?.final_status_raw || null,
    final_status_received_at: existingPayload?.final_status_received_at || null,
  };

  const newReworkProcessSnapshot = {
    hecu_barcode: cleanHecuBarcode,
    result: processResult,
    event_ts: finalStatusToSave.receivedAt || new Date(),
    torque_values: currentTorqueValues,
    angle_values: currentAngleValues,
    attempts: [
      {
        attempt_no: 1,
        bolts,
      },
    ],
    latestTorques: torquesToSave,
    latestAngles: anglesToSave,
    final_status: finalStatusToSave.value,
    final_status_raw: finalStatusToSave.raw,
    final_status_received_at: finalStatusToSave.receivedAt,
  };

  const reworkEntry = isRework
    ? {
        rework_no: previousReworkHistory.length + 1,

        previous_hecu_barcode: previousHecuBarcode,
        new_hecu_barcode: cleanHecuBarcode,

        previous_result: existingProcessRow?.result || null,
        new_result: processResult,

        previous_event_ts: existingProcessRow?.event_ts || null,
        new_event_ts: finalStatusToSave.receivedAt || new Date(),

        previous_process_snapshot: previousProcessSnapshot,
        new_rework_process_snapshot: newReworkProcessSnapshot,

        reason: `ST2013 process result reworked from ${previousHecuBarcode} to ${cleanHecuBarcode}`,
        reworked_at: new Date().toISOString(),
      }
    : null;

  const valuePayload = {
    stage_no: PROCESS_RESULT_STAGE_NO,
    source_stage_no: SOURCE_STAGE_NO,
    shift_no,

    vin_no: cleanVin,
    hecu_barcode: cleanHecuBarcode,

    scan_mode: isRework ? "REWORK" : "NORMAL",
    rework_status: isRework ? "REWORK" : "NORMAL",
    is_rework: isRework,
    is_repeat_same_barcode: isRepeatSameBarcode,

    previous_hecu_barcode: previousHecuBarcode,
    new_hecu_barcode: cleanHecuBarcode,

    torque_values: currentTorqueValues,
    angle_values: currentAngleValues,

    latestTorques: torquesToSave,
    latestAngles: anglesToSave,

    final_status: finalStatusToSave.value,
    final_status_raw: finalStatusToSave.raw,
    final_status_received_at: finalStatusToSave.receivedAt,

    lsl,
    usl,
    unit: processRow?.unit || null,

    tool: {
      tool_id: processRow.tool_id,
      tool_code: processRow.tool_code,
      tool_type: processRow.tool_type,
      tool_model: processRow.tool_model,
    },

    program: {
      program_no: processRow.program_no,
      program_name: processRow.program_name,
    },

    model: model || {
      model_id: config.model.model_id,
      model_name: config.model.model_name,
      model_code: config.model.model_code,
    },

    attempts: [
      {
        attempt_no: 1,
        bolts,
      },
    ],

    rework: {
      is_rework: isRework,
      previous_hecu_barcode: previousHecuBarcode,
      new_hecu_barcode: cleanHecuBarcode,
      reworked_at: isRework ? new Date().toISOString() : null,
      reason: isRework
        ? `ST2013 process result reworked from ${previousHecuBarcode} to ${cleanHecuBarcode}`
        : null,

      previous_process_snapshot: isRework ? previousProcessSnapshot : null,
      new_rework_process_snapshot: isRework ? newReworkProcessSnapshot : null,
    },

    rework_history: isRework
      ? [...previousReworkHistory, reworkEntry]
      : previousReworkHistory,

    mqtt: {
      torque_topics: [TOPICS.TORQUE_1, TOPICS.TORQUE_2, TOPICS.TORQUE_3],
      angle_topics: [TOPICS.ANGLE_1, TOPICS.ANGLE_2, TOPICS.ANGLE_3],
      final_status_topic: TOPICS.FINAL_STATUS,
      result_topic: TOPICS.RESULT,
    },
  };

  const insertQuery = `
    INSERT INTO public.t_process_result
    (
      event_ts,
      unit_id,
      route_step_id,
      tool_id,
      program_no,
      result,
      value_payload,
      lsl,
      usl,
      vin_no,
      line_status,
      shift_no
    )
    VALUES
    (
      COALESCE($1::timestamptz, now()),
      $2,
      $3,
      $4,
      $5,
      $6::oknok_enum,
      $7::jsonb,
      $8,
      $9,
      $10,
      $11,
      $12
    )
    RETURNING *;
  `;

  let saveResult;

  if (existingProcessRow) {
    const updateQuery = `
      UPDATE public.t_process_result
      SET
        event_ts = COALESCE($1::timestamptz, now()),
        unit_id = $2,
        route_step_id = $3,
        tool_id = $4,
        program_no = $5,
        result = $6::oknok_enum,
        value_payload = $7::jsonb,
        lsl = $8,
        usl = $9,
        vin_no = $10,
        line_status = $11,
        shift_no = $12
      WHERE result_id = $13
      RETURNING *;
    `;

    saveResult = await pool.query(updateQuery, [
      finalStatusToSave.receivedAt || new Date(),
      config.unitData.unit_id,
      config.routeStep.route_step_id,
      processRow.tool_id,
      processRow.program_no ?? null,
      processResult,
      JSON.stringify(valuePayload),
      lsl,
      usl,
      cleanVin,
      getLineStatusForSave(),
      shift_no,
      existingProcessRow.result_id,
    ]);
  } else {
    saveResult = await pool.query(insertQuery, [
      finalStatusToSave.receivedAt || new Date(),
      config.unitData.unit_id,
      config.routeStep.route_step_id,
      processRow.tool_id,
      processRow.program_no ?? null,
      processResult,
      JSON.stringify(valuePayload),
      lsl,
      usl,
      cleanVin,
      getLineStatusForSave(),
      shift_no,
    ]);
  }

  return {
    saved: true,
    upserted: true,
    isRework,
    isRepeatSameBarcode,
    previousHecuBarcode,
    newHecuBarcode: cleanHecuBarcode,

    previousTorqueValues: previousProcessSnapshot?.torque_values || null,
    previousAngleValues: previousProcessSnapshot?.angle_values || null,

    reworkTorqueValues: isRework ? currentTorqueValues : null,
    reworkAngleValues: isRework ? currentAngleValues : null,

    reason: isRework
      ? "ST2013 process result accepted as REWORK. Old and new torque/angle values stored in value_payload.rework_history."
      : existingProcessRow
        ? "ST2013 process result updated in existing row"
        : "Three torque and three angle process result saved",

    data: saveResult.rows[0],
  };
}

/* =====================================================
   SAVE t_part_scan
===================================================== */

async function saveHecuPartScanResult({
  vin,
  hecuBarcode,
  model,
  result,
  validationData,
  reason = null,
}) {
  const dbResult = result === "PASS" || result === "OK" ? "OK" : "NOK";

  const config = await getStagePartScanConfigForModel(
    PART_SCAN_STAGE_NO,
    model,
  );
  const shift_no = await getCurrentShiftNo();

  const cleanVin = normalizeUpper(vin);
  const cleanHecuBarcode = normalizeUpper(hecuBarcode);

  const mqttSnapshotForPayload = validationData?.mqttSnapshot || null;

  const partScanTorques =
    mqttSnapshotForPayload?.latestTorques || latestTorques;

  const partScanAngles = mqttSnapshotForPayload?.latestAngles || latestAngles;

  const partScanFinalStatus =
    mqttSnapshotForPayload?.latestFinalStatus || latestFinalStatus;

  /*
    Check existing scan for same VIN + same route step.
    If existing barcode is different from new barcode,
    then this scan is treated as REWORK.
  */
  const existingResult = await pool.query(
    `
    SELECT
      scan_id,
      barcode_value,
      result,
      reason,
      payload,
      created_at,
      event_ts
    FROM public.t_part_scan
    WHERE UPPER(TRIM(vin_no)) = UPPER(TRIM($1))
      AND route_step_id = $2
    LIMIT 1;
    `,
    [cleanVin, config.routeStep.route_step_id],
  );

  const existingRow = existingResult.rows[0] || null;

  const previousHecuBarcode = existingRow?.barcode_value
    ? normalizeUpper(existingRow.barcode_value)
    : null;

  const isRework =
    Boolean(existingRow) &&
    Boolean(previousHecuBarcode) &&
    previousHecuBarcode !== cleanHecuBarcode;

  const isRepeatSameBarcode =
    Boolean(existingRow) &&
    Boolean(previousHecuBarcode) &&
    previousHecuBarcode === cleanHecuBarcode;

  const existingPayload = (() => {
    try {
      if (!existingRow?.payload) return {};
      if (typeof existingRow.payload === "string") {
        return JSON.parse(existingRow.payload);
      }
      return existingRow.payload;
    } catch {
      return {};
    }
  })();

  const previousReworkHistory = Array.isArray(existingPayload.rework_history)
    ? existingPayload.rework_history
    : [];

  const previousWrongAttempts = Array.isArray(existingPayload.wrong_attempts)
    ? existingPayload.wrong_attempts
    : [];

  const reworkEntry = isRework
    ? {
        rework_no: previousReworkHistory.length + 1,
        previous_hecu_barcode: previousHecuBarcode,
        new_hecu_barcode: cleanHecuBarcode,
        previous_result: existingRow?.result || null,
        new_result: dbResult,
        reason:
          reason ||
          `HECU barcode reworked from ${previousHecuBarcode} to ${cleanHecuBarcode}`,
        reworked_at: new Date().toISOString(),
      }
    : null;

  const currentWrongAttempt =
    dbResult === "NOK"
      ? {
          barcode: cleanHecuBarcode,
          reason,
          timestamp: new Date().toISOString(),
          scan_mode: isRework ? "REWORK" : "NORMAL",
        }
      : null;

  const payload = {
    vin: cleanVin,
    stage_no: PART_SCAN_STAGE_NO,
    shift_no,

    result: dbResult === "OK" ? "PASS" : "FAIL",
    completed_at: new Date().toISOString(),

    /*
      Do not store REWORK in result column because result is oknok_enum.
      Store REWORK status inside payload.
    */
    scan_mode: isRework ? "REWORK" : "NORMAL",
    rework_status: isRework ? "REWORK" : "NORMAL",
    is_rework: isRework,
    is_repeat_same_barcode: isRepeatSameBarcode,
    previous_hecu_barcode: previousHecuBarcode,
    new_hecu_barcode: cleanHecuBarcode,

    model: model || {
      model_id: config.model.model_id,
      model_name: config.model.model_name,
      model_code: config.model.model_code,
      identifier: null,
    },

    hecu_barcode: cleanHecuBarcode,

    barcode_rule: config.barcodeRule,

    line: {
  line_status: getLineStatusForSave(),
  framePrePitch: lineSignals.framePrePitch,
  framePitch: lineSignals.framePitch,
  isInterlocked: true,
},

    mqtt: {
      torque_topics: [TOPICS.TORQUE_1, TOPICS.TORQUE_2, TOPICS.TORQUE_3],
      angle_topics: [TOPICS.ANGLE_1, TOPICS.ANGLE_2, TOPICS.ANGLE_3],
      final_status_topic: TOPICS.FINAL_STATUS,
      result_topic: TOPICS.RESULT,
      latestTorques: partScanTorques,
      latestAngles: partScanAngles,
      latestFinalStatus: partScanFinalStatus,
      publishedValue: validationData?.publishedValue ?? null,
    },

    validations: {
      barcodeValidation: validationData?.barcodeValidation || null,
      stiffness: validationData?.stiffness || null,
      benjoBolt: validationData?.benjoBolt || null,
      validationIssues: validationData?.validationIssues || [],
      processResultSave: validationData?.processResultSave || null,
      reason,
    },

    parts: [
      {
        part_id: config.part.part_id,
        part_no: config.part.part_no,
        part_name: config.part.part_name,
        required_qty: config.barcodeRule.required_qty || 1,
        scanned_qty: 1,
        scans: [
          {
            barcode: cleanHecuBarcode,
            result: dbResult,
            timestamp: new Date().toISOString(),
            scan_mode: isRework ? "REWORK" : "NORMAL",
          },
        ],
      },
    ],

    rework: {
      is_rework: isRework,
      previous_hecu_barcode: previousHecuBarcode,
      new_hecu_barcode: cleanHecuBarcode,
      reworked_at: isRework ? new Date().toISOString() : null,
      reason: isRework
        ? reason ||
          `HECU barcode reworked from ${previousHecuBarcode} to ${cleanHecuBarcode}`
        : null,
    },

    rework_history: isRework
      ? [...previousReworkHistory, reworkEntry]
      : previousReworkHistory,

    wrong_attempts: currentWrongAttempt
      ? [...previousWrongAttempts, currentWrongAttempt]
      : previousWrongAttempts,
  };

  const upsertQuery = `
    INSERT INTO public.t_part_scan
    (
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
    )
    VALUES
    (
      now(),
      $1,
      $2,
      $3,
      $4,
      $5::oknok_enum,
      $6,
      $7,
      $8,
      $9,
      $10::jsonb
    )
    ON CONFLICT (vin_no, route_step_id)
    DO UPDATE SET
      event_ts = now(),
      unit_id = EXCLUDED.unit_id,
      part_id = EXCLUDED.part_id,
      barcode_value = EXCLUDED.barcode_value,
      result = EXCLUDED.result,
      reason = EXCLUDED.reason,
      line_status = EXCLUDED.line_status,
      shift_no = EXCLUDED.shift_no,
      payload = EXCLUDED.payload
    RETURNING *;
  `;

  const values = [
    config.unitData.unit_id,
    config.routeStep.route_step_id,
    config.part.part_id,
    cleanHecuBarcode,
    dbResult,
    reason ||
      (isRework
        ? `REWORK: HECU barcode changed from ${previousHecuBarcode} to ${cleanHecuBarcode}`
        : null),
    cleanVin,
    getLineStatusForSave(),
    shift_no,
    JSON.stringify(payload),
  ];

  const upsertResult = await pool.query(upsertQuery, values);

  return {
    saved: true,
    upserted: true,
    isRework,
    isRepeatSameBarcode,
    previousHecuBarcode,
    newHecuBarcode: cleanHecuBarcode,
    reason: isRework
      ? "HECU part scan accepted as REWORK and updated in existing t_part_scan row"
      : existingRow
        ? "HECU part scan updated in existing t_part_scan row"
        : "HECU part scan inserted in t_part_scan",
    data: upsertResult.rows[0],
  };
}

/* =====================================================
   API: IDENTIFY VIN
===================================================== */

router.post("/identify-vin", async (req, res) => {
  try {
    const vin = normalize(req.body.vin || req.body.vin_no);
    const stageNo = getRequestStageNo(req);

    if (isBlankPitchScan(vin)) {
      const bypassPublished = await publishBlankPitchBypass("identify-vin");

      return res.json({
        success: true,
        finalStatus: "BLANKPITCH_OK",
        vin: BLANKPITCH_TOKEN,
        identifier: BLANKPITCH_TOKEN,
        modelCode: BLANKPITCH_TOKEN,
        model: {
          model_name: BLANKPITCH_TOKEN,
          model_code: BLANKPITCH_TOKEN,
          identifier: BLANKPITCH_TOKEN,
          source: "BLANKPITCH_SCAN",
        },
        isModelIdentified: false,
        isBlankPitch: true,
        skippedValidation: true,
        bypassPublished,
        bypassTopic: TOPICS.STAGE_BYPASS,
        lineSignals,
        activeStage2013Cycle,
        message:
          "BLANKPITCH identified. VIN validation skipped and stage bypassed.",
      });
    }

    const identified = await identifyVinFromApi(vin);

    if (!identified.ok) {
      return res.status(400).json({
        success: false,
        finalStatus: "VIN_IDENTIFIER_NOT_FOUND",
        message: identified.message,
        vin: identified.vin,
      });
    }

    const model = identified.model;

    activeStage2013Cycle = {
      vin: identified.vin,
      hecuBarcode: null,
      activityDone: false,
      result: null,
      source: "identify-vin",
      updatedAt: new Date(),
    };

    if (!isValidIdentifiedModel(model)) {
      return res.status(400).json({
        success: false,
        finalStatus: "MODEL_IDENTIFIER_INVALID",
        message: "VIN identifier found but model mapping is invalid.",
        vin: identified.vin,
        model,
      });
    }

    let partScanConfig = null;

    try {
      const config = await getStagePartScanConfigForModel(stageNo, model);

      partScanConfig = {
        stage_no: stageNo,
        route_step_id: config.routeStep.route_step_id,
        stage_id: config.routeStep.stage_id,
        stage_name: config.routeStep.stage_name,
        operation_id: config.routeStep.operation_id,
        operation_name: config.routeStep.operation_name,
        part: {
          part_id: config.part.part_id,
          part_no: config.part.part_no,
          part_name: config.part.part_name,
        },
        barcodeRule: config.barcodeRule,
      };
    } catch (configError) {
      return res.status(400).json({
        success: false,
        finalStatus: "PART_CONFIG_NOT_FOUND",
        message: configError.message,
        vin: identified.vin,
        identifier: model.identifier,
        modelCode: model.model_code,
        model,
      });
    }

    return res.json({
      success: true,
      finalStatus: "VIN_OK",
      vin: identified.vin,
      identifier: model.identifier,
      modelCode: model.model_code,
      model,
      isModelIdentified: true,

      message: `VIN identified as ${model.model_code}. Scan HECU barcode.`,
      partScanConfig,
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      finalStatus: "ERROR",
      message: "Server error while identifying VIN",
      error: error.message,
    });
  }
});

/* =====================================================
   API: VALIDATE HECU
===================================================== */

router.post("/validate", async (req, res) => {
  try {
    const vin = normalize(req.body.vin || req.body.vin_no);
    const hecuBarcode = normalize(
      req.body.hecuBarcode || req.body.hecu_barcode,
    );
    const stageNo = getRequestStageNo(req);

    const scanStartedAt = req.body.scanStartedAt
      ? new Date(req.body.scanStartedAt)
      : new Date();

    const blankPitchScan =
      isBlankPitchScan(vin) || isBlankPitchScan(hecuBarcode);

    if (blankPitchScan) {
      const cleanVin = isBlankPitchScan(vin)
        ? BLANKPITCH_TOKEN
        : normalizeUpper(vin || BLANKPITCH_TOKEN);

      const cleanHecuBarcode = isBlankPitchScan(hecuBarcode)
        ? BLANKPITCH_TOKEN
        : normalizeUpper(hecuBarcode || BLANKPITCH_TOKEN);

      const cycleKey =
        req.body.cycleKey ||
        `${cleanVin}|${cleanHecuBarcode}|BLANKPITCH|${scanStartedAt.toISOString()}`;

      const published = await publishOnce(cycleKey, 1);
      const bypassPublished = await publishBlankPitchBypass("validate");

      return res.json({
        success: true,
        finalStatus: "BLANKPITCH_OK",
        message: "BLANKPITCH scanned. Validation skipped and 1 published.",
        vin: cleanVin,
        hecuBarcode: cleanHecuBarcode,
        isBlankPitch: true,
        skippedValidation: true,
        publishedValue: 1,
        published,
        bypassPublished,
        bypassTopic: TOPICS.STAGE_BYPASS,
        isLocked: Number(lineSignals.framePitch || 0) === 1,
        lineSignals,
        latestTorques,
        latestAngles,
        latestFinalStatus,
        validationIssues: [],
        barcodeValidation: {
          ok: true,
          barcode: BLANKPITCH_TOKEN,
          isBlankPitch: true,
        },
        processResultSave: {
          saved: false,
          reason: "BLANKPITCH scan - process result save skipped",
        },
        partScanSave: {
          saved: false,
          reason: "BLANKPITCH scan - part scan save skipped",
        },
      });
    }

    if (!vin) {
      return res.status(400).json({
        success: false,
        finalStatus: "VIN_REQUIRED",
        message: "VIN is required",
      });
    }

    if (!hecuBarcode) {
      return res.status(400).json({
        success: false,
        finalStatus: "HECU_REQUIRED",
        message: "HECU barcode is required",
      });
    }

    // ✅ New VIN + HECU + scanStartedAt cycle start hote hi old MQTT values clear karo
    const incomingCycleKey = `${normalizeUpper(vin)}|${normalizeUpper(
      hecuBarcode,
    )}|${scanStartedAt.toISOString()}`;

    if (currentMqttSignalCycleKey !== incomingCycleKey) {
      currentMqttSignalCycleKey = incomingCycleKey;
      resetMqttSignalsForNewCycle();

      
    }

    const identified = await identifyVinFromApi(vin);

    if (!identified.ok) {
      return res.status(400).json({
        success: false,
        finalStatus: "VIN_IDENTIFIER_NOT_FOUND",
        message: identified.message,
        vin: identified.vin,
        hecuBarcode,
        validationIssues: [identified.message],
        lineSignals,
        latestTorques,
        latestAngles,
        latestFinalStatus,
      });
    }

    const cleanVin = identified.vin;
    const model = identified.model;

    activeStage2013Cycle = {
      vin: cleanVin,
      hecuBarcode,
      activityDone: false,
      result: null,
      source: "validate-start",
      updatedAt: new Date(),
    };

    if (!isValidIdentifiedModel(model)) {
      return res.status(400).json({
        success: false,
        finalStatus: "MODEL_IDENTIFIER_INVALID",
        message: "VIN identifier found but model configuration is invalid",
        vin: cleanVin,
        hecuBarcode,
        validationIssues: ["Invalid model mapping from /api/vin-identifiers"],
        lineSignals,
        latestTorques,
        latestAngles,
        latestFinalStatus,
      });
    }

    const partConfig = await getStagePartScanConfigForModel(stageNo, model);
    const barcodeValidation = validateBarcodeAgainstRule(
      hecuBarcode,
      partConfig.barcodeRule,
    );

    if (!barcodeValidation.ok) {
      activeStage2013Cycle = {
        vin: cleanVin,
        hecuBarcode,
        activityDone: false,
        result: "NOK",
        source: "barcode-validation",
        updatedAt: new Date(),
      };

      const framePrePitch = Number(lineSignals.framePrePitch || 0);
      const framePitch = Number(lineSignals.framePitch || 0);
      const cycleKey = `${cleanVin}|${hecuBarcode}|BARCODE_NOK|${scanStartedAt.toISOString()}`;

      let published = false;

      if (framePrePitch === 1 || framePitch === 1) {
        published = await publishOnce(cycleKey, 0);
      }

      let partScanSave = {
        saved: false,
        reason: "Not attempted",
      };

      try {
        partScanSave = await saveHecuPartScanResult({
          vin: cleanVin,
          hecuBarcode,
          model,
          result: "FAIL",
          validationData: {
            barcodeValidation,
            stiffness: null,
            benjoBolt: null,
            validationIssues: [barcodeValidation.reason],
            publishedValue: published ? 0 : null,
          },
          reason: barcodeValidation.reason,
        });
      } catch (partScanError) {
        partScanSave = {
          saved: false,
          reason: partScanError.message,
        };
      }

      return res.json({
        success: true,
        finalStatus: framePitch === 1 ? "LOCKED_NOK" : "BARCODE_NOK",
        message: barcodeValidation.reason,
        vin: cleanVin,
        hecuBarcode,
        identifier: model.identifier,
        modelCode: model.model_code,
        model,
        isModelIdentified: true,
        publishedValue: published ? 0 : null,
        published,
        isLocked: framePitch === 1,
        lineSignals,
        latestTorques,
        latestAngles,
        latestFinalStatus,
        partScanConfig: {
          stage_no: stageNo,
          route_step_id: partConfig.routeStep.route_step_id,
          part: {
            part_id: partConfig.part.part_id,
            part_no: partConfig.part.part_no,
            part_name: partConfig.part.part_name,
          },
          barcodeRule: partConfig.barcodeRule,
        },
        barcodeValidation,
        validationIssues: [barcodeValidation.reason],
        partScanSave,
      });
    }

    let gunInterlockPublished = false;

    const framePrePitch = Number(lineSignals.framePrePitch || 0);
    const framePitch = Number(lineSignals.framePitch || 0);

    const cycleKey = `${cleanVin}|${hecuBarcode}|${scanStartedAt.toISOString()}`;

    const mqttSnapshot = getMqttSnapshotForValidation(scanStartedAt);

    const finalStatusIsOne =
      Number(mqttSnapshot.latestFinalStatus?.value) === 1 &&
      isFreshAfterScan(
        mqttSnapshot.latestFinalStatus.receivedAt,
        scanStartedAt,
      );

    const torqueAngleOk = areAllTorquesAndAnglesOkFromSnapshot(
      mqttSnapshot,
      scanStartedAt,
    );

    const toolMqttOk = finalStatusIsOne && torqueAngleOk;

    const stiffness = await getLatestStiffnessStatus(hecuBarcode);
    const benjoBolt = await getLatestBenjoBoltStatus(hecuBarcode);

    const dbOk =
      stiffness.isComplete &&
      stiffness.isOk &&
      benjoBolt.isComplete &&
      benjoBolt.isOk;

    const allOk = dbOk && toolMqttOk;

    // ✅ Publish GunInterlock only when all DB validations are OK
    // ✅ Publish ST2013_GunInterlock = 1 only once when DB validations are all OK
    if (dbOk) {
      try {
        const gunInterlockCycleKey = `${cleanVin}|${normalizeUpper(
          hecuBarcode,
        )}|ST2013_GUN_INTERLOCK`;

        gunInterlockPublished =
          await publishST2013GunInterlockPulseOnce(gunInterlockCycleKey);
      } catch (gunError) {
        return res.status(500).json({
          success: false,
          finalStatus: "GUN_INTERLOCK_PUBLISH_FAILED",
          message:
            "DB validation is OK, but failed to publish ST2013_GunInterlock = 1.",
          error: gunError.message,
          vin: cleanVin,
          hecuBarcode,
          model,
          lineSignals,
        });
      }
    }

    const validationIssues = buildValidationIssues({
      stiffness,
      benjoBolt,
      scanStartedAt,
      mqttSnapshot,
    });

    if (allOk) {
      activeStage2013Cycle = {
        vin: cleanVin,
        hecuBarcode,
        activityDone: true,
        result: "OK",
        source:
          framePrePitch === 1 && framePitch === 0
            ? "OK_WITHIN_PREPITCH_TO_PITCH"
            : "OK_BEFORE_OR_AT_VALIDATE",
        updatedAt: new Date(),
      };

      const published = await publishOnce(cycleKey, 1);

      let processResultSave = {
        saved: false,
        reason: "Not attempted",
      };

      try {
        processResultSave = await saveTorqueAngleProcessResultAgainstStage2013({
          vin: cleanVin,
          hecuBarcode,
          model,
          scanStartedAt,
          mqttSnapshot,
        });
      } catch (processError) {
       

        processResultSave = {
          saved: false,
          reason: processError.message,
        };
      }

      let partScanSave = {
        saved: false,
        reason: "Not attempted",
      };

      try {
        partScanSave = await saveHecuPartScanResult({
          vin: cleanVin,
          hecuBarcode,
          model,
          result: "PASS",
          validationData: {
            barcodeValidation,
            stiffness,
            benjoBolt,
            validationIssues: [],
            processResultSave,
            publishedValue: 1,
            mqttSnapshot,
          },
          reason: null,
        });
      } catch (partScanError) {
       

        partScanSave = {
          saved: false,
          reason: partScanError.message,
        };
      }

      return res.json({
        success: true,
        finalStatus: partScanSave.isRework
          ? "REWORK_OK"
          : framePitch === 1
            ? "LOCKED_OK"
            : "OK",
        message:
          framePrePitch === 1
            ? `${model.model_code} validation completed before FramePITCH. Published 1 and saved records.`
            : `${model.model_code} validation completed. Published 1 and saved records.`,
        vin: cleanVin,
        hecuBarcode,
        identifier: model.identifier,
        modelCode: model.model_code,
        model,
        isModelIdentified: true,
        skippedValidation: false,
        isRework: Boolean(partScanSave.isRework),
        previousHecuBarcode: partScanSave.previousHecuBarcode || null,
        newHecuBarcode: partScanSave.newHecuBarcode || hecuBarcode,
        reworkStatus: partScanSave.isRework ? "REWORK" : "NORMAL",

        // ✅ Add here
        gunInterlockPublished,
        gunInterlockTopic: TOPICS.GUN_INTERLOCK,

        publishedValue: 1,
        published,
        isLocked: framePitch === 1,
        lineSignals,
        latestTorques: mqttSnapshot.latestTorques,
        latestAngles: mqttSnapshot.latestAngles,
        latestFinalStatus: mqttSnapshot.latestFinalStatus,
        partScanConfig: {
          stage_no: stageNo,
          route_step_id: partConfig.routeStep.route_step_id,
          part: {
            part_id: partConfig.part.part_id,
            part_no: partConfig.part.part_no,
            part_name: partConfig.part.part_name,
          },
          barcodeRule: partConfig.barcodeRule,
        },
        barcodeValidation,
        stiffness,
        benjoBolt,
        validationIssues: [],
        processResultSave,
        partScanSave,
      });
    }

    if (!allOk && framePitch === 1) {
      activeStage2013Cycle = {
        vin: cleanVin,
        hecuBarcode,
        activityDone: false,
        result: "NOK",
        source: "LOCKED_NOK",
        updatedAt: new Date(),
      };

      const published = await publishOnce(cycleKey, 0);

      let partScanSave = {
        saved: false,
        reason: "Not attempted",
      };

      try {
        partScanSave = await saveHecuPartScanResult({
          vin: cleanVin,
          hecuBarcode,
          model,
          result: "FAIL",
          validationData: {
            barcodeValidation,
            stiffness,
            benjoBolt,
            validationIssues,
            publishedValue: 0,
            mqttSnapshot,
          },
          reason: validationIssues.join(", ") || "FramePITCH locked NOK",
        });
      } catch (partScanError) {
        

        partScanSave = {
          saved: false,
          reason: partScanError.message,
        };
      }

      return res.json({
        success: true,
        finalStatus: "LOCKED_NOK",
        message: `FramePITCH is 1 and ${model.model_code} validation is incomplete/NOK. Final locked as NOK.`,
        vin: cleanVin,
        hecuBarcode,
        identifier: model.identifier,
        modelCode: model.model_code,
        model,
        isModelIdentified: true,
        skippedValidation: false,
        publishedValue: 0,
        published,
        isLocked: true,
        lineSignals,
        latestTorques: mqttSnapshot.latestTorques,
        latestAngles: mqttSnapshot.latestAngles,
        latestFinalStatus: mqttSnapshot.latestFinalStatus,
        partScanConfig: {
          stage_no: stageNo,
          route_step_id: partConfig.routeStep.route_step_id,
          part: {
            part_id: partConfig.part.part_id,
            part_no: partConfig.part.part_no,
            part_name: partConfig.part.part_name,
          },
          barcodeRule: partConfig.barcodeRule,
        },
        barcodeValidation,
        stiffness,
        benjoBolt,
        validationIssues,
        partScanSave,
      });
    }

    if (!allOk && framePrePitch === 1 && framePitch === 0) {
      activeStage2013Cycle = {
        vin: cleanVin,
        hecuBarcode,
        activityDone: false,
        result: "NOK",
        source: "PREPITCH_NOK",
        updatedAt: new Date(),
      };

      const published = await publishOnce(cycleKey, 0);

      let partScanSave = {
        saved: false,
        reason: "Not attempted",
      };

      try {
        partScanSave = await saveHecuPartScanResult({
          vin: cleanVin,
          hecuBarcode,
          model,
          result: "FAIL",
          validationData: {
            barcodeValidation,
            stiffness,
            benjoBolt,
            validationIssues,
            publishedValue: 0,
            mqttSnapshot,
          },
          reason: validationIssues.join(", ") || "FramePrePitch NOK",
        });
      } catch (partScanError) {
        

        partScanSave = {
          saved: false,
          reason: partScanError.message,
        };
      }

      return res.json({
        success: true,
        finalStatus: "PREPITCH_NOK",
        message: `FramePrePitch is 1 and ${model.model_code} validation is incomplete/NOK. Published 0. Complete before FramePITCH to publish 1.`,
        vin: cleanVin,
        hecuBarcode,
        identifier: model.identifier,
        modelCode: model.model_code,
        model,
        isModelIdentified: true,
        skippedValidation: false,
        publishedValue: 0,
        published,
        isLocked: false,
        lineSignals,
        latestTorques: mqttSnapshot.latestTorques,
        latestAngles: mqttSnapshot.latestAngles,
        latestFinalStatus: mqttSnapshot.latestFinalStatus,
        partScanConfig: {
          stage_no: stageNo,
          route_step_id: partConfig.routeStep.route_step_id,
          part: {
            part_id: partConfig.part.part_id,
            part_no: partConfig.part.part_no,
            part_name: partConfig.part.part_name,
          },
          barcodeRule: partConfig.barcodeRule,
        },
        barcodeValidation,
        stiffness,
        benjoBolt,
        validationIssues,
        partScanSave,
      });
    }

    activeStage2013Cycle = {
      vin: cleanVin,
      hecuBarcode,
      activityDone: false,
      result: "WAITING",
      source: "WAITING",
      updatedAt: new Date(),
    };

    return res.json({
      success: true,
      finalStatus: "WAITING",
      message: `Waiting for ${model.model_code} DB validation, barcode rule, ST2013/FinalStatus=1, ST2013/Torque1-3 and ST2013/Angle1-3.`,
      vin: cleanVin,
      hecuBarcode,
      identifier: model.identifier,
      modelCode: model.model_code,
      model,
      isModelIdentified: true,
      skippedValidation: false,
      publishedValue: null,
      published: false,
      isLocked: false,
      lineSignals,
      latestTorques,
      latestAngles,
      latestFinalStatus,
      partScanConfig: {
        stage_no: stageNo,
        route_step_id: partConfig.routeStep.route_step_id,
        part: {
          part_id: partConfig.part.part_id,
          part_no: partConfig.part.part_no,
          part_name: partConfig.part.part_name,
        },
        barcodeRule: partConfig.barcodeRule,
      },
      barcodeValidation,
      stiffness,
      benjoBolt,
      validationIssues,
    });
  } catch (error) {


    return res.status(500).json({
      success: false,
      finalStatus: "ERROR",
      message: "Server error while validating ST2013 HECU",
      error: error.message,
    });
  }
});

/* =====================================================
   API: MANUAL PUBLISH
===================================================== */

router.post("/publish-result", async (req, res) => {
  try {
    const value = Number(req.body.value);
    const vin = normalize(req.body.vin);
    const hecuBarcode = normalize(req.body.hecuBarcode || "NO_HECU_SCANNED");
    const reason = normalize(req.body.reason);

    if (![0, 1].includes(value)) {
      return res.status(400).json({
        success: false,
        message: "value must be 0 or 1",
      });
    }

    const cycleKey =
      req.body.cycleKey ||
      `${vin || "NO_VIN"}|${hecuBarcode}|MANUAL|${Date.now()}`;

    const published = await publishOnce(cycleKey, value);

    return res.json({
      success: true,
      value,
      published,
      message: `Published ${value} on ${TOPICS.RESULT}`,
      reason,
      lineSignals,
      latestTorques,
      latestAngles,
      latestFinalStatus,
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to publish manual result",
      error: error.message,
    });
  }
});

/* =====================================================
   API: SIGNALS
===================================================== */

router.get("/signals", (req, res) => {
  return res.json({
    success: true,
    lineSignals,
    latestTorques,
    latestAngles,
    latestFinalStatus,
    activeStage2013Cycle,
    routeStepBypassSync: {
      delayMs: ROUTE_STEP_BYPASS_SYNC_DELAY_MS,
      running: routeStepBypassSyncRunning,
    },
    topics: TOPICS,
  });
});

module.exports = router;
