const express = require("express");
const { events, packageEvents } = require("../controllers/events.controller");
const router = express.Router();

router.get("/", events);
router.get("/with-package", packageEvents);

module.exports = router;