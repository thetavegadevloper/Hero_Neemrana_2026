const express = require("express");
const router = express.Router();

const engineReportController = require("../controllers/engineReportController");

router.get("/:engineNo", engineReportController.getEngineReport);
router.get("/:engineNo/csv", engineReportController.downloadEngineReportCsv);

module.exports = router;