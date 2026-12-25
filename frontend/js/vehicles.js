const API_URL = "/api/vehicles";

// Load all vehicles
async function loadVehicles() {

    const container = document.getElementById("vehicles-container");

    if (!container) {
        console.error("Vehicles container not found.");
        return;
    }

    container.innerHTML = "<p>Loading vehicles...</p>";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load vehicles.");
        }

        const vehicles = await response.json();

        container.innerHTML = "";

        if (!Array.isArray(vehicles) || vehicles.length === 0) {
            container.innerHTML = "<p>No vehicles available yet.</p>";
            return;
        }

        vehicles.forEach(vehicle => {

            const card = document.createElement("div");
            card.className = "vehicle-card";

            const detailsLink =
                `vehicle-details.html?id=${encodeURIComponent(vehicle.id)}`;

            const imageMarkup = vehicle.imageData
                ? `
                    <a href="${detailsLink}" class="vehicle-details-link">
                        <img
                            src="${escapeHTML(vehicle.imageData)}"
                            alt="${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)}"
                            class="vehicle-image"
                            loading="lazy"
                        >
                    </a>
                  `
                : `
                    <a href="${detailsLink}" class="vehicle-details-link">
                        <div class="vehicle-image-placeholder">
                            <span>THE MOTORY</span>
                        </div>
                    </a>
                  `;

            const bookingButton =
                vehicle.status === "AVAILABLE"
                    ? `
                        <a class="book-button"
                           href="booking.html?vehicleId=${encodeURIComponent(vehicle.id)}">
                           Book Now
                        </a>
                      `
                    : `
                        <span class="vehicle-unavailable">
                            Currently Unavailable
                        </span>
                      `;

            card.innerHTML = `
                ${imageMarkup}

                <div class="vehicle-card-content">

                    <h3>
                        <a href="${detailsLink}"
                           style="color:inherit;text-decoration:none;">
                            ${escapeHTML(vehicle.brand)}
                            ${escapeHTML(vehicle.model)}
                        </a>
                    </h3>

                    <p>
                        <strong>Category:</strong>
                        ${escapeHTML(vehicle.category)}
                    </p>

                    <p>
                        <strong>Daily Price:</strong>
                        ${escapeHTML(vehicle.dailyPrice)} $
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(vehicle.status)}
                    </p>

                    <div class="vehicle-card-actions">

                        <a href="${detailsLink}" class="details-button">
                            View Details
                        </a>

                        ${bookingButton}

                    </div>

                </div>
            `;

            container.appendChild(card);
        });

    } catch (error) {

        container.innerHTML =
            "<p>Unable to load vehicles. Please try again.</p>";

        console.error("Vehicles loading error:", error);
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


// Load vehicles when page opens
document.addEventListener("DOMContentLoaded", loadVehicles);