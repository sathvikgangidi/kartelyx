"use strict";

function pickFields(body, allowedFields) {
    const result = {};

    for (const field of allowedFields) {
        if (Object.hasOwn(body || {}, field)) {
            result[field] = body[field];
        }
    }

    return result;
}

module.exports = pickFields;
