"use strict";

const config = require("../config/config");

const publicNavigation = [
    { name: "Home", url: "/" },
    { name: "Products", url: "/#products" },
    { name: "Categories", url: "/#categories" },
    { name: "Blog", url: "/blog/" }
];
const guestNavigation = [
    { name: "Login", url: "/auth/login" },
    { name: "Register", url: "/auth/register" }
];
const accountNavigation = [{ name: "My Profile", url: "/auth/profile" }];

function viewLocals(req, res, next) {
    Object.assign(res.locals, {
        appName: config.appName,
        tagline: "Discover. Analyze. Compare. Decide.",
        platformDescription: "Intelligent Product Discovery Platform",
        description: "Intelligent Product Discovery Platform",
        year: new Date().getFullYear(),
        currentPath: req.path,
        isSignedIn: Boolean(req.user),
        navigation: [
            ...publicNavigation,
            ...(req.user ? accountNavigation : guestNavigation)
        ]
    });
    next();
}

module.exports = viewLocals;
