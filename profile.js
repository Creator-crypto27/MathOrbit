
import { supabase } from "./supabase.js";

const loading = document.getElementById("profile-loading");
const content = document.getElementById("profile-content");
const usernameElement = document.getElementById("profile-username");
const fullnameElement = document.getElementById("profile-fullname");
const message = document.getElementById("profile-message");
const logoutButton = document.getElementById("logout-button");
const usernameForm = document.getElementById("username-form");
const newUsernameInput = document.getElementById("new-username");
const usernameStatus = document.getElementById("username-status");
const usernameButton = document.getElementById("username-button");
function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `message show ${type}`;
}

async function loadProfile() {
    try {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;

        if (!session) {
            window.location.replace("./auth.html");
            return;
        }

        const { data: profile, error } = await supabase
            .from("profiles")
            .select("username, full_name")
            .eq("id", session.user.id)
            .maybeSingle();

        if (error) throw error;

        if (!profile) {
            throw new Error("Your profile could not be found.");
        }

        usernameElement.textContent = "@" + profile.username;
        fullnameElement.textContent = profile.full_name || "MathOrbit Student";

        loading.hidden = true;
        content.hidden = false;

    } catch (error) {
        loading.hidden = true;
        showMessage(error.message || "Unable to load your profile.");
        console.error("Profile error:", error);
    }
}

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";

    const { error } = await supabase.auth.signOut();

    if (error) {
        showMessage(error.message);
        logoutButton.disabled = false;
        logoutButton.textContent = "Log Out";
        return;
    }

    window.location.replace("./auth.html");
});
usernameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newUsername = newUsernameInput.value.trim();

    if (!/^[A-Za-z0-9_]{3,24}$/.test(newUsername)) {
        usernameStatus.textContent =
            "Username must be 3–24 characters and contain only letters, numbers, and underscores.";
        usernameStatus.className = "message show error";
        return;
    }

    usernameButton.disabled = true;
    usernameButton.textContent = "Updating...";

    try {
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;

        if (!session) {
            window.location.replace("./auth.html");
            return;
        }

        const { data: existingUser, error: checkError } =
            await supabase
                .from("profiles")
                .select("id")
                .eq("username", newUsername)
                .maybeSingle();

        if (checkError) throw checkError;

        if (existingUser && existingUser.id !== session.user.id) {
            throw new Error("This username is already taken.");
        }

        const { error: updateError } = await supabase
            .from("profiles")
            .update({ username: newUsername })
            .eq("id", session.user.id);

        if (updateError) throw updateError;

        usernameElement.textContent = "@" + newUsername;

        usernameStatus.textContent =
            "Username updated successfully!";
        usernameStatus.className = "message show success";

        newUsernameInput.value = "";

    } catch (error) {
        usernameStatus.textContent =
            error.message || "Unable to update username.";
        usernameStatus.className = "message show error";

    } finally {
        usernameButton.disabled = false;
        usernameButton.textContent = "Update Username";
    }
});
loadProfile();
