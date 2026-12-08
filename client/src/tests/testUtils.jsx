import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { storeAuth } from "../api.js";
import { AuthProvider } from "../context/AuthContext.jsx";

/*
 * Renders a page the same way main.jsx does (AuthProvider + router),
 * but with a MemoryRouter so the test can choose the starting url.
 * Pass auth to start the test as a signed in user.
 */
export function renderWithProviders(ui, { route = "/", auth = null } = {}) {
  if (auth) {
    storeAuth(auth);
  }
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </AuthProvider>,
  );
}

// A fake answer from the server, like the one fetch() gives back
export function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

// Replace fetch() so no test talks to the real backend
export function mockFetch(status = 200, body = {}) {
  const fetchMock = vi.fn().mockResolvedValue(fakeResponse(status, body));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export const adminAuth = {
  token: "test-token",
  user: { _id: "1", name: "Portfolio Admin", email: "admin@portfolio.com", role: "admin" },
};

export const userAuth = {
  token: "test-token",
  user: { _id: "2", name: "Test User", email: "test.user@example.com", role: "user" },
};
