"use strict";

const blogs = require("../data/blogs");
const articleContents = require("../data/articleContents");
const AppError = require("../utils/appError");

const categories = [
    { name: "Technology", slug: "technology" },
    { name: "Comparisons", slug: "comparisons" },
    { name: "Buying Guides", slug: "buying-guides" },
    { name: "Product Reviews", slug: "reviews" },
    { name: "Shopping Tips", slug: "shopping-tips" }
];

// Pre-sort the static articles and index them by slug once.
const sortedBlogs = [...blogs].sort((a, b) => new Date(b.date) - new Date(a.date));
const articleBySlug = new Map(blogs.map(blog => [blog.slug, blog]));
const categoryBySlug = new Map(categories.map(category => [category.slug, category]));
const featuredBlogs = sortedBlogs.filter(blog => blog.featured);
const latestBlogs = sortedBlogs.filter(blog => !blog.featured);

function getCategoryName(slug) {
    return categoryBySlug.get(slug)?.name || slug;
}

function formatDate(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "Date unavailable";

    return value.toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric", timeZone: "UTC"
    });
}

function getCommonData() {
    return { categories, getCategoryName, formatDate };
}

exports.getBlogPage = (req, res) => {
    res.render("blog/index", {
        ...getCommonData(),
        title: "Blog | Kartelyx",
        featuredBlogs,
        latestBlogs,
        totalBlogs: blogs.length
    });
};

exports.getArticlePage = (req, res, next) => {
    const slug = req.params.slug;
    const blog = articleBySlug.get(slug);
    if (!blog) return next(new AppError("Blog article not found", 404));

    const sections = Object.hasOwn(articleContents, slug) ? articleContents[slug] : [];
    const relatedBlogs = sortedBlogs
        .filter(item => item.slug !== slug && item.category === blog.category)
        .slice(0, 3);

    res.render("blog/article", {
        ...getCommonData(),
        title: blog.title + " | Kartelyx",
        blog,
        sections,
        relatedBlogs
    });
};

exports.getCategoryPage = (req, res, next) => {
    const category = categoryBySlug.get(req.params.category);
    if (!category) return next(new AppError("Category not found", 404));

    res.render("blog/category", {
        ...getCommonData(),
        title: category.name + " | Kartelyx",
        selectedCategory: category,
        results: sortedBlogs.filter(blog => blog.category === category.slug)
    });
};

exports.getSearchPage = (req, res) => {
    const keyword = String(req.query.q || "").trim();
    const searchText = keyword.toLowerCase();
    const results = sortedBlogs.filter(blog => [
        blog.title, blog.description, blog.category, getCategoryName(blog.category)
    ].some(value => value.toLowerCase().includes(searchText)));

    res.render("blog/search", {
        ...getCommonData(),
        title: "Search Results | Kartelyx",
        keyword,
        results
    });
};
