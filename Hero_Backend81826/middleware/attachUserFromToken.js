const jwt = require("jsonwebtoken");

const attachUserFromToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader) {
      return next();
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      return next();
    }

    let decoded;

    try {
      // Normal valid token check
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      // If token is expired, still read user details for Audit Trail
      if (err.name === "TokenExpiredError") {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
          ignoreExpiration: true,
        });
      } else {
        throw err;
      }
    }

    req.user = {
      user_id:
        decoded.user_id ||
        decoded.id ||
        decoded.userId ||
        decoded.userid ||
        decoded.sub ||
        "",

      username:
        decoded.username ||
        decoded.user_name ||
        decoded.name ||
        "",

      full_name:
        decoded.full_name ||
        decoded.fullName ||
        decoded.name ||
        decoded.username ||
        "",

      role:
        decoded.role ||
        decoded.user_role ||
        "",
    };

    next();
  } catch (error) {
    console.log("AUDIT TOKEN DECODE FAILED:", error.message);
    next();
  }
};

module.exports = attachUserFromToken;