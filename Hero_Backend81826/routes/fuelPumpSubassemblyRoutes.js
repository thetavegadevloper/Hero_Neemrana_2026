// const express = require("express");
// const router = express.Router();

// const {
//   getFuelPumpSubassemblyReport,
// } = require("../controllers/fuelPumpSubassemblyReportController");

// router.get("/report", getFuelPumpSubassemblyReport);

// module.exports = router;




// routes/fuelPumpSubassemblyRoutes.js
const express = require("express");
const router = express.Router();

const controller = require("../controllers/fuelPumpSubassemblyController");

router.get("/status-by-barcode", controller.checkFuelPumpStatusByBarcode);
router.get("/report", controller.getFuelPumpSubassemblyReport);

module.exports = router;