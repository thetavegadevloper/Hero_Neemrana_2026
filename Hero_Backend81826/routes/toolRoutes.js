// routes/toolRoutes.js
const express = require("express");
const router = express.Router();
const toolController = require("../controllers/toolController");

/* ===============================
   TOOL MASTER ROUTES
================================ */

router.get("/", toolController.getAllTools);
router.get("/:tool_id", toolController.getToolById);
router.post("/", toolController.createTool);
router.put("/:tool_id", toolController.updateTool);
router.delete("/:tool_id", toolController.deleteTool);

module.exports = router;
