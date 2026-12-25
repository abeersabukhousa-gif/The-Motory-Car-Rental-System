// The Motory - Login

const LOGIN_API = "/api/auth/login";

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const loginButton = document.getElementById("login-button");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "";
    loginMessage.style.color = "#d4af37";

    loginButton.disabled = true;
    loginButton.textContent = "Signing In...";

    try {

        const response = await fetch(LOGIN_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                result?.error ||
                result?.message ||
                "Invalid email or password."
            );
        }

        // Validate the response before saving the session.
        if (
            !result ||
            !result.token ||
            !result.id ||
            !result.email ||
            !["USER", "ADMIN"].includes(
                String(result.role).toUpperCase()
            )
        ) {
            throw new Error("Invalid login response from the server.");
        }

        // Save authentication information.
        const user = {
            id: result.id,
            fullName: result.fullName,
            email: result.email,
            role: String(result.role).toUpperCase()
        };

        sessionStorage.setItem("authToken", result.token);
        sessionStorage.setItem("authUser", JSON.stringify(user));

        loginMessage.style.color = "#d4af37";
        loginMessage.textContent =
            "Login successful! Welcome, " + user.fullName + ".";

        loginForm.reset();

        // Return to the home page.
        setTimeout(function () {
            window.location.href = "index.html";
        }, 1000);

    } catch (error) {

        loginMessage.style.color = "#ff6b6b";
        loginMessage.textContent = error.message;

        console.error("Login error:", error);

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";

    }
});