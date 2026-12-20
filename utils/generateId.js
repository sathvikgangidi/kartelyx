"use strict";

const counters = new WeakMap();

function generateId(items) {
    if (!counters.has(items)) {
        const maxId = items.reduce(
            (max, item) => Math.max(max, item.id),
            0
        );

        counters.set(items, maxId);
    }

    const nextId = counters.get(items) + 1;

    counters.set(items, nextId);

    return nextId;
}

module.exports = generateId;
