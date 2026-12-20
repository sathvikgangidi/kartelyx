"use strict";

const mongoose = require("mongoose");

const {
    Product,
    Category
} = require("../models");

const AppError = require("../utils/appError");

const asyncHandler = require("../utils/asyncHandler");

const generateSlug = require("../utils/generateSlug");

const pickFields = require("../utils/pickFields");

const {
    getPagination,

    getSearchFilter,

    getSort,

    paginationInfo
} = require("../utils/queryFeatures");

// ALLOWED PRODUCT FIELDS

const allowedFields = [
    "name",
    "brand",
    "category",
    "description",
    "price",
    "originalPrice",
    "currency",
    "rating",
    "reviewCount",
    "images",
    "specifications",
    "features",
    "pros",
    "cons",
    "retailers",
    "featured",
    "status"
];

// VALIDATE PRODUCT CATEGORY

async function validateCategory(slug) {
    if (typeof slug !== "string") {
        throw new AppError(
            "Product category is required",
            400
        );
    }

    const category = await Category.exists({
        slug: slug.trim().toLowerCase(),

        type: "product",

        isActive: true
    });

    if (!category) {
        throw new AppError(
            "Invalid product category",
            400
        );
    }
}

// GET ALL PRODUCTS

exports.getAllProducts = asyncHandler(
    async function (req, res) {
        const { page, limit, skip } =
            getPagination(req.query);

        const filter = {
            status: "active"
        };

        // SEARCH

        Object.assign(
            filter,

            getSearchFilter(
                req.query.q,

                ["name", "brand", "description"]
            )
        );

        // CATEGORY

        const category =
            req.params.category ?? req.query.category;

        if (category !== undefined) {
            if (typeof category !== "string") {
                throw new AppError(
                    "Invalid category",
                    400
                );
            }

            filter.category =
                category.trim().toLowerCase();
        }

        // BRAND

        if (req.query.brand !== undefined) {
            if (typeof req.query.brand !== "string") {
                throw new AppError(
                    "Invalid brand",
                    400
                );
            }

            filter.brand = req.query.brand.trim();
        }

        // CURRENCY

        if (req.query.currency !== undefined) {
            if (!["USD", "INR", "EUR", "GBP"]
                .includes(req.query.currency)) {
                throw new AppError(
                    "Invalid currency",
                    400
                );
            }

            filter.currency = req.query.currency;
        }

        // PRICE FILTER

        if (
            req.query.minPrice !== undefined ||
            req.query.maxPrice !== undefined
        ) {
            filter.currency = filter.currency || "USD";

            filter.price = {};

            if (req.query.minPrice !== undefined) {
                const min = Number(req.query.minPrice);

                if (!Number.isFinite(min) || min < 0) {
                    throw new AppError(
                        "Invalid minimum price",
                        400
                    );
                }

                filter.price.$gte = min;
            }

            if (req.query.maxPrice !== undefined) {
                const max = Number(req.query.maxPrice);

                if (!Number.isFinite(max) || max < 0) {
                    throw new AppError(
                        "Invalid maximum price",
                        400
                    );
                }

                filter.price.$lte = max;
            }

            if (
                filter.price.$gte !== undefined &&
                filter.price.$lte !== undefined &&
                filter.price.$gte > filter.price.$lte
            ) {
                throw new AppError(
                    "Minimum price exceeds maximum price",
                    400
                );
            }
        }

        // RATING FILTER

        if (req.query.minRating !== undefined) {
            const rating = Number(req.query.minRating);

            if (
                !Number.isFinite(rating) ||
                rating < 0 ||
                rating > 5
            ) {
                throw new AppError(
                    "Rating must be between 0 and 5",
                    400
                );
            }

            filter.rating = {
                $gte: rating
            };
        }

        // FEATURED FILTER

        if (req.query.featured !== undefined) {
            if (!["true", "false"]
                .includes(req.query.featured)) {
                throw new AppError(
                    "Invalid featured value",
                    400
                );
            }

            filter.featured =
                req.query.featured === "true";
        }

        // SORTING

        const sort = getSort(
            req.query.sort,

            {
                "price-low": { price: 1, _id: 1 },

                "price-high": { price: -1, _id: 1 },

                "rating": { rating: -1, _id: 1 },

                "newest": { createdAt: -1, _id: 1 },

                "name": { name: 1, _id: 1 }
            },

            { createdAt: -1, _id: 1 }
        );

        if (["price-low", "price-high"]
            .includes(req.query.sort)) {
            filter.currency = filter.currency || "USD";
        }

        // DATABASE QUERIES

        const [products, total] = await Promise.all([
            Product.find(filter)

                .sort(sort)

                .skip(skip)

                .limit(limit),

            Product.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,

            count: products.length,

            total,

            pagination: paginationInfo(
                total,
                page,
                limit
            ),

            data: products
        });
    }
);

// GET PRODUCT BY ID

exports.getProductById = asyncHandler(
    async function (req, res) {
        const product = await Product.findOne({
            _id: req.params.id,

            status: "active"
        });

        if (!product) {
            throw new AppError(
                "Product not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            data: product
        });
    }
);

// GET PRODUCT BY SLUG

exports.getProductBySlug = asyncHandler(
    async function (req, res) {
        const product = await Product.findOne({
            slug: req.params.slug,

            status: "active"
        });

        if (!product) {
            throw new AppError(
                "Product not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            data: product
        });
    }
);

// CREATE PRODUCT

exports.createProduct = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            allowedFields
        );

        if (
            typeof data.name !== "string" ||
            !data.name.trim()
        ) {
            throw new AppError(
                "Product name is required",
                400
            );
        }

        await validateCategory(data.category);

        data.slug = generateSlug(data.name);

        const product = await Product.create(data);

        res.status(201).json({
            success: true,

            message: "Product created successfully",

            data: product
        });
    }
);

// UPDATE PRODUCT

exports.updateProduct = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            allowedFields
        );

        if (Object.keys(data).length === 0) {
            throw new AppError(
                "No valid product fields provided",
                400
            );
        }

        if (data.category !== undefined) {
            await validateCategory(data.category);
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,

            { $set: data },

            {
                returnDocument: "after",

                runValidators: true
            }
        );

        if (!product) {
            throw new AppError(
                "Product not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: "Product updated successfully",

            data: product
        });
    }
);

// DELETE PRODUCT

exports.deleteProduct = asyncHandler(
    async function (req, res) {
        const product = await Product.findByIdAndUpdate(
            req.params.id,

            {
                $set: {
                    status: "inactive"
                }
            },

            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!product) {
            throw new AppError(
                "Product not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: "Product removed successfully"
        });
    }
);

// COMPARE PRODUCTS

exports.compareProducts = asyncHandler(
    async function (req, res) {
        if (typeof req.query.ids !== "string") {
            throw new AppError(
                "Product IDs are required",
                400
            );
        }

        const ids = [
            ...new Set(
                req.query.ids

                    .split(",")

                    .map(id => id.trim().toLowerCase())
            )
        ];

        if (ids.length < 2 || ids.length > 4) {
            throw new AppError(
                "Select between 2 and 4 products",
                400
            );
        }

        if (!ids.every(
            id => mongoose.isObjectIdOrHexString(id)
        )) {
            throw new AppError(
                "Invalid product ID",
                400
            );
        }

        const products = await Product.find({
            _id: { $in: ids },

            status: "active"
        });

        if (products.length !== ids.length) {
            throw new AppError(
                "One or more products were not found",
                404
            );
        }

        const sameCategory = products.every(
            product =>
                product.category === products[0].category
        );

        if (!sameCategory) {
            throw new AppError(
                "Compare products from the same category",
                400
            );
        }

        const sameCurrency = products.every(
            product =>
                product.currency === products[0].currency
        );

        if (!sameCurrency) {
            throw new AppError(
                "Products must use the same currency",
                400
            );
        }

        const cheapest = products.reduce(
            (a, b) => a.price <= b.price ? a : b
        );

        const highestRated = products.reduce(
            (a, b) => a.rating >= b.rating ? a : b
        );

        res.status(200).json({
            success: true,

            count: products.length,

            comparison: {
                cheapest: cheapest.name,

                lowestPrice: cheapest.price,

                highestRated: highestRated.name,

                highestRating: highestRated.rating,

                currency: cheapest.currency
            },

            data: products
        });
    }
);
