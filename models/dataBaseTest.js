"use strict";

const mongoose = require("mongoose");

// DATABASE TEST SCHEMA

const databaseTestSchema = new mongoose.Schema({
    name: {
        type: String,

        required: true,

        trim: true
    },

    message: {
        type: String,

        required: true
    },

    status: {
        type: String,

        default: "active"
    }
}, {
    timestamps: true
});

// CREATE MODEL

const DatabaseTest = mongoose.model(
    "DatabaseTest",

    databaseTestSchema
);

module.exports = DatabaseTest;
