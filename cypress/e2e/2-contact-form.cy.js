/*
 * The contact form: checking the fields and sending a message.
 */
describe("Contact form", () => {
  beforeEach(() => {
    cy.visit("/contact");
  });

  it("shows an error under every field when the empty form is sent", () => {
    cy.contains("button", "Send message").click();
    cy.contains("Enter a first name.").should("be.visible");
    cy.contains("Enter a last name.").should("be.visible");
    cy.contains("Enter a contact number with at least 10 digits.").should("be.visible");
    cy.contains("Enter an email address like name@example.com.").should("be.visible");
    cy.contains("Enter a message of at least a short sentence.").should("be.visible");
    cy.location("pathname").should("eq", "/contact");
  });

  it("sends a message and shows the receipt on the home page", () => {
    // The save request is answered by Cypress (cy.intercept), so the test
    // does not add a fake message to the real database every time it runs.
    cy.intercept("POST", "/api/contacts", { statusCode: 201, body: { _id: "cypress-test" } }).as(
      "saveMessage",
    );

    cy.get("#firstName").type("Cypress");
    cy.get("#lastName").type("Tester");
    cy.get("#contactNumber").type("416-555-0199");
    cy.get("#emailAddress").type("cypress.tester@example.com");
    cy.get("#message").type("Hello Jude, this message was sent by an end-to-end test.");
    cy.contains("button", "Send message").click();

    // The form sends the right data to the API
    cy.wait("@saveMessage").its("request.body").should("deep.equal", {
      firstname: "Cypress",
      lastname: "Tester",
      email: "cypress.tester@example.com",
      contactNumber: "416-555-0199",
      message: "Hello Jude, this message was sent by an end-to-end test.",
    });

    // and the user is back on the home page with a receipt
    cy.location("pathname").should("eq", "/");
    cy.contains("h2", "Thanks, Cypress.").should("be.visible");
    cy.get(".receipt").should("contain", "cypress.tester@example.com").and("contain", "416-555-0199");
    cy.scrollTo("top");
    cy.screenshot("contact-receipt-on-home-page", { capture: "viewport" });

    cy.contains("button", "Dismiss").click();
    cy.get(".receipt").should("not.exist");
  });
});
