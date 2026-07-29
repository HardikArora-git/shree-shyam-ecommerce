export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

let csrfToken = "";

function getCookie(name) {
  const item = document.cookie.split(";").find((cookie) => cookie.trim().startsWith(`${name}=`));
  return item ? decodeURIComponent(item.split("=")[1]) : "";
}

export async function ensureCsrf() {
  const response = await fetch(`${API_BASE}/login/csrf/`, { credentials: "include" });
  if (!response.ok) throw new Error("Unable to initialize security token");

  const data = await response.json();
  csrfToken = data.csrfToken || csrfToken;
}

export async function api(path, options = {}) {
  const method = options.method || "GET";

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    await ensureCsrf();
  }

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(!["GET", "HEAD", "OPTIONS"].includes(method)
        ? { "X-CSRFToken": csrfToken || getCookie("csrftoken") }
        : {}),
      ...options.headers,
    },
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : {};

  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}