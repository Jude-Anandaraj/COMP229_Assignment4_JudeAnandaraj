/*
 * A visitor opens the portfolio and moves around with the menu.
 */
describe("Navigation", () => {
  it("loads the home page", () => {
    cy.visit("/");
    cy.title().should("eq", "Home | Jude Anandaraj");
    cy.get("h1").should("have.text", "Jude Anandaraj");
    cy.contains("h2", "Deployed with CI/CD").should("be.visible");
    cy.contains("h2", "What I am aiming at").should("be.visible");
  });

  it("opens every page from the menu", () => {
    const pages = [
      { link: "About", path: "/about", title: "About Me | Jude Anandaraj", heading: "Jude Anandaraj" },
      { link: "Projects", path: "/projects", title: "Projects | Jude Anandaraj", heading: "My Projects" },
      { link: "Education", path: "/education", title: "Education | Jude Anandaraj", heading: "Qualifications" },
      { link: "Services", path: "/services", title: "Services | Jude Anandaraj", heading: "What I can take on" },
      { link: "Contact", path: "/contact", title: "Contact Me | Jude Anandaraj", heading: "Contact me" },
      { link: "Sign in", path: "/signin", title: "Sign in | Jude Anandaraj", heading: "Sign in" },
      { link: "Sign up", path: "/signup", title: "Sign up | Jude Anandaraj", heading: "Create account" },
      { link: "Home", path: "/", title: "Home | Jude Anandaraj", heading: "Jude Anandaraj" },
    ];
    cy.visit("/");
    pages.forEach((page) => {
      cy.get("#site-nav").contains("a", page.link).click();
      cy.location("pathname").should("eq", page.path);
      cy.title().should("eq", page.title);
      cy.get("h1").should("have.text", page.heading);
      cy.get("#site-nav").contains("a", page.link).should("have.class", "is-active");
    });
  });

  it("shows my photo and a working resume link on the About page", () => {
    cy.visit("/about");
    cy.get(".portrait img")
      .should("be.visible")
      .and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0));
    cy.contains("a", "Resume (PDF)")
      .invoke("attr", "href")
      .then((href) => cy.request(href).its("status").should("eq", 200));
  });

  it("shows the four services with their images", () => {
    cy.visit("/services");
    cy.get(".service-card").should("have.length", 4);
    cy.get(".service-card img").each(($img) => {
      cy.wrap($img).scrollIntoView().should(($el) => expect($el[0].naturalWidth).to.be.greaterThan(0));
    });
  });

  it("sends an unknown url back to the home page", () => {
    cy.visit("/this-page-does-not-exist");
    cy.location("pathname").should("eq", "/");
    cy.get("h1").should("have.text", "Jude Anandaraj");
  });

  it("opens and closes the menu on a phone", () => {
    cy.viewport("iphone-x");
    cy.visit("/");
    cy.get("#site-nav").should("not.be.visible");
    cy.contains("button", "Menu").click();
    cy.get("#site-nav").should("be.visible").contains("a", "Services").click();
    cy.location("pathname").should("eq", "/services");
    cy.get("#site-nav").should("not.be.visible");
  });
});
