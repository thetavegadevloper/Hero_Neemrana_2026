const express = require("express");
const router = express.Router();
const controller = require("./vinmodelsController");

router.post("/get-model-by-vin", controller.getModelByVin);

module.exports = router;
