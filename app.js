"use strict";

const express = require("express");
const path = require("node:path");
const config = require("./config/config");

const logger = require("./middleware/logger");
const viewLocals = require("./middleware/viewLocals");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const { loadSession } = require("./services/sessionService");

const systemRoutes = require("./routes/systemRoutes");
const pageRoutes = require("./routes/pageRoutes");
const blogPageRoutes = require("./routes/blogPageRoutes");
const authPageRoutes = require("./routes/authPageRoutes");
const productRoutes = require("./routes/productRoutes");
const blogRoutes = require("./routes/blogRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();

// Template engines
app.disable("x-powered-by");
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));
app.engine("pug", require("pug").__express);

// Request logging and static assets (no session query for CSS or images)
app.use(logger);
app.use(express.static(path.join(__dirname, "public")));
app.use("/blog", express.static(path.join(__dirname, "blog"), { index: false }));
app.get("/errors/error.css", (req, res) =>
    res.sendFile(path.join(__dirname, "errors", "error.css")));

// Request parsing, user sessions and shared template data
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(loadSession);
app.use(viewLocals);

// API and website routes
app.use(systemRoutes);
app.use("/auth", authPageRoutes);
app.use("/blog", blogPageRoutes);
app.use("/api/products", productRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/", pageRoutes);

// Error handlers must remain last.
app.use(notFound);
app.use(errorHandler);

module.exports = app;

// Preserve node app.js compatibility while allowing tests to import the app.
if (require.main === module) {
    require("./server").startServer(app, config);
}
