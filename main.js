import { supabase } from "./supabase.js";

const accountArea = document.getElementById("account-area");

let renderRequest = 0;

async function updateAccount(session) {
    const currentRequest = ++renderRequest;

    if (!accountArea) return;

    const dashboardLink = document.createElement("a");
dashboardLink.href = "./dashboard.html";
dashboardLink.className = "dashboard-nav-link";
dashboardLink.textContent = "Dashboard";

accountArea.replaceChildren(profileLink, dashboardLink);

    if (!session) {
        const loginLink = document.createElement("a");
        loginLink.href = "./auth.html";
        loginLink.textContent = "Login / Register";
        loginLink.className = "account-login";

        accountArea.appendChild(loginLink);
        return;
    }

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", session.user.id)
        .maybeSingle();

    // Ignore outdated requests.
    if (currentRequest !== renderRequest) return;

    const profileLink = document.createElement("a");
    profileLink.href = "./profile.html";
    profileLink.className = "profile-link";
    profileLink.setAttribute("aria-label", "Open student profile");

    const icon = document.createElement("span");
    icon.className = "profile-icon";
    icon.textContent = "👤";

    const name = document.createElement("span");
    name.textContent = profile?.username || "Student";

    profileLink.append(icon, name);
    accountArea.replaceChildren(profileLink);

    if (error) {
        console.error("Profile loading error:", error.message);
    }
}

supabase.auth.onAuthStateChange((event, session) => {
    updateAccount(session);
});

console.log("MathOrbit authentication navigation initialized.");
