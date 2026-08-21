const db = require("./db");
const mqtt = require("mqtt");

/* =========================================================
   MQTT CONFIG
========================================================= */
const mqttClient = mqtt.connect("mqtt://localhost:1883", {

  reconnectPeriod: 5000,
  connectTimeout: 30000,
  clean: true,
});

/* =========================================================
   HELPERS
========================================================= */
function getEngineTopic(stageNo) {
  return `ST${stageNo}_EngineNumber`;
}

function getBypassTopic(stageNo) {
  return `ST${stageNo}_StageBypass`;
}

function getBypassPayload(allowBypass) {
  return allowBypass ? "1" : "0";
}

function extractStageNoFromTopic(topic) {
  const match = topic.match(/^ST(\d+)_EngineNumber$/);
  return match ? Number(match[1]) : null;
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

/* =========================================================
   SUBSCRIBE TO ALL ACTIVE STAGE ENGINE TOPICS
========================================================= */
async function subscribeToAllStageEngineTopics() {
  try {
    const result = await db.query(`
      SELECT stage_no
      FROM public.m_stage
      WHERE is_active = true
      ORDER BY stage_no ASC
    `);

    for (const row of result.rows) {
      const topic = getEngineTopic(row.stage_no);

      mqttClient.subscribe(topic, { qos: 1 }, (err) => {
        if (err) {
         
        } else {
       
        }
      });
    }
  } catch (error) {
 
  }
}

/* =========================================================
   ENGINE NO -> SKU -> MODEL
   t_engine_scan.engine_no -> t_engine_scan.sku
   t_engine_scan.sku -> m_model.model_code
========================================================= */
async function findModelByEngineNo(engineNo) {
  const result = await db.query(
    `
    SELECT 
      es.engine_no,
      es.sku,
      m.model_id,
      m.model_code,
      m.model_name
    FROM public.t_engine_scan es
    JOIN public.m_model m
      ON m.model_code = es.sku
    WHERE es.engine_no = $1
    ORDER BY es.created_at DESC
    LIMIT 1
    `,
    [engineNo]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
}

/* =========================================================
   GET ALL STAGE BYPASS DATA FOR THIS MODEL
   assumes m_route.model_id exists
========================================================= */
async function findAllStageBypassByModel(modelId) {
  const result = await db.query(
    `
    SELECT 
      s.stage_no,
      rs.allow_bypass,
      rs.seq_no,
      rs.route_step_id,
      r.route_id
    FROM public.m_route_step rs
    JOIN public.m_route r
      ON rs.route_id = r.route_id
    JOIN public.m_stage s
      ON rs.stage_id = s.stage_id
    WHERE r.model_id = $1
    ORDER BY s.stage_no ASC, rs.seq_no ASC
    `,
    [modelId]
  );

  return result.rows;
}

/* =========================================================
   PUBLISH ALL STAGE BYPASS FOR ONE MODEL
========================================================= */
async function publishAllStageBypassForModel(modelData) {
  const bypassRows = await findAllStageBypassByModel(modelData.model_id);

  if (!bypassRows.length) {
    console.warn(
      `No route steps found for model ${modelData.model_code} (${modelData.model_name})`
    );
    return;
  }

  const stageMap = new Map();

  for (const row of bypassRows) {
    // if same stage appears multiple times, true should dominate
    if (!stageMap.has(row.stage_no)) {
      stageMap.set(row.stage_no, !!row.allow_bypass);
    } else if (row.allow_bypass === true) {
      stageMap.set(row.stage_no, true);
    }
  }

  for (const [stageNo, allowBypass] of stageMap.entries()) {
    try {
      await publishBypassStatus(stageNo, allowBypass);
    } catch (error) {
    
    }
  }

 
}

/* =========================================================
   PROCESS ONE ENGINE TOPIC MESSAGE
   IMPORTANT:
   ANY SINGLE STAGE ENGINE NUMBER SHOULD TRIGGER
   ALL STAGES BYPASS PUBLISH FOR THAT MODEL
========================================================= */
async function processEngineNumberMessage(topic, messageBuffer) {
  try {
    const incomingStageNo = extractStageNoFromTopic(topic);

    if (!incomingStageNo) {
  
      return;
    }

    const engineNo = messageBuffer.toString().trim();

    if (!engineNo) {
    
      return;
    }

   

    const modelData = await findModelByEngineNo(engineNo);

    if (!modelData) {
      
      return;
    }



    // Publish bypass for all stages of this model
    await publishAllStageBypassForModel(modelData);
  } catch (error) {

  }
}

/* =========================================================
   MQTT EVENTS
========================================================= */
mqttClient.on("connect", async () => {

//   await subscribeToAllStageEngineTopics();

});

mqttClient.on("message", async (topic, message) => {
  await processEngineNumberMessage(topic, message);
});

mqttClient.on("reconnect", () => {

});

mqttClient.on("close", () => {

});

mqttClient.on("offline", () => {

});

mqttClient.on("error", (error) => {

});

/* =========================================================
   START FUNCTION
========================================================= */
function startStageBypassMqttService() {
 
}

module.exports = {
  startStageBypassMqttService,
};
