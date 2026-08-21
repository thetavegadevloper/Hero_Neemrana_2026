const express = require("express");
const router = express.Router();

const shiftController = require("../controllers/shiftController");

router.get('/current', shiftController.getCurrentShift);


/* GET ALL */
router.get("/", shiftController.getAllShifts);

/* GET BY ID */
router.get("/:shift_id", shiftController.getShiftById);

/* CREATE */
router.post("/", shiftController.createShift);

/* UPDATE */
router.put("/:shift_id", shiftController.updateShift);

/* DELETE */
router.delete("/:shift_id", shiftController.deleteShift);

module.exports = router;