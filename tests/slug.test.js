"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const slug = require("../utils/slug");

test("normalizes a product name", () => {
    assert.equal(slug(" Sony Headphones! "), "sony-headphones");
});
