"use strict";

const blogs = require("../data/blogs");
const products = require("../data/products");

// This sample data is static, so compute derived lists once at startup.
const categories = [...new Set(products.map(product => product.category))];
const latestBlogs = blogs.filter(blog => !blog.featured)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);
const featuredProducts = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

exports.getHomePage = (req, res) => {
    res.render("home", {
        title: "Home | Kartelyx",
        totalProducts: products.length,
        totalBlogs: blogs.length,
        totalCategories: categories.length,
        categories,
        latestBlogs,
        featuredProducts
    });
};
