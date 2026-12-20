"use strict";

const {
    Blog,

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

const allowedFields = [
    "title",
    "description",
    "category",
    "image",
    "author",
    "sections",
    "tags",
    "readingTime",
    "featured",
    "status",
    "metaTitle",
    "metaDescription"
];

// VALIDATE BLOG CATEGORY

async function validateCategory(slug) {
    if (typeof slug !== "string") {
        throw new AppError(
            "Blog category is required",
            400
        );
    }

    const category = await Category.exists({
        slug: slug.trim().toLowerCase(),

        type: "blog",

        isActive: true
    });

    if (!category) {
        throw new AppError(
            "Invalid blog category",
            400
        );
    }
}

// GET ALL BLOGS

exports.getAllBlogs = asyncHandler(
    async function (req, res) {
        const { page, limit, skip } =
            getPagination(req.query);

        const filter = {
            status: "published"
        };

        Object.assign(
            filter,

            getSearchFilter(
                req.query.q,

                ["title", "description", "tags", "category"]
            )
        );

        const category =
            req.params.category ?? req.query.category;

        if (category !== undefined) {
            if (typeof category !== "string") {
                throw new AppError(
                    "Invalid blog category",
                    400
                );
            }

            filter.category =
                category.trim().toLowerCase();
        }

        const sort = getSort(
            req.query.sort,

            {
                newest: { date: -1, _id: 1 },

                oldest: { date: 1, _id: 1 },

                popular: { views: -1, _id: 1 },

                title: { title: 1, _id: 1 }
            },

            { date: -1, _id: 1 }
        );

        const [blogs, total] = await Promise.all([
            Blog.find(filter)

                .sort(sort)

                .skip(skip)

                .limit(limit),

            Blog.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,

            count: blogs.length,

            total,

            pagination: paginationInfo(
                total,
                page,
                limit
            ),

            data: blogs
        });
    }
);

// GET FEATURED BLOGS

exports.getFeaturedBlogs = asyncHandler(
    async function (req, res) {
        const blogs = await Blog.find({
            featured: true,

            status: "published"
        })

        .sort({ date: -1 })

        .limit(10);

        res.status(200).json({
            success: true,

            count: blogs.length,

            data: blogs
        });
    }
);

// GET BLOG BY SLUG

exports.getBlogBySlug = asyncHandler(
    async function (req, res) {
        const blog = await Blog.findOne({
            slug: req.params.slug,

            status: "published"
        });

        if (!blog) {
            throw new AppError(
                "Blog article not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            data: blog
        });
    }
);

// CREATE BLOG

exports.createBlog = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            allowedFields
        );

        if (
            typeof data.title !== "string" ||
            !data.title.trim()
        ) {
            throw new AppError(
                "Blog title is required",
                400
            );
        }

        await validateCategory(data.category);

        data.slug = generateSlug(data.title);

        data.date = new Date();

        data.status = data.status || "draft";

        const blog = await Blog.create(data);

        res.status(201).json({
            success: true,

            message: "Blog created successfully",

            data: blog
        });
    }
);

// UPDATE BLOG

exports.updateBlog = asyncHandler(
    async function (req, res) {
        const data = pickFields(
            req.body,

            allowedFields
        );

        if (Object.keys(data).length === 0) {
            throw new AppError(
                "No valid blog fields provided",
                400
            );
        }

        if (data.category !== undefined) {
            await validateCategory(data.category);
        }

        const blog = await Blog.findByIdAndUpdate(
            req.params.id,

            { $set: data },

            {
                returnDocument: "after",

                runValidators: true
            }
        );

        if (!blog) {
            throw new AppError(
                "Blog article not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: "Blog updated successfully",

            data: blog
        });
    }
);

// DELETE BLOG

exports.deleteBlog = asyncHandler(
    async function (req, res) {
        const blog = await Blog.findByIdAndUpdate(
            req.params.id,

            {
                $set: {
                    status: "archived"
                }
            },

            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!blog) {
            throw new AppError(
                "Blog article not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: "Blog archived successfully"
        });
    }
);
