"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { admin } = require("../middleware/auth");
const { hashPassword, verifyPassword } = require("../services/passwordService");

test("blocks anonymous admin requests", () => {
    const res = {
        status(code) { this.code = code; return this; },
        json(body) { this.body = body; }
    };
    admin({}, res, () => assert.fail("Anonymous request reached admin handler"));
    assert.equal(res.code, 401);
});

test("password storage uses unique salts and rejects incorrect passwords", async () => {
    const password = "Example!123";
    const first = await hashPassword(password);
    const second = await hashPassword(password);
    assert.notEqual(first, second);
    assert.ok(!first.includes(password));
    assert.equal(await verifyPassword(password, first), true);
    assert.equal(await verifyPassword("WrongPassword!1", first), false);
    assert.equal(await verifyPassword(password, undefined), false);
});

test("limits repeated authentication attempts", () => {
    const limiter = require("../middleware/authRateLimit");
    const req = { ip: "192.0.2.10" };
    let nextCount = 0;
    const res = {
        status(code) { this.code = code; return this; },
        set(name, value) { this[name] = value; return this; },
        send(message) { this.message = message; }
    };
    for (let i = 0; i < 16; i++) limiter(req, res, () => nextCount++);
    assert.equal(nextCount, 15);
    assert.equal(res.code, 429);
    assert.ok(Number(res["Retry-After"]) > 0);
});
