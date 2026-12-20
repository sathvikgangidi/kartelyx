"use strict";

// 1. IMPORT MODELS

const Product = require("./product");
const Blog = require("./blog");
const User = require("./user");
const Session = require("./session");
const Category = require("./Category");
const Comment = require("./Comment");
const Subscriber = require("./Subscriber");

// 2. EXPORT MODELS

module.exports = {
    Product,
    Blog,
    User,
    Session,
    Category,
    Comment,
    Subscriber
};
