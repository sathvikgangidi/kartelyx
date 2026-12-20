"use strict";

require("dotenv").config();

const {
    connectDB,

    disconnectDB
} = require("../config/database");

const {
    Product,

    Blog,

    User,

    Category,

    Comment,

    Subscriber
} = require("../models");

// VERIFY DATABASE

async function verifyDatabase() {
    try {
        await connectDB();

        // COLLECTION COUNTS

        const [
            productCount,

            blogCount,

            userCount,

            categoryCount,

            commentCount,

            subscriberCount
        ] = await Promise.all([
            Product.countDocuments(),

            Blog.countDocuments(),

            User.countDocuments(),

            Category.countDocuments(),

            Comment.countDocuments(),

            Subscriber.countDocuments()
        ]);

        console.log("DATABASE COLLECTIONS");

        console.table([
            {
                collection: "Products",
                documents: productCount
            },

            {
                collection: "Blogs",
                documents: blogCount
            },

            {
                collection: "Users",
                documents: userCount
            },

            {
                collection: "Categories",
                documents: categoryCount
            },

            {
                collection: "Comments",
                documents: commentCount
            },

            {
                collection: "Subscribers",
                documents: subscriberCount
            }
        ]);

        // PRODUCT CATALOG

        const products = await Product.find()

            .select("name brand category price rating currency")

            .sort({ name: 1 })

            .lean();

        console.log("PRODUCT CATALOG");

        console.table(products.map(function (product) {
            return {
                name: product.name,

                category: product.category,

                price: product.price,

                rating: product.rating,

                currency: product.currency
            };
        }));

        // BLOG ARTICLES

        const blogs = await Blog.find()

            .select("title category featured status")

            .sort({ date: -1 })

            .lean();

        console.log("BLOG ARTICLES");

        console.table(blogs.map(function (blog) {
            return {
                title: blog.title,

                category: blog.category,

                featured: blog.featured,

                status: blog.status
            };
        }));

        // CATEGORY RELATIONSHIP CHECK

        const categories = await Category.find().lean();

        const categoryKeys = new Set(
            categories.map(function (category) {
                return `${category.type}:${category.slug}`;
            })
        );

        const invalidProducts = products.filter(
            product => !categoryKeys.has(
                `product:${product.category}`
            )
        );

        const invalidBlogs = blogs.filter(
            blog => !categoryKeys.has(
                `blog:${blog.category}`
            )
        );

        console.log(
            "Products with invalid categories:",
            invalidProducts.length
        );

        console.log(
            "Blogs with invalid categories:",
            invalidBlogs.length
        );

        if (
            invalidProducts.length > 0 ||
            invalidBlogs.length > 0
        ) {
            throw new Error(
                "Invalid category relationships found"
            );
        }

        // PRODUCT CATEGORY STATISTICS

        const productStatistics = await Product.aggregate([
            {
                $group: {
                    _id: {
                        category: "$category",

                        currency: "$currency"
                    },

                    totalProducts: {
                        $sum: 1
                    },

                    averagePrice: {
                        $avg: "$price"
                    },

                    averageRating: {
                        $avg: "$rating"
                    }
                }
            },

            {
                $sort: {
                    totalProducts: -1
                }
            }
        ]);

        console.log("PRODUCT CATEGORY STATISTICS");

        console.table(
            productStatistics.map(function (item) {
                return {
                    category: item._id.category,

                    currency: item._id.currency,

                    products: item.totalProducts,

                    averagePrice:
                        item.averagePrice.toFixed(2),

                    averageRating:
                        item.averageRating.toFixed(2)
                };
            })
        );

        console.log("==============================");

        console.log("DATABASE VERIFICATION COMPLETED");

        console.log("==============================");
    } catch (error) {
        console.error(
            "Database Verification Failed:",
            error.message
        );

        process.exitCode = 1;
    } finally {
        await disconnectDB();
    }
}

verifyDatabase();
