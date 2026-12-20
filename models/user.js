"use strict";

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, "Full name is required"],
        trim: true,
        minlength: 2,
        maxlength: 100
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    passwordHash: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        enum: ["customer", "editor", "admin"],
        default: "customer"
    },

    avatar: {
        type: String,
        default: ""
    },

    bio: {
        type: String,
        maxlength: 500,
        default: ""
    },

    savedProducts: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product"
        }
    ],

    savedArticles: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Blog"
        }
    ],

    preferences: {
        currency: {
            type: String,
            enum: ["USD", "INR", "EUR", "GBP"],
            default: "USD"
        },

        darkMode: {
            type: Boolean,
            default: false
        },

        newsletter: {
            type: Boolean,
            default: false
        }
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    },

    lastLogin: {
        type: Date,
        default: null
    },

    passwordResetTokenHash: {
        type: String,
        select: false
    },

    passwordResetExpires: {
        type: Date,
        select: false
    }
}, {
    timestamps: true,

    toJSON: {
        virtuals: true,

        transform: function (doc, ret) {
            delete ret.passwordHash;

            delete ret.passwordResetTokenHash;

            delete ret.passwordResetExpires;

            delete ret.__v;

            return ret;
        }
    }
});

// USER INITIALS

userSchema.virtual("initials").get(function () {
    return this.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
});

module.exports = mongoose.model(
    "User",
    userSchema
);
