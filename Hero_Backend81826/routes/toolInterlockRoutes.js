const express = require("express");

const {
  getToolInterlockStatus,
  updateToolInterlockStatus,
} = require("../controllers/toolInterlockController");

const router = express.Router();

/*
  Add your existing authentication and authorization
  middleware here if this page is protected.
*/

router.get(
  "/",
  getToolInterlockStatus
);

router.patch(
  "/:toolId/status",
  updateToolInterlockStatus
);

module.exports = router;