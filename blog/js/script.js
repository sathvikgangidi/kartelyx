"use strict";

// ======================================
// 1. DOM ELEMENTS
// ======================================

const searchForm = document.getElementById("searchForm");

const searchInput = document.getElementById("searchInput");

const categoryButtons = document.querySelectorAll(".category-btn");

const blogGrid = document.getElementById("blogGrid");

const featuredContainer = document.getElementById("featuredContainer");

const articleCount = document.getElementById("articleCount");

const loadingIndicator = document.getElementById("loadingIndicator");

const noResults = document.getElementById("noResults");

const errorMessage = document.getElementById("errorMessage");

const clearFilters = document.getElementById("clearFilters");

const resetFilters = document.getElementById("resetFilters");

const retryButton = document.getElementById("retryButton");


// ======================================
// 2. APPLICATION STATE
// ======================================

const API_URL = "/api/blogs";

let selectedCategory = "all";

let searchTimer;

let activeRequest;


// ======================================
// 3. CATEGORY LABELS
// ======================================

const categoryLabels = {

    "technology": "Technology",

    "comparisons": "Comparisons",

    "buying-guides": "Buying Guides",

    "reviews": "Product Reviews",

    "shopping-tips": "Shopping Tips"

};


// ======================================
// 4. FORMAT DATE
// ======================================

function formatDate(date) {

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {

        return "Date unavailable";

    }

    return value.toLocaleDateString("en-US", {

        year: "numeric",

        month: "long",

        day: "numeric",

        timeZone: "UTC"

    });

}


// ======================================
// 5. CREATE HTML ELEMENT
// ======================================

function createElement(tag, className, content) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (content !== undefined) {

        element.textContent = content;

    }

    return element;

}


// ======================================
// 6. ARTICLE LINK
// ======================================

function getArticleLink(blog) {

    return "articles/article.html?slug=" +
        encodeURIComponent(blog.slug);

}


// ======================================
// 7. CREATE ARTICLE IMAGE
// ======================================

function createBlogImage(blog) {

    const image = document.createElement("img");

    image.src = blog.image || "/blog/images/featured.jpg";

    image.alt = blog.title;

    image.loading = "lazy";

    image.addEventListener("error", function () {

        image.src = "/blog/images/featured.jpg";

    }, { once: true });

    return image;

}


// ======================================
// 8. CREATE BLOG CARD
// ======================================

function createBlogCard(blog) {

    const card = createElement("article", "blog-card");

    card.dataset.category = blog.category;

    const image = createBlogImage(blog);

    const content = createElement("div", "blog-content");

    const category = createElement(

        "span",

        "article-category",

        categoryLabels[blog.category] || blog.category

    );

    const title = createElement("h3", "", blog.title);

    const description = createElement(

        "p",

        "",

        blog.description

    );

    const date = createElement(

        "span",

        "blog-date",

        formatDate(blog.date)

    );

    const link = createElement(

        "a",

        "read-more",

        "Read More →"

    );

    link.href = getArticleLink(blog);

    content.append(

        category,

        title,

        description,

        date,

        link

    );

    card.append(image, content);

    return card;

}


// ======================================
// 9. DISPLAY BLOG ARTICLES
// ======================================

function displayBlogs(blogs) {

    blogGrid.replaceChildren();

    blogs.forEach(function (blog) {

        const card = createBlogCard(blog);

        blogGrid.appendChild(card);

    });

}


// ======================================
// 10. FETCH BLOGS FROM BACKEND
// ======================================

async function fetchBlogs() {

    if (activeRequest) {

        activeRequest.abort();

    }

    const controller = new AbortController();

    activeRequest = controller;

    try {

        loadingIndicator.hidden = false;

        noResults.hidden = true;

        errorMessage.hidden = true;

        blogGrid.replaceChildren();

        articleCount.textContent = "Loading articles...";


        const params = new URLSearchParams({

            q: searchInput.value.trim(),

            category: selectedCategory

        });


        const response = await fetch(

            `${API_URL}?${params.toString()}`,

            {
                signal: controller.signal,
                cache: "no-store"
            }

        );


        if (!response.ok) {

            throw new Error(

                `HTTP Error: ${response.status}`

            );

        }


        const result = await response.json();


        if (!result.success || !Array.isArray(result.data)) {

            throw new Error("Invalid API response");

        }


        if (activeRequest !== controller) {

            return;

        }


        const latestBlogs = result.data.filter(function (blog) {

            return !blog.featured;

        });


        displayBlogs(latestBlogs);


        articleCount.textContent =

            `Showing ${latestBlogs.length} articles`;


        noResults.hidden = latestBlogs.length !== 0;

    } catch (error) {

        if (

            error.name === "AbortError" ||

            activeRequest !== controller

        ) {

            return;

        }

        console.error("Error fetching blogs:", error);

        articleCount.textContent = "Unable to load articles";

        errorMessage.hidden = false;

    } finally {

        if (activeRequest === controller) {

            loadingIndicator.hidden = true;

        }

    }

}


// ======================================
// 11. FETCH FEATURED ARTICLE
// ======================================

async function fetchFeaturedBlog() {

    try {

        const response = await fetch(

            `${API_URL}/featured`,

            { cache: "no-store" }

        );

        if (!response.ok) {

            throw new Error("Unable to load featured article");

        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {

            throw new Error("Invalid featured response");

        }

        featuredContainer.replaceChildren();

        if (result.data.length === 0) {

            featuredContainer.textContent =

                "No featured articles available.";

            return;

        }

        result.data.forEach(function (blog) {

            displayFeaturedBlog(blog);

        });

    } catch (error) {

        console.error(error);

        featuredContainer.textContent =

            "Featured article is currently unavailable.";

    }

}


// ======================================
// 12. DISPLAY FEATURED ARTICLE
// ======================================

function displayFeaturedBlog(blog) {

    const card = createElement(

        "article",

        "featured-card"

    );

    const imageContainer = createElement(

        "div",

        "featured-image"

    );

    imageContainer.appendChild(createBlogImage(blog));


    const content = createElement(

        "div",

        "featured-content"

    );


    const meta = createElement("div", "article-meta");

    const category = createElement(

        "span",

        "article-category",

        categoryLabels[blog.category] || blog.category

    );

    const readingTime = createElement(

        "span",

        "reading-time",

        `${blog.readingTime} min read`

    );

    meta.append(category, readingTime);


    const title = createElement("h2", "", blog.title);


    const description = createElement(

        "p",

        "article-description",

        blog.description

    );


    const authorInfo = createElement("div", "author-info");

    const avatar = createElement("div", "author-avatar", "KX");

    const authorDetails = createElement("div");

    authorDetails.append(

        createElement("h4", "", blog.author),

        createElement("p", "", formatDate(blog.date))

    );

    authorInfo.append(avatar, authorDetails);


    const link = createElement(

        "a",

        "read-btn",

        "Read Article →"

    );

    link.href = getArticleLink(blog);


    content.append(

        meta,

        title,

        description,

        authorInfo,

        link

    );


    card.append(imageContainer, content);

    featuredContainer.appendChild(card);

}


// ======================================
// 13. SEARCH FORM
// ======================================

searchForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearTimeout(searchTimer);

    fetchBlogs();

});


// ======================================
// 14. LIVE SEARCH WITH DEBOUNCE
// ======================================

searchInput.addEventListener("input", function () {

    clearTimeout(searchTimer);

    searchTimer = setTimeout(function () {

        fetchBlogs();

    }, 400);

});


// ======================================
// 15. CATEGORY FILTER
// ======================================

categoryButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        clearTimeout(searchTimer);

        categoryButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        fetchBlogs();

    });

});


// ======================================
// 16. RESET FILTERS
// ======================================

function resetAllFilters() {

    clearTimeout(searchTimer);

    searchInput.value = "";

    selectedCategory = "all";

    categoryButtons.forEach(function (button) {

        button.classList.toggle(

            "active",

            button.dataset.category === "all"

        );

    });

    fetchBlogs();

}

clearFilters.addEventListener("click", resetAllFilters);

resetFilters.addEventListener("click", resetAllFilters);


// ======================================
// 17. RETRY BUTTON
// ======================================

retryButton.addEventListener("click", function () {

    fetchBlogs();

    fetchFeaturedBlog();

});


// ======================================
// 18. NEWSLETTER
// ======================================

const newsletterForm = document.getElementById("newsletterForm");

const newsletterEmail = document.getElementById("newsletterEmail");

const newsletterMessage = document.getElementById("newsletterMessage");


newsletterForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = newsletterEmail.value.trim();

    if (email !== "") {

        newsletterMessage.textContent =

            "Thank you! Your email has been validated.";

        newsletterForm.reset();

    }

});


// ======================================
// 19. MOBILE NAVIGATION
// ======================================

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");


menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("open");

    menuToggle.classList.toggle("open");

    const isOpen = navLinks.classList.contains("open");

    menuToggle.setAttribute("aria-expanded", isOpen);

});


// ======================================
// 20. INITIALIZE APPLICATION
// ======================================

fetchBlogs();

fetchFeaturedBlog();