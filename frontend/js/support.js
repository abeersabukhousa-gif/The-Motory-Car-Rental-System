const supportForm = document.getElementById("supportForm");
const supportStatus = document.getElementById("supportStatus");

supportForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const token = sessionStorage.getItem("authToken");

    if (!token) {
        supportStatus.textContent =
            "Please sign in before sending a message.";

        supportStatus.style.color = "#d4af37";

        return;
    }

    const messageData = {
        type: document.getElementById("supportType").value,
        subject: document.getElementById("supportSubject").value.trim(),
        message: document.getElementById("supportMessage").value.trim()
    };

    const submitButton =
        supportForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    supportStatus.textContent = "";

    try {

        const response = await fetch("/api/support", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify(messageData)
        });

        if (response.status === 401 || response.status === 403) {

            supportStatus.textContent =
                "Your session is invalid or expired. Please sign in again.";

            supportStatus.style.color = "#e74c3c";

            return;
        }

        if (!response.ok) {

            throw new Error("Unable to send your message.");
        }

        supportStatus.textContent =
            "Your message has been submitted successfully!";

        supportStatus.style.color = "#28a745";

        supportForm.reset();

    } catch (error) {

        console.error("Support submission error:", error);

        supportStatus.textContent =
            "Unable to send your message. Please try again later.";

        supportStatus.style.color = "#e74c3c";

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
    }
});