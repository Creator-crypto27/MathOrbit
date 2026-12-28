
import { supabase } from "./supabase.js";

const form = document.getElementById("reset-form");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");

function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `message show ${type}`;
}

let recoverySessionAvailable = false;

// Detect the password-recovery session from Supabase.
supabase.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
        recoverySessionAvailable = true;
        showMessage("You can now choose your new password.", "success");
    }
});

// Also check whether a recovery session is already available.
async function checkSession() {
    const { data, error } = await supabase.auth.getSession();

    if (!error && data.session) {
        recoverySessionAvailable = true;
    }
}

checkSession();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Updating...";

    try {
        const { data, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!data.session || !recoverySessionAvailable) {
            throw new Error(
                "Please open the password-reset link from your email again."
            );
        }

        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) throw error;

        showMessage(
            "Password updated successfully. Redirecting to login...",
            "success"
        );

        await supabase.auth.signOut();

        setTimeout(() => {
            window.location.href = "./auth.html";
        }, 2000);

    } catch (error) {
        showMessage(error.message || "Unable to update password.");
        submitButton.disabled = false;
        submitButton.textContent = "Update Password";
    }
});
