"use strict";

const router = require("express").Router();
const controller = require("../controllers/categoryController");
const { validateObjectId, validateBody } = require("../middleware/dataBaseValidation");

router.get("/", controller.getAllCategories);
router.get("/type/:type", controller.getAllCategories);
router.get("/:id", validateObjectId, controller.getCategoryById);

router.post("/", validateBody, controller.createCategory);
router.put("/:id", validateObjectId, validateBody, controller.updateCategory);
router.delete("/:id", validateObjectId, controller.deleteCategory);

module.exports = router;
