
// // db.js
// const { Pool } = require("pg");
// const requestContext = require("./utils/requestContext");

// const pool = new Pool({
//   user: "postgres",
//   host: "localhost",
//   database: "Hero_DB",
//   password: "Theta@123",
//   port: 5432,
  
// });


// pool.on("connect", () => {
// });

// pool.on("error", (err) => {
// });

// const originalQuery = pool.query.bind(pool);
// const originalConnect = pool.connect.bind(pool);

// const setAuditSession = async (client, store) => {
//   await client.query(
//     `
//     SELECT
//       set_config('app.user_id', $1, false),
//       set_config('app.user_name', $2, false),
//       set_config('app.user_role', $3, false),
//       set_config('app.ip_address', $4, false),
//       set_config('app.api_url', $5, false)
//     `,
//     [
//       String(store?.user_id || ""),
//       store?.username || "",
//       store?.role || "",
//       store?.ip_address || "",
//       store?.api_url || "",
//     ]
//   );
// };

// const clearAuditSession = async (client) => {
//   await client.query(
//     `
//     SELECT
//       set_config('app.user_id', '', false),
//       set_config('app.user_name', '', false),
//       set_config('app.user_role', '', false),
//       set_config('app.ip_address', '', false),
//       set_config('app.api_url', '', false)
//     `
//   );
// };

// pool.query = async (text, params) => {
//   const store = requestContext.getStore();

//   if (!store) {
//     return originalQuery(text, params);
//   }

//   const client = await originalConnect();

//   try {
//     await setAuditSession(client, store);

//     const result = await client.query(text, params);

//     return result;
//   } finally {
//     await clearAuditSession(client).catch(() => {});
//     client.release();
//   }
// };

// pool.connect = async () => {
//   const client = await originalConnect();
//   const store = requestContext.getStore();

//   if (store) {
//     await setAuditSession(client, store);
//   }

//   const originalRelease = client.release.bind(client);
//   let released = false;

//   client.release = (err) => {
//     if (released) return;
//     released = true;

//     if (!store) {
//       return originalRelease(err);
//     }

//     clearAuditSession(client)
//       .catch(() => {})
//       .finally(() => originalRelease(err));
//   };

//   return client;
// };

// module.exports = pool;






// // db.js code without audit log + proper rework working
// const { Pool } = require("pg");

// const pool = new Pool({
//   user: "postgres",
//   host: "localhost",
//   database: "Hero_DB",
//   password: "Theta@123",
//   port: 5432,

//   max: 20,
//   connectionTimeoutMillis: 10000,
//   idleTimeoutMillis: 30000,
// });

// pool.on("connect", () => {
 
// });

// pool.on("error", (error) => {

// });

// module.exports = pool;



// db.js
const { Pool } = require("pg");
const requestContext = require("./utils/requestContext");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "HERO_DB",
  password: "Theta@123",
  port: 5432,
  max: 20,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

pool.on("error", (error) => {

});

const originalQuery = pool.query.bind(pool);

async function setAuditSession(client, store) {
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
      String(store?.user_id || ""),
      String(store?.username || ""),
      String(store?.role || ""),
      String(store?.ip_address || ""),
      String(store?.api_url || ""),
    ]
  );
}

/*
 * Normal queries:
 * db.query(sql, values)
 *
 * Query configuration:
 * db.query({
 *   text: "...",
 *   values: [],
 *   query_timeout: 10000
 * })
 */
pool.query = async function (...args) {
  const store = requestContext.getStore();

  /*
   * No audit context or audit explicitly disabled:
   * Run the query normally.
   */
  if (!store || store.skip_audit === true) {
    return originalQuery(...args);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await setAuditSession(client, store);

    const result = await client.query(...args);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
     
    }


    throw error;
  } finally {
    client.release();
  }
};

module.exports = pool;