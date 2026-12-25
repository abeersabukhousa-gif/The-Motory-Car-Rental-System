// The Motory - User Registration

const REGISTER_API = "/api/auth/register";

const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");
const registerButton = document.getElementById("register-button");

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    registerMessage.textContent = "";

    // Validate name
    if (fullName.length < 2) {
        showMessage("Please enter your full name.", "red");
        return;
    }

    // Validate password length
    if (password.length < 8) {
        showMessage(
            "Password must contain at least 8 characters.",
            "red"
        );
        return;
    }

    // Confirm password
    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "red");
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {

        const response = await fetch(REGISTER_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                password: password
            })
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                result?.error ||
                result?.message ||
                "Registration failed. Please try again."
            );
        }

        showMessage(
            "Your account has been created successfully! Redirecting to login...",
            "gold"
        );

        registerForm.reset();

        setTimeout(function () {
            window.location.href = "login.html";
        }, 1800);

    } catch (error) {

        showMessage(error.message, "red");

        console.error("Registration error:", error);

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Create Account";

    }
});

// Display messages
function showMessage(text, color) {

    registerMessage.textContent = text;

    registerMessage.style.color =
        color === "gold" ? "#d4af37" : "#ff6b6b";
}