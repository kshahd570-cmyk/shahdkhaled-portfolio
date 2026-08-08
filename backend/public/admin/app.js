/* ============================================================
   Admin Dashboard - Front-end logic
   Talks to the backend REST API:
     POST   /api/admin/login        -> get a JWT
     GET    /api/admin/me           -> validate stored token
     GET    /api/messages           -> list messages (protected)
     DELETE /api/messages/:id       -> delete a message (protected)
============================================================ */

const API_BASE = "/api";
const TOKEN_KEY = "portfolio_admin_token";
const PAGE_SIZE = 10;

let currentPage=1

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// Wraps fetch, adds the Authorization header when a token exists.
async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;
    if (options.body) headers["Content-Type"] = "application/json";

    const response = await fetch(API_BASE + url, { ...options, headers });

    let data = null;
    try {
        data = await response.json();
    } catch (e) {
        data = null;
    }

    if (!response.ok) {
        const err = new Error((data && data.message) || "Request failed");
        err.status = response.status;
        throw err;
    }

    return data;
}

function showError(element, message) {
    element.textContent = message;
    element.hidden = false;
}

function hideError(element) {
    element.hidden = true;
}

function formatDate(value) {
    const d = new Date(value);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/* ------------------------------------------------------------------ */
/* DOM references                                                      */
/* ------------------------------------------------------------------ */

const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const loginBtn = document.getElementById("login-btn");
const loginError = document.getElementById("login-error");
const adminName = document.getElementById("admin-name");
const logoutBtn = document.getElementById("logout-btn");
const refreshBtn = document.getElementById("refresh-btn");
const totalMessages = document.getElementById("total-messages");
const thisPageCount = document.getElementById("this-page-count");
const pageInfo = document.getElementById("page-info");
const pageLabel = document.getElementById("page-label");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const loading = document.getElementById("loading");
const errorBanner = document.getElementById("error-banner");
const emptyState = document.getElementById("empty-state");
const messagesBody = document.getElementById("messages-body");

/* ------------------------------------------------------------------ */
/* Views                                                               */
/* ------------------------------------------------------------------ */

function showLogin() {
    loginView.hidden = false;
    dashboardView.hidden = true;
}

function showDashboard(username) {
    adminName.textContent = username || "admin";
    loginView.hidden = true;
    dashboardView.hidden = false;
}

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    hideError(loginError);

    const username = loginForm.username.value.trim();
    const password = loginForm.password.value;

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {
        const data = await apiFetch("/admin/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });

        setToken(data.token);
        showDashboard(data.admin.username);
        await loadMessages(1);
    } catch (err) {
        showError(loginError, err.message || "Login failed. Please try again.");
        loginForm.password.value = "";
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Log In";
    }
});

/* ------------------------------------------------------------------ */
/* Messages: load, render, delete, paginate                            */
/* ------------------------------------------------------------------ */

async function loadMessages(page) {
    loading.hidden = false;
    errorBanner.hidden = true;
    emptyState.hidden = true;
    messagesBody.innerHTML = "";

    try {
        const data = await apiFetch(
            `/messages?page=${page}&limit=${PAGE_SIZE}`
        );

        currentPage = data.page;
        renderMessages(data);
    } catch (err) {
        // If the token is invalid/expired, send the user back to login
        if (err.status === 401) {
            clearToken();
            showLogin();
            return;
        }
        showError(errorBanner, err.message || "Could not load messages.");
    } finally {
        loading.hidden = true;
    }
}

function renderMessages(data) {
    const { data: messages, total, page, totalPages } = data;

    totalMessages.textContent = total;
    thisPageCount.textContent = messages.length;
    pageInfo.textContent = `${page} / ${totalPages}`;
    pageLabel.textContent = `Page ${page} of ${totalPages}`;

    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= totalPages;

    if (messages.length === 0) {
        emptyState.hidden = false;
        return;
    }

    messagesBody.innerHTML = messages
        .map(
            (m, i) => `
        <tr>
            <td>${(page - 1) * PAGE_SIZE + i + 1}</td>
            <td><strong>${escapeHtml(m.name)}</strong></td>
            <td>${escapeHtml(m.email)}</td>
            <td class="td-message">${escapeHtml(m.message)}</td>
            <td class="td-date">${formatDate(m.createdAt)}</td>
            <td>
                <button class="btn-delete" data-id="${m._id}">
                    Delete
                </button>
            </td>
        </tr>`
        )
        .join("");

    // Attach delete handlers (event delegation would also work, this is clearer)
    messagesBody.querySelectorAll(".btn-delete").forEach((btn) => {
        btn.addEventListener("click", () => deleteMessage(btn.dataset.id));
    });
}

// Escape user-supplied text so it cannot inject HTML into the dashboard
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function deleteMessage(id) {
    if (!confirm("Delete this message permanently?")) return;

    try {
        await apiFetch(`/messages/${id}`, { method: "DELETE" });
        // Reload the current page (or go back one page if it became empty)
        const remaining = messagesBody.querySelectorAll("tr").length - 1;
        const targetPage = remaining === 0 && currentPage > 1 ? currentPage - 1 : currentPage;
        await loadMessages(targetPage);
    } catch (err) {
        if (err.status === 401) {
            clearToken();
            showLogin();
            return;
        }
        showError(errorBanner, err.message || "Could not delete the message.");
    }
}

/* ------------------------------------------------------------------ */
/* Pagination buttons                                                  */
/* ------------------------------------------------------------------ */

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) loadMessages(currentPage - 1);
});

nextBtn.addEventListener("click", () => {
    loadMessages(currentPage + 1);
});

/* ------------------------------------------------------------------ */
/* Refresh + Logout                                                    */
/* ------------------------------------------------------------------ */

refreshBtn.addEventListener("click", () => loadMessages(currentPage));

logoutBtn.addEventListener("click", () => {
    clearToken();
    showLogin();
});

/* ------------------------------------------------------------------ */
/* On page load: if a token exists, validate it and show the dashboard */
/* ------------------------------------------------------------------ */

(async function init() {
    if (!getToken()) {
        showLogin();
        return;
    }

    try {
        const data = await apiFetch("/admin/me");
        showDashboard(data.admin.username);
        await loadMessages(1);
    } catch (err) {
        clearToken();
        showLogin();
    }
})();
