import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { readStoredAuth } from "../api.js";
import Layout from "../components/Layout.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Services from "../pages/Services.jsx";
import { mockFetch, renderWithProviders, userAuth } from "./testUtils.jsx";

// A small copy of the routes in App.jsx with simple pages
function renderSite(route, auth) {
  return renderWithProviders(
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<h1>Home page</h1>} />
        <Route path="/signin" element={<h1>Sign in page</h1>} />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <h1>Messages page</h1>
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>,
    { route, auth },
  );
}

describe("Navigation menu (Layout)", () => {
  it("shows Sign in and Sign up to a visitor, but not Messages", () => {
    renderSite("/");
    const nav = within(screen.getByRole("navigation"));

    for (const page of ["Home", "About", "Projects", "Education", "Services", "Contact"]) {
      expect(nav.getByRole("link", { name: page })).toBeInTheDocument();
    }
    expect(nav.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(nav.getByRole("link", { name: "Sign up" })).toBeInTheDocument();
    expect(nav.queryByRole("link", { name: "Messages" })).not.toBeInTheDocument();
  });

  it("shows Messages and Sign out to a signed in user, and Sign out signs them out", async () => {
    const user = userEvent.setup();
    mockFetch(200, { message: "signed out" }); // GET /auth/signout
    renderSite("/", userAuth);
    const nav = within(screen.getByRole("navigation"));

    expect(nav.getByRole("link", { name: "Messages" })).toBeInTheDocument();
    await user.click(nav.getByRole("link", { name: "Sign out" }));

    expect(nav.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(readStoredAuth()).toBeNull();
  });
});

describe("ProtectedRoute", () => {
  it("sends a visitor who opens /messages to the sign in page", () => {
    renderSite("/messages");
    expect(screen.getByRole("heading", { name: "Sign in page" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Messages page" })).not.toBeInTheDocument();
  });

  it("lets a signed in user open /messages", () => {
    renderSite("/messages", userAuth);
    expect(screen.getByRole("heading", { name: "Messages page" })).toBeInTheDocument();
  });
});

describe("Services page", () => {
  it("shows the four services with WebP images (top ones load first, the rest lazy)", () => {
    renderWithProviders(<Services />, { route: "/services" });

    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual(["Programming", "Web development", "Game development", "3D assets"]);

    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(4);
    images.forEach((img) => expect(img.getAttribute("src")).toMatch(/\.webp$/));
    expect(images[0]).toHaveAttribute("loading", "eager");
    expect(images[0]).toHaveAttribute("fetchpriority", "high");
    expect(images[3]).toHaveAttribute("loading", "lazy");
  });
});
