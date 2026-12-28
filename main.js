
import { supabase } from "./supabase.js";

const accountArea = document.getElementById("account-area");

async function updateAccount(session) {
    if (!accountArea) return;

    accountArea.replaceChildren();

    // Visitor is not logged in
    if (!session) {
        const loginLink = document.createElement("a");
        loginLink.href = "./auth.html";
        loginLink.textContent = "Login / Register";
        loginLink.className = "account-login";

        accountArea.appendChild(loginLink);
        return;
    }

    // Retrieve the student's public username
    const { data: profile, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", session.user.id)
        .maybeSingle();

    const username = profile?.username || "Student";

    // Create profile link
    const profileLink = document.createElement("a");
    profileLink.href = "./profile.html";
    profileLink.className = "profile-link";
    profileLink.setAttribute("aria-label", "Open student profile");

    const icon = document.createElement("span");
    icon.className = "profile-icon";
    icon.textContent = "👤";

    const name = document.createElement("span");
    name.textContent = username;

    profileLink.append(icon, name);
    accountArea.appendChild(profileLink);

    if (error) {
        console.error("Profile loading error:", error.message);
    }
}

// Listen for login, logout and existing sessions.
supabase.auth.onAuthStateChange((event, session) => {
    updateAccount(session);
});

console.log("MathOrbit authentication navigation initialized.");

