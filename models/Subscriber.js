"use strict";

const mongoose = require("mongoose");

const subscriberSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    fullName: {
        type: String,
        trim: true,
        default: ""
    },

    status: {
        type: String,
        enum: ["pending", "active", "unsubscribed"],
        default: "pending"
    },

    source: {
        type: String,
        enum: ["blog", "homepage", "registration"],
        default: "blog"
    },

    interests: {
        type: [String],
        default: []
    },

    consentAt: {
        type: Date,
        default: null
    },

    subscribedAt: {
        type: Date,
        default: null
    },

    unsubscribedAt: {
        type: Date,
        default: null
    },

    unsubscribeTokenHash: {
        type: String,
        select: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Subscriber",
    subscriberSchema
);
