

// const express = require("express");
// const router = express.Router();

// const controller = require("../controllers/engineStageBypassController");

// router.post("/current-position", controller.getCurrentPosition);
// router.post("/memory-plan", controller.createMemoryBypassPlan);
// router.get("/memory-plans", controller.getMemoryBypassPlans);
// router.delete("/memory-plan/:planId", controller.deleteMemoryBypassPlan);
// router.delete("/memory-plans", controller.clearMemoryBypassPlans);
// router.post("/force-check", controller.forceCheckNow);

// module.exports = router;




const express = require("express");
const router = express.Router();

const controller = require("../controllers/engineStageBypassController");

router.post("/current-position", controller.getCurrentPosition);
router.post("/memory-plan", controller.createMemoryBypassPlan);
router.get("/memory-plans", controller.getMemoryBypassPlans);
router.delete("/memory-plan/:planId", controller.deleteMemoryBypassPlan);
router.delete("/memory-plans", controller.clearMemoryBypassPlans);
router.post("/force-check", controller.forceCheckNow);

module.exports = router;