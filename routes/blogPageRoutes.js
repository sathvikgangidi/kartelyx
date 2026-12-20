"use strict";

const router = require("express").Router();
const controller = require("../controllers/blogPageController");

router.get("/", controller.getBlogPage);
router.get("/search", controller.getSearchPage);
router.get("/category/:category", controller.getCategoryPage);
router.get("/article/:slug", controller.getArticlePage);

module.exports = router;
