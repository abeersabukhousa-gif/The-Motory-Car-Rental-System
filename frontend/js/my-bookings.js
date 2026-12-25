const API_URL = "/api/bookings";
const VEHICLES_API_URL = "/api/vehicles";

const bookingsContainer = document.getElementById("bookings-container");
const message = document.getElementById("bookings-message");

const token = sessionStorage.getItem("authToken");

// Check login
if (!token) {
    window.location.href = "login.html";
} else {
    loadBookings();
}


// Load bookings and vehicle information
async function loadBookings() {

    bookingsContainer.innerHTML = "<p>Loading your bookings...</p>";
    message.textContent = "";

    try {

        const bookingsResponse = await fetch(`${API_URL}/mine`, {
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
            throw new Error("Failed to load your bookings.");
        }

        const bookings = await bookingsResponse.json();

        bookingsContainer.innerHTML = "";

        if (!Array.isArray(bookings) || bookings.length === 0) {
            bookingsContainer.innerHTML =
                "<p>You do not have any bookings yet.</p>";
            return;
        }

        // Load vehicles separately
        let vehicles = [];

        try {

            const vehiclesResponse = await fetch(VEHICLES_API_URL);

            if (vehiclesResponse.ok) {
                vehicles = await vehiclesResponse.json();
            }

        } catch (vehicleError) {

            console.error("Unable to load vehicle information:", vehicleError);

        }

        // Match each booking with its vehicle
        bookings.forEach(booking => {

            const vehicle = Array.isArray(vehicles)
                ? vehicles.find(v =>
                    Number(v.id) === Number(booking.vehicleId)
                  )
                : null;

            const card = document.createElement("div");
            card.className = "booking-card";

            // Vehicle image
            const imageMarkup = vehicle && vehicle.imageData
                ? `
                    <img
                        src="${escapeHTML(vehicle.imageData)}"
                        alt="${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}"
                        class="booking-vehicle-image"
                    >
                  `
                : `
                    <div class="booking-image-placeholder">
                        THE MOTORY
                    </div>
                  `;

            // Vehicle information
            const vehicleName = vehicle
                ? `${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}`
                : `Vehicle #${Number(booking.vehicleId)}`;

            const category = vehicle
                ? escapeHTML(vehicle.category)
                : "Not available";

            const dailyPrice = vehicle
                ? `${escapeHTML(vehicle.dailyPrice)} $`
                : "Not available";

            // Cancel button
            const cancelButton =
                booking.status === "CONFIRMED"
                    ? `
                        <button
                            class="cancel-button"
                            data-id="${Number(booking.id)}">
                            Cancel Booking
                        </button>
                      `
                    : "";

            card.innerHTML = `

                ${imageMarkup}

                <div class="booking-details">

                    <h3>${vehicleName}</h3>

                    <p>
                        <strong>Booking Number:</strong>
                        #${Number(booking.id)}
                    </p>

                    <p>
                        <strong>Vehicle ID:</strong>
                        ${Number(booking.vehicleId)}
                    </p>

                    <p>
                        <strong>Category:</strong>
                        ${category}
                    </p>

                    <p>
                        <strong>Daily Price:</strong>
                        ${dailyPrice}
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

                    <p>
                        <strong>Status:</strong>
                        <span class="booking-status">
                            ${escapeHTML(booking.status)}
                        </span>
                    </p>

                    ${cancelButton}

                </div>
            `;

            bookingsContainer.appendChild(card);

        });

    } catch (error) {

        bookingsContainer.innerHTML =
            "<p>Unable to load bookings. Please try again.</p>";

        showMessage(error.message, "red");

        console.error("Loading bookings error:", error);
    }
}


// Cancel booking
bookingsContainer.addEventListener("click", async function(event) {

    if (!event.target.classList.contains("cancel-button")) {
        return;
    }

    const bookingId = Number(event.target.dataset.id);

    const confirmed = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
        return;
    }

    event.target.disabled = true;
    event.target.textContent = "Cancelling...";

    try {

        const response = await fetch(
            `${API_URL}/${bookingId}/cancel`,
            {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 401) {
            sessionStorage.removeItem("authToken");
            sessionStorage.removeItem("authUser");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to cancel this booking.");
        }

        showMessage("Booking cancelled successfully!", "green");

        await loadBookings();

    } catch (error) {

        showMessage(error.message, "red");

        console.error("Cancel booking error:", error);

        event.target.disabled = false;
        event.target.textContent = "Cancel Booking";
    }
});


// Display messages
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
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