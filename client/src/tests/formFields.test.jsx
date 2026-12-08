import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import FormField from "../components/FormField.jsx";
import PasswordField from "../components/PasswordField.jsx";

// PasswordField needs a value and onChange, so the tests type into this small wrapper
function PasswordWithState({ showStrength = false }) {
  const [value, setValue] = useState("");
  return (
    <PasswordField
      id="password"
      label="Password"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      showStrength={showStrength}
    />
  );
}

describe("FormField", () => {
  it("shows the label and connects it to the input", () => {
    render(<FormField id="email" label="Email address" value="" onChange={() => {}} />);
    expect(screen.getByLabelText("Email address")).toHaveAttribute("id", "email");
  });

  it("shows the error message and marks the input as invalid", () => {
    render(
      <FormField
        id="email"
        label="Email address"
        value="abc"
        onChange={() => {}}
        error="Enter an email address like name@example.com."
      />,
    );
    const input = screen.getByLabelText("Email address");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter an email address like name@example.com.");
  });
});

describe("PasswordField", () => {
  it("hides the password, and the Show button makes it visible", async () => {
    const user = userEvent.setup();
    render(<PasswordWithState />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("rates a short password as Too short and a long mixed one as Strong", async () => {
    const user = userEvent.setup();
    render(<PasswordWithState showStrength />);
    const input = screen.getByLabelText("Password");

    await user.type(input, "abc");
    expect(screen.getByText("Too short")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "Unity2026!Jude");
    expect(screen.getByText("Strong")).toBeInTheDocument();
  });
});
