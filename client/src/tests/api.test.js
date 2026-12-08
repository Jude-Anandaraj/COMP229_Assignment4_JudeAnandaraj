import { describe, expect, it, vi } from "vitest";
import {
  projectsApi,
  readStoredAuth,
  setUnauthorizedHandler,
  storeAuth,
} from "../api.js";
import { adminAuth, mockFetch } from "./testUtils.jsx";

describe("api.js – saving the signed in user", () => {
  it("saves the user and token in sessionStorage and reads them back", () => {
    storeAuth(adminAuth);
    expect(readStoredAuth()).toEqual(adminAuth);
  });

  it("removes the user when storeAuth(null) is called (sign out)", () => {
    storeAuth(adminAuth);
    storeAuth(null);
    expect(readStoredAuth()).toBeNull();
  });

  it("returns null instead of crashing when the saved value is broken", () => {
    sessionStorage.setItem("portfolioAuth", "{not json");
    expect(readStoredAuth()).toBeNull();
  });
});

describe("api.js – requests to the backend", () => {
  it("sends the JWT token and the JSON body when creating a project", async () => {
    storeAuth(adminAuth);
    const fetchMock = mockFetch(201, { _id: "p1", title: "New game" });

    const result = await projectsApi.create({ title: "New game" });

    expect(result).toEqual({ _id: "p1", title: "New game" });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/projects");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer test-token");
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(options.body)).toEqual({ title: "New game" });
  });

  it("does not send an Authorization header when nobody is signed in", async () => {
    const fetchMock = mockFetch(200, []);
    await projectsApi.list();
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("throws the error message that the server sends back", async () => {
    mockFetch(400, { error: "Title is required" });
    await expect(projectsApi.create({})).rejects.toThrow("Title is required");
  });

  it("calls the unauthorized handler when the saved token is rejected (401)", async () => {
    storeAuth(adminAuth);
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    mockFetch(401, { error: "invalid token" });

    await expect(projectsApi.list()).rejects.toThrow("invalid token");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("shows a clear message when the server cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(projectsApi.list()).rejects.toThrow(
      "Cannot reach the server. Is the backend running?",
    );
  });
});
