"use strict";

const {
    Category,

    Product,

    Blog
} = require("../models");

const AppError = require("../utils/appError");

const asyncHandler = require("../utils/asyncHandler");

const generateSlug = require("../utils/generateSlug");

const pickFields = require("../utils/pickFields");

const allowedFields = [
    "name",
    "description",
    "image",
    "icon",
    "displayOrder",
    "featured"
];

// GET ALL CATEGORIES

exports.getAllCategories = asyncHandler(
    async function (req, res) {
        const filter = {
            isActive: true
        };

        const type =
            req.params.type ?? req.query.type;

        if (type !== undefined) {
            if (!["product", "blog"].includes(type)) {
                throw new AppError(
                    "Invalid category type",
                    400
                );
            }

            filter.type = type;
        }

        const categories = await Category.find(filter)

            .sort({
                displayOrder: 1,

                name: 1
            });

        res.status(200).json({
            success: true,

            count: categories.length,

            data: categories
        });
    }
);

// GET CATEGORY BY ID

exports.getCategoryById = asyncHandler(
    async function (req, res) {
        const category = await Category.findOne({
            _id: req.params.id,

            isActive: true
        });

        if (!category) {
            throw new AppError(
                "Category not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            data: category
        });
    }
);

// CREATE CATEGORY

exports.createCategory = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            [...allowedFields, "type"]
        );

        if (
            typeof data.name !== "string" ||
            !data.name.trim()
        ) {
            throw new AppError(
                "Category name is required",
                400
            );
        }

        data.slug = generateSlug(data.name);

        const category = await Category.create(data);

        res.status(201).json({
            success: true,

            message: "Category created successfully",

            data: category
        });
    }
);

// UPDATE CATEGORY

exports.updateCategory = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            allowedFields
        );

        if (Object.keys(data).length === 0) {
            throw new AppError(
                "No valid category fields provided",
                400
            );
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,

            { $set: data },

            {
                returnDocument: "after",

                runValidators: true
            }
        );

        if (!category) {
            throw new AppError(
                "Category not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: "Category updated successfully",

            data: category
        });
    }
);

// DELETE CATEGORY

exports.deleteCategory = asyncHandler(
    async function (req, res) {
        const category = await Category.findById(
            req.params.id
        );

        if (!category) {
            throw new AppError(
                "Category not found",
                404
            );
        }

        const Model = category.type === "product"

            ? Product

            : Blog;

        const total = await Model.countDocuments({
            category: category.slug
        });

        if (total > 0) {
            throw new AppError(
                "Cannot remove a category containing records",
                409
            );
        }

        category.isActive = false;

        await category.save();

        res.status(200).json({
            success: true,

            message: "Category removed successfully"
        });
    }
);
