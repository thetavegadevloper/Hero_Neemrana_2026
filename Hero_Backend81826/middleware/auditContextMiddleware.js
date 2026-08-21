// const requestContext = require("../utils/requestContext");

// const auditContextMiddleware = (req, res, next) => {
//   const user = req.user || {};

//   const context = {
//     user_id: user.user_id || "",
//     username: user.full_name || user.username || "",
//     role: user.role || "",
//     ip_address: req.ip || req.socket?.remoteAddress || "",
//     api_url: req.originalUrl || req.url || "",
//   };

 

//   requestContext.run(context, next);
// };

// module.exports = auditContextMiddleware;


const requestContext = require("../utils/requestContext");

const auditContextMiddleware = (req, res, next) => {
  const user = req.user || {};

  const requestUrl =
    req.originalUrl ||
    req.url ||
    "";

  /*
   * Android rework should save normally,
   * without creating audit-trail records.
   */
  const skipAudit =
    requestUrl === "/api/android-reworks" ||
    requestUrl.startsWith(
      "/api/android-reworks/"
    );

  const context = {
    user_id:
      user.user_id ||
      user.id ||
      "",

    username:
      user.full_name ||
      user.fullName ||
      user.username ||
      user.name ||
      "",

    role:
      user.role ||
      "",

    ip_address:
      req.ip ||
      req.socket?.remoteAddress ||
      "",

    api_url:
      requestUrl,

    skip_audit: skipAudit,
  };

  requestContext.run(context, next);
};

module.exports = auditContextMiddleware;