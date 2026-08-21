


// const db = require("../db");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

// /* ==========================================================
//    CREATE USER
// ========================================================== */
// exports.createUser = async (req, res) => {
//   try {
//     const {
//       username,
//       password,
//       full_name,
//       email,
//       mobile_no,
//       role,
//       is_active,
//       created_by,
//     } = req.body;

//     if (!username || !password || !full_name || !role) {
//       return res.status(400).json({ message: "Required fields missing" });
//     }

//     // Check existing user
//     const existing = await db.query(
//       "SELECT 1 FROM users WHERE username = $1 OR email = $2",
//       [username, email]
//     );

//     if (existing.rows.length > 0) {
//       return res.status(400).json({ message: "Username or Email already exists" });
//     }

//     const password_hash = await bcrypt.hash(password, 10);

//     const result = await db.query(
//       `
//       INSERT INTO users
//       (username, password_hash, full_name, email, mobile_no, role, is_active, created_by)
//       VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,true),$8)
//       RETURNING user_id, username, full_name, email, role, is_active, created_at;
//       `,
//       [
//         username,
//         password_hash,
//         full_name,
//         email,
//         mobile_no,
//         role,
//         is_active,
//         created_by,
//       ]
//     );

//     res.status(201).json(result.rows[0]);

//   } catch (error) {
//     console.error("Create User Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    LOGIN USER
// ========================================================== */
// exports.loginUser = async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     const result = await db.query(
//       "SELECT * FROM users WHERE username = $1 AND is_active = true",
//       [username]
//     );

//     if (result.rows.length === 0) {
//       return res.status(401).json({ message: "Invalid username or password" });
//     }

//     const user = result.rows[0];

//     const isMatch = await bcrypt.compare(password, user.password_hash);

//     if (!isMatch) {
//       return res.status(401).json({ message: "Invalid username or password" });
//     }

//     const token = jwt.sign(
//       {
//         user_id: user.user_id,
//         username: user.username,
//         role: user.role,
//       },
//       process.env.JWT_SECRET,
//       { expiresIn: process.env.JWT_EXPIRES_IN }
//     );

//     res.json({
//       message: "Login successful",
//       token,
//       user: {
//         user_id: user.user_id,
//         username: user.username,
//         full_name: user.full_name,
//         role: user.role,
//       },
//     });

//   } catch (error) {
//     console.error("Login Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    GET ALL USERS
// ========================================================== */
// exports.getAllUsers = async (req, res) => {
//   try {
//     const result = await db.query(
//       `
//       SELECT user_id, username, full_name, email,
//              mobile_no, role, is_active,
//              created_at, updated_at
//       FROM users
//       ORDER BY user_id
//       `
//     );

//     res.json(result.rows);

//   } catch (error) {
//     console.error("Get Users Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    GET USER BY ID
// ========================================================== */
// exports.getUserById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await db.query(
//       `
//       SELECT user_id, username, full_name, email,
//              mobile_no, role, is_active,
//              created_at, updated_at
//       FROM users
//       WHERE user_id = $1
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error("Get User Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    UPDATE USER
// ========================================================== */
// exports.updateUser = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { full_name, email, mobile_no, role, is_active, updated_by } = req.body;

//     const result = await db.query(
//       `
//       UPDATE users
//       SET full_name=$1,
//           email=$2,
//           mobile_no=$3,
//           role=$4,
//           is_active=$5,
//           updated_by=$6,
//           updated_at=CURRENT_TIMESTAMP
//       WHERE user_id=$7
//       RETURNING user_id, username, full_name, email, role, is_active;
//       `,
//       [full_name, email, mobile_no, role, is_active, updated_by, id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error("Update User Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    RESET PASSWORD
// ========================================================== */
// exports.resetPassword = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { password } = req.body;

//     const password_hash = await bcrypt.hash(password, 10);

//     const result = await db.query(
//       `
//       UPDATE users
//       SET password_hash=$1,
//           updated_at=CURRENT_TIMESTAMP
//       WHERE user_id=$2
//       RETURNING user_id;
//       `,
//       [password_hash, id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json({ message: "Password reset successful" });

//   } catch (error) {
//     console.error("Reset Password Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };

// /* ==========================================================
//    DELETE USER (SOFT DELETE)
// ========================================================== */
// exports.deleteUser = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await db.query(
//       `
//       UPDATE users
//       SET is_active=false,
//           updated_at=CURRENT_TIMESTAMP
//       WHERE user_id=$1
//       RETURNING user_id;
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.json({ message: "User deactivated successfully" });

//   } catch (error) {
//     console.error("Delete User Error:", error);
//     res.status(500).json({ error: error.message });
//   }
// };





const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const ALLOWED_ROLES = ["superadmin", "admin", "operator"];

/* ==========================================================
   CREATE USER
========================================================== */
exports.createUser = async (req, res) => {
  try {
    const {
      username,
      password,
      full_name,
      email,
      mobile_no,
      role,
      is_active,
      created_by,
    } = req.body;

    const cleanUsername = username?.trim();
    const cleanPassword = password?.trim();
    const cleanFullName = full_name?.trim();
    const cleanEmail = email?.trim() || null;
    const cleanMobileNo = mobile_no?.trim() || null;
    const cleanRole = role?.trim().toLowerCase();
    const cleanCreatedBy = created_by?.trim() || null;

    if (!cleanUsername || !cleanPassword || !cleanFullName || !cleanRole) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const ALLOWED_ROLES = ["superadmin", "admin", "operator"];
    if (!ALLOWED_ROLES.includes(cleanRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existing = await db.query(
      `
      SELECT 1
      FROM users
      WHERE LOWER(username) = LOWER($1)
         OR ($2::text IS NOT NULL AND LOWER(email) = LOWER($2::text))
      `,
      [cleanUsername, cleanEmail]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: "Username or Email already exists",
      });
    }

    const password_hash = await bcrypt.hash(cleanPassword, 10);

    const result = await db.query(
      `
      INSERT INTO users
      (username, password_hash, full_name, email, mobile_no, role, is_active, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7,true), $8)
      RETURNING
        user_id,
        username,
        full_name,
        email,
        mobile_no,
        role,
        is_active,
        created_by,
        created_at,
        updated_at;
      `,
      [
        cleanUsername,
        password_hash,
        cleanFullName,
        cleanEmail,
        cleanMobileNo,
        cleanRole,
        is_active,
        cleanCreatedBy,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create User Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   LOGIN USER
========================================================== */
exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    const cleanUsername = username?.trim();
    const cleanPassword = password?.trim();

    if (!cleanUsername || !cleanPassword) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const result = await db.query(
      `
      SELECT *
      FROM users
      WHERE LOWER(username) = LOWER($1)
        AND is_active = true
      `,
      [cleanUsername]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(cleanPassword, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
  {
    user_id: user.user_id,
    username: user.username,
    full_name: user.full_name,
    role: String(user.role || "").toLowerCase(),
  },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
);

    res.json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        full_name: user.full_name,
        email: user.email,
        mobile_no: user.mobile_no,
        role: String(user.role || "").toLowerCase(),
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   GET ALL USERS
========================================================== */
exports.getAllUsers = async (req, res) => {
  try {
    const result = await db.query(
      `
      SELECT user_id, username, full_name, email,
             mobile_no, role, is_active,
             created_by, updated_by,
             created_at, updated_at
      FROM users
      ORDER BY user_id
      `
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get Users Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   GET USER BY ID
========================================================== */
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
      SELECT user_id, username, full_name, email,
             mobile_no, role, is_active,
             created_by, updated_by,
             created_at, updated_at
      FROM users
      WHERE user_id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get User Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   UPDATE USER
========================================================== */
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, mobile_no, role, is_active, updated_by } = req.body;

    const cleanFullName = full_name?.trim();
    const cleanEmail = email?.trim() || null;
    const cleanMobileNo = mobile_no?.trim() || null;
    const cleanRole = role?.trim().toLowerCase();
    const cleanUpdatedBy = updated_by?.trim() || null;

    if (!cleanFullName || !cleanRole) {
      return res.status(400).json({ message: "Full name and role are required" });
    }

    if (!ALLOWED_ROLES.includes(cleanRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existingEmail = await db.query(
      `
      SELECT user_id
      FROM users
      WHERE LOWER(email) = LOWER($1)
        AND user_id <> $2
      `,
      [cleanEmail, id]
    );

    if (cleanEmail && existingEmail.rows.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const result = await db.query(
      `
      UPDATE users
      SET full_name=$1,
          email=$2,
          mobile_no=$3,
          role=$4,
          is_active=$5,
          updated_by=$6,
          updated_at=CURRENT_TIMESTAMP
      WHERE user_id=$7
      RETURNING user_id, username, full_name, email, mobile_no, role, is_active, created_by, updated_by, created_at, updated_at;
      `,
      [cleanFullName, cleanEmail, cleanMobileNo, cleanRole, is_active, cleanUpdatedBy, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update User Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   RESET PASSWORD
========================================================== */
exports.resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const cleanPassword = password?.trim();

    if (!cleanPassword) {
      return res.status(400).json({ message: "Password is required" });
    }

    if (cleanPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const password_hash = await bcrypt.hash(cleanPassword, 10);

    const result = await db.query(
      `
      UPDATE users
      SET password_hash=$1,
          updated_at=CURRENT_TIMESTAMP
      WHERE user_id=$2
      RETURNING user_id;
      `,
      [password_hash, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/* ==========================================================
   DELETE USER (SOFT DELETE)
========================================================== */
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
      UPDATE users
      SET is_active=false,
          updated_at=CURRENT_TIMESTAMP
      WHERE user_id=$1
      RETURNING user_id;
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deactivated successfully" });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({ error: error.message });
  }
};