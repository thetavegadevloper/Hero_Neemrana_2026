// SAP Integration for Frame / VIN

const pool = require("../db");

const TABLE_NAME = "public.t_sap_offline_engine_status";
const STAGE_INDEX_TABLE = "public.t_stage_vin_index";

const DEFAULT_STAGE_CODE = "2250";
const FRAME_LINE_CODE = "042";

/* =====================================================
   COMMON HELPERS
===================================================== */

const parseBool = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (value === true || value === "true" || value === "1") {
    return true;
  }

  if (value === false || value === "false" || value === "0") {
    return false;
  }

  return null;
};

const sleep = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const buildFilters = (
  query,
  startIndex = 1,
) => {
  /*
   * Do not permanently filter by sap_offline_checked.
   * The report must show both checked and unchecked records.
   */
  const conditions = [
    `TRIM(line_code) = '${FRAME_LINE_CODE}'`,
  ];

  const values = [];
  let index = startIndex;

  const {
    vin_no,
    engine_no,
    model_code,
    overall_status,
    sap_api_status,
    sap_offline_checked,
    fromDate,
    toDate,
    api_hit,
  } = query;

  const vinFilter =
    vin_no || engine_no;

  if (vinFilter) {
    conditions.push(
      `engine_no ILIKE $${index}`,
    );

    values.push(
      `%${String(vinFilter).trim()}%`,
    );

    index++;
  }

  if (model_code) {
    conditions.push(
      `model_code ILIKE $${index}`,
    );

    values.push(
      `%${String(model_code).trim()}%`,
    );

    index++;
  }

  if (overall_status) {
    conditions.push(
      `UPPER(TRIM(overall_status)) = $${index}`,
    );

    values.push(
      String(overall_status)
        .trim()
        .toUpperCase(),
    );

    index++;
  }

  if (sap_api_status) {
    conditions.push(
      `sap_api_status ILIKE $${index}`,
    );

    values.push(
      `%${String(sap_api_status).trim()}%`,
    );

    index++;
  }

  /*
   * Apply this condition only when the frontend
   * explicitly sends true or false.
   */
  const offlineCheckedBool =
    parseBool(sap_offline_checked);

  if (offlineCheckedBool !== null) {
    conditions.push(
      `sap_offline_checked = $${index}`,
    );

    values.push(offlineCheckedBool);
    index++;
  }

  const apiHitBool =
    parseBool(api_hit);

  if (apiHitBool !== null) {
    conditions.push(
      `api_hit = $${index}`,
    );

    values.push(apiHitBool);
    index++;
  }

  if (fromDate) {
    conditions.push(
      `checked_at >= $${index}`,
    );

    values.push(fromDate);
    index++;
  }

  if (toDate) {
    conditions.push(
      `checked_at <= $${index}`,
    );

    values.push(toDate);
    index++;
  }

  return {
    whereClause:
      conditions.length > 0
        ? `WHERE ${conditions.join(
            " AND ",
          )}`
        : "",

    values,
    nextIndex: index,
  };
};

/* =====================================================
   CURRENT FRAME STAGE HELPERS
===================================================== */

const getCurrentVinAtStage = async (
  stageCode = DEFAULT_STAGE_CODE,
) => {
  const query = `
    SELECT
      stage_vin_id,
      stage_id,
      stage_code,
      vin_no,
      updated_at
    FROM ${STAGE_INDEX_TABLE}
    WHERE TRIM(stage_code) = TRIM($1)
    ORDER BY updated_at DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [
    String(stageCode).trim(),
  ]);

  return result.rows[0] || null;
};

const getLatestSapStatusByVin = async (vinNo) => {
  const normalizedVin = String(vinNo || "")
    .trim()
    .toUpperCase();

  if (!normalizedVin) {
    return null;
  }

  const query = `
    SELECT
      sap_log_id,
      engine_no,
      engine_no AS vin_no,
      engine_no AS vin,
      model_code,
      line_code,
      sap_stage_no,
      checked_at,
      required_stage_count,
      ok_stage_count,
      nok_stage_count,
      overall_status,
      sap_offline_checked,
      api_hit,
      sap_api_status,
      sap_api_response,
      skip_reason,
      stage_details,
      created_at
    FROM ${TABLE_NAME}
    WHERE UPPER(TRIM(engine_no)) = $1
      AND TRIM(line_code) = $2
    ORDER BY
      checked_at DESC,
      created_at DESC,
      sap_log_id DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [
    normalizedVin,
    FRAME_LINE_CODE,
  ]);

  return result.rows[0] || null;
};
const buildStageSapResponse = (
  stageRow,
  sapRow,
  stageCode = DEFAULT_STAGE_CODE,
) => {
  if (!stageRow) {
    return {
      success: true,
      screen_status: "STAGE_NOT_FOUND",
      display_status: "STAGE NOT FOUND",
      display_message: `Frame stage ${stageCode} was not found.`,
      color: "warning",
      stage_code: stageCode,
      vin_no: null,
      line_code: FRAME_LINE_CODE,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  if (!stageRow.vin_no) {
    return {
      success: true,
      screen_status: "NO_VIN",
      display_status: "NO VIN",
      display_message: `No VIN found at stage ${stageRow.stage_code}.`,
      color: "secondary",
      stage_code: stageRow.stage_code,
      vin_no: null,
      line_code: FRAME_LINE_CODE,
      stage_updated_at: stageRow.updated_at,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  if (!sapRow) {
    return {
      success: true,
      screen_status: "SAP_NOT_CHECKED",
      display_status: "SAP NOT CHECKED",
      display_message:
        `VIN ${stageRow.vin_no} was found at stage ` +
        `${stageRow.stage_code}, but no SAP offline record ` +
        `was found for line ${FRAME_LINE_CODE}.`,
      color: "warning",
      stage_code: stageRow.stage_code,
      vin_no: stageRow.vin_no,
      vin: stageRow.vin_no,
      line_code: FRAME_LINE_CODE,
      stage_updated_at: stageRow.updated_at,
      sap_sent_to_sap: false,
      sap_send_status: "NOT SENT TO SAP",
      sap: null,
    };
  }

  const overallStatus = String(
    sapRow.overall_status || "",
  ).toUpperCase();

  const isOk = overallStatus === "OK";
  const isApiHit = sapRow.api_hit === true;

  return {
    success: true,
    screen_status: isOk ? "SAP_OK" : "SAP_NOK",
    display_status: isOk ? "SAP OK" : "SAP NOK",

    display_message: isOk
      ? `VIN ${stageRow.vin_no} all required process stages are OK.`
      : `VIN ${stageRow.vin_no} has NOK or missing process stages.`,

    color: isOk ? "success" : "danger",

    stage_code: stageRow.stage_code,
    vin_no: stageRow.vin_no,
    vin: stageRow.vin_no,
    line_code: sapRow.line_code,
    stage_updated_at: stageRow.updated_at,

    sap_sent_to_sap: isApiHit,
    sap_send_status: isApiHit
      ? "SENT TO SAP"
      : "NOT SENT TO SAP",

    sap: {
      sap_log_id: sapRow.sap_log_id,
      vin_no: sapRow.vin_no,
      vin: sapRow.vin,
      engine_no: sapRow.engine_no,
      model_code: sapRow.model_code,
      line_code: sapRow.line_code,
      sap_stage_no: sapRow.sap_stage_no,
      checked_at: sapRow.checked_at,
      required_stage_count: Number(
        sapRow.required_stage_count || 0,
      ),
      ok_stage_count: Number(sapRow.ok_stage_count || 0),
      nok_stage_count: Number(
        sapRow.nok_stage_count || 0,
      ),
      overall_status: sapRow.overall_status,
      sap_offline_checked: sapRow.sap_offline_checked,
      api_hit: sapRow.api_hit,
      sap_api_status: sapRow.sap_api_status,
      sap_api_response: sapRow.sap_api_response,
      skip_reason: sapRow.skip_reason,
      stage_details: sapRow.stage_details,
      created_at: sapRow.created_at,
    },
  };
};

/* =====================================================
   GET ALL FRAME SAP OFFLINE LOGS
===================================================== */

// GET /api/sap-offline-vins
const getSapOfflineVinLogs = async (req, res) => {
  try {
    const page = Math.max(
      parseInt(req.query.page || "1", 10),
      1,
    );

    const limit = Math.max(
      parseInt(req.query.limit || "50", 10),
      1,
    );

    const offset = (page - 1) * limit;

    const { whereClause, values, nextIndex } =
      buildFilters(req.query);

    const dataQuery = `
      SELECT
        sap_log_id,
        engine_no,
        engine_no AS vin_no,
        engine_no AS vin,
        model_code,
        line_code,
        sap_stage_no,
        checked_at,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details,
        created_at
      FROM ${TABLE_NAME}
      ${whereClause}
      ORDER BY
        checked_at DESC,
        sap_log_id DESC
      LIMIT $${nextIndex}
      OFFSET $${nextIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const dataResult = await pool.query(dataQuery, [
      ...values,
      limit,
      offset,
    ]);

    const countResult = await pool.query(
      countQuery,
      values,
    );

    const total = countResult.rows[0]?.total || 0;

    return res.status(200).json({
      success: true,
      message:
        "Frame SAP offline VIN logs fetched successfully",
      line_code: FRAME_LINE_CODE,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: dataResult.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching Frame SAP offline VIN logs:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch Frame SAP offline VIN logs",
      error: error.message,
    });
  }
};

/* =====================================================
   GET LATEST RECORD OF EACH VIN
===================================================== */

// GET /api/sap-offline-vins/latest
const getLatestSapOfflineVins = async (req, res) => {
  try {
    const page = Math.max(
      parseInt(req.query.page || "1", 10),
      1,
    );

    const limit = Math.max(
      parseInt(req.query.limit || "50", 10),
      1,
    );

    const offset = (page - 1) * limit;

    const { whereClause, values, nextIndex } =
      buildFilters(req.query);

    const dataQuery = `
      SELECT *
      FROM (
        SELECT DISTINCT ON (TRIM(engine_no))
          sap_log_id,
          engine_no,
          engine_no AS vin_no,
          engine_no AS vin,
          model_code,
          line_code,
          sap_stage_no,
          checked_at,
          required_stage_count,
          ok_stage_count,
          nok_stage_count,
          overall_status,
          sap_offline_checked,
          api_hit,
          sap_api_status,
          sap_api_response,
          skip_reason,
          stage_details,
          created_at
        FROM ${TABLE_NAME}
        ${whereClause}
        ORDER BY
          TRIM(engine_no),
          checked_at DESC,
          created_at DESC,
          sap_log_id DESC
      ) AS latest_records
      ORDER BY
        checked_at DESC,
        sap_log_id DESC
      LIMIT $${nextIndex}
      OFFSET $${nextIndex + 1}
    `;

    const countQuery = `
      SELECT COUNT(
        DISTINCT TRIM(engine_no)
      )::int AS total
      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const dataResult = await pool.query(dataQuery, [
      ...values,
      limit,
      offset,
    ]);

    const countResult = await pool.query(
      countQuery,
      values,
    );

    const total = countResult.rows[0]?.total || 0;

    return res.status(200).json({
      success: true,
      message:
        "Latest Frame SAP offline VIN records fetched successfully",
      line_code: FRAME_LINE_CODE,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: dataResult.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching latest Frame SAP VIN records:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch latest Frame SAP VIN records",
      error: error.message,
    });
  }
};

/* =====================================================
   GET FRAME SAP OFFLINE SUMMARY
===================================================== */

// GET /api/sap-offline-vins/summary
const getSapOfflineVinSummary = async (req, res) => {
  try {
    const { whereClause, values } =
      buildFilters(req.query);

    const query = `
      SELECT
        COUNT(*)::int AS total_records,

        COUNT(
          DISTINCT TRIM(engine_no)
        )::int AS total_vins,

        COUNT(*) FILTER (
          WHERE UPPER(TRIM(overall_status)) = 'OK'
        )::int AS ok_count,

        COUNT(*) FILTER (
          WHERE UPPER(TRIM(overall_status)) = 'NOK'
        )::int AS nok_count,

        COUNT(*) FILTER (
          WHERE sap_offline_checked = true
        )::int AS offline_checked_count,

        COUNT(*) FILTER (
          WHERE api_hit = true
        )::int AS api_hit_count,

        COUNT(*) FILTER (
          WHERE api_hit = false
        )::int AS api_pending_count,

        COUNT(*) FILTER (
          WHERE sap_api_status ILIKE '%SUCCESS%'
        )::int AS sap_success_count,

        COUNT(*) FILTER (
          WHERE sap_api_status ILIKE '%FAILED%'
             OR sap_api_status ILIKE '%ERROR%'
        )::int AS sap_failed_count

      FROM ${TABLE_NAME}
      ${whereClause}
    `;

    const result = await pool.query(query, values);

    return res.status(200).json({
      success: true,
      message:
        "Frame SAP offline VIN summary fetched successfully",
      line_code: FRAME_LINE_CODE,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error fetching Frame SAP VIN summary:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch Frame SAP offline VIN summary",
      error: error.message,
    });
  }
};

/* =====================================================
   GET TODAY'S DISTINCT MODEL-WISE COUNT
===================================================== */

// GET /api/sap-offline-vins/today-model-count
const getTodayDistinctModelCount = async (
  req,
  res,
) => {
  try {
    const query = `
      WITH todays_latest_vin_status AS (
        SELECT DISTINCT ON (TRIM(engine_no))
          TRIM(engine_no) AS vin_no,

          COALESCE(
            NULLIF(TRIM(model_code), ''),
            'UNKNOWN'
          ) AS model_code,

          UPPER(
            TRIM(overall_status)
          ) AS overall_status,

          checked_at,
          sap_log_id

        FROM ${TABLE_NAME}

        WHERE sap_offline_checked = true
          AND TRIM(line_code) = $1
          AND engine_no IS NOT NULL
          AND TRIM(engine_no) <> ''

          AND checked_at >= (
            DATE_TRUNC(
              'day',
              NOW() AT TIME ZONE 'Asia/Kolkata'
            ) AT TIME ZONE 'Asia/Kolkata'
          )

          AND checked_at < (
            (
              DATE_TRUNC(
                'day',
                NOW() AT TIME ZONE 'Asia/Kolkata'
              ) + INTERVAL '1 day'
            ) AT TIME ZONE 'Asia/Kolkata'
          )

        ORDER BY
          TRIM(engine_no),
          checked_at DESC,
          sap_log_id DESC
      )

      SELECT
        model_code,

        COUNT(*) FILTER (
          WHERE overall_status = 'OK'
        )::int AS ok_count,

        COUNT(*) FILTER (
          WHERE overall_status = 'NOK'
        )::int AS nok_count,

        COUNT(*)::int AS total_count

      FROM todays_latest_vin_status

      GROUP BY model_code
      ORDER BY model_code ASC
    `;

    const result = await pool.query(query, [
      FRAME_LINE_CODE,
    ]);

    const models = result.rows.map((row) => ({
      model_code: row.model_code,
      ok_count: Number(row.ok_count || 0),
      nok_count: Number(row.nok_count || 0),
      total_count: Number(row.total_count || 0),
    }));

    const summary = models.reduce(
      (total, row) => {
        total.ok_count += row.ok_count;
        total.nok_count += row.nok_count;
        total.total_count += row.total_count;
        return total;
      },
      {
        ok_count: 0,
        nok_count: 0,
        total_count: 0,
      },
    );

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    return res.status(200).json({
      success: true,
      message:
        "Today's Frame model-wise OK and NOK count fetched successfully",
      date: today,
      line_code: FRAME_LINE_CODE,
      distinct_model_count: models.length,
      summary,
      data: models,
    });
  } catch (error) {
    console.error(
      "Error fetching today's Frame model count:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch today's Frame model-wise count",
      error: error.message,
    });
  }
};

/* =====================================================
   GET VIN HISTORY
===================================================== */

// GET /api/sap-offline-vins/:vinNo
const getSapOfflineVinByVinNo = async (
  req,
  res,
) => {
  try {
    const { vinNo } = req.params;

    if (!vinNo || !String(vinNo).trim()) {
      return res.status(400).json({
        success: false,
        message: "vinNo is required",
      });
    }

    const query = `
      SELECT
        sap_log_id,
        engine_no,
        engine_no AS vin_no,
        engine_no AS vin,
        model_code,
        line_code,
        sap_stage_no,
        checked_at,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details,
        created_at
      FROM ${TABLE_NAME}
      WHERE TRIM(engine_no) = TRIM($1)
        AND TRIM(line_code) = $2
      ORDER BY
        checked_at DESC,
        created_at DESC,
        sap_log_id DESC
    `;

    const result = await pool.query(query, [
      String(vinNo).trim(),
      FRAME_LINE_CODE,
    ]);

    return res.status(200).json({
      success: true,
      message:
        "Frame SAP offline VIN history fetched successfully",
      line_code: FRAME_LINE_CODE,
      vin_no: String(vinNo).trim(),
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching Frame SAP VIN history:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch Frame SAP offline VIN history",
      error: error.message,
    });
  }
};

/* =====================================================
   CREATE FRAME SAP OFFLINE LOG
===================================================== */

// POST /api/sap-offline-vins
const createSapOfflineVinLog = async (req, res) => {
  try {
    const {
      vin_no,
      engine_no,
      model_code,
      sap_stage_no = Number(DEFAULT_STAGE_CODE),

      required_stage_count = 0,
      ok_stage_count = 0,
      nok_stage_count = 0,

      overall_status,

      // This table stores the completed offline check result.
      sap_offline_checked = true,

      api_hit = false,
      sap_api_status,
      sap_api_response,
      skip_reason,
      stage_details,
    } = req.body;

    const vinNo = String(
      vin_no || engine_no || "",
    ).trim();

    if (!vinNo) {
      return res.status(400).json({
        success: false,
        message: "vin_no is required",
      });
    }

    const normalizedOverallStatus = String(
      overall_status || "",
    )
      .trim()
      .toUpperCase();

    if (
      !["OK", "NOK"].includes(
        normalizedOverallStatus,
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "overall_status is required and must be OK or NOK",
      });
    }

    const parsedOfflineChecked = parseBool(
      sap_offline_checked,
    );

    const normalizedOfflineChecked =
      parsedOfflineChecked === null
        ? true
        : parsedOfflineChecked;

    const parsedApiHit = parseBool(api_hit);

    const normalizedApiHit =
      parsedApiHit === null
        ? false
        : parsedApiHit;

    const normalizedStageNo = Number(
      sap_stage_no || DEFAULT_STAGE_CODE,
    );

    if (!Number.isFinite(normalizedStageNo)) {
      return res.status(400).json({
        success: false,
        message:
          "sap_stage_no must be a valid number",
      });
    }

    const query = `
      INSERT INTO ${TABLE_NAME}
      (
        engine_no,
        model_code,
        line_code,
        sap_stage_no,
        required_stage_count,
        ok_stage_count,
        nok_stage_count,
        overall_status,
        sap_offline_checked,
        api_hit,
        sap_api_status,
        sap_api_response,
        skip_reason,
        stage_details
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
        $9,
        $10,
        $11,
        $12,
        $13,
        $14
      )
      RETURNING
        *,
        engine_no AS vin_no,
        engine_no AS vin
    `;

    const values = [
      vinNo,

      model_code
        ? String(model_code).trim()
        : null,

      FRAME_LINE_CODE,
      normalizedStageNo,

      Number(required_stage_count || 0),
      Number(ok_stage_count || 0),
      Number(nok_stage_count || 0),

      normalizedOverallStatus,
      normalizedOfflineChecked,
      normalizedApiHit,

      sap_api_status
        ? String(sap_api_status).trim()
        : null,

      sap_api_response
        ? String(sap_api_response)
        : null,

      skip_reason
        ? String(skip_reason).trim()
        : null,

      stage_details
        ? JSON.stringify(stage_details)
        : null,
    ];

    const result = await pool.query(
      query,
      values,
    );

    return res.status(201).json({
      success: true,
      message:
        "Frame SAP offline VIN log created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error creating Frame SAP VIN log:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create Frame SAP offline VIN log",
      error: error.message,
    });
  }
};

/* =====================================================
   UPDATE SAP API RESULT
===================================================== */

// PATCH /api/sap-offline-vins/:sapLogId/api-result
const updateSapApiResult = async (req, res) => {
  try {
    const { sapLogId } = req.params;

    const {
      api_hit = true,
      sap_api_status,
      sap_api_response,
      skip_reason,
    } = req.body;

    const normalizedApiHit =
      parseBool(api_hit) ?? Boolean(api_hit);

    const query = `
      UPDATE ${TABLE_NAME}
      SET
        api_hit = $1,
        sap_api_status = $2,
        sap_api_response = $3,
        skip_reason = $4
      WHERE sap_log_id = $5
        AND TRIM(line_code) = $6
      RETURNING
        *,
        engine_no AS vin_no,
        engine_no AS vin
    `;

    const values = [
      normalizedApiHit,
      sap_api_status || null,
      sap_api_response || null,
      skip_reason || null,
      sapLogId,
      FRAME_LINE_CODE,
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Frame SAP offline VIN log not found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Frame SAP API result updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "Error updating Frame SAP API result:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update Frame SAP API result",
      error: error.message,
    });
  }
};

/* =====================================================
   GET CURRENT FRAME STAGE SAP STATUS
===================================================== */

const getCurrentStageSapStatus = async (
  req,
  res,
) => {
  try {
    const stageCode = String(
      req.query.stageCode || DEFAULT_STAGE_CODE,
    ).trim();

    const stageRow =
      await getCurrentVinAtStage(stageCode);

    if (!stageRow || !stageRow.vin_no) {
      return res
        .status(200)
        .json(
          buildStageSapResponse(
            stageRow,
            null,
            stageCode,
          ),
        );
    }

    const sapRow = await getLatestSapStatusByVin(
      stageRow.vin_no,
    );

    return res
      .status(200)
      .json(
        buildStageSapResponse(
          stageRow,
          sapRow,
          stageCode,
        ),
      );
  } catch (error) {
    console.error(
      "Error getting current Frame SAP status:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get current Frame SAP status",
      error: error.message,
    });
  }
};

/* =====================================================
   PITCH TRIGGER FRAME SAP STATUS
===================================================== */

// POST /api/sap-offline-vins/pitch-trigger
const pitchTriggerSapStatus = async (
  req,
  res,
) => {
  try {
    const pitch =
      req.body?.pitch ?? req.query?.pitch;

    const stageCode = String(
      req.body?.stageCode ||
        req.query?.stageCode ||
        DEFAULT_STAGE_CODE,
    ).trim();

    const requestedDelay = Number(
      req.body?.delayMs ||
        req.query?.delayMs ||
        5000,
    );

    const delayMs = Number.isFinite(
      requestedDelay,
    )
      ? Math.max(requestedDelay, 0)
      : 5000;

    if (String(pitch) !== "1") {
      return res.status(200).json({
        success: true,
        screen_status: "PITCH_IGNORED",
        display_status: "WAITING FOR PITCH",
        display_message:
          "Pitch value is not 1, so the Frame SAP check was not triggered.",
        color: "secondary",
        line_code: FRAME_LINE_CODE,
        stage_code: stageCode,
      });
    }

    if (delayMs > 0) {
      await sleep(delayMs);
    }

    const stageRow =
      await getCurrentVinAtStage(stageCode);

    if (!stageRow || !stageRow.vin_no) {
      return res
        .status(200)
        .json(
          buildStageSapResponse(
            stageRow,
            null,
            stageCode,
          ),
        );
    }

    const sapRow = await getLatestSapStatusByVin(
      stageRow.vin_no,
    );

    return res
      .status(200)
      .json(
        buildStageSapResponse(
          stageRow,
          sapRow,
          stageCode,
        ),
      );
  } catch (error) {
    console.error(
      "Error checking Frame SAP status after pitch:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to check Frame SAP status after pitch trigger",
      error: error.message,
    });
  }
};

/* =====================================================
   EXPORTS
===================================================== */

module.exports = {
  getSapOfflineVinLogs,
  getLatestSapOfflineVins,
  getSapOfflineVinSummary,
  getSapOfflineVinByVinNo,
  createSapOfflineVinLog,
  updateSapApiResult,
  getCurrentStageSapStatus,
  pitchTriggerSapStatus,
  getTodayDistinctModelCount,
};