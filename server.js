"use strict";

const { connectDB, disconnectDB } = require("./config/database");
const { User, Session } = require("./models");

async function startServer(app, config) {
    let server;
    let shuttingDown = false;

    async function shutdown(exitCode = 0) {
        if (shuttingDown) return;
        shuttingDown = true;
        const timeout = setTimeout(() => {
            console.error("Shutdown timeout exceeded");
            process.exit(1);
        }, 10000);
        timeout.unref();

        try {
            if (server?.listening) {
                await new Promise((resolve, reject) => {
                    server.close(error => error ? reject(error) : resolve());
                });
            }
            await disconnectDB();
            clearTimeout(timeout);
            console.log("Kartelyx stopped successfully");
            process.exit(exitCode);
        } catch (error) {
            console.error("Shutdown Error:", error.message);
            process.exit(1);
        }
    }

    try {
        await connectDB();
        // Ensure unique account and session indexes exist before accepting logins.
        await Promise.all([User.init(), Session.init()]);
        server = app.listen(config.port, () => {
            const base = `http://localhost:${config.port}`;
            console.log(`Kartelyx started (${config.environment})`);
            console.log(`Website: ${base}\nBlog: ${base}/blog/\nLogin: ${base}/auth/login\nAPI: ${base}/api`);
        });
        server.on("error", error => {
            console.error("Server Error:", error.message);
            void shutdown(1);
        });
        process.once("SIGINT", () => void shutdown());
        process.once("SIGTERM", () => void shutdown());
    } catch (error) {
        console.error("Application Startup Failed:", error.message);
        await shutdown(1);
    }
}

module.exports = { startServer };
