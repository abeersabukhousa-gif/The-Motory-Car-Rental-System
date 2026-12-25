const BOOKINGS_API = "/api/bookings/mine";
const VEHICLES_API = "/api/vehicles";

const token = sessionStorage.getItem("authToken");

let user = null;

try {
    user = JSON.parse(sessionStorage.getItem("authUser") || "null");
} catch (error) {
    user = null;
}


// Check authentication
if (!token || !user) {

    window.location.href = "login.html";

} else if (user.role === "ADMIN") {

    window.location.href = "admin.html";

}


// Display customer information
function loadCustomerInformation() {

    document.getElementById("customer-name").textContent =
        user.fullName || "Customer";

    document.getElementById("customer-full-name").textContent =
        user.fullName || "Not available";

    document.getElementById("customer-email").textContent =
        user.email || "Not available";

    document.getElementById("customer-role").textContent =
        user.role || "USER";

    document.getElementById("customer-id").textContent =
        user.id || "Not available";
}


// Load bookings and vehicles
async function loadCustomerBookings() {

    const message = document.getElementById(
        "customer-dashboard-message"
    );

    const container = document.getElementById(
        "customer-bookings-container"
    );

    container.innerHTML = "<p>Loading your bookings...</p>";

    try {

        const bookingsResponse = await fetch(BOOKINGS_API, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (bookingsResponse.status === 401) {

            sessionStorage.removeItem("authToken");
            sessionStorage.removeItem("authUser");

            window.location.href = "login.html";
            return;
        }

        if (!bookingsResponse.ok) {
            throw new Error("Unable to load your bookings.");
        }

        const bookings = await bookingsResponse.json();

        if (!Array.isArray(bookings)) {
            throw new Error("Invalid booking information received.");
        }


        // Update booking statistics
        const totalBookings = bookings.length;

        const confirmedBookings = bookings.filter(
            booking =>
                String(booking.status).toUpperCase() === "CONFIRMED"
        ).length;

        const cancelledBookings = bookings.filter(
            booking =>
                String(booking.status).toUpperCase() === "CANCELLED"
        ).length;

        document.getElementById("customer-total-bookings")
            .textContent = totalBookings;

        document.getElementById("customer-confirmed-bookings")
            .textContent = confirmedBookings;

        document.getElementById("customer-cancelled-bookings")
            .textContent = cancelledBookings;


        // Handle empty bookings
        if (bookings.length === 0) {

            container.innerHTML = `
                <div class="customer-no-bookings">
                    <h3>No Bookings Yet</h3>
                    <p>You have not made any reservations yet.</p>
                    <a href="index.html#vehicles">
                        Explore Vehicles
                    </a>
                </div>
            `;

            message.textContent = "";
            return;
        }


        // Load vehicle information
        let vehicles = [];

        try {

            const vehiclesResponse = await fetch(VEHICLES_API);

            if (vehiclesResponse.ok) {
                vehicles = await vehiclesResponse.json();
            }

        } catch (error) {

            console.error("Unable to load vehicles:", error);

        }


        // Display booking cards
        container.innerHTML = "";

        bookings.forEach(booking => {

            const vehicle = Array.isArray(vehicles)
                ? vehicles.find(v =>
                    Number(v.id) === Number(booking.vehicleId)
                )
                : null;

            const card = document.createElement("div");

            card.className = "customer-booking-card";


            // Vehicle image
            const imageMarkup = vehicle && vehicle.imageData
                ? `
                    <img
                        src="${escapeHTML(vehicle.imageData)}"
                        alt="${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}"
                        class="customer-booking-image"
                    >
                `
                : `
                    <div class="customer-booking-placeholder">
                        THE MOTORY
                    </div>
                `;


            const vehicleName = vehicle
                ? `${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}`
                : `Vehicle #${Number(booking.vehicleId)}`;

            const category = vehicle
                ? escapeHTML(vehicle.category)
                : "Not available";

            const status = String(booking.status || "UNKNOWN").toUpperCase();

            const statusClass = status.toLowerCase();


            card.innerHTML = `

                ${imageMarkup}

                <div class="customer-booking-details">

                    <span class="customer-booking-label">
                        BOOKING #${Number(booking.id)}
                    </span>

                    <h3>${vehicleName}</h3>

                    <p>
                        <strong>Category:</strong>
                        ${category}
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
                        ${escapeHTML(booking.totalPrice)} $
                    </p>

                    <p class="customer-booking-status">
                        <strong>Status:</strong>

                        <span class="status-badge status-${escapeHTML(statusClass)}">
                            ${escapeHTML(status)}
                        </span>
                    </p>

                </div>
            `;

            container.appendChild(card);

        });

        message.textContent = "";

    } catch (error) {

        container.innerHTML = `
            <p>Unable to load your bookings.</p>
        `;

        message.textContent = error.message;
        message.style.color = "#ff6b6b";

        console.error("Customer dashboard error:", error);

    }

}


// Prevent HTML injection
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// Initialize dashboard
if (token && user && user.role === "USER") {

    loadCustomerInformation();

    loadCustomerBookings();

}
