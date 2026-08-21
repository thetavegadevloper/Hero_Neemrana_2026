const express = require("express");
const router = express.Router();
const controller = require("../controllers/engineModelMappingController");

router.post("/", controller.createEngineModelMapping);
router.get("/", controller.getAllEngineModelMappings);
router.get("/:id", controller.getEngineModelMappingById);
router.put("/:id", controller.updateEngineModelMapping);
router.delete("/:id", controller.deleteEngineModelMapping);
router.patch("/:id/status", controller.toggleEngineModelMappingStatus);

// extra useful API
router.post("/find-model", controller.getModelByEngineNumber);

module.exports = router;