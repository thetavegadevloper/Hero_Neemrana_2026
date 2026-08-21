

const mqtt = require("mqtt");
const pool = require("../db");

/* =====================================================
   STATUS VALUES

   NULL = NO STATUS
   0    = NOK
   1    = OK
   2    = IN PROGRESS
===================================================== */

const STATUS = Object.freeze({
  NOK: 0,
  OK: 1,
  IN_PROGRESS: 2,
});

/* =====================================================
   HARDCODED COMMON TOPICS
===================================================== */

const ENGINE_PITCH_TOPIC = "PITCH";
const FRAME_PITCH_TOPIC = "FramePITCH";

let stageIndexMqttClient = null;
let subscribedTopics = new Set();
let messageListenerAttached = false;

/* =====================================================
   START MQTT SERVICE
===================================================== */

async function startStageIndexStatusMqtt() {
  if (stageIndexMqttClient) {
   

    return stageIndexMqttClient;
  }

  const mqttUrl =
    process.env.MQTT_URL ||
    `mqtt://${process.env.MQTT_HOST || "localhost"}:${
      process.env.MQTT_PORT || 1883
    }`;

  stageIndexMqttClient = mqtt.connect(mqttUrl, {
    clientId: `operatex_stage_result_${Date.now()}`,
    username: process.env.MQTT_USERNAME || undefined,
    password: process.env.MQTT_PASSWORD || undefined,
    clean: true,
    reconnectPeriod: 5000,
    connectTimeout: 10000,
  });

  stageIndexMqttClient.on("connect", async () => {
  

    try {
      await subscribeStageResultTopics(
        stageIndexMqttClient
      );
    } catch (error) {
      
    }
  });

  stageIndexMqttClient.on("reconnect", () => {
   
  });

  stageIndexMqttClient.on("offline", () => {
  
  });

  stageIndexMqttClient.on("error", (error) => {
  });

  if (!messageListenerAttached) {
    stageIndexMqttClient.on(
      "message",
      async (topic, message) => {

        if (!subscribedTopics.has(topic)) {
          return;
        }

        await processStageResultMessage(topic, message);
      }
    );

    messageListenerAttached = true;
  }

  return stageIndexMqttClient;
}

/* =====================================================
   NORMALIZE MQTT PAYLOAD
===================================================== */

function normalizeMqttPayload(message) {
  let value = message;

  if (Buffer.isBuffer(value)) {
    value = value.toString("utf8").trim();
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    try {
      const parsedValue = JSON.parse(trimmedValue);

      if (
        parsedValue !== null &&
        typeof parsedValue === "object" &&
        !Array.isArray(parsedValue)
      ) {
        value =
          parsedValue.value ??
          parsedValue.status ??
          parsedValue.result ??
          parsedValue.data ??
          parsedValue.payload;
      } else {
        value = parsedValue;
      }
    } catch {
      value = trimmedValue;
    }
  }

  if (
    value === 1 ||
    value === "1" ||
    value === true ||
    value === "true"
  ) {
    return 1;
  }

  if (
    value === 0 ||
    value === "0" ||
    value === false ||
    value === "false"
  ) {
    return 0;
  }

  return null;
}

/* =====================================================
   GET RESULT TOPICS FROM MQTT SIGNAL MASTER

   Examples:
   ST10_Result
   ST20_Result
   ST2081_Result
===================================================== */

async function getStageResultTopics() {
  const query = `
    SELECT DISTINCT
      BTRIM(ms.topic) AS topic
    FROM public.m_mqtt_signal_master ms
    WHERE ms.active = true
      AND ms.topic IS NOT NULL
      AND BTRIM(ms.topic) <> ''
      AND BTRIM(ms.topic) ~* '(^|/)ST[0-9]+_Result$'
    ORDER BY BTRIM(ms.topic);
  `;

  const result = await pool.query(query);

  return result.rows
    .map((row) => row.topic)
    .filter(Boolean);
}

/* =====================================================
   GET STAGES MAPPED TO A TOPIC

   This does not use logical_name.

   PITCH and FramePITCH mappings are resolved only
   using the exact topic stored in the topic column.
===================================================== */

async function getStagesByTopic(topic) {
  const query = `
    SELECT DISTINCT
      ms.stage_id,
      s.stage_no,
      CONCAT('ST', s.stage_no) AS stage_code,
      BTRIM(ms.topic) AS topic
    FROM public.m_mqtt_signal_master ms
    INNER JOIN public.m_stage s
      ON s.stage_id = ms.stage_id
    WHERE ms.active = true
      AND ms.stage_id IS NOT NULL
      AND BTRIM(ms.topic) = BTRIM($1)
    ORDER BY s.stage_no;
  `;

  const result = await pool.query(query, [topic]);

  return result.rows;
}

/* =====================================================
   EXTRACT STAGE NUMBER FROM RESULT TOPIC

   ST41_Result       -> 41
   Engine/ST41_Result -> 41
===================================================== */

function extractStageNoFromResultTopic(topic) {
  const topicName = String(topic || "")
    .split("/")
    .pop()
    .trim();

  const match = topicName.match(/^ST(\d+)_Result$/i);

  if (!match) {
    return null;
  }

  return Number(match[1]);
}

/* =====================================================
   UPDATE A SINGLE STAGE
===================================================== */

async function updateStageStatusByStageId(
  stageId,
  resultStatus
) {
  const query = `
    UPDATE public.t_stage_result_index
    SET
      result_status = $1,
      result_updated_at = NOW(),
      updated_at = NOW()
    WHERE stage_id = $2
    RETURNING
      stage_id,
      stage_no,
      result_status,
      result_updated_at,
      updated_at;
  `;

  const result = await pool.query(query, [
    resultStatus,
    stageId,
  ]);

  return result.rows;
}

/* =====================================================
   UPDATE RESULT USING STAGE NUMBER
===================================================== */

async function updateStageStatusByStageNo(
  stageNo,
  resultStatus
) {
  const query = `
    UPDATE public.t_stage_result_index
    SET
      result_status = $1,
      result_updated_at = NOW(),
      updated_at = NOW()
    WHERE stage_no = $2
    RETURNING
      stage_id,
      stage_no,
      result_status,
      result_updated_at,
      updated_at;
  `;

  const result = await pool.query(query, [
    resultStatus,
    stageNo,
  ]);

  return result.rows;
}

/* =====================================================
   UPDATE ALL STAGES MAPPED TO PITCH TOPIC
===================================================== */

/* =====================================================
   UPDATE ALL ACTIVE STAGES OF A LINE

   PITCH      -> Engine line stages
   FramePITCH -> Frame line stages
===================================================== */

async function updateLineStageStatuses(
  lineId,
  resultStatus
) {
  if (!lineId) {
    throw new Error("Line ID is required");
  }

  const query = `
    UPDATE public.t_stage_result_index sri
    SET
      result_status = $1,
      result_updated_at = NOW(),
      updated_at = NOW()
    FROM public.m_stage s
    WHERE s.stage_id = sri.stage_id
      AND s.line_id = $2
      AND s.is_active = true
    RETURNING
      sri.stage_id,
      sri.stage_no,
      s.stage_code,
      s.stage_name,
      s.line_id,
      sri.result_status,
      sri.result_updated_at,
      sri.updated_at;
  `;

  const result = await pool.query(query, [
    resultStatus,
    lineId,
  ]);

  return result.rows;
}

/* =====================================================
   PROCESS MQTT MESSAGE
===================================================== */

async function processStageResultMessage(topic, message) {
  try {
    const normalizedTopic = String(topic || "").trim();
    const payloadValue = normalizeMqttPayload(message);

    if (payloadValue === null) {
      

      return;
    }

    /* =================================================
       ENGINE PITCH

       Topic: PITCH
       Payload: 1
       Status: 2
    ================================================= */

    if (normalizedTopic === ENGINE_PITCH_TOPIC) {
  if (payloadValue !== 1) {
    return;
  }

  const engineLineId = process.env.ENGINE_LINE_ID;

  if (!engineLineId) {
   
    return;
  }

  const updatedRows = await updateLineStageStatuses(
    engineLineId,
    STATUS.IN_PROGRESS
  );

 

  return;
}

    /* =================================================
       FRAME PITCH

       Topic: FramePITCH
       Payload: 1
       Status: 2
    ================================================= */

   if (normalizedTopic === FRAME_PITCH_TOPIC) {
  if (payloadValue !== 1) {
    return;
  }

  const frameLineId = process.env.FRAME_LINE_ID;

  if (!frameLineId) {
  
    return;
  }

  const updatedRows = await updateLineStageStatuses(
    frameLineId,
    STATUS.IN_PROGRESS
  );

  

  return;
}

    /* =================================================
       STAGE RESULT

       ST{stage_no}_Result = 1 -> OK
       ST{stage_no}_Result = 0 -> NOK
    ================================================= */

    const stageNo =
      extractStageNoFromResultTopic(normalizedTopic);

    if (stageNo === null) {
     

      return;
    }

    const resultStatus =
      payloadValue === 1 ? STATUS.OK : STATUS.NOK;

    const updatedRows = await updateStageStatusByStageNo(
      stageNo,
      resultStatus
    );

    if (updatedRows.length === 0) {
     

      return;
    }

   
  } catch (error) {
    
  }
}

/* =====================================================
   SUBSCRIBE TO MQTT TOPICS
===================================================== */

async function subscribeStageResultTopics(mqttClient) {
  if (!mqttClient) {
    throw new Error("MQTT client is required");
  }

  const resultTopics = await getStageResultTopics();

  const topics = [
    ...new Set([
      ENGINE_PITCH_TOPIC,
      FRAME_PITCH_TOPIC,
      ...resultTopics,
    ]),
  ];

  if (subscribedTopics.size > 0) {
    const previousTopics = [...subscribedTopics];

    await new Promise((resolve, reject) => {
      mqttClient.unsubscribe(
        previousTopics,
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        }
      );
    });

    subscribedTopics.clear();
  }

  await new Promise((resolve, reject) => {
    mqttClient.subscribe(
      topics,
      { qos: 1 },
      (error, granted = []) => {
        if (error) {
          reject(error);
          return;
        }

        subscribedTopics = new Set(
          granted.map((item) => item.topic)
        );

       

        resolve();
      }
    );
  });
}

/* =====================================================
   RELOAD MQTT SUBSCRIPTIONS
===================================================== */

async function reloadStageIndexMqttSubscriptions(req, res) {
  try {
    if (!stageIndexMqttClient) {
      return res.status(503).json({
        success: false,
        message:
          "Stage result MQTT client is not initialized",
      });
    }

    await subscribeStageResultTopics(
      stageIndexMqttClient
    );

    return res.status(200).json({
      success: true,
      message:
        "Stage result MQTT subscriptions reloaded successfully",
      topics: [...subscribedTopics],
    });
  } catch (error) {
   

    return res.status(500).json({
      success: false,
      message:
        "Failed to reload stage result MQTT subscriptions",
      error: error.message,
    });
  }
}

/* =====================================================
   GET ALL STAGE RESULTS
===================================================== */

async function getAllStageResults(req, res) {
  try {
    const result = await pool.query(`
      SELECT
        sri.stage_id,
        sri.stage_no,
        CONCAT('ST', sri.stage_no) AS stage_code,
        sri.result_status,
        CASE
          WHEN sri.result_status = 0 THEN 'NOK'
          WHEN sri.result_status = 1 THEN 'OK'
          WHEN sri.result_status = 2 THEN 'IN_PROGRESS'
          ELSE 'NO_STATUS'
        END AS result_status_text,
        sri.result_updated_at,
        sri.created_at,
        sri.updated_at
      FROM public.t_stage_result_index sri
      ORDER BY sri.stage_no;
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
  

    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage results",
      error: error.message,
    });
  }
}

/* =====================================================
   GET ONE STAGE RESULT
===================================================== */

async function getStageResultByStageNo(req, res) {
  try {
    const stageNo = Number(req.params.stageNo);

    if (!Number.isInteger(stageNo) || stageNo <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid stage number is required",
      });
    }

    const result = await pool.query(
      `
        SELECT
          sri.stage_id,
          sri.stage_no,
          CONCAT('ST', sri.stage_no) AS stage_code,
          sri.result_status,
          CASE
            WHEN sri.result_status = 0 THEN 'NOK'
            WHEN sri.result_status = 1 THEN 'OK'
            WHEN sri.result_status = 2 THEN 'IN_PROGRESS'
            ELSE 'NO_STATUS'
          END AS result_status_text,
          sri.result_updated_at,
          sri.created_at,
          sri.updated_at
        FROM public.t_stage_result_index sri
        WHERE sri.stage_no = $1
        LIMIT 1;
      `,
      [stageNo]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Stage ${stageNo} result not found`,
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to fetch stage result",
      error: error.message,
    });
  }
}



/* =====================================================
   GET CURRENT STATUS OF A STAGE BY LINE AND STAGE NO

   GET /api/stage-index-status/current/:lineId/:stageNo
===================================================== */

async function getCurrentStageStatus(req, res) {
  try {
    const { lineId } = req.params;
    const stageNo = Number(req.params.stageNo);

    if (!lineId || String(lineId).trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Line ID is required",
      });
    }

    if (!Number.isInteger(stageNo) || stageNo <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid stage number is required",
      });
    }

    const query = `
      SELECT
        sri.stage_id,
        sri.line_id,
        sri.stage_no,
        sri.stage_code,
        s.stage_name,
        s.stage_type,
        sri.result_status,
        CASE
          WHEN sri.result_status = 0 THEN 'NOK'
          WHEN sri.result_status = 1 THEN 'OK'
          WHEN sri.result_status = 2 THEN 'IN_PROGRESS'
          ELSE 'NO_STATUS'
        END AS result_status_text,
        sri.result_updated_at,
        sri.created_at,
        sri.updated_at
      FROM public.t_stage_result_index sri
      INNER JOIN public.m_stage s
        ON s.stage_id = sri.stage_id
      WHERE sri.line_id = $1
        AND sri.stage_no = $2
      LIMIT 1;
    `;

    const result = await pool.query(query, [
      String(lineId).trim(),
      stageNo,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No status found for stage ${stageNo} on line ${lineId}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "[STAGE RESULT] Failed to fetch current stage status:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch current stage status",
      error: error.message,
    });
  }
}

/* =====================================================
   GET CURRENT STATUS OF ALL STAGES FOR ONE LINE

   GET /api/stage-index-status/line/:lineId
===================================================== */

async function getCurrentStageStatusesByLine(req, res) {
  try {
    const lineId = String(
      req.params.lineId || ""
    ).trim();

    if (!lineId) {
      return res.status(400).json({
        success: false,
        message: "Line ID is required",
      });
    }

    const result = await pool.query(
      `
        SELECT
          sri.stage_result_id,
          sri.stage_id,
          sri.line_id,
          sri.stage_no,
          sri.stage_code,
          s.stage_name,
          s.stage_type,
          sri.result_status,
          CASE
            WHEN sri.result_status = 0 THEN 'NOK'
            WHEN sri.result_status = 1 THEN 'OK'
            WHEN sri.result_status = 2 THEN 'IN_PROGRESS'
            ELSE 'NO_STATUS'
          END AS result_status_text,
          sri.result_updated_at,
          sri.created_at,
          sri.updated_at
        FROM public.t_stage_result_index sri
        INNER JOIN public.m_stage s
          ON s.stage_id = sri.stage_id
        WHERE sri.line_id = $1
          AND s.is_active = true
        ORDER BY sri.stage_no;
      `,
      [lineId]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "[STAGE RESULT] Failed to fetch line stage statuses:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch current stage statuses",
      error: error.message,
    });
  }
}



module.exports = {
  startStageIndexStatusMqtt,
  reloadStageIndexMqttSubscriptions,
  getAllStageResults,
  getStageResultByStageNo,
  getCurrentStageStatus,
  getCurrentStageStatusesByLine,
};