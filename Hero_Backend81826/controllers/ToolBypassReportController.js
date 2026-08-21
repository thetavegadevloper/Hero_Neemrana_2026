const pool = require("../db");

/**
 * Get all tool bypass/interlock audit records
 *
 * GET /api/tool-bypass-report/all
 *
 * Query:
 * from_date=2026-07-01
 * to_date=2026-07-29
 */
const getAllToolBypassLogs = async (req, res) => {
  try {
    const {
      from_date,
      to_date,
    } = req.query;

    const conditions = [];
    const values = [];

    if (from_date) {
      values.push(from_date);

      conditions.push(
        `til.changed_at >= $${values.length}::date`
      );
    }

    if (to_date) {
      values.push(to_date);

      conditions.push(`
        til.changed_at <
        ($${values.length}::date + INTERVAL '1 day')
      `);
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const query = `
  SELECT
    til.log_id,
    til.tool_id,
    til.tool_code,
    til.previous_is_bypassed,
    til.requested_is_bypassed,
    til.action,
    til.reason,
    til.changed_by,
    til.changed_at
  FROM public.t_tool_interlock_log til
  ${whereClause}
  ORDER BY
    til.changed_at DESC,
    til.log_id DESC
`;

    const result = await pool.query(
      query,
      values
    );

    return res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "Error fetching tool bypass report:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch tool bypass report.",
      error: error.message,
    });
  }
};

module.exports = {
  getAllToolBypassLogs,
};