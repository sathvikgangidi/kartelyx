"use strict";

require("dotenv").config();

const {
    connectDB,
    disconnectDB
} = require("../config/database");

const DatabaseTest = require("../models/dataBaseTest");

// TEST DATABASE

async function testDatabase() {
    try {
        await connectDB();

        // CREATE OR UPDATE TEST DOCUMENT

        const result = await DatabaseTest.findOneAndUpdate(
            {
                name: "Kartelyx"
            },

            {
                name: "Kartelyx",

                message: "MongoDB integration successful",

                status: "active"
            },

            {
                upsert: true,

                returnDocument: "after",

                runValidators: true
            }
        );

        console.log("Document Saved Successfully:");

        console.log(result);

        // READ DOCUMENTS

        const documents = await DatabaseTest.find();

        console.log("All Documents:");

        console.log(documents);

        // COUNT DOCUMENTS

        const total = await DatabaseTest.countDocuments();

        console.log("Total Documents:", total);
    } catch (error) {
        console.error("Database Test Failed:", error.message);

        process.exitCode = 1;
    } finally {
        await disconnectDB();
    }
}

testDatabase();
