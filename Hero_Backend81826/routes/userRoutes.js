
// const express = require("express");
// const router = express.Router();

// const userController = require("../controllers/userController");
// const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

// // Public
// router.post("/login", userController.loginUser);

// // Protected
// router.post("/", verifyToken, authorizeRoles("superadmin"), userController.createUser);
// router.get("/", verifyToken, authorizeRoles("superadmin", "admin"), userController.getAllUsers);
// router.get("/:id", verifyToken, authorizeRoles("superadmin", "admin"), userController.getUserById);
// router.put("/:id", verifyToken, authorizeRoles("superadmin"), userController.updateUser);
// router.put("/reset-password/:id", verifyToken, authorizeRoles("superadmin"), userController.resetPassword);
// router.delete("/:id", verifyToken, authorizeRoles("superadmin"), userController.deleteUser);

// module.exports = router;






const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");

const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

/* ============================================================
   PUBLIC
============================================================ */

router.post("/login", userController.loginUser);

/* ============================================================
   SESSION VALIDATION

   IMPORTANT:
   Keep this before router.get("/:id"), otherwise Express may
   treat "session-check" as a user ID.
============================================================ */

router.get("/session-check", verifyToken, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Session is valid",
    user: req.user,
  });
});

/* ============================================================
   PROTECTED USER ROUTES
============================================================ */

router.post(
  "/",
  verifyToken,
  authorizeRoles("superadmin"),
  userController.createUser
);

router.get(
  "/",
  verifyToken,
  authorizeRoles("superadmin", "admin"),
  userController.getAllUsers
);

router.put(
  "/reset-password/:id",
  verifyToken,
  authorizeRoles("superadmin"),
  userController.resetPassword
);

router.get(
  "/:id",
  verifyToken,
  authorizeRoles("superadmin", "admin"),
  userController.getUserById
);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("superadmin"),
  userController.updateUser
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("superadmin"),
  userController.deleteUser
);

module.exports = router;