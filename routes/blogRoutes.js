"use strict";

const router = require("express").Router();
const controller = require("../controllers/blogController");
const { validateObjectId, validateBody } = require("../middleware/dataBaseValidation");

// Specific paths must come before /:slug.
router.get("/", controller.getAllBlogs);
router.get("/featured", controller.getFeaturedBlogs);
router.get("/search", controller.getAllBlogs);
router.get("/category/:category", controller.getAllBlogs);
router.get("/:slug", controller.getBlogBySlug);

router.post("/", validateBody, controller.createBlog);
router.put("/:id", validateObjectId, validateBody, controller.updateBlog);
router.delete("/:id", validateObjectId, controller.deleteBlog);

module.exports = router;
