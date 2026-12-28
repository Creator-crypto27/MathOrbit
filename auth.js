
import { supabase } from "./supabase.js";

const form = document.getElementById("auth-form");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");

const usernameGroup = document.getElementById("username-group");
const confirmGroup = document.getElementById("confirm-group");

const signupTab = document.getElementById("signup-tab");
const loginTab = document.getElementById("login-tab");

const submitButton = document.getElementById("submit-button");
const forgotButton = document.getElementById("forgot-password");

const title = document.getElementById("form-title");
const subtitle = document.getElementById("form-subtitle");
const message = document.getElementById("message");

let mode = "signup";

function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `message show ${type}`;
}

function clearMessage() {
    message.textContent = "";
    message.className = "message";
}

function setMode(newMode) {
    mode = newMode;
    clearMessage();

    const isSignup = mode === "signup";

    usernameGroup.hidden = !isSignup;
    confirmGroup.hidden = !isSignup;

    usernameInput.required = isSignup;
    confirmInput.required = isSignup;

    signupTab.classList.toggle("active", isSignup);
    loginTab.classList.toggle("active", !isSignup);

    title.textContent = isSignup ? "Join MathOrbit" : "Welcome Back";
    subtitle.textContent = isSignup
        ? "Your mathematics journey starts here."
        : "Continue your mathematics journey.";

    submitButton.textContent = isSignup
        ? "Create Account"
        : "Login";

    passwordInput.autocomplete = isSignup
        ? "new-password"
        : "current-password";
}

signupTab.addEventListener("click", () => setMode("signup"));
loginTab.addEventListener("click", () => setMode("login"));

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitButton.disabled = true;
    submitButton.textContent = "Please wait...";

    try {
        if (mode === "signup") {
            const username = usernameInput.value.trim();

            if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
                throw new Error(
                    "Username must contain 3–24 letters, numbers or underscores."
                );
            }

            if (password.length < 8) {
                throw new Error(
                    "Password must contain at least 8 characters."
                );
            }

            if (password !== confirmInput.value) {
                throw new Error("Passwords do not match.");
            }

            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username: username
                    },
                    emailRedirectTo: new URL(
                        "./index.html",
                        window.location.href
                    ).toString()
                }
            });

            if (error) throw error;

            if (data.session) {
                showMessage(
                    "Your account has been created. Welcome to MathOrbit!",
                    "success"
                );
            } else {
                showMessage(
                    "Registration received! Check your email for the confirmation link. Your account will be ready after confirmation.",
                    "success"
                );
            }

            form.reset();

        } else {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            showMessage("Login successful! Redirecting...", "success");

            window.location.href = "./index.html";
        }

    } catch (error) {
        showMessage(error.message || "Something went wrong.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = mode === "signup"
            ? "Create Account"
            : "Login";
    }
});

forgotButton.addEventListener("click", async () => {
    clearMessage();

    const email = emailInput.value.trim();

    if (!email) {
        showMessage("Enter your email address first.");
        emailInput.focus();
        return;
    }

    forgotButton.disabled = true;

    try {
        const { error } = await supabase.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: new URL(
                    "./reset-password.html",
                    window.location.href
                ).toString()
            }
        );

        if (error) throw error;

        showMessage(
            "If an account exists for this address, password recovery instructions will be sent.",
            "success"
        );

    } catch (error) {
        showMessage(error.message || "Unable to request password recovery.");
    } finally {
        forgotButton.disabled = false;
    }
});

setMode("signup");
