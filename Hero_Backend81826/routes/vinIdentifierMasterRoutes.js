const express = require("express");
const router = express.Router();
const vinIdentifierMasterController = require("../controllers/vinIdentifierMasterController");

router.get("/", vinIdentifierMasterController.getAllVinIdentifiers);
router.get("/model/:modelId", vinIdentifierMasterController.getVinIdentifiersByModel);
router.get("/:id", vinIdentifierMasterController.getVinIdentifierById);
router.post("/", vinIdentifierMasterController.createVinIdentifier);
router.put("/:id", vinIdentifierMasterController.updateVinIdentifier);
router.delete("/:id", vinIdentifierMasterController.deleteVinIdentifier);
router.post("/resolve", vinIdentifierMasterController.resolveModelFromVin);

module.exports = router;
