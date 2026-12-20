"use strict";

const serverless = require("serverless-http");
const express = require("express");
const app = require("../../app");
const { connectDB } = require("../../config/database");
const { User, Session } = require("../../models");

const wrapper = express();

// Keep product, blog and category APIs read-only for the demo.
wrapper.use("/api", (req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return res.status(403).json({
            message: "API modifications are disabled"
        });
    }

    next();
});

wrapper.use(app);

const handler = serverless(wrapper);

let databaseReady;

exports.handler = async (event, context) => {
    context.callbackWaitsForEmptyEventLoop = false;

    try {
        if (!databaseReady) {
            databaseReady = connectDB().then(() =>
                Promise.all([User.init(), Session.init()])
            );
        }

        await databaseReady;
    } catch (error) {
        databaseReady = undefined;

        return {
            statusCode: 503,
            body: "Database connection failed"
        };
    }

    return handler(event, context);
};