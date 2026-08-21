// routes/toolProgramRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/toolProgramController");

/* ===============================
   TOOL PROGRAM ROUTES
================================ */

router.get("/", controller.getAllToolPrograms);
router.get("/:program_id", controller.getToolProgramById);
router.post("/", controller.createToolProgram);
router.put("/:program_id", controller.updateToolProgram);
router.delete("/:program_id", controller.deleteToolProgram);

module.exports = router;
