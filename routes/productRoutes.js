"use strict";

const router = require("express").Router();
const controller = require("../controllers/productController");
const { validateObjectId, validateBody } = require("../middleware/dataBaseValidation");

// Specific paths must come before /:id.
router.get("/", controller.getAllProducts);
router.get("/search", controller.getAllProducts);
router.get("/filter", controller.getAllProducts);
router.get("/compare", controller.compareProducts);
router.get("/category/:category", controller.getAllProducts);
router.get("/slug/:slug", controller.getProductBySlug);
router.get("/:id", validateObjectId, controller.getProductById);

router.post("/", validateBody, controller.createProduct);
router.put("/:id", validateObjectId, validateBody, controller.updateProduct);
router.delete("/:id", validateObjectId, controller.deleteProduct);

module.exports = router;
