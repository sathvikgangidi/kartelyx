"use strict";

const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

const deriveKey = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keyLength = 64;
const dummyHash = "scrypt:" + "0".repeat(32) + ":" + "0".repeat(128);

async function hashPassword(password) {
    const salt = randomBytes(16).toString("hex");
    const key = await deriveKey(password, salt, keyLength, options);
    return `scrypt:${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
    const validHash = typeof storedHash === "string" &&
        /^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash);
    // Perform the same work even if an account or supported hash is absent.
    const [, salt, expected] = (validHash ? storedHash : dummyHash).split(":");
    const actual = await deriveKey(password, salt, keyLength, options);
    return timingSafeEqual(actual, Buffer.from(expected, "hex")) && validHash;
}

function meetsPasswordRequirements(password) {
    return typeof password === "string" &&
        password.length >= 8 && password.length <= 128 &&
        /[A-Z]/.test(password) && /[a-z]/.test(password) &&
        /[0-9]/.test(password) && /[^A-Za-z0-9\s]/.test(password);
}

module.exports = { hashPassword, verifyPassword, meetsPasswordRequirements };
