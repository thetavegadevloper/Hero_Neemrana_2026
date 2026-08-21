const pool = require("../config/db");

const runWithAudit = async (req, callback) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const user = req.user || {};

    await client.query(
      `
      SELECT
        set_config('app.user_id', $1, true),
        set_config('app.user_name', $2, true),
        set_config('app.user_role', $3, true),
        set_config('app.ip_address', $4, true),
        set_config('app.api_url', $5, true)
      `,
      [
        String(user.user_id || ""),
        user.username || user.full_name || "",
        user.role || "",
        req.ip || "",
        req.originalUrl || "",
      ]
    );

    const result = await callback(client);

    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = runWithAudit;