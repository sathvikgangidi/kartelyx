"use strict";

function requireUserPage(req, res, next) {
    return req.user ? next() : res.redirect("/auth/login");
}

function user(req, res, next) {
    return req.user ? next() : res.status(401).json({
        success: false, message: "Login required"
    });
}

function admin(req, res, next) {
    return req.user?.role === "admin" ? next() :
        res.status(req.user ? 403 : 401).json({
            success: false, message: "Admin login required"
        });
}

module.exports = { requireUserPage, user, admin };
