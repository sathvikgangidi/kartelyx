"use strict";

require("dotenv").config();

const {
    connectDB,
    disconnectDB
} = require("../config/database");

const mongoose = require("mongoose");

const {
    Product,
    Blog,
    User,
    Category,
    Comment,
    Subscriber
} = require("../models");

async function testModels() {
    try {
        await connectDB();

        const models = [
            Product,

            Blog,

            User,

            Category,

            Comment,

            Subscriber
        ];

        // CREATE COLLECTIONS AND INDEXES

        for (const Model of models) {
            await Model.init();

            console.log(
                Model.modelName + " model initialized"
            );
        }

        // TEST PRODUCT

        const product = new Product({
            name: "Test Wireless Headphones",

            slug: "test-wireless-headphones",

            brand: "Kartelyx Demo",

            category: "headphones",

            price: 199,

            originalPrice: 249,

            rating: 4.7,

            specifications: {
                battery: "40 hours",

                connectivity: "Bluetooth"
            }
        });

        await product.validate();

        console.log("Product validation passed");

        console.log(
            "Discount:",
            product.discountPercentage + "%"
        );

        // TEST BLOG

        const blog = new Blog({
            title: "Best Headphones Guide",

            slug: "best-headphones-guide",

            description: "A guide to wireless headphones.",

            category: "buying-guides",

            sections: [
                {
                    heading: "Introduction",

                    text: "Compare sound quality and battery life."
                }
            ]
        });

        await blog.validate();

        console.log("Blog validation passed");

        // TEST USER SCHEMA ONLY

        const user = new User({
            fullName: "Test User",

            email: "test@example.com",

            passwordHash: "schema-test-only-not-a-real-hash"
        });

        await user.validate();

        console.log("User validation passed");

        console.log("User initials:", user.initials);

        // TEST CATEGORY

        const category = new Category({
            name: "Headphones",

            slug: "headphones",

            type: "product"
        });

        await category.validate();

        console.log("Category validation passed");

        // TEST COMMENT

        const comment = new Comment({
            userId: user._id,

            blogId: blog._id,

            message: "This is a test comment."
        });

        await comment.validate();

        console.log("Comment validation passed");

        // TEST SUBSCRIBER

        const subscriber = new Subscriber({
            email: "subscriber@example.com",

            source: "blog"
        });

        await subscriber.validate();

        console.log("Subscriber validation passed");

        // TEST INVALID PRODUCT

        const invalidProduct = new Product({
            name: "Invalid Product",

            slug: "invalid-product",

            brand: "Test",

            category: "technology",

            price: -100,

            rating: 8
        });

        try {
            await invalidProduct.validate();

            throw new Error(
                "Invalid product unexpectedly passed validation"
            );
        } catch (error) {
            if (!(error instanceof mongoose.Error.ValidationError)) {
                throw error;
            }

            console.log(
                "Invalid product rejected successfully"
            );
        }

        console.log("==============================");

        console.log("ALL MODEL TESTS PASSED");

        console.log("==============================");
    } catch (error) {
        console.error("Model Test Failed:", error.message);

        process.exitCode = 1;
    } finally {
        await disconnectDB();
    }
}

testModels();
