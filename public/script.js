
// Waiting for the HTML document to load
document.addEventListener("DOMContentLoaded", () => {

    // Selecting the contact form
    const contactForm = document.querySelector("#contact-form");

    // Selecting the form status message
    const formStatus = document.querySelector("#form-status");

    // Selecting toast elements
    const toast = document.querySelector("#error-toast");
    const toastMessage = document.querySelector("#toast-message");
    const closeButton = document.querySelector("#toast-close");

    // Selecting modal elements
    const successModal = document.querySelector("#success-modal");
    const modalCloseButton = document.querySelector("#modal-close");

    // Check if the form exists
    if (!contactForm || !formStatus) return;

    // Select the submit button
    const submitButton = contactForm.querySelector(
        'button[type="submit"]'
    );

    // Toast timer
    let toastTimer;

    // Display toast notification
    function showToast(message, type) {
        if (!toast || !toastMessage) return;

        // Clear any existing timer
        clearTimeout(toastTimer);

        // Remove previous state
        toast.classList.remove("success", "error", "show");

        // Calculate display duration based on message length
        // Average reading speed: ~200 characters per minute = ~3.3 chars/second
        // Minimum 3 seconds, add 50ms per character after first 60 characters
        const baseTime = 3000; // 3 seconds minimum
        const extraTime = Math.max(0, (message.length - 60) * 50);
        const displayDuration = Math.min(baseTime + extraTime, 10000); // Max 10 seconds

        // Small delay to allow CSS transition reset
        setTimeout(() => {
            toastMessage.textContent = message;
            toast.classList.add(type, "show");

            // Auto-hide after calculated duration
            toastTimer = setTimeout(() => {
                hideToast();
            }, displayDuration);
        }, 50);
    }

    // Hide toast notification
    function hideToast() {
        if (toast) {
            toast.classList.remove("show");
        }
    }

    // Close toast notification on button click
    if (closeButton) {
        closeButton.addEventListener("click", () => {
            hideToast();
            clearTimeout(toastTimer);
        });
    }

    // Show success modal
    function showSuccessModal() {
        if (successModal) {
            successModal.classList.add("show");
            document.body.style.overflow = "hidden"; // Prevent background scrolling
        }
    }

    // Hide success modal
    function hideSuccessModal() {
        if (successModal) {
            successModal.classList.remove("show");
            document.body.style.overflow = ""; // Restore scrolling
        }
    }

    // Close modal on button click
    if (modalCloseButton) {
        modalCloseButton.addEventListener("click", hideSuccessModal);
    }

    // Close modal when clicking outside the content
    if (successModal) {
        successModal.addEventListener("click", (e) => {
            if (e.target === successModal) {
                hideSuccessModal();
            }
        });
    }

    // Close modal on Escape key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && successModal?.classList.contains("show")) {
            hideSuccessModal();
        }
    });

    // Listen for form submission
    contactForm.addEventListener("submit", async (event) => {

        // Prevent the page from refreshing
        event.preventDefault();

        // Collect form information
        const formData = new FormData(contactForm);

        const contactData = Object.fromEntries(
            formData.entries()
        );

        // Validate subject length
        if (contactData.subject && contactData.subject.trim().length < 3) {
            showToast("Subject must be at least 3 characters long.", "error");
            return;
        }

        // Validate message length
        if (contactData.message && contactData.message.trim().length < 5) {
            showToast("Message must be at least 5 characters long.", "error");
            return;
        }

        // Save original button text
        const originalButtonText = submitButton.innerHTML;

        try {

            // Clear previous status
            formStatus.textContent = "";

            // Disable button and show loading state
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

            // Sending information to the backend
            const response = await fetch("/api/contact", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(contactData)
            });

            const result = await response.json().catch(() => ({}));

            // Check for errors
            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to send your message. Please try again."
                );
            }

            // Display success message
            const successMessage =
                result.message || "Message sent successfully! I'll get back to you soon.";

            // Show success modal (primary feedback)
            showSuccessModal();

            // Also show success toast (secondary feedback)
            showToast(successMessage, "success");

            // Clear the form
            contactForm.reset();

        } catch (error) {

            // Display error message
            const errorMessage = error.message || "Something went wrong. Please try again.";

            // Show error toast
            showToast(errorMessage, "error");

        } finally {

            // Restore button
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;

        }

    });

});

