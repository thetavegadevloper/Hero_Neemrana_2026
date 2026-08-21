const express = require("express");
const router = express.Router();

const {
  getHecuBenjoBoltReport,
} = require("../controllers/hecuBenjoBoltReportController");

router.get("/report", getHecuBenjoBoltReport);

module.exports = router;