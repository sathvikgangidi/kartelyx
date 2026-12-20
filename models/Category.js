"use strict";

const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    slug: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
    },

    description: {
        type: String,
        default: ""
    },

    type: {
        type: String,
        enum: ["product", "blog"],
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    icon: {
        type: String,
        default: ""
    },

    parentCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null
    },

    displayOrder: {
        type: Number,
        min: 0,
        default: 0
    },

    featured: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

categorySchema.index({
    slug: 1,

    type: 1
}, {
    unique: true
});

module.exports = mongoose.model(
    "Category",
    categorySchema
);
