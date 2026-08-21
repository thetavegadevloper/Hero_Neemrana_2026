
// const jwt = require("jsonwebtoken");

// exports.verifyToken = (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith("Bearer ")) {
//     return res.status(401).json({ message: "Token required" });
//   }

//   const token = authHeader.split(" ")[1];

//   if (!token) {
//     return res.status(401).json({ message: "Token required" });
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     next();
//   } catch (error) {
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };

// exports.authorizeRoles = (...roles) => {
//   return (req, res, next) => {
//     const userRole = String(req.user?.role || "").toLowerCase();
//     const allowedRoles = roles.map((r) => String(r).toLowerCase());

//     if (!allowedRoles.includes(userRole)) {
//       return res.status(403).json({ message: "Access denied" });
//     }

//     next();
//   };
// };




const jwt = require("jsonwebtoken");
const db = require("../db");

exports.verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token required",
        code: "TOKEN_REQUIRED",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token required",
        code: "TOKEN_REQUIRED",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
        code: "INVALID_TOKEN",
      });
    }

    /*
      Your JWT contains:
      {
        user_id,
        username,
        role
      }
    */
    const userId = decoded.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
        code: "INVALID_TOKEN_PAYLOAD",
      });
    }

    /*
      Check whether the user still exists and is active.
    */
    const userResult = await db.query(
      `
        SELECT
          user_id,
          username,
          full_name,
          email,
          role,
          is_active
        FROM users
        WHERE user_id = $1
        LIMIT 1
      `,
      [userId]
    );

    /*
      User was deleted from database.
    */
    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message:
          "Your user account has been deleted. Please contact the administrator.",
        code: "USER_NOT_FOUND",
      });
    }

    const user = userResult.rows[0];

    /*
      User exists but has been deactivated.
    */
    if (user.is_active !== true) {
      return res.status(401).json({
        success: false,
        message:
          "Your user account has been deactivated. Please contact the administrator.",
        code: "USER_INACTIVE",
      });
    }

    /*
      Use current database values instead of old JWT values.

      This also ensures that if an administrator changes the user's role,
      the new role is applied immediately.
    */
    req.user = {
      user_id: user.user_id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
    };

    next();
  } catch (error) {
    console.error("Token verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify user authentication",
      code: "AUTHENTICATION_ERROR",
    });
  }
};

exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    const userRole = String(req.user?.role || "").toLowerCase();

    const allowedRoles = roles.map((role) =>
      String(role).toLowerCase()
    );

    if (!userRole) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
        code: "USER_NOT_AUTHENTICATED",
      });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
        code: "ACCESS_DENIED",
      });
    }

    next();
  };
};