const pool = require("../db");

/* ===================== HELPERS ===================== */

const toPositiveInt = (value, defaultValue) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const buildWhereClause = (query) => {
  const conditions = [];
  const params = [];
  let index = 1;

  const {
    search,
    table_name,
    action_type,
    changed_by_name,
    changed_by_role,
    startDate,
    endDate,
  } = query;

  if (table_name) {
    conditions.push(`table_name = $${index++}`);
    params.push(table_name);
  }

  if (action_type) {
    conditions.push(`action_type = $${index++}`);
    params.push(action_type);
  }

  if (changed_by_name) {
    conditions.push(`changed_by_name ILIKE $${index++}`);
    params.push(`%${changed_by_name}%`);
  }

  if (changed_by_role) {
    conditions.push(`changed_by_role ILIKE $${index++}`);
    params.push(`%${changed_by_role}%`);
  }

  if (startDate) {
    conditions.push(`changed_at >= $${index++}::date`);
    params.push(startDate);
  }

  if (endDate) {
    conditions.push(`changed_at < ($${index++}::date + INTERVAL '1 day')`);
    params.push(endDate);
  }

  if (search) {
    conditions.push(`
      (
        table_name ILIKE $${index}
        OR action_type ILIKE $${index}
        OR COALESCE(changed_by_name, '') ILIKE $${index}
        OR COALESCE(changed_by_role, '') ILIKE $${index}
        OR COALESCE(ip_address, '') ILIKE $${index}
        OR COALESCE(api_url, '') ILIKE $${index}
        OR primary_key_data::text ILIKE $${index}
        OR changed_columns::text ILIKE $${index}
        OR old_data::text ILIKE $${index}
        OR new_data::text ILIKE $${index}
      )
    `);
    params.push(`%${search}%`);
    index++;
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
};

/* ===================== GET AUDIT LOGS ===================== */

const getAuditLogs = async (req, res) => {
  try {
    const page = toPositiveInt(req.query.page, 1);
    const limit = clamp(toPositiveInt(req.query.limit, 25), 10, 500);
    const offset = (page - 1) * limit;

    const { whereClause, params } = buildWhereClause(req.query);

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM public.audit_log
      ${whereClause}
    `;

    const dataQuery = `
      SELECT
        audit_id,
        table_name,
        action_type,
        primary_key_data,
        changed_columns,
        old_data,
        new_data,
        changed_by,
        changed_by_name,
        changed_by_role,
        ip_address,
        api_url,
        changed_at
      FROM public.audit_log
      ${whereClause}
      ORDER BY changed_at DESC, audit_id DESC
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `;

    const [countResult, dataResult] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, [...params, limit, offset]),
    ]);

    const total = countResult.rows[0]?.total || 0;

    res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      data: dataResult.rows,
    });
  } catch (error) {
    console.error("Get audit logs error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch audit logs",
      error: error.message,
    });
  }
};

/* ===================== GET AUDIT LOG BY ID ===================== */

const getAuditLogById = async (req, res) => {
  try {
    const { audit_id } = req.params;

    const result = await pool.query(
      `
      SELECT
        audit_id,
        table_name,
        action_type,
        primary_key_data,
        changed_columns,
        old_data,
        new_data,
        changed_by,
        changed_by_name,
        changed_by_role,
        ip_address,
        api_url,
        changed_at
      FROM public.audit_log
      WHERE audit_id = $1
      `,
      [audit_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Audit log not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Get audit log by id error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch audit log",
      error: error.message,
    });
  }
};

/* ===================== FILTER OPTIONS ===================== */

const getAuditLogFilters = async (req, res) => {
  try {
    const [tables, users, roles] = await Promise.all([
      pool.query(`
        SELECT DISTINCT table_name
        FROM public.audit_log
        WHERE table_name IS NOT NULL
        ORDER BY table_name ASC
      `),

      pool.query(`
        SELECT DISTINCT changed_by_name
        FROM public.audit_log
        WHERE changed_by_name IS NOT NULL
          AND changed_by_name <> ''
        ORDER BY changed_by_name ASC
      `),

      pool.query(`
        SELECT DISTINCT changed_by_role
        FROM public.audit_log
        WHERE changed_by_role IS NOT NULL
          AND changed_by_role <> ''
        ORDER BY changed_by_role ASC
      `),
    ]);

    res.json({
      success: true,
      data: {
        tables: tables.rows.map((r) => r.table_name),
        users: users.rows.map((r) => r.changed_by_name),
        roles: roles.rows.map((r) => r.changed_by_role),
        actions: ["INSERT", "UPDATE", "DELETE"],
      },
    });
  } catch (error) {
    console.error("Get audit filters error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch audit filters",
      error: error.message,
    });
  }
};

/* ===================== SUMMARY ===================== */

const getAuditLogSummary = async (req, res) => {
  try {
    const summaryResult = await pool.query(`
      SELECT
        COUNT(*)::int AS total_logs,
        COUNT(*) FILTER (WHERE changed_at::date = CURRENT_DATE)::int AS today_logs,
        COUNT(*) FILTER (WHERE action_type = 'INSERT')::int AS insert_logs,
        COUNT(*) FILTER (WHERE action_type = 'UPDATE')::int AS update_logs,
        COUNT(*) FILTER (WHERE action_type = 'DELETE')::int AS delete_logs
      FROM public.audit_log
    `);

    const topTablesResult = await pool.query(`
      SELECT
        table_name,
        COUNT(*)::int AS count
      FROM public.audit_log
      GROUP BY table_name
      ORDER BY count DESC
      LIMIT 8
    `);

    const topUsersResult = await pool.query(`
      SELECT
        COALESCE(NULLIF(changed_by_name, ''), 'Unknown') AS changed_by_name,
        COUNT(*)::int AS count
      FROM public.audit_log
      GROUP BY COALESCE(NULLIF(changed_by_name, ''), 'Unknown')
      ORDER BY count DESC
      LIMIT 8
    `);

    res.json({
      success: true,
      data: {
        ...summaryResult.rows[0],
        top_tables: topTablesResult.rows,
        top_users: topUsersResult.rows,
      },
    });
  } catch (error) {
    console.error("Get audit summary error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch audit summary",
      error: error.message,
    });
  }
};

module.exports = {
  getAuditLogs,
  getAuditLogById,
  getAuditLogFilters,
  getAuditLogSummary,
};