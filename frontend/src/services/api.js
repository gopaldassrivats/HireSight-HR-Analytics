const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "hiresight_token";

export const authStorage = {
    getToken: () => localStorage.getItem(TOKEN_KEY),
    setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY)
};

async function request(path, options = {}) {
    const token = authStorage.getToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {})
        }
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && path !== "/auth/login") authStorage.clear();
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
    return data;
}

export const api = {
    login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
    getMe: () => request("/auth/me"),
    getCandidates: () => request("/candidates"),
    getJobs: () => request("/jobs"),
    getApplications: () => request("/applications"),
    getNotifications: () => request("/notifications"),
    markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllNotificationsRead: () => request("/notifications/read-all", { method: "PATCH" }),
    createCandidate: (payload) => request("/candidates", { method: "POST", body: JSON.stringify(payload) }),
    updateCandidate: (id, payload) => request(`/candidates/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteCandidate: (id) => request(`/candidates/${id}`, { method: "DELETE" }),
    createJob: (payload) => request("/jobs", { method: "POST", body: JSON.stringify(payload) }),
    updateJob: (id, payload) => request(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteJob: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
    createApplication: (payload) => request("/applications", { method: "POST", body: JSON.stringify(payload) }),
    updateApplication: (id, payload) => request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    deleteApplication: (id) => request(`/applications/${id}`, { method: "DELETE" })
};
