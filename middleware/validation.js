"use strict";

const {
    body,
    validationResult
} = require("express-validator");

// BLOG VALIDATION

exports.validateBlog = [
    body("title")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Blog title is required")
        .isLength({ max: 200 }),

    body("slug")
        .isString()
        .bail()
        .trim()
        .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .withMessage("Enter a valid lowercase slug"),

    body("category")
        .isIn([
            "technology",
            "comparisons",
            "buying-guides",
            "reviews",
            "shopping-tips"
        ])
        .withMessage("Invalid blog category"),

    body("description")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Description is required"),

    body("image")
        .optional()
        .isString()
        .bail()
        .trim(),

    body("author")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Author is required"),

    body("readingTime")
        .isInt({ min: 1 })
        .withMessage("Reading time must be positive")
        .toInt(),

    body("featured")
        .optional()
        .isBoolean()
        .toBoolean()
];

// PRODUCT VALIDATION

exports.validateProduct = [
    body("name")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Product name is required"),

    body("brand")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Brand is required"),

    body("category")
        .isString()
        .bail()
        .trim()
        .toLowerCase()
        .notEmpty()
        .withMessage("Category is required"),

    body("price")
        .isFloat({ min: 0 })
        .withMessage("Price must be zero or greater")
        .toFloat(),

    body("rating")
        .isFloat({ min: 0, max: 5 })
        .withMessage("Rating must be between 0 and 5")
        .toFloat(),

    body("currency")
        .optional()
        .isIn(["USD", "INR", "EUR", "GBP"])
        .withMessage("Invalid currency")
];

// HANDLE VALIDATION ERRORS

exports.handleValidationErrors = function (
    req,
    res,
    next
) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,

            message: "Validation failed",

            errors: errors.array()
        });
    }

    next();
};
