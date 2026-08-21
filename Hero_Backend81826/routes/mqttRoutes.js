const express = require("express");
const router = express.Router();
const mqttController = require("../controllers/mqttController");

router.post("/listen", mqttController.listenTopic);
router.post("/publish", mqttController.publishTopic);

module.exports = router;
