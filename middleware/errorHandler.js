"use strict";

const path = require("path");

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;

    let message = err.message || "Internal server error";

    let errors;

    // MONGOOSE VALIDATION ERROR

    if (err.name === "ValidationError") {
        statusCode = 400;

        message = "Database validation failed";

        errors = Object.values(err.errors).map(error => ({
            field: error.path,

            message: error.message
        }));
    }

    // INVALID OBJECT ID OR DATA TYPE

    if (err.name === "CastError") {
        statusCode = 400;

        message = `Invalid value for ${err.path}`;
    }

    // DUPLICATE DATABASE RECORD

    if (err.code === 11000) {
        statusCode = 409;

        const field = Object.keys(
            err.keyPattern || {}
        )[0] || "field";

        message = `Duplicate value for ${field}`;
    }

    // INVALID JSON REQUEST

    if (err.type === "entity.parse.failed") {
        statusCode = 400;

        message = "Invalid JSON request body";
    }

    // DATABASE CONNECTION ERROR

    if (
        err.name === "MongooseServerSelectionError" ||

        err.name === "MongoServerSelectionError"
    ) {
        statusCode = 503;

        message = "Database temporarily unavailable";
    }

    // SERVER ERROR

    if (statusCode >= 500) {
        console.error(err);

        if (statusCode !== 503) {
            message = "Internal server error";
        }
    }

    // API ERROR RESPONSE

    if (
        req.originalUrl === "/api" ||
        req.originalUrl.startsWith("/api/") ||
        req.originalUrl.startsWith("/api?")
    ) {
        const response = {
            success: false,

            message
        };

        if (errors) {
            response.errors = errors;
        }

        if (process.env.NODE_ENV === "development") {
            response.stack = err.stack;
        }

        return res.status(statusCode).json(response);
    }

    // WEBSITE ERROR RESPONSE

    if (statusCode === 404 || statusCode === 500) {
        return res.status(statusCode).sendFile(
            path.join(
                __dirname,

                "..",

                "errors",

                `${statusCode}.html`
            )
        );
    }

    return res.status(statusCode).send(message);
}

module.exports = errorHandler;
