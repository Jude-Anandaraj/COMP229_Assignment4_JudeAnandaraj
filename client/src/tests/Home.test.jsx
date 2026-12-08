import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Home from "../pages/Home.jsx";
import { renderWithProviders } from "./testUtils.jsx";

describe("Home page", () => {
  it("shows my name, the latest update, the mission, and links to the other pages", () => {
    renderWithProviders(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "Jude Anandaraj" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Deployed with CI/CD" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What I am aiming at" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About me" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
    expect(document.title).toBe("Home | Jude Anandaraj");
  });

  it("shows the receipt of a sent contact message, and Dismiss removes it", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem(
      "contactSubmission",
      JSON.stringify({
        firstName: "Sam",
        lastName: "Lee",
        contactNumber: "416-555-0199",
        emailAddress: "sam.lee@example.com",
        message: "I would like to talk about a game project.",
      }),
    );
    renderWithProviders(<Home />);

    expect(screen.getByRole("heading", { name: "Thanks, Sam." })).toBeInTheDocument();
    expect(screen.getByText("sam.lee@example.com")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("heading", { name: "Thanks, Sam." })).not.toBeInTheDocument();
    expect(sessionStorage.getItem("contactSubmission")).toBeNull();
  });
});
