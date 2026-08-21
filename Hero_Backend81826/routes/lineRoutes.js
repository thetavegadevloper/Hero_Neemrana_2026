



// routes/lineRoutes.js
const express = require("express");
const router = express.Router();
const lineController = require("../controllers/lineController");

/* ===============================
   LINE MASTER ROUTES
================================ */

router.get("/", lineController.getAllLines);
router.get("/:line_id", lineController.getLineById);
router.post("/", lineController.createLine);
router.put("/:line_id", lineController.updateLine);
router.delete("/:line_id", lineController.deleteLine);

module.exports = router;
