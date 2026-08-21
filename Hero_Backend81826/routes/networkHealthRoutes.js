const express = require("express");
const router = express.Router();

const {
    checkNetworkHealth,
} = require("../controllers/networkHealthController");

router.get("/", checkNetworkHealth);

module.exports = router;