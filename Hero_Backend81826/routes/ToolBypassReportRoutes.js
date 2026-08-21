const express = require("express");

const {
  getAllToolBypassLogs,
} = require("../controllers/ToolBypassReportController");

const router = express.Router();

router.get("/all", getAllToolBypassLogs);

module.exports = router;