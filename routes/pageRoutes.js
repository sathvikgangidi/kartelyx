"use strict";

const router = require("express").Router();
const controller = require("../controllers/pageController");

router.get("/", controller.getHomePage);

module.exports = router;
