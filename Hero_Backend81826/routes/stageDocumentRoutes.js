const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const controller = require("../controllers/stageDocumentController");

// Upload
router.post(
    "/upload",
    upload.array("documents", 20),
    controller.uploadDocuments
);

// Get documents using model_code + stage_no
router.get(
  "/by-model-stage/:model_code/:stage_no",
  controller.getDocumentsByModelAndStage
);



router.get("/", controller.getAllStageDocuments);

// Get by model + stage
router.get(
    "/:model_id/:stage_id",
    controller.getDocuments
);

// Delete single file
router.put(
    "/delete-file/:id",
    controller.deleteSingleFile
);


// Delete full record
router.delete(
    "/:id",
    controller.deleteAllDocuments
);



module.exports = router;