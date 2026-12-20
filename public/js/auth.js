"use strict";

// Password visibility toggle
document.querySelectorAll(".password-toggle").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);
        if (!input) return;

        const showPassword = input.type === "password";
        input.type = showPassword ? "text" : "password";
        button.textContent = showPassword ? "Hide" : "Show";
        button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
        button.setAttribute("aria-pressed", String(showPassword));
    });
});

function checkPassword(password) {
    return {
        length: password.length >= 8 && password.length <= 128,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9\s]/.test(password)
    };
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    const passwordInput = document.getElementById("password");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");
    const message = document.getElementById("registerMessage");

    function updatePasswordStrength() {
        const password = passwordInput.value;
        const rules = checkPassword(password);
        const score = Object.values(rules).filter(Boolean).length;

        for (const [rule, passed] of Object.entries(rules)) {
            document.getElementById(rule + "Rule").classList.toggle("valid", passed);
        }

        strengthBar.style.width = (score * 20) + "%";
        if (!password) {
            strengthText.textContent = "Password strength";
            strengthBar.style.backgroundColor = "#e2e8f0";
        } else if (score <= 2) {
            strengthText.textContent = "Weak";
            strengthBar.style.backgroundColor = "#dc2626";
        } else if (score < 5) {
            strengthText.textContent = "Requirements incomplete";
            strengthBar.style.backgroundColor = "#f59e0b";
        } else {
            strengthText.textContent = "All requirements met";
            strengthBar.style.backgroundColor = "#16a34a";
        }
    }

    passwordInput.addEventListener("input", updatePasswordStrength);

    registerForm.addEventListener("submit", event => {
        const fullName = document.getElementById("fullName").value.trim();
        const password = passwordInput.value;
        const confirmed = document.getElementById("confirmPassword").value;
        let error = "";

        if (fullName.length < 2 || fullName.length > 100) {
            error = "Please enter a valid full name.";
        } else if (!Object.values(checkPassword(password)).every(Boolean)) {
            error = "Please satisfy all password requirements.";
        } else if (password !== confirmed) {
            error = "Passwords do not match.";
        } else if (!document.getElementById("terms").checked) {
            error = "Please accept the account requirements.";
        }

        // Only stop invalid submissions; the server validates every request.
        if (error) {
            event.preventDefault();
            message.textContent = error;
            message.className = "form-message error";
        }
    });
}
