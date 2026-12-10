const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const API_BASE = rawApiUrl ? `${rawApiUrl}/api` : "/api";

export function getToken() {
  return localStorage.getItem("ecoroute_token");
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("ecoroute_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(token, user) {
  localStorage.setItem("ecoroute_token", token);
  localStorage.setItem("ecoroute_user", JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem("ecoroute_token");
  localStorage.removeItem("ecoroute_user");
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }
  if (!res.ok) {
    throw new Error(data?.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => apiRequest("/health"),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => apiRequest("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  forgotPassword: (payload) => apiRequest("/auth/forgot-password", { method: "POST", body: JSON.stringify(payload) }),
  me: () => apiRequest("/auth/me"),
  drivers: () => apiRequest("/users/drivers"),

  getRequests: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== "All") qs.append(k, v);
    });
    const q = qs.toString();
    return apiRequest(`/requests${q ? `?${q}` : ""}`);
  },
  getRequest: (id) => apiRequest(`/requests/${id}`),
  createRequest: (payload) => apiRequest("/requests", { method: "POST", body: JSON.stringify(payload) }),
  updateRequest: (id, payload) => apiRequest(`/requests/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  evaluateAi: (id) => apiRequest(`/requests/${id}/evaluate-ai`),
  assignAi: (id) => apiRequest(`/requests/${id}/assign-ai`, { method: "POST" }),
  assignManual: (id, payload) => apiRequest(`/requests/${id}/assign-manual`, { method: "POST", body: JSON.stringify(payload) }),
  updateStatus: (id, payload) => apiRequest(`/requests/${id}/status`, { method: "PATCH", body: JSON.stringify(payload) }),

  getVehicles: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== "All") qs.append(k, v);
    });
    const q = qs.toString();
    return apiRequest(`/vehicles${q ? `?${q}` : ""}`);
  },
  createVehicle: (payload) => apiRequest("/vehicles", { method: "POST", body: JSON.stringify(payload) }),
  updateVehicle: (id, payload) => apiRequest(`/vehicles/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  simulateGpsStep: () => apiRequest("/vehicles/simulate-gps-step", { method: "POST" }),

  getRoutes: () => apiRequest("/routes"),
  optimizeRoute: (vehicleId) => apiRequest(`/routes/optimize/${vehicleId}`, { method: "POST" }),
  recalculateAll: () => apiRequest("/routes/recalculate-all", { method: "POST" }),

  getIncidents: () => apiRequest("/incidents"),
  createIncident: (payload) => apiRequest("/incidents", { method: "POST", body: JSON.stringify(payload) }),
  resolveIncident: (id) => apiRequest(`/incidents/${id}/resolve`, { method: "PATCH" }),

  getSmartBins: () => apiRequest("/smart-bins"),
  simulateSmartBinPing: (payload = {}) =>
    apiRequest("/smart-bins/simulate-ping", { method: "POST", body: JSON.stringify(payload) }),

  getDashboardAnalytics: () => apiRequest("/analytics/dashboard"),
  getFuelEmissions: () => apiRequest("/analytics/fuel-emissions"),
  getReportsSummary: () => apiRequest("/reports/summary"),

  getNotifications: (role) => apiRequest(`/notifications${role ? `?role=${role}` : ""}`),
  markAllRead: () => apiRequest("/notifications/read-all", { method: "PATCH" }),

  resetDemo: () => apiRequest("/demo/reset", { method: "POST" }),
};

export function exportToCsv(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? "";
          const str = typeof val === "object" ? JSON.stringify(val) : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
