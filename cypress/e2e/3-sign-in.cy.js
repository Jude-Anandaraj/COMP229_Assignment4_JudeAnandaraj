/*
 * Sign in, sign up and the pages that need an account.
 * These tests use the real API but never change the database.
 */
describe("Sign in and protected pages", () => {
  it("asks a visitor to sign in on the Projects page", () => {
    cy.visit("/projects");
    cy.contains("Sign in to see my projects.").should("be.visible");
    cy.get(".page").contains("a", "Sign in").click();
    cy.location("pathname").should("eq", "/signin");
  });

  it("sends a visitor who opens /messages to the sign in page", () => {
    cy.visit("/messages");
    cy.location("pathname").should("eq", "/signin");
    cy.get("h1").should("have.text", "Sign in");
  });

  it("checks the sign in form before calling the server", () => {
    cy.visit("/signin");
    cy.get("#email").type("not-an-email");
    cy.get(".auth-form").contains("button", "Sign in").click();
    cy.contains("Enter an email address like name@example.com.").should("be.visible");
    cy.contains("Enter your password.").should("be.visible");
  });

  it("shows the server error for a wrong email or password", () => {
    cy.intercept("POST", "/auth/signin").as("signin");
    cy.visit("/signin");
    cy.get("#email").type("nobody@example.com");
    cy.get("#password").type("wrong-password");
    cy.get(".auth-form").contains("button", "Sign in").click();

    cy.wait("@signin").its("response.statusCode").should("eq", 401);
    cy.get("[role=alert]").should("contain", "Email and password don't match.");
    cy.location("pathname").should("eq", "/signin");
  });

  it("shows and hides the password", () => {
    cy.visit("/signin");
    cy.get("#password").type("secret123").should("have.attr", "type", "password");
    cy.get("button[aria-label='Show password']").click();
    cy.get("#password").should("have.attr", "type", "text");
  });

  it("checks the sign up form (short password, passwords that do not match)", () => {
    cy.visit("/signup");
    cy.get("#name").type("Cypress Tester");
    cy.get("#email").type("cypress.tester@example.com");
    cy.get("#password").type("abc");
    cy.contains(".strength-label", "Too short").should("be.visible");
    cy.get("#confirmPassword").type("abcd");
    cy.contains("button", "Create account").click();
    cy.contains("Password must be at least 6 characters.").should("be.visible");
    cy.contains("The passwords do not match.").should("be.visible");
    cy.location("pathname").should("eq", "/signup");
  });
});
