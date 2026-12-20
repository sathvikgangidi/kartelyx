"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { Product, Session } = require("../models");

test("rejects negative price", async () => {
    const product = new Product({
        name: "Test", slug: "test", brand: "Test", category: "toys", price: -1
    });
    await assert.rejects(product.validate(), error => Boolean(error.errors.price));
});

test("requires a session expiry and unique token hash", () => {
    assert.ok(Session.schema.indexes().some(([fields, options]) =>
        fields.expiresAt === 1 && options.expireAfterSeconds === 0));
    assert.ok(Session.schema.indexes().some(([fields, options]) =>
        fields.tokenHash === 1 && options.unique === true));
});
