// // routes/modelRoutes.js
// const express = require("express");
// const router = express.Router();
// const modelController = require("../controllers/modelController");

// /* ===============================
//    MODEL MASTER ROUTES
// ================================ */

// router.get("/", modelController.getAllModels);
// router.get("/:model_id", modelController.getModelById);
// router.post("/", modelController.createModel);
// router.put("/:model_id", modelController.updateModel);
// router.delete("/:model_id", modelController.deleteModel);


// module.exports = router;




// routes/modelRoutes.js
const express = require("express");
const router = express.Router();
const modelController = require("../controllers/modelController");

/* ===============================
   MODEL MASTER ROUTES
================================ */

router.get("/", modelController.getAllModels);
router.get("/:model_id", modelController.getModelById);
router.post("/", modelController.createCloneModel); 
router.put("/:model_id", modelController.updateModel);
router.delete("/:model_id", modelController.deleteModel);
router.get('/all_data/:model_id', modelController.getModelCompleteData);

module.exports = router;