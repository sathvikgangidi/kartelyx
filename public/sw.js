"use strict";

const cacheName = "kartelyx-v1";

const filesToCache = [
    "/offline.html",
    "/manifest.json",
    "/css/style.css",
    "/css/home.css",
    "/css/components.css",
    "/css/blog-pages.css",
    "/css/auth.css",
    "/js/components.js",
    "/js/newsletter.js",
    "/js/auth.js",
    "/js/pwa.js",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
];

// Install Service Worker

self.addEventListener("install", function(event) {

    console.log("Service Worker Installed");

    event.waitUntil(
        caches.open(cacheName)
            .then(function(cache) {
                return cache.addAll(filesToCache);
            })
    );

});

// Activate Service Worker

self.addEventListener("activate", function(event) {

    console.log("Service Worker Activated");

    event.waitUntil(
        caches.keys()
            .then(function(cacheNames) {

                return Promise.all(
                    cacheNames.map(function(name) {

                        if (
                            name.startsWith("kartelyx-") &&
                            name !== cacheName
                        ) {
                            return caches.delete(name);
                        }

                    })
                );

            })
            .then(function() {
                return self.clients.claim();
            })
    );

});

// Fetch Resources

self.addEventListener("fetch", function(event) {

    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin ||
        url.pathname.startsWith("/api/")
    ) {
        return;
    }

    // Display offline page when disconnected

    if (request.mode === "navigate") {

        event.respondWith(
            fetch(request)
                .catch(function() {
                    return caches.match("/offline.html");
                })
        );

        return;
    }

    // Load cached static files

    if (filesToCache.includes(url.pathname)) {

        event.respondWith(
            caches.match(request)
                .then(function(response) {
                    return response || fetch(request);
                })
        );

    }

});