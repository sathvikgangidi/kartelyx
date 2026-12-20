"use strict";

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker
            .register("/sw.js")

            .then(function(registration) {

                console.log(
                    "Service Worker Registered Successfully",
                    registration.scope
                );

            })

            .catch(function(error) {

                console.log(
                    "Service Worker Registration Failed",
                    error
                );

            });

    });

}