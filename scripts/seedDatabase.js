"use strict";

require("dotenv").config();

const {
    connectDB,

    disconnectDB
} = require("../config/database");

const {
    Product,

    Blog,

    Category
} = require("../models");

const products = require("../data/products");

const blogs = require("../data/blogs");

const categories = require("../data/categories");

const generateSlug = require("../utils/generateSlug");

// VALIDATE CATEGORY

function validateCategory(slug, type) {
    const exists = categories.some(function (category) {
        return category.slug === slug &&
               category.type === type;
    });

    if (!exists) {
        throw new Error(
            `Invalid ${type} category: ${slug}`
        );
    }
}

// PREPARE PRODUCT DATA

function prepareProducts() {
    return products.map(function (product) {
        validateCategory(
            product.category,
            "product"
        );

        return {
            name: product.name,

            slug: product.slug ||
                  generateSlug(product.name),

            brand: product.brand,

            category: product.category,

            description: product.description || "",

            price: product.price,

            originalPrice:
                product.originalPrice ?? null,

            currency: product.currency || "USD",

            rating: product.rating ?? 0,

            reviewCount: product.reviewCount ?? 0,

            images: product.images || [],

            specifications:
                product.specifications || {},

            features: product.features || [],

            pros: product.pros || [],

            cons: product.cons || [],

            retailers: product.retailers || [],

            featured: product.featured ?? false,

            status: product.status || "active"
        };
    });
}

// PREPARE BLOG DATA

function prepareBlogs() {
    return blogs.map(function (blog) {
        validateCategory(
            blog.category,
            "blog"
        );

        return {
            title: blog.title,

            slug: blog.slug ||
                  generateSlug(blog.title),

            description: blog.description,

            category: blog.category,

            image: blog.image ||
                   "/blog/images/featured.jpg",

            author: blog.author || "Kartelyx Team",

            sections: blog.sections || [
                {
                    heading: "Overview",
                    text: blog.description
                }
            ],

            tags: blog.tags || [],

            readingTime: blog.readingTime ?? 5,

            featured: blog.featured ?? false,

            status: blog.status || "published",

            date: blog.date
                ? new Date(blog.date)
                : new Date(),

            metaTitle: blog.title,

            metaDescription: blog.description
        };
    });
}

// VALIDATE AND SEED RECORDS

async function seedCollection(Model, records, keyFields) {
    if (records.length === 0) {
        console.log(
            `${Model.modelName}: No records to seed`
        );

        return;
    }

    const operations = [];

    const seenKeys = new Set();

    for (const record of records) {
        const document = new Model(record);

        await document.validate();

        const data = document.toObject({
            virtuals: false,

            flattenMaps: true,

            versionKey: false
        });

        delete data._id;

        const filter = {};

        for (const field of keyFields) {
            filter[field] = data[field];
        }

        const key = JSON.stringify(filter);

        if (seenKeys.has(key)) {
            throw new Error(
                `Duplicate seed key: ${key}`
            );
        }

        seenKeys.add(key);

        const now = new Date();

        data.createdAt = now;

        data.updatedAt = now;

        operations.push({
            updateOne: {
                filter: filter,

                update: {
                    $setOnInsert: data
                },

                upsert: true,

                timestamps: false
            }
        });
    }

    const result = await Model.bulkWrite(
        operations,

        {
            ordered: true,
            timestamps: false
        }
    );

    console.log("==============================");

    console.log("Collection:", Model.modelName);

    console.log("Source records:", records.length);

    console.log("Inserted:", result.upsertedCount);

    console.log("Already exists:", result.matchedCount);

    console.log("==============================");
}

// MAIN SEED FUNCTION

async function seedDatabase() {
    try {
        if (process.env.NODE_ENV !== "development") {
            throw new Error(
                "Seeding is allowed only in development mode"
            );
        }

        await connectDB();

        await Promise.all([
            Category.init(),

            Product.init(),

            Blog.init()
        ]);

        const preparedProducts = prepareProducts();

        const preparedBlogs = prepareBlogs();

        console.log("Starting Kartelyx database seeding...");

        // SEED CATEGORIES

        await seedCollection(
            Category,

            categories,

            ["slug", "type"]
        );

        // SEED PRODUCTS

        await seedCollection(
            Product,

            preparedProducts,

            ["slug"]
        );

        // SEED BLOGS

        await seedCollection(
            Blog,

            preparedBlogs,

            ["slug"]
        );

        console.log("================================");

        console.log("DATABASE SEEDING COMPLETED");

        console.log("================================");
    } catch (error) {
        console.error(
            "Database Seeding Failed:",
            error.message
        );

        process.exitCode = 1;
    } finally {
        await disconnectDB();
    }
}

seedDatabase();
