"use strict";

// Local development guard against repeated expensive password requests.
// A deployed multi-instance service needs a shared rate-limit store.
const windowMs = 10 * 60 * 1000;
const maxAttempts = 15;
const maxEntries = 5000;
const attempts = new Map();
let nextCleanup = 0;

function authRateLimit(req, res, next) {
    const now = Date.now();
    if (now >= nextCleanup || attempts.size >= maxEntries) {
        for (const [key, entry] of attempts) {
            if (entry.expiresAt <= now) attempts.delete(key);
        }
        nextCleanup = now + windowMs;
    }

    const key = req.ip;
    let entry = attempts.get(key);
    if (!entry || entry.expiresAt <= now) {
        if (!entry && attempts.size >= maxEntries) {
            return res.status(429).set("Retry-After", "60").send("Too many requests. Try again later.");
        }
        entry = { count: 0, expiresAt: now + windowMs };
        attempts.set(key, entry);
    }

    if (entry.count >= maxAttempts) {
        return res.status(429)
            .set("Retry-After", String(Math.ceil((entry.expiresAt - now) / 1000)))
            .send("Too many login or registration attempts. Try again later.");
    }
    entry.count += 1;
    next();
}

module.exports = authRateLimit;
