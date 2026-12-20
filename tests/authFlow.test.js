"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");
const User = require("../models/user");
const Session = require("../models/session");

// Uses the real Express app, templates, password hashing and cookie handling.
// Model operations are mocked so npm test does not require a running MongoDB.
test("registration, login, navbar, session expiry and sign-out", async t => {
    const users = new Map();
    const sessions = new Map();

    t.mock.method(User, "create", async data => {
        if (users.has(data.email)) throw Object.assign(new Error("Duplicate"), { code: 11000 });
        const user = new User(data);
        await user.validate();
        user.createdAt = new Date();
        users.set(user.email, user);
        return user;
    });
    t.mock.method(User, "findOne", ({ email }) => ({
        select: async () => users.get(email) || null
    }));
    t.mock.method(User, "findById", async id =>
        [...users.values()].find(user => String(user._id) === String(id)) || null);
    t.mock.method(User, "updateOne", async () => ({ acknowledged: true }));

    t.mock.method(Session, "create", async data => {
        const record = new Session(data);
        await record.validate();
        sessions.set(record.tokenHash, record);
        return record;
    });
    t.mock.method(Session, "findOne", ({ tokenHash, expiresAt }) => ({
        lean: async () => {
            const record = sessions.get(tokenHash);
            return record && record.expiresAt > expiresAt.$gt ? record : null;
        }
    }));
    t.mock.method(Session, "deleteOne", async ({ tokenHash }) => {
        sessions.delete(tokenHash);
        return { acknowledged: true };
    });

    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = "http://127.0.0.1:" + server.address().port;
    const cookies = new Map();
    const cookieHeader = () => [...cookies].map(([key, value]) => key + "=" + value).join("; ");

    async function request(path, { form, cookie, method } = {}) {
        const headers = { cookie: cookie ?? cookieHeader() };
        if (form) headers["content-type"] = "application/x-www-form-urlencoded";
        const response = await fetch(base + path, {
            method: method || (form ? "POST" : "GET"),
            redirect: "manual",
            headers,
            body: form && new URLSearchParams(form)
        });
        for (const entry of response.headers.getSetCookie()) {
            const [pair] = entry.split(";");
            const [name, value] = pair.split("=");
            if (value) cookies.set(name, value);
            else cookies.delete(name);
        }
        return { response, html: await response.text() };
    }

    const csrf = html => {
        const match = html.match(/name="_csrf" value="([a-f0-9]{64})"/);
        assert.ok(match, "CSRF input missing");
        return match[1];
    };
    const status = result => result.response.status;
    const password = "StrongPassword!9";

    await t.test("guest cannot access profile; public pages remain available", async () => {
        assert.equal(status(await request("/")), 200);
        assert.equal(status(await request("/blog/")), 200);
        const profile = await request("/auth/profile");
        assert.equal(status(profile), 302);
        assert.equal(profile.response.headers.get("location"), "/auth/login");
    });

    await t.test("valid registration creates a real user with a hash", async () => {
        const page = await request("/auth/register");
        const form = {
            _csrf: csrf(page.html),
            fullName: "Kartelyx Tester",
            email: "test@example.com",
            password,
            confirmPassword: password,
            terms: "on",
            role: "admin" // must be ignored
        };
        assert.equal(status(await request("/auth/register", { form: { ...form, _csrf: "" } })), 403);
        assert.equal(status(await request("/auth/register", { form: { ...form, confirmPassword: "bad" } })), 400);
        const result = await request("/auth/register", { form });
        assert.equal(status(result), 303);
        assert.equal(result.response.headers.get("location"), "/auth/login?registered=1");
        assert.notEqual(users.get(form.email).passwordHash, password);
        assert.equal(users.get(form.email).role, "customer");
        assert.equal(status(await request("/auth/register", { form })), 409);
    });

    await t.test("login makes a MongoDB session and shows the authenticated profile", async () => {
        const page = await request("/auth/login");
        const form = { _csrf: csrf(page.html), email: "test@example.com", password };
        assert.equal(status(await request("/auth/login", { form: { ...form, password: "Wrong!" } })), 401);

        const result = await request("/auth/login", { form });
        assert.equal(status(result), 303);
        assert.equal(result.response.headers.get("location"), "/auth/profile");
        assert.match(result.response.headers.getSetCookie().join("; "), /HttpOnly/i);
        assert.match(result.response.headers.getSetCookie().join("; "), /SameSite=Lax/i);
        assert.equal(sessions.size, 1);
        const profile = await request("/auth/profile");
        assert.equal(status(profile), 200);
        assert.equal(profile.response.headers.get("cache-control"), "no-store");
        assert.match(profile.html, /Kartelyx Tester/);
        assert.match(profile.html, /Sign Out/);
        assert.doesNotMatch(profile.html, /passwordHash|Demo Account/);

        for (const path of ["/", "/blog/"]) {
            const page = await request(path);
            assert.match(page.html, /My Profile/);
            assert.match(page.html, /Sign Out/);
            assert.doesNotMatch(page.html, /href="\/auth\/register"/);
        }
    });

    await t.test("sign-out rejects forged forms and invalidates the old session", async () => {
        const profile = await request("/auth/profile");
        const oldCookie = cookieHeader();
        assert.equal(status(await request("/auth/logout")), 404);
        assert.equal(status(await request("/auth/logout", { form: { _csrf: "a".repeat(64) } })), 403);
        assert.equal(sessions.size, 1);

        const result = await request("/auth/logout", { form: { _csrf: csrf(profile.html) } });
        assert.equal(status(result), 303);
        assert.equal(result.response.headers.get("location"), "/auth/login?signedOut=1");
        assert.equal(sessions.size, 0);
        const signedOut = await request("/auth/login?signedOut=1");
        assert.match(signedOut.html, /You have been signed out/);
        assert.doesNotMatch(signedOut.html, /Sign Out<\/button>/);

        assert.equal(status(await request("/auth/profile")), 302);
        assert.equal(status(await request("/auth/profile", { cookie: oldCookie })), 302);
    });

    await t.test("remember me persists a cookie but expired sessions cannot access the profile", async () => {
        const page = await request("/auth/login");
        const result = await request("/auth/login", {
            form: { _csrf: csrf(page.html), email: "test@example.com", password, rememberMe: "on" }
        });
        assert.equal(status(result), 303);
        assert.match(result.response.headers.getSetCookie().join("; "), /Max-Age=2592000/i);
        for (const session of sessions.values()) session.expiresAt = new Date(0);
        assert.equal(status(await request("/auth/profile")), 302);
    });
});
