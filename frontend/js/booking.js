const API_URL = "/api/bookings";

// Get selected vehicle ID from URL
const urlParams = new URLSearchParams(window.location.search);
const vehicleId = urlParams.get("vehicleId");

const vehicleInput = document.getElementById("vehicleId");
const bookingForm = document.getElementById("booking-form");
const message = document.getElementById("booking-message");

const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");

// Set vehicle ID
if (
    vehicleId &&
    Number.isInteger(Number(vehicleId)) &&
    Number(vehicleId) > 0
) {
    vehicleInput.value = vehicleId;
} else {
    message.textContent =
        "Invalid vehicle selection. Please return to the vehicles page.";

    message.style.color = "red";

    bookingForm.querySelector("button[type='submit']").disabled = true;
}

// Set minimum booking date to today
const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

startDateInput.min = localToday;
endDateInput.min = localToday;

// Update minimum end date when start date changes
startDateInput.addEventListener("change", function () {

    endDateInput.min = startDateInput.value;

    if (endDateInput.value && endDateInput.value <= startDateInput.value) {
        endDateInput.value = "";
    }
});

// Create booking
bookingForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const token = sessionStorage.getItem("authToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const selectedVehicleId = Number(vehicleInput.value);
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;

    if (!Number.isInteger(selectedVehicleId) || selectedVehicleId <= 0) {
        showMessage("Invalid vehicle selection.", "red");
        return;
    }

    if (!startDate || !endDate || endDate <= startDate) {
        showMessage("End date must be after start date.", "red");
        return;
    }

    const booking = {
        vehicleId: selectedVehicleId,
        startDate: startDate,
        endDate: endDate
    };

    const submitButton = bookingForm.querySelector("button[type='submit']");

    submitButton.disabled = true;
    submitButton.textContent = "Processing...";

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(booking)
        });

        const result = await response.json().catch(() => null);

        if (response.status === 401) {
            sessionStorage.removeItem("authToken");
            sessionStorage.removeItem("authUser");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                result?.message ||
                result?.error ||
                "Booking could not be completed."
            );
        }

        showMessage(
            `Booking confirmed successfully! Booking ID: ${result.id}. Total Price: ${result.totalPrice} $.`,
            "green"
        );

        bookingForm.reset();
        vehicleInput.value = selectedVehicleId;

    } catch (error) {

        showMessage(error.message, "red");
        console.error("Booking error:", error);

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Confirm Booking";
    }
});

// Display messages
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}