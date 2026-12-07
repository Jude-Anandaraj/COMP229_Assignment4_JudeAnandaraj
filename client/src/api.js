/*
 * All calls to the backend API live here.
 * Vite forwards /api and /auth to the Express server (see vite.config.js).
 */
const authStorageKey = "portfolioAuth";

// The signed in user and token are kept in sessionStorage
export function readStoredAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(authStorageKey)) || null;
  } catch {
    return null;
  }
}

export function storeAuth(auth) {
  if (auth) {
    sessionStorage.setItem(authStorageKey, JSON.stringify(auth));
  } else {
    sessionStorage.removeItem(authStorageKey);
  }
}

// Called when the server says the token is missing or expired
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  const auth = readStoredAuth();
  if (auth?.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: "include",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth?.token) {
      onUnauthorized();
    }
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// Authentication
export const signup = (user) => request("/api/users", { method: "POST", body: user });
export const signin = (credentials) =>
  request("/auth/signin", { method: "POST", body: credentials });
export const signout = () => request("/auth/signout");

// Create, read, update and delete for one collection, e.g. crud("projects")
function crud(collection) {
  const base = `/api/${collection}`;
  return {
    list: () => request(base),
    read: (id) => request(`${base}/${id}`),
    create: (item) => request(base, { method: "POST", body: item }),
    update: (id, item) => request(`${base}/${id}`, { method: "PUT", body: item }),
    remove: (id) => request(`${base}/${id}`, { method: "DELETE" }),
    removeAll: () => request(base, { method: "DELETE" }),
  };
}

export const projectsApi = crud("projects");
export const qualificationsApi = crud("qualifications");
export const contactsApi = crud("contacts");
