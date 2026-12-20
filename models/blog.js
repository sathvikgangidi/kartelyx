"use strict";

const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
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

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },

    category: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true
    },

    image: {
        type: String,
        default: "/blog/images/featured.jpg"
    },

    author: {
        type: String,
        default: "Kartelyx Team"
    },

    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    sections: [
        {
            heading: {
                type: String,
                required: true,
                trim: true
            },

            text: {
                type: String,
                required: true
            }
        }
    ],

    tags: {
        type: [String],
        default: []
    },

    relatedProducts: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product"
        }
    ],

    readingTime: {
        type: Number,
        min: 1,
        default: 5
    },

    views: {
        type: Number,
        min: 0,
        default: 0
    },

    likes: {
        type: Number,
        min: 0,
        default: 0
    },

    featured: {
        type: Boolean,
        default: false
    },

    status: {
        type: String,
        enum: ["draft", "published", "archived"],
        default: "draft"
    },

    date: {
        type: Date,
        default: Date.now
    },

    metaTitle: {
        type: String,
        default: ""
    },

    metaDescription: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

// DATABASE INDEXES

blogSchema.index({
    title: "text",
    description: "text",
    tags: "text"
});

blogSchema.index({
    category: 1,
    date: -1
});

blogSchema.index({
    status: 1,
    featured: 1
});

module.exports = mongoose.model(
    "Blog",
    blogSchema
);
