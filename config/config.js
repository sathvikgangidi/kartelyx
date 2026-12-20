"use strict";

require("dotenv").config();

const port = Number(process.env.PORT || 3000);

if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
) {
    throw new Error("Invalid PORT configuration");
}

const config = {
    port: port,

    environment:
        process.env.NODE_ENV || "development",

    appName:
        process.env.APP_NAME || "Kartelyx",

    version:
        process.env.APP_VERSION || "1.0.0"
};

module.exports = config;
