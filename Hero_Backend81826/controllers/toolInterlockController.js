const db = require("../db");
const mqtt = require("mqtt");

/* ============================================================
   MQTT CONFIGURATION
============================================================ */

const MQTT_BROKER_URL =
  process.env.MQTT_BROKER_URL ||
  "mqtt://localhost:1883";

const MQTT_PUBLISH_TIMEOUT_MS =
  5000;

const mqttClient = mqtt.connect(
  MQTT_BROKER_URL,
  {
    clientId:
      `tool_interlock_backend_${process.pid}`,

    clean: true,

    reconnectPeriod: 3000,

    connectTimeout: 10000,
  }
);

mqttClient.on("connect", () => {
 
});

mqttClient.on(
  "reconnect",
  () => {
   
  }
);

mqttClient.on(
  "offline",
  () => {
   
  }
);

mqttClient.on(
  "close",
  () => {
   
  }
);

mqttClient.on(
  "error",
  (error) => {
   
  }
);

/* ============================================================
   MQTT PUBLISH
============================================================ */

const publishMqttMessage = ({
  topic,
  payload,
  qos = 1,
  retain = false,
}) => {
  return new Promise(
    (resolve, reject) => {
      if (!topic) {
        reject(
          new Error(
            "MQTT topic is required."
          )
        );

        return;
      }

      if (!mqttClient.connected) {
        reject(
          new Error(
            "MQTT broker is currently disconnected."
          )
        );

        return;
      }

      const normalizedPayload =
        String(payload);

      mqttClient.publish(
        topic,
        normalizedPayload,
        {
          qos,
          retain,
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          const publishedAt =
            new Date().toISOString();

          resolve({
            topic,
            payload:
              normalizedPayload,
            qos,
            retain,
            published_at:
              publishedAt,
          });
        }
      );
    }
  );
};

/* ============================================================
   HELPERS
============================================================ */

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isValidUuid = (value) => {
  return UUID_PATTERN.test(String(value || ""));
};

const getUpdatedBy = (req) => {
  const authenticatedUser =
    req.user ||
    req.decoded_user ||
    req.decodedUser ||
    req.auth ||
    {};

  /*
    Prefer the authenticated JWT user when available.

    Otherwise use the user name sent by the frontend
    from localStorage.
  */
  const value =
    authenticatedUser.full_name ||
    authenticatedUser.name ||
    authenticatedUser.username ||
    authenticatedUser.employee_code ||
    authenticatedUser.employeeCode ||
    authenticatedUser.user_id ||
    authenticatedUser.userId ||
    authenticatedUser.id ||
    req.body?.updated_by ||
    "UNKNOWN";

  return String(value);
};

const withTimeout = (
  promise,
  timeoutMs,
  errorMessage
) => {
  let timeoutId;

  const timeoutPromise = new Promise(
    (_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(errorMessage));
      }, timeoutMs);
    }
  );

  return Promise.race([
    promise,
    timeoutPromise,
  ]).finally(() => {
    clearTimeout(timeoutId);
  });
};

const publishToolTopic = async ({
  topic,
  payload,
}) => {
  return withTimeout(
    publishMqttMessage({
      topic,
      payload: String(payload),
      qos: 1,

      /*
        Safer for a bypass command.

        Change to true only when the retained state is
        intentionally required after MQTT reconnection.
      */
      retain: false,
    }),
    MQTT_PUBLISH_TIMEOUT_MS,
    `MQTT publish timed out for topic ${topic}.`
  );
};

/* ============================================================
   GET TOOL STAGES
============================================================ */

const getToolStages = async (
  queryExecutor,
  toolId,
  lineId
) => {
  const query = `
    SELECT
      ARRAY_AGG(
        DISTINCT s.stage_no
        ORDER BY s.stage_no
      ) FILTER (
        WHERE s.stage_no IS NOT NULL
      ) AS stage_nos

    FROM public.m_recipe_process rp

    INNER JOIN public.m_recipe r
      ON r.recipe_id = rp.recipe_id

    INNER JOIN public.m_route_step rs
      ON rs.route_step_id =
         r.route_step_id

    INNER JOIN public.m_stage s
      ON s.stage_id =
         rs.stage_id

    WHERE rp.tool_id = $1
      AND s.line_id = $2
      AND s.is_active = true
      AND r.is_active = true;
  `;

  const result =
    await queryExecutor.query(
      query,
      [
        toolId,
        lineId,
      ]
    );

  return (
    result.rows[0]?.stage_nos || []
  );
};
/* ============================================================
   GET ALL TOOL INTERLOCK STATUSES
============================================================ */

const getToolInterlockStatus = async (
  req,
  res
) => {
  const { line_id } = req.query;

  if (!line_id) {
    return res.status(400).json({
      success: false,
      message: "line_id is required.",
    });
  }

  if (!isValidUuid(line_id)) {
    return res.status(400).json({
      success: false,
      message:
        "A valid line_id UUID is required.",
    });
  }

  try {
    /*
      m_recipe_process is the source of tools used
      in the production recipes.

      m_stage.line_id determines whether the tool
      belongs to the selected line.
    */
    const query = `
      WITH line_tool_mapping AS
      (
        SELECT
          rp.tool_id,

          ARRAY_AGG(
            DISTINCT s.stage_no
            ORDER BY s.stage_no
          ) FILTER (
            WHERE s.stage_no IS NOT NULL
          ) AS stage_nos,

          ARRAY_AGG(
            DISTINCT s.stage_name
            ORDER BY s.stage_name
          ) FILTER (
            WHERE s.stage_name IS NOT NULL
          ) AS stage_names

        FROM public.m_recipe_process rp

        INNER JOIN public.m_recipe r
          ON r.recipe_id =
             rp.recipe_id

        INNER JOIN public.m_route_step rs
          ON rs.route_step_id =
             r.route_step_id

        INNER JOIN public.m_stage s
          ON s.stage_id =
             rs.stage_id

        WHERE s.line_id = $1
          AND s.is_active = true
          AND r.is_active = true

        GROUP BY rp.tool_id
      )

      SELECT
        t.tool_id,
        t.tool_code,
        t.tool_type,
        t.make,
        t.model,
        t.protocol,
        t.ip_address,
        t.is_active,
        t.created_at,

        ltm.stage_nos,
        ltm.stage_names,

        COALESCE(
          tic.is_bypassed,
          false
        ) AS is_bypassed,

        COALESCE(
          tic.requested_is_bypassed,
          false
        ) AS requested_is_bypassed,

        tic.reason,
        tic.updated_by,

        COALESCE(
          tic.publish_status,
          'NOT_PUBLISHED'
        ) AS publish_status,

        tic.last_publish_error,
        tic.last_published_at,
        tic.updated_at

      FROM line_tool_mapping ltm

      INNER JOIN public.m_tool t
        ON t.tool_id =
           ltm.tool_id

      LEFT JOIN public.t_tool_interlock_control tic
        ON tic.tool_id =
           t.tool_id

      WHERE t.is_active = true

      ORDER BY
        t.tool_code ASC;
    `;

    const result = await db.query(
      query,
      [line_id]
    );

    const tools = result.rows.map(
      (tool) => {
        const stageNos =
          Array.isArray(tool.stage_nos)
            ? tool.stage_nos
            : [];

        const stageNames =
          Array.isArray(
            tool.stage_names
          )
            ? tool.stage_names
            : [];

        return {
          ...tool,

          stage_nos: stageNos,
          stage_names: stageNames,

          control_status:
            tool.is_bypassed
              ? "BYPASS"
              : "INTERLOCK",

          mqtt_topics:
            stageNos.map(
              (stageNo) =>
                `ST${stageNo}_ToolInterlock`
            ),
        };
      }
    );

    return res.status(200).json({
      success: true,
      line_id,
      count: tools.length,
      data: tools,
    });
  } catch (error) {
    console.error(
      "getToolInterlockStatus error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch tools for the selected line.",
      error: error.message,
    });
  }
};
/* ============================================================
   UPDATE TOOL INTERLOCK / BYPASS
============================================================ */

const updateToolInterlockStatus = async (
  req,
  res
) => {
  const { toolId } = req.params;

  const {
    is_bypassed,
    reason = null,
    line_id,
  } = req.body;

  

  if (!isValidUuid(toolId)) {
    return res.status(400).json({
      success: false,
      message:
        "A valid toolId UUID is required.",
    });
  }

  if (typeof is_bypassed !== "boolean") {
    return res.status(400).json({
      success: false,
      message:
        "is_bypassed must be true or false.",
    });
  }

  if (!line_id) {
    return res.status(400).json({
      success: false,
      message: "line_id is required.",
    });
  }

  if (!isValidUuid(line_id)) {
    return res.status(400).json({
      success: false,
      message:
        "A valid line_id UUID is required.",
    });
  }

  const normalizedReason =
    typeof reason === "string"
      ? reason.trim()
      : "";

  if (
    is_bypassed &&
    !normalizedReason
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Reason is required when bypassing a tool.",
    });
  }

  let client;

  try {
    client = await db.connect();

    await client.query("BEGIN");

    /*
      Lock the tool row so another request for the same
      tool cannot update it until this request finishes.
    */
    const toolResult = await client.query(
      `
        SELECT
          t.tool_id,
          t.tool_code,
          t.tool_type,
          t.is_active,

          COALESCE(
            tic.is_bypassed,
            false
          ) AS current_is_bypassed,

          tic.reason AS current_reason

        FROM public.m_tool t

        LEFT JOIN public.t_tool_interlock_control tic
          ON tic.tool_id = t.tool_id

        WHERE t.tool_id = $1

        FOR UPDATE OF t;
      `,
      [toolId]
    );

    if (toolResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Tool not found.",
      });
    }

    const tool = toolResult.rows[0];

    if (!tool.is_active) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message:
          "Inactive tools cannot be controlled.",
      });
    }

    const stageNos =
      await getToolStages(
        client,
        toolId,
        line_id
      );

    if (stageNos.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message:
          "No stage mapping was found for this tool in the process recipe.",
      });
    }

    const updatedBy = getUpdatedBy(req);

    const currentIsBypassed =
      Boolean(tool.current_is_bypassed);

      if (
  currentIsBypassed ===
  is_bypassed
) {
  await client.query("ROLLBACK");

  return res.status(200).json({
    success: true,
    no_change: true,

    message: is_bypassed
      ? `${tool.tool_code} is already bypassed.`
      : `${tool.tool_code} is already interlocked.`,

    data: {
      tool_id: tool.tool_id,
      tool_code: tool.tool_code,
      is_bypassed:
        currentIsBypassed,
    },
  });
}

    const action = is_bypassed
      ? "BYPASS"
      : "INTERLOCK";

    const actionReason = is_bypassed
      ? normalizedReason
      : normalizedReason ||
      "Tool interlock restored";

    /*
      Save only the requested state as pending.

      Do not overwrite the applied reason or applied
      updated_by value until MQTT succeeds.
    */
    await client.query(
      `
        INSERT INTO public.t_tool_interlock_control
        (
          tool_id,
          is_bypassed,
          requested_is_bypassed,
          publish_status,
          last_publish_error,
          updated_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          'PENDING',
          NULL,
          now()
        )

        ON CONFLICT (tool_id)
        DO UPDATE SET
          requested_is_bypassed =
            EXCLUDED.requested_is_bypassed,

          publish_status =
            'PENDING',

          last_publish_error =
            NULL,

          updated_at =
            now();
      `,
      [
        toolId,
        currentIsBypassed,
        is_bypassed,
      ]
    );

    const mqttPayload =
      is_bypassed ? "1" : "0";

    const previousMqttPayload =
      currentIsBypassed ? "1" : "0";

    const topics = stageNos.map(
      (stageNo) =>
        `ST${stageNo}_ToolInterlock`
    );

    const successfulPublications = [];
let publishFailure = null;

/*
  Publish sequentially to every stage topic mapped
  against this tool for the selected line.
*/
for (const topic of topics) {
  try {
    const publication =
      await publishToolTopic({
        topic,
        payload: mqttPayload,
      });

    successfulPublications.push({
      topic,
      payload: mqttPayload,
      result: publication,
    });
  } catch (error) {
    publishFailure = {
      topic,
      error:
        error?.message ||
        "Unknown MQTT publish error",
    };

    break;
  }
}

/* ============================================================
   MQTT FAILURE
============================================================ */

if (publishFailure) {
  const rollbackResults = [];

  /*
    Restore previously published topics to their old state.
  */
  for (
    const publication of
    [...successfulPublications].reverse()
  ) {
    try {
      await publishToolTopic({
        topic:
          publication.topic,

        payload:
          previousMqttPayload,
      });

      rollbackResults.push({
        topic:
          publication.topic,

        success: true,

        restored_payload:
          previousMqttPayload,
      });
    } catch (rollbackError) {
      rollbackResults.push({
        topic:
          publication.topic,

        success: false,

        error:
          rollbackError?.message ||
          "MQTT rollback failed",
      });
    }
  }

  const rollbackFailed =
    rollbackResults.some(
      (result) =>
        result.success === false
    );

  const publishErrorMessage =
    rollbackFailed
      ? `MQTT publishing failed at ${publishFailure.topic}. One or more rollback publications also failed.`
      : `MQTT publishing failed at ${publishFailure.topic}. Previously published topics were restored.`;

  /*
    Keep is_bypassed unchanged because MQTT did not
    complete successfully.

    requested_is_bypassed already contains the attempted
    state from the PENDING upsert.
  */
  await client.query(
    `
      UPDATE public.t_tool_interlock_control

      SET
        publish_status = 'FAILED',
        last_publish_error = $2,
        updated_at = now()

      WHERE tool_id = $1;
    `,
    [
      toolId,
      publishErrorMessage,
    ]
  );

  const failedLogResult =
    await client.query(
      `
        INSERT INTO public.t_tool_interlock_log
        (
          tool_id,
          tool_code,
          line_id,
          previous_is_bypassed,
          requested_is_bypassed,
          action,
          reason,
          changed_by,
          changed_at,
          mqtt_payload,
          mqtt_topics,
          publish_status,
          publish_error
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          now(),
          $9,
          $10::text[],
          'FAILED',
          $11
        )
        RETURNING *;
      `,
      [
        toolId,
        tool.tool_code,
        line_id,
        currentIsBypassed,
        is_bypassed,
        action,
        actionReason,
        updatedBy,
        mqttPayload,
        topics,
        publishErrorMessage,
      ]
    );

  await client.query("COMMIT");

  return res.status(502).json({
    success: false,

    message:
      "The tool state could not be changed because MQTT publishing failed.",

    error:
      publishFailure.error,

    data: {
      tool_id:
        toolId,

      tool_code:
        tool.tool_code,

      actual_state:
        currentIsBypassed
          ? "BYPASS"
          : "INTERLOCK",

      requested_state:
        is_bypassed
          ? "BYPASS"
          : "INTERLOCK",

      failed_topic:
        publishFailure.topic,

      successful_publications:
        successfulPublications,

      rollback_results:
        rollbackResults,

      log:
        failedLogResult.rows[0],
    },
  });
}

    const updateResult =
      await client.query(
        `
          UPDATE public.t_tool_interlock_control

          SET
            is_bypassed = $2,

            requested_is_bypassed = $2,

            reason = $3,

            updated_by = $4,

            publish_status = 'SUCCESS',

            last_publish_error = NULL,

            last_published_at = now(),

            updated_at = now()

          WHERE tool_id = $1

          RETURNING *;
        `,
        [
          toolId,
          is_bypassed,
          actionReason,
          updatedBy,
        ]
      );


      const successLogResult =
  await client.query(
    `
      INSERT INTO public.t_tool_interlock_log
      (
        tool_id,
        tool_code,
        line_id,
        previous_is_bypassed,
        requested_is_bypassed,
        action,
        reason,
        changed_by,
        changed_at,
        mqtt_payload,
        mqtt_topics,
        publish_status,
        publish_error
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        now(),
        $9,
        $10::text[],
        'SUCCESS',
        NULL
      )
      RETURNING *;
    `,
    [
      toolId,
      tool.tool_code,
      line_id,
      currentIsBypassed,
      is_bypassed,
      action,
      actionReason,
      updatedBy,
      mqttPayload,
      topics,
    ]
  );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,

      message: is_bypassed
        ? `${tool.tool_code} bypassed successfully.`
        : `${tool.tool_code} interlocked successfully.`,

      data: {
        tool: {
          tool_id: tool.tool_id,
          tool_code: tool.tool_code,
          tool_type: tool.tool_type,
        },

        control:
          updateResult.rows[0],

        stage_nos: stageNos,

        mqtt_payload:
          mqttPayload,

        mqtt_publications:
          successfulPublications,
      },
    });
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Tool interlock transaction rollback error:",
          rollbackError
        );
      }
    }

    console.error(
      "updateToolInterlockStatus error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to update tool interlock status.",
      error: error.message,
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

module.exports = {
  getToolInterlockStatus,
  updateToolInterlockStatus,
};