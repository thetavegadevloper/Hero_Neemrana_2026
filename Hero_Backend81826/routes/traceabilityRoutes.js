const express = require("express");
const router = express.Router();
const controller = require("../controllers/traceabilityController");

router.post("/start-production", controller.startProduction);

module.exports = router;
