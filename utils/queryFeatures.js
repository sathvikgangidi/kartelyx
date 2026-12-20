"use strict";

const AppError = require("./appError");

// PAGINATION

function getPagination(query) {
    const page = Number(query.page ?? 1);

    const limit = Number(query.limit ?? 10);

    if (
        !Number.isSafeInteger(page) ||
        !Number.isSafeInteger(limit) ||
        page < 1 ||
        page > 10000 ||
        limit < 1 ||
        limit > 100
    ) {
        throw new AppError(
            "Invalid pagination parameters",
            400
        );
    }

    return {
        page,

        limit,

        skip: (page - 1) * limit
    };
}

// ESCAPE REGULAR EXPRESSIONS

function escapeRegex(value) {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );
}

// SEARCH FILTER

function getSearchFilter(keyword, fields) {
    if (keyword === undefined) {
        return {};
    }

    if (typeof keyword !== "string") {
        throw new AppError(
            "Invalid search keyword",
            400
        );
    }

    const search = keyword.trim();

    if (!search) {
        return {};
    }

    if (search.length > 100) {
        throw new AppError(
            "Search keyword is too long",
            400
        );
    }

    const regex = new RegExp(
        escapeRegex(search),
        "i"
    );

    return {
        $or: fields.map(field => ({
            [field]: regex
        }))
    };
}

// SORTING

function getSort(value, allowedSorts, defaultSort) {
    if (value === undefined) {
        return defaultSort;
    }

    if (
        typeof value !== "string" ||
        !Object.hasOwn(allowedSorts, value)
    ) {
        throw new AppError(
            "Invalid sorting option",
            400
        );
    }

    return allowedSorts[value];
}

// PAGINATION RESPONSE

function paginationInfo(total, page, limit) {
    const totalPages = Math.ceil(total / limit);

    return {
        total,

        page,

        limit,

        totalPages,

        hasNextPage: page < totalPages,

        hasPreviousPage: page > 1
    };
}

module.exports = {
    getPagination,

    getSearchFilter,

    getSort,

    paginationInfo
};
