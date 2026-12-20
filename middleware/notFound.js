"use strict";

const AppError = require("../utils/appError");

function notFound(req, res, next) {
    next(
        new AppError(
            "The requested resource was not found",

            404
        )
    );
}

module.exports = notFound;
