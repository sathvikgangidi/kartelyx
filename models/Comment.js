"use strict";

const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    blogId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Blog",
        required: true
    },

    message: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 1000
    },

    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
        default: null
    },

    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    isEdited: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,

    toJSON: {
        virtuals: true
    }
});

commentSchema.virtual("likeCount").get(function () {
    return this.likes.length;
});

commentSchema.index({
    blogId: 1,

    status: 1,

    createdAt: -1
});

module.exports = mongoose.model(
    "Comment",
    commentSchema
);
