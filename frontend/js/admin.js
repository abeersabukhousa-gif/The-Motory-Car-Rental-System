const VEHICLES_API = "/api/vehicles";
const BOOKINGS_API = "/api/bookings";
const USERS_API = "/api/admin/users";

const adminToken = sessionStorage.getItem("authToken");

let adminUser = null;

try {
    adminUser = JSON.parse(
        sessionStorage.getItem("authUser") || "null"
    );
} catch (error) {
    adminUser = null;
}

// Check admin authentication
if (!adminToken || !adminUser || adminUser.role !== "ADMIN") {

    alert("Access denied. Admin login is required.");

    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("authUser");

    window.location.href = "login.html";
}


// HTML protection
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Display global message
function showGlobalMessage(message, color = "gold") {

    const element = document.getElementById("admin-global-message");

    element.textContent = message;
    element.style.color = color;
}


// API requests with JWT
async function apiRequest(url, options = {}) {

    const headers = {
        ...(options.headers || {}),
        "Authorization": `Bearer ${adminToken}`
    };

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401) {

        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");

        alert("Your session has expired. Please sign in again.");

        window.location.href = "login.html";

        throw new Error("Authentication required.");
    }

    if (response.status === 403) {
        throw new Error("You do not have permission to perform this action.");
    }

    return response;
}


// Read JSON response
async function readJSON(response) {

    const result = await response.json().catch(() => null);

    if (!response.ok) {

        throw new Error(
            result?.message ||
            result?.error ||
            `Request failed. HTTP ${response.status}`
        );
    }

    return result;
}


// ==================================================
// SIDEBAR NAVIGATION
// ==================================================

const tabButtons = document.querySelectorAll(".admin-tab-button");

const adminPanels = document.querySelectorAll(".admin-panel");

tabButtons.forEach(button => {

    button.addEventListener("click", function () {

        const sectionId = button.dataset.section;

        tabButtons.forEach(tab => {
            tab.classList.remove("active");
        });

        adminPanels.forEach(panel => {
            panel.classList.remove("active");
            panel.style.display = "none";
        });

        button.classList.add("active");

        const selectedPanel = document.getElementById(sectionId);

        if (selectedPanel) {

            selectedPanel.classList.add("active");
            selectedPanel.style.display = "block";
        }

        if (sectionId === "dashboard-section") {
            loadDashboard();
        }

        if (sectionId === "vehicles-section") {
            loadVehicles();
        }

        if (sectionId === "bookings-section") {
            loadBookings();
        }

        if (sectionId === "users-section") {
            loadUsers();
        }
    });
});


// Initial section
adminPanels.forEach(panel => {

    if (panel.id === "dashboard-section") {
        panel.style.display = "block";
    } else {
        panel.style.display = "none";
    }

});


// Logout
document.getElementById("admin-logout")
    .addEventListener("click", function () {

        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");

        window.location.href = "login.html";
    });


// ==================================================
// VEHICLES MANAGEMENT
// ==================================================

const addVehicleForm = document.getElementById("add-vehicle-form");

const vehicleMessage = document.getElementById("vehicle-message");

const vehiclesContainer = document.getElementById("admin-vehicles-container");

const addVehicleButton = document.getElementById("add-vehicle-button");

const refreshVehiclesButton = document.getElementById("refresh-vehicles");

const MAX_IMAGE_SIZE = 1024 * 1024;


// Image upload configuration
const imageUploads = [

    {
        input: document.getElementById("vehicleImage"),
        preview: document.getElementById("image-preview"),
        property: "imageData"
    },

    {
        input: document.getElementById("vehicleImage2"),
        preview: document.getElementById("image-preview-2"),
        property: "imageData2"
    },

    {
        input: document.getElementById("vehicleImage3"),
        preview: document.getElementById("image-preview-3"),
        property: "imageData3"
    }

];


// Vehicle messages
function showVehicleMessage(message, color) {

    vehicleMessage.textContent = message;
    vehicleMessage.style.color = color;
}


// Validate image
function validateImage(file) {

    if (!file) {
        return true;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        showVehicleMessage(
            "Please select JPG, PNG, or WebP images only.",
            "red"
        );

        return false;
    }

    if (file.size > MAX_IMAGE_SIZE) {

        showVehicleMessage(
            "Each image must not exceed 1 MB.",
            "red"
        );

        return false;
    }

    return true;
}


// Image previews
imageUploads.forEach(upload => {

    upload.input.addEventListener("change", function () {

        const file = upload.input.files[0];

        if (!file) {

            upload.preview.style.display = "none";
            upload.preview.src = "";

            return;
        }

        if (!validateImage(file)) {

            upload.input.value = "";
            upload.preview.style.display = "none";
            upload.preview.src = "";

            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            upload.preview.src = event.target.result;
            upload.preview.style.display = "block";

            showVehicleMessage(
                "Image selected successfully.",
                "green"
            );
        };

        reader.onerror = function () {

            showVehicleMessage(
                "Unable to read the selected image.",
                "red"
            );
        };

        reader.readAsDataURL(file);
    });

});


// Read image as Base64
function readImageAsBase64(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = function () {
            resolve(reader.result);
        };

        reader.onerror = function () {
            reject(new Error("Unable to read image."));
        };

        reader.readAsDataURL(file);
    });
}


// Load vehicles
async function loadVehicles() {

    vehiclesContainer.textContent = "Loading vehicles...";

    try {

        const response = await apiRequest(VEHICLES_API);

        const vehicles = await readJSON(response);

        if (!Array.isArray(vehicles) || vehicles.length === 0) {

            vehiclesContainer.innerHTML =
                "<p>No vehicles found.</p>";

            return;
        }

        vehiclesContainer.innerHTML = vehicles.map(vehicle => `

            <div class="admin-vehicle-item">

                ${vehicle.imageData ? `

                    <img
                        src="${escapeHTML(vehicle.imageData)}"
                        alt="${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}"
                        style="width:100%;max-width:300px;height:180px;object-fit:cover;border-radius:8px;">

                ` : ""}

                <h3>
                    ${escapeHTML(vehicle.brand)}
                    ${escapeHTML(vehicle.model)}
                </h3>

                <p>Category: ${escapeHTML(vehicle.category)}</p>

                <p>Daily Price: $${escapeHTML(vehicle.dailyPrice)}</p>

                <p>Status: ${escapeHTML(vehicle.status)}</p>

                <button
                    type="button"
                    class="delete-vehicle-button"
                    data-id="${Number(vehicle.id)}">

                    Delete Vehicle

                </button>

            </div>

        `).join("");

    } catch (error) {

        vehiclesContainer.textContent = error.message;

    }
}


// Add vehicle with three images
addVehicleForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const brand = document.getElementById("brand").value.trim();

    const model = document.getElementById("model").value.trim();

    const category = document.getElementById("category").value.trim();

    const dailyPrice = Number(
        document.getElementById("dailyPrice").value
    );

    if (
        !brand ||
        !model ||
        !category ||
        !Number.isFinite(dailyPrice) ||
        dailyPrice <= 0
    ) {

        showVehicleMessage(
            "Please enter valid vehicle information.",
            "red"
        );

        return;
    }


    // Validate all selected images
    for (const upload of imageUploads) {

        const file = upload.input.files[0];

        if (file && !validateImage(file)) {
            return;
        }
    }


    addVehicleButton.disabled = true;

    showVehicleMessage("Adding vehicle...", "gold");


    try {

        const vehicle = {

            brand: brand,
            model: model,
            category: category,
            dailyPrice: dailyPrice,
            status: "AVAILABLE",

            imageData: null,
            imageData2: null,
            imageData3: null

        };


        // Convert selected images
        for (const upload of imageUploads) {

            const file = upload.input.files[0];

            if (file) {

                vehicle[upload.property] =
                    await readImageAsBase64(file);

            }
        }


        const response = await apiRequest(VEHICLES_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(vehicle)

        });


        await readJSON(response);


        showVehicleMessage(
            "Vehicle added successfully!",
            "green"
        );


        addVehicleForm.reset();


        // Clear all image previews
        imageUploads.forEach(upload => {

            upload.preview.src = "";
            upload.preview.style.display = "none";

        });


        await loadVehicles();

        await loadDashboard();


    } catch (error) {

        showVehicleMessage(
            error.message,
            "red"
        );

    } finally {

        addVehicleButton.disabled = false;

    }

});


// Delete vehicle
vehiclesContainer.addEventListener("click", async function (event) {

    const button = event.target.closest(".delete-vehicle-button");

    if (!button) {
        return;
    }

    const vehicleId = Number(button.dataset.id);

    if (!confirm("Are you sure you want to delete this vehicle?")) {
        return;
    }

    button.disabled = true;

    try {

        const response = await apiRequest(
            `${VEHICLES_API}/${vehicleId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete vehicle.");
        }

        showVehicleMessage(
            "Vehicle deleted successfully!",
            "green"
        );

        await loadVehicles();

        await loadDashboard();

    } catch (error) {

        alert(error.message);

        button.disabled = false;

    }
});


// Refresh vehicles
refreshVehiclesButton.addEventListener(
    "click",
    loadVehicles
);


// ==================================================
// BOOKINGS MANAGEMENT WITH CUSTOMER INFORMATION
// ==================================================

const bookingsContainer =
    document.getElementById("admin-bookings-container");

const refreshBookingsButton =
    document.getElementById("refresh-bookings");


// Load all bookings with customer names and emails
async function loadBookings() {

    bookingsContainer.innerHTML = "<p>Loading bookings...</p>";

    try {

        const [bookingsResponse, usersResponse] = await Promise.all([

            apiRequest(BOOKINGS_API),
            apiRequest(USERS_API)

        ]);

        const bookings = await readJSON(bookingsResponse);

        const users = await readJSON(usersResponse);


        if (!Array.isArray(bookings) || bookings.length === 0) {

            bookingsContainer.innerHTML =
                "<p>No bookings found.</p>";

            return;
        }


        const usersMap = new Map(
            users.map(user => [Number(user.id), user])
        );


        bookingsContainer.innerHTML = bookings.map(booking => {

            const customer = usersMap.get(Number(booking.userId));

            const customerName = customer
                ? escapeHTML(customer.fullName)
                : "Customer information unavailable";

            const customerEmail = customer
                ? escapeHTML(customer.email)
                : "Email unavailable";


            return `

                <div class="admin-booking-item">

                    <h3>Booking #${Number(booking.id)}</h3>

                    <div class="booking-customer-info">

                        <h4>Customer Information</h4>

                        <p>
                            <strong>Customer Name:</strong>
                            ${customerName}
                        </p>

                        <p>
                            <strong>Customer Email:</strong>
                            ${customerEmail}
                        </p>

                        <p>
                            <strong>User ID:</strong>
                            ${Number(booking.userId)}
                        </p>

                    </div>

                    <hr>

                    <h4>Booking Information</h4>

                    <p>
                        <strong>Vehicle ID:</strong>
                        ${Number(booking.vehicleId)}
                    </p>

                    <p>
                        <strong>Start Date:</strong>
                        ${escapeHTML(booking.startDate)}
                    </p>

                    <p>
                        <strong>End Date:</strong>
                        ${escapeHTML(booking.endDate)}
                    </p>

                    <p>
                        <strong>Total Price:</strong>
                        $${escapeHTML(booking.totalPrice)}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(booking.status)}
                    </p>

                    ${booking.status === "CONFIRMED" ? `

                        <button
                            type="button"
                            class="admin-cancel-booking"
                            data-id="${Number(booking.id)}">

                            Cancel Booking

                        </button>

                    ` : ""}

                </div>

            `;

        }).join("");

    } catch (error) {

        bookingsContainer.innerHTML = `
            <p class="error-message">
                ${escapeHTML(error.message)}
            </p>
        `;

    }
}


// Cancel booking as ADMIN
bookingsContainer.addEventListener("click", async function (event) {

    const button = event.target.closest(".admin-cancel-booking");

    if (!button) {
        return;
    }

    const bookingId = Number(button.dataset.id);

    if (!confirm(`Cancel booking #${bookingId}?`)) {
        return;
    }

    button.disabled = true;

    try {

        const response = await apiRequest(
            `${BOOKINGS_API}/${bookingId}/cancel`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to cancel booking.");
        }

        showGlobalMessage(
            `Booking #${bookingId} cancelled successfully.`,
            "green"
        );

        await loadBookings();

        await loadDashboard();

    } catch (error) {

        alert(error.message);

        button.disabled = false;

    }

});


// Refresh bookings
refreshBookingsButton.addEventListener(
    "click",
    loadBookings
);


// ==================================================
// USERS MANAGEMENT
// ==================================================

const usersContainer =
    document.getElementById("admin-users-container");

const refreshUsersButton =
    document.getElementById("refresh-users");


// Load all users
async function loadUsers() {

    usersContainer.innerHTML = "<p>Loading users...</p>";

    try {

        const response = await apiRequest(USERS_API);

        const users = await readJSON(response);

        if (!Array.isArray(users) || users.length === 0) {

            usersContainer.innerHTML =
                "<p>No registered users found.</p>";

            return;
        }

        usersContainer.innerHTML = users.map(user => `

            <div class="admin-user-item">

                <h3>${escapeHTML(user.fullName)}</h3>

                <p>
                    <strong>User ID:</strong>
                    ${Number(user.id)}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${escapeHTML(user.email)}
                </p>

                <p>
                    <strong>Role:</strong>
                    ${escapeHTML(user.role)}
                </p>

            </div>

        `).join("");

    } catch (error) {

        usersContainer.innerHTML = `
            <p class="error-message">
                ${escapeHTML(error.message)}
            </p>
        `;

    }
}


// Refresh users
refreshUsersButton.addEventListener(
    "click",
    loadUsers
);


// ==================================================
// DASHBOARD STATISTICS
// ==================================================

async function loadDashboard() {

    const totalVehicles =
        document.getElementById("total-vehicles");

    const availableVehicles =
        document.getElementById("available-vehicles");

    const totalBookings =
        document.getElementById("total-bookings");

    const totalUsers =
        document.getElementById("total-users");


    try {

        const [
            vehiclesResponse,
            bookingsResponse,
            usersResponse
        ] = await Promise.all([

            apiRequest(VEHICLES_API),
            apiRequest(BOOKINGS_API),
            apiRequest(USERS_API)

        ]);


        const vehicles = await readJSON(vehiclesResponse);

        const bookings = await readJSON(bookingsResponse);

        const users = await readJSON(usersResponse);


        totalVehicles.textContent = vehicles.length;

        availableVehicles.textContent =
            vehicles.filter(vehicle =>
                vehicle.status === "AVAILABLE"
            ).length;

        totalBookings.textContent = bookings.length;

        totalUsers.textContent = users.length;


    } catch (error) {

        showGlobalMessage(
            "Unable to refresh dashboard statistics: " + error.message,
            "red"
        );

    }
}


// Dashboard refresh
document.getElementById("refresh-dashboard")
    .addEventListener("click", loadDashboard);


// ==================================================
// INITIAL LOADING
// ==================================================

if (adminToken && adminUser?.role === "ADMIN") {

    loadDashboard();

    loadVehicles();

}