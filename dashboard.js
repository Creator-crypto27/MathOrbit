
import { supabase } from "./supabase.js";

const loading = document.getElementById("dashboard-loading");
const content = document.getElementById("dashboard-content");
const studentName = document.getElementById("student-name");
const studentUsername = document.getElementById("student-username");
const message = document.getElementById("dashboard-message");
const logoutButton = document.getElementById("logout-button");

function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `message show ${type}`;
}

async function loadDashboard() {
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
            throw new Error("Student profile not found.");
        }

        studentName.textContent =
            profile.full_name || "MathOrbit Student";

        studentUsername.textContent =
            "@" + profile.username;

        loading.hidden = true;
        content.hidden = false;

    } catch (error) {
        loading.hidden = true;
        showMessage(error.message || "Unable to load dashboard.");
        console.error("Dashboard error:", error);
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

loadDashboard();
