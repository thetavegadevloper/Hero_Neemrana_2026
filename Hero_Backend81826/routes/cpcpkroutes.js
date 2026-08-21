const express = require("express");
const router = express.Router();

const cpCpkController = require("../controllers/cpcpkcontroller");

router.get("/", cpCpkController.getCpCpk);
router.get("/tools", cpCpkController.getAllToolCpCpk);

module.exports = router;