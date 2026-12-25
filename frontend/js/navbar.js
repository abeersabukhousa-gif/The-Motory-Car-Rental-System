
// ======================================
// THE MOTORY - SHARED NAVIGATION
// ======================================

const AUTH_TOKEN_KEY = "authToken";
const AUTH_USER_KEY = "authUser";

// Prevent HTML injection
function escapeNavbarHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Get current user
function getCurrentUser() {

    const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
    const userData = sessionStorage.getItem(AUTH_USER_KEY);

    if (!token || !userData) {
        return null;
    }

    try {
        const user = JSON.parse(userData);

        if (!user || !user.id || !user.role) {
            return null;
        }

        return user;

    } catch (error) {
        console.error("Unable to read user information:", error);
        return null;
    }
}

// Build navigation
function loadNavbar() {

    const header = document.querySelector("header");

    if (!header) {
        return;
    }

    const user = getCurrentUser();

    let accountContent = "";

    if (user) {

        const isAdmin =
            String(user.role).toUpperCase() === "ADMIN";

        accountContent = `

            <div class="account-info">

                <p class="account-name">
                    ${escapeNavbarHTML(user.fullName || "User")}
                </p>

                <p class="account-email">
                    ${escapeNavbarHTML(user.email || "")}
                </p>

            </div>

            <a href="customer-dashboard.html">
                My Dashboard
            </a>

            <a href="my-bookings.html">
                My Bookings
            </a>

            ${
                isAdmin
                    ? `
                        <a href="admin.html">
                            Admin Dashboard
                        </a>
                    `
                    : ""
            }

            <button type="button" id="logout-button">
                Logout
            </button>
        `;

    } else {

        accountContent = `

            <a href="login.html">
                Sign In
            </a>

            <a href="register.html">
                Register
            </a>

        `;
    }

    header.className = "site-header";

    header.innerHTML = `

        <a href="index.html" class="site-logo">
            THE MOTORY
        </a>

        <button
            type="button"
            class="nav-toggle"
            id="nav-toggle"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="main-navigation"
        >
            ☰
        </button>

        <nav class="main-nav" id="main-navigation">

            <a href="index.html">
                Home
            </a>

            <a href="index.html#vehicles">
                All Cars
            </a>

            <a href="index.html#about">
                About Us
            </a>

            <a href="support.html">
                Support
            </a>

            <details class="account-menu">

                <summary>
                    My Account
                </summary>

                <div class="account-dropdown">

                    ${accountContent}

                </div>

            </details>

        </nav>
    `;

    // Mobile menu
    const toggleButton =
        document.getElementById("nav-toggle");

    const navigation =
        document.getElementById("main-navigation");

    toggleButton.addEventListener("click", function () {

        const isOpen =
            navigation.classList.toggle("active");

        toggleButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    // Logout
    const logoutButton =
        document.getElementById("logout-button");

    if (logoutButton) {

        logoutButton.addEventListener("click", function () {

            sessionStorage.removeItem(AUTH_TOKEN_KEY);
            sessionStorage.removeItem(AUTH_USER_KEY);

            window.location.href = "index.html";
        });
    }
}

// Initialize
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        loadNavbar
    );

} else {

    loadNavbar();
}
