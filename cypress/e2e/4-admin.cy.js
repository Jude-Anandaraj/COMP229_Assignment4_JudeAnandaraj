/*
 * The admin signs in with the real API and sees the data from MongoDB Atlas.
 * These tests only read data. They run only when the password is given:
 *   CYPRESS_ADMIN_PASSWORD=... npm run cy:run
 * (the password is never saved in the code)
 */
const adminEmail = "admin@portfolio.com";

describe("Admin (signed in)", () => {
  beforeEach(function () {
    // cy.env() reads CYPRESS_ADMIN_PASSWORD (Cypress 16 way to read secrets).
    // Without a password the admin tests are skipped.
    cy.env(["ADMIN_PASSWORD"], { log: false }).then(({ ADMIN_PASSWORD }) => {
      if (!ADMIN_PASSWORD) {
        this.skip();
      }
      cy.visit("/signin");
      cy.get("#email").type(adminEmail);
      cy.get("#password").type(ADMIN_PASSWORD, { log: false });
      cy.get(".auth-form").contains("button", "Sign in").click();
      cy.get("#site-nav").contains("a", "Sign out").should("be.visible");
    });
  });

  it("shows the projects from the database with Edit and Delete buttons", () => {
    cy.get("#site-nav").contains("a", "Projects").click();
    cy.get(".project-card", { timeout: 20000 }).should("have.length.at.least", 1);
    cy.contains(".project-card h2", "No Way Out").should("be.visible");
    cy.get(".project-card").first().within(() => {
      cy.contains("button", "Edit").should("be.visible");
      cy.contains("button", "Delete").should("be.visible");
    });
    cy.contains("h2", "Add a project").should("be.visible");
    // The first project image (a .webp path saved in MongoDB) has finished loading
    cy.get(".project-card img")
      .first()
      .should(($img) => {
        expect($img[0].complete).to.equal(true);
        expect($img[0].naturalWidth).to.be.greaterThan(0);
      });
    cy.scrollTo("top");
    cy.screenshot("admin-projects-from-mongodb", { capture: "viewport" });
  });

  it("shows the education records and the messages page", () => {
    cy.get("#site-nav").contains("a", "Education").click();
    cy.contains("Ontario College Advanced Diploma", { timeout: 20000 }).should("be.visible");

    cy.get("#site-nav").contains("a", "Messages").click();
    cy.location("pathname").should("eq", "/messages");
    cy.get("h1").should("have.text", "Messages");
  });

  it("signs out", () => {
    cy.get("#site-nav").contains("a", "Sign out").click();
    cy.get("#site-nav").contains("a", "Sign in").should("be.visible");
    cy.get("#site-nav").contains("a", "Messages").should("not.exist");
  });
});
