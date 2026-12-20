"use strict";

function logger(req, res, next) {
    const startTime = Date.now();
    const requestPath = req.path;

    res.on("finish", () => {
        const timestamp = new Date().toISOString();
        const duration = Date.now() - startTime;
        console.log(`[${timestamp}] ${req.method} ${requestPath} ${res.statusCode} ${duration}ms`);
    });

    next();
}

module.exports = logger;
