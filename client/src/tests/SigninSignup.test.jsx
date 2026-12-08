import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { readStoredAuth } from "../api.js";
import Signin from "../pages/Signin.jsx";
import Signup from "../pages/Signup.jsx";
import { adminAuth, mockFetch, renderWithProviders } from "./testUtils.jsx";

function renderAuthPages(route) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<h1>Home page</h1>} />
      <Route path="/signin" element={<Signin />} />
      <Route path="/signup" element={<Signup />} />
    </Routes>,
    { route },
  );
}

describe("Sign in page", () => {
  it("checks the email and password before calling the server", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch();
    renderAuthPages("/signin");

    await user.type(screen.getByLabelText("Email address"), "admin");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByText("Enter an email address like name@example.com.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the server message when the email and password don't match", async () => {
    const user = userEvent.setup();
    mockFetch(401, { error: "Email and password don't match." });
    renderAuthPages("/signin");

    await user.type(screen.getByLabelText("Email address"), "admin@portfolio.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email and password don't match.");
    expect(readStoredAuth()).toBeNull();
  });

  it("saves the token and goes to the home page after a correct sign in", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(200, adminAuth);
    renderAuthPages("/signin");

    await user.type(screen.getByLabelText("Email address"), "admin@portfolio.com");
    await user.type(screen.getByLabelText("Password"), "correct-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("heading", { name: "Home page" })).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe("/auth/signin");
    expect(readStoredAuth()).toEqual(adminAuth);
  });
});

describe("Sign up page", () => {
  it("shows errors for a short password and passwords that do not match", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch();
    renderAuthPages("/signup");

    await user.type(screen.getByLabelText("Full name"), "Sam Lee");
    await user.type(screen.getByLabelText("Email address"), "sam.lee@example.com");
    await user.type(screen.getByLabelText("Password"), "abc");
    await user.type(screen.getByLabelText("Confirm password"), "abcd");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByText("Password must be at least 6 characters.")).toBeInTheDocument();
    expect(screen.getByText("The passwords do not match.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("creates the account (POST /api/users) and opens the sign in page with the email filled in", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(200, { message: "Successfully signed up!" });
    renderAuthPages("/signup");

    await user.type(screen.getByLabelText("Full name"), "Sam Lee");
    await user.type(screen.getByLabelText("Email address"), "sam.lee@example.com");
    await user.type(screen.getByLabelText("Password"), "Unity2026!");
    await user.type(screen.getByLabelText("Confirm password"), "Unity2026!");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(fetchMock.mock.calls[0][0]).toBe("/api/users");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: "Sam Lee",
      email: "sam.lee@example.com",
      password: "Unity2026!",
    });
    expect(await screen.findByText("Account created. Sign in with your email and password.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toHaveValue("sam.lee@example.com");
  });
});
