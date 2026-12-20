"use strict";

const router = require("express").Router();
const mongoose = require("mongoose");
const config = require("../config/config");
const AppError = require("../utils/appError");

router.get("/api", (req, res) => {
    res.json({
        success: true,
        application: config.appName,
        description: "Intelligent Product Discovery Platform",
        version: config.version,
        endpoints: {
            products: "/api/products",
            blogs: "/api/blogs",
            categories: "/api/categories",
            health: "/api/health",
            database: "/api/health/database"
        }
    });
});

router.get("/api/health", (req, res) => {
    res.json({
        success: true,
        application: config.appName,
        status: "healthy",
        environment: config.environment,
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

router.get("/api/health/database", async (req, res) => {
    const connection = mongoose.connection;
    if (connection.readyState !== 1) {
        return res.status(503).json({
            success: false, message: "Database is unavailable", status: "disconnected"
        });
    }

    try {
        await connection.db.command({ ping: 1 });
        return res.json({
            success: true,
            message: "Database is healthy",
            database: connection.name,
            host: connection.host,
            port: connection.port,
            status: "connected",
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error("Database Health Error:", error.message);
        return res.status(503).json({
            success: false, message: "Database health check failed", status: "unavailable"
        });
    }
});

// These diagnostic endpoints remain available only in development.
if (config.environment === "development") {
    router.post("/api/test", (req, res) => res.json({
        success: true, message: "Data received successfully", data: req.body
    }));
    router.get("/api/test-bad-request", (req, res, next) =>
        next(new AppError("Invalid test request", 400)));
    router.get("/api/test-error", (req, res, next) =>
        next(new AppError("Testing server error", 500)));
    router.get("/test-error", (req, res, next) =>
        next(new AppError("Testing server error page", 500)));
}

module.exports = router;
