"use strict";

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true,
        maxlength: 200
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
    },

    brand: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true
    },

    description: {
        type: String,
        trim: true,
        default: ""
    },

    price: {
        type: Number,
        required: true,
        min: [0, "Price cannot be negative"]
    },

    originalPrice: {
        type: Number,
        min: 0,
        default: null
    },

    currency: {
        type: String,
        enum: ["USD", "INR", "EUR", "GBP"],
        default: "USD"
    },

    rating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },

    reviewCount: {
        type: Number,
        min: 0,
        default: 0,
        validate: Number.isInteger
    },

    images: {
        type: [String],
        default: []
    },

    specifications: {
        type: Map,
        of: String,
        default: {}
    },

    features: {
        type: [String],
        default: []
    },

    pros: {
        type: [String],
        default: []
    },

    cons: {
        type: [String],
        default: []
    },

    retailers: [
        {
            name: {
                type: String,
                required: true
            },

            price: {
                type: Number,
                required: true,
                min: 0
            },

            url: {
                type: String,
                required: true
            },

            inStock: {
                type: Boolean,
                default: true
            },

            lastChecked: {
                type: Date,
                default: Date.now
            }
        }
    ],

    featured: {
        type: Boolean,
        default: false
    },

    status: {
        type: String,
        enum: ["active", "inactive", "draft"],
        default: "active"
    }
}, {
    timestamps: true,

    toJSON: {
        virtuals: true,
        flattenMaps: true
    },

    toObject: {
        virtuals: true,
        flattenMaps: true
    }
});

// DISCOUNT VIRTUAL PROPERTY

productSchema.virtual("discountPercentage").get(function () {
    if (
        !this.originalPrice ||
        this.originalPrice <= this.price
    ) {
        return 0;
    }

    return Math.round(
        ((this.originalPrice - this.price) /
            this.originalPrice) * 100
    );
});

// DATABASE INDEXES

productSchema.index({
    name: "text",
    brand: "text",
    description: "text"
});

productSchema.index({
    category: 1,
    price: 1
});

productSchema.index({
    rating: -1
});

// EXPORT MODEL

module.exports = mongoose.model(
    "Product",
    productSchema
);
