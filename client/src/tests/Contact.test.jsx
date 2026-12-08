import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Contact from "../pages/Contact.jsx";
import Home from "../pages/Home.jsx";
import { mockFetch, renderWithProviders, userAuth } from "./testUtils.jsx";

// Contact page plus the Home page, because a sent message goes back to Home
function renderContact(options) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>,
    { route: "/contact", ...options },
  );
}

async function fillForm(user, values) {
  if (values.firstName) await user.type(screen.getByLabelText("First name"), values.firstName);
  if (values.lastName) await user.type(screen.getByLabelText("Last name"), values.lastName);
  if (values.phone) await user.type(screen.getByLabelText("Contact number"), values.phone);
  if (values.email) await user.type(screen.getByLabelText("Email address"), values.email);
  if (values.message) await user.type(screen.getByLabelText("Message"), values.message);
}

const goodValues = {
  firstName: "Sam",
  lastName: "Lee",
  phone: "(416) 555 0199",
  email: "sam.lee@example.com",
  message: "I would like to talk about a game project.",
};

describe("Contact page", () => {
  it("shows an error for every field when the empty form is sent, and sends nothing", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch();
    renderContact();

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(screen.getByText("Enter a first name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a last name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a contact number with at least 10 digits.")).toBeInTheDocument();
    expect(screen.getByText("Enter an email address like name@example.com.")).toBeInTheDocument();
    expect(screen.getByText("Enter a message of at least a short sentence.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not accept a phone number with less than 10 digits or a bad email", async () => {
    const user = userEvent.setup();
    renderContact();
    await fillForm(user, { ...goodValues, phone: "555-0199", email: "sam.lee" });

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(screen.getByLabelText("Contact number")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("First name")).toHaveAttribute("aria-invalid", "false");
  });

  it("saves a valid message (POST /api/contacts) and shows the receipt on the Home page", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(201, { _id: "c1" });
    renderContact();
    await fillForm(user, goodValues);

    await user.click(screen.getByRole("button", { name: "Send message" }));

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/contacts");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      firstname: "Sam",
      lastname: "Lee",
      email: "sam.lee@example.com",
      contactNumber: "(416) 555 0199",
      message: "I would like to talk about a game project.",
    });
    // Back on the Home page with the receipt
    expect(await screen.findByRole("heading", { name: "Thanks, Sam." })).toBeInTheDocument();
  });

  it("shows the server error and stays on the page when saving fails", async () => {
    const user = userEvent.setup();
    mockFetch(500, { error: "Database is not available" });
    renderContact();
    await fillForm(user, goodValues);

    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Database is not available");
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });

  it("fills in and locks the email of a signed in user", () => {
    renderContact({ auth: userAuth });
    const email = screen.getByLabelText("Email address");
    expect(email).toHaveValue("test.user@example.com");
    expect(email).toHaveAttribute("readonly");
  });
});
