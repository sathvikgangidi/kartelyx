"use strict";

const { createHash, randomBytes, timingSafeEqual } = require("node:crypto");
const Session = require("../models/session");
const User = require("../models/user");
const config = require("../config/config");

const secure = config.environment === "production";
const prefix = secure ? "__Host-" : "";
const sessionCookie = prefix + "kartelyx_session";
const csrfCookie = prefix + "kartelyx_csrf";
const cookieOptions = { httpOnly: true, sameSite: "lax", secure, path: "/" };
const sessionDuration = 12 * 60 * 60 * 1000;
const rememberDuration = 30 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[a-f0-9]{64}$/;

function newToken() {
    return randomBytes(32).toString("hex");
}

function hash(value) {
    return createHash("sha256").update(value).digest("hex");
}

// Only accept our fixed-format tokens, never arbitrary cookie input.
function readToken(req, name) {
    const matches = (req.headers.cookie || "").split(";")
        .map(part => part.trim())
        .filter(part => part.startsWith(name + "="));
    if (matches.length !== 1) return null;
    const value = matches[0].slice(name.length + 1);
    return tokenPattern.test(value) ? value : null;
}

function clearCookies(res) {
    res.clearCookie(sessionCookie, cookieOptions);
    res.clearCookie(csrfCookie, cookieOptions);
}

async function loadSession(req, res, next) {
    req.user = null;
    req.sessionHash = null;
    res.locals.csrfToken = null;
    res.vary("Cookie");

    const token = readToken(req, sessionCookie);
    if (!token) return next();

    const tokenHash = hash(token);
    const session = await Session.findOne({
        tokenHash,
        expiresAt: { $gt: new Date() }
    }).lean();

    if (session) {
        const user = await User.findById(session.user);
        if (user && user.isActive) {
            req.user = user;
            req.sessionHash = tokenHash;
            // Derive the form token from the session without exposing its secret.
            res.locals.csrfToken = hash("csrf:" + token);
            res.set("Cache-Control", "no-store");
            return next();
        }
        await Session.deleteOne({ tokenHash });
    }

    res.clearCookie(sessionCookie, cookieOptions);
    next();
}

function prepareAuthForm(req, res, next) {
    res.set("Cache-Control", "no-store");
    if (!req.user) {
        let token = readToken(req, csrfCookie);
        if (!token && req.method === "GET") {
            token = newToken();
            res.cookie(csrfCookie, token, cookieOptions);
        }
        res.locals.csrfToken = token;
    }
    next();
}

function verifyCsrf(req, res, next) {
    const expected = res.locals.csrfToken;
    const supplied = req.body?._csrf;
    if (!expected || typeof supplied !== "string" ||
        !tokenPattern.test(supplied) ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))) {
        return res.status(403).send("Invalid or expired form. Reload the page and try again.");
    }
    next();
}

async function createSession(req, res, user, rememberMe = false) {
    if (req.sessionHash) await Session.deleteOne({ tokenHash: req.sessionHash });
    const token = newToken();
    const duration = rememberMe ? rememberDuration : sessionDuration;
    await Session.create({
        tokenHash: hash(token),
        user: user._id,
        expiresAt: new Date(Date.now() + duration)
    });
    res.clearCookie(csrfCookie, cookieOptions);
    res.cookie(sessionCookie, token, {
        ...cookieOptions,
        ...(rememberMe ? { maxAge: duration } : {})
    });
}

async function destroySession(req, res) {
    if (req.sessionHash) await Session.deleteOne({ tokenHash: req.sessionHash });
    clearCookies(res);
}

module.exports = {
    loadSession, prepareAuthForm, verifyCsrf, createSession, destroySession
};
