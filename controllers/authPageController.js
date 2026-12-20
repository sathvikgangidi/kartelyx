"use strict";

const User = require("../models/user");
const { hashPassword, verifyPassword, meetsPasswordRequirements } =
    require("../services/passwordService");
const { createSession, destroySession } = require("../services/sessionService");

const pageTitles = {
    login: "Login | Kartelyx",
    register: "Create Account | Kartelyx",
    "forgot-password": "Forgot Password | Kartelyx"
};

function renderAuth(res, page, { status = 200, message = "", messageType = "error" } = {}) {
    return res.status(status).render(`auth/${page}.pug`, {
        title: pageTitles[page], message, messageType
    });
}

function getLoginPage(req, res) {
    if (req.user) return res.redirect("/auth/profile");
    const message = req.query.signedOut === "1" ? "You have been signed out." :
        req.query.registered === "1" ? "Account created. Please sign in." : "";
    return renderAuth(res, "login", { message, messageType: "success" });
}

function getRegisterPage(req, res) {
    if (req.user) return res.redirect("/auth/profile");
    return renderAuth(res, "register");
}

function getForgotPasswordPage(req, res) {
    return renderAuth(res, "forgot-password");
}

function validEmail(value) {
    return typeof value === "string" && value.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function register(req, res) {
    if (req.user) return res.redirect(303, "/auth/profile");
    const { fullName, email, password, confirmPassword, terms } = req.body || {};
    if (typeof fullName !== "string" || fullName.trim().length < 2 ||
        fullName.trim().length > 100 || !validEmail(email) ||
        !meetsPasswordRequirements(password) || password !== confirmPassword ||
        terms !== "on") {
        return renderAuth(res, "register", {
            status: 400, message: "Check your name, email, password and account agreement."
        });
    }

    try {
        await User.create({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            passwordHash: await hashPassword(password)
        });
    } catch (error) {
        if (error.code !== 11000) throw error;
        return renderAuth(res, "register", {
            status: 409, message: "Unable to create this account. Try signing in instead."
        });
    }

    return res.redirect(303, "/auth/login?registered=1");
}

async function login(req, res) {
    if (req.user) return res.redirect(303, "/auth/profile");
    const { email, password, rememberMe } = req.body || {};
    if (!validEmail(email) || typeof password !== "string" ||
        password.length === 0 || password.length > 128) {
        return renderAuth(res, "login", {
            status: 400, message: "Enter a valid email address and password."
        });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
        .select("+passwordHash");
    const validPassword = await verifyPassword(password, user?.passwordHash);
    if (!user || !user.isActive || !validPassword) {
        return renderAuth(res, "login", {
            status: 401, message: "Incorrect email or password."
        });
    }

    await User.updateOne({ _id: user._id }, { $set: { lastLogin: new Date() } });
    await createSession(req, res, user, rememberMe === "on");
    return res.redirect(303, "/auth/profile");
}

function getProfilePage(req, res) {
    const user = req.user;
    return res.render("account/profile.pug", {
        title: "My Profile | Kartelyx",
        user: {
            fullName: user.fullName,
            initials: user.initials,
            email: user.email,
            role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
            joinedDate: user.createdAt.toLocaleDateString("en-US", {
                month: "long", year: "numeric", timeZone: "UTC"
            }),
            savedProducts: user.savedProducts.length,
            savedArticles: user.savedArticles.length
        }
    });
}

async function logout(req, res) {
    await destroySession(req, res);
    return res.redirect(303, "/auth/login?signedOut=1");
}

function forgotPassword(req, res) {
    return renderAuth(res, "forgot-password", {
        status: 501, message: "Password reset is not available yet. No reset email has been sent."
    });
}

module.exports = {
    getLoginPage, getRegisterPage, getForgotPasswordPage, getProfilePage,
    register, login, logout, forgotPassword
};
