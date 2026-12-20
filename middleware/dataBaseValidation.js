"use strict";

const mongoose = require("mongoose");

const AppError = require("../utils/appError");

// VALIDATE OBJECT ID

function validateObjectId(req, res, next) {
    const id = req.params.id;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return next(
            new AppError(
                "Invalid MongoDB ObjectId",
                400
            )
        );
    }

    next();
}

// VALIDATE REQUEST BODY

function validateBody(req, res, next) {
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length === 0
    ) {
        return next(
            new AppError(
                "Request body cannot be empty",
                400
            )
        );
    }

    next();
}

module.exports = {
    validateObjectId,

    validateBody
};
