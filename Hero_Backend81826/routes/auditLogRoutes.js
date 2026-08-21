const express = require("express");
const router = express.Router();

const {
  getAuditLogs,
  getAuditLogById,
  getAuditLogFilters,
  getAuditLogSummary,
} = require("../controllers/auditLogController");

router.get("/", getAuditLogs);
router.get("/filters", getAuditLogFilters);
router.get("/summary", getAuditLogSummary);
router.get("/:audit_id", getAuditLogById);

module.exports = router;