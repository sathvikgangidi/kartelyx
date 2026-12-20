"use strict";

const mongoose = require("mongoose");

// CONNECT TO MONGODB

async function connectDB() {
    try {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error(
                "MONGODB_URI is missing from .env"
            );
        }

        const connection = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000
        });

        console.log("================================");

        console.log("MongoDB Connected Successfully");

        console.log(
            "Host:",
            connection.connection.host
        );

        console.log(
            "Database:",
            connection.connection.name
        );

        console.log(
            "Port:",
            connection.connection.port
        );

        console.log("================================");

        return connection;
    } catch (error) {
        console.error(
            "MongoDB Connection Failed:",
            error.message
        );

        throw error;
    }
}

// DATABASE EVENTS

mongoose.connection.on("disconnected", function () {
    console.log("MongoDB disconnected");
});

mongoose.connection.on("reconnected", function () {
    console.log("MongoDB reconnected");
});

mongoose.connection.on("error", function (error) {
    console.error("MongoDB Error:", error.message);
});

// DISCONNECT DATABASE

async function disconnectDB() {
    await mongoose.disconnect();
}

// EXPORT FUNCTIONS

module.exports = {
    connectDB,

    disconnectDB
};
