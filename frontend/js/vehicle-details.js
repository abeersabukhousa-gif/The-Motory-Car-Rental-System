const API_URL = "/api/vehicles";

const messageElement = document.getElementById("vehicle-details-message");
const contentElement = document.getElementById("vehicle-details-content");


// Protect displayed text
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


// Display image or hide missing image
function displayVehicleImage(elementId, imageData) {

    const image = document.getElementById(elementId);

    if (imageData) {

        image.src = imageData;
        image.style.display = "block";

    } else {

        image.style.display = "none";

    }

}


// Load vehicle details
async function loadVehicleDetails() {

    const parameters = new URLSearchParams(window.location.search);

    const vehicleId = parameters.get("id");

    if (!vehicleId || !/^\d+$/.test(vehicleId)) {

        messageElement.textContent = "Invalid vehicle ID.";

        return;

    }

    try {

        const response = await fetch(`${API_URL}/${vehicleId}`);

        if (!response.ok) {

            throw new Error("Vehicle not found.");

        }

        const vehicle = await response.json();


        document.title =
            `The Motory | ${vehicle.brand} ${vehicle.model}`;


        document.getElementById("vehicle-title").textContent =
            `${vehicle.brand} ${vehicle.model}`;


        document.getElementById("vehicle-brand").textContent =
            vehicle.brand || "Not specified";


        document.getElementById("vehicle-model").textContent =
            vehicle.model || "Not specified";


        document.getElementById("vehicle-category").textContent =
            vehicle.category || "Not specified";


        document.getElementById("vehicle-status").textContent =
            vehicle.status || "Unknown";


        document.getElementById("vehicle-price").textContent =
            vehicle.dailyPrice ?? "Not specified";


        displayVehicleImage(
            "main-vehicle-image",
            vehicle.imageData
        );


        displayVehicleImage(
            "second-vehicle-image",
            vehicle.imageData2
        );


        displayVehicleImage(
            "third-vehicle-image",
            vehicle.imageData3
        );


        const bookingButton =
            document.getElementById("book-vehicle-button");


        if (vehicle.status === "AVAILABLE") {

            bookingButton.href =
                `booking.html?vehicleId=${encodeURIComponent(vehicle.id)}`;

            bookingButton.style.display = "inline-block";

        } else {

            bookingButton.style.display = "none";

        }


        messageElement.style.display = "none";

        contentElement.style.display = "block";


    } catch (error) {

        messageElement.textContent =
            error.message || "Unable to load vehicle details.";

    }

}


// Start loading
loadVehicleDetails();