"use strict";

// ======================================
// MOBILE NAVIGATION
// ======================================

const menuToggle = document.getElementById(
    "siteMenuToggle"
);

const navLinks = document.getElementById(
    "siteNavLinks"
);


if (menuToggle && navLinks) {

    function closeMenu() {

        navLinks.classList.remove("open");

        menuToggle.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }


    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.classList.toggle("open", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });


    navLinks.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", closeMenu);

    });


    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeMenu();

        }

    });

}


// ======================================
// NEWSLETTER FORM
// ======================================

const newsletterForm = document.getElementById(
    "newsletterForm"
);

const newsletterMessage = document.getElementById(
    "newsletterMessage"
);


if (newsletterForm && newsletterMessage) {

    newsletterForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            newsletterMessage.textContent =
                "Email validated. Subscription storage is coming soon.";

            newsletterForm.reset();

        }
    );

}