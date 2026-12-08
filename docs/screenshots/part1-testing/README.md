# Part I – Testing

Two kinds of tests:

1. **Unit tests** – Vitest + React Testing Library (`client/src/tests/`). They render React components
   in a fake browser (jsdom) and check what the user sees. `fetch()` is replaced by fake server
   answers, so no backend or database is needed. **29 tests, all passing.**
2. **End-to-end tests** – Cypress (`cypress/e2e/`). They open the **deployed** site
   (https://jude-portfolio-a4.netlify.app) in Chrome and click through it like a real visitor,
   with the real Express API and MongoDB Atlas. **17 tests, all passing.**

## Files in this folder

| File | What it shows |
|---|---|
| `01-unit-tests-npm-test-results.png` | `npm test`: 6 test files, 29 tests passed |
| `02-cypress-run-full-output.png` | `npm run cy:run`: the full Cypress output, every test of the 4 spec files |
| `03-cypress-run-summary.png` | The end of the Cypress output: 4 spec files, 17 tests, all passed |
| `04-cypress-snapshot-contact-receipt.png` | Snapshot taken by Cypress (`cy.screenshot`) after it sent the contact form: the receipt on the Home page |
| `05-cypress-snapshot-admin-projects.png` | Snapshot taken by Cypress after signing in as the admin: projects from MongoDB with Edit / Delete |
| `videos/1-navigation.cy.js.mp4` | Recording: menu, every page, About photo + resume, Services images, unknown url, phone menu |
| `videos/2-contact-form.cy.js.mp4` | Recording: contact form errors, sending a message, receipt on the Home page |
| `videos/3-sign-in.cy.js.mp4` | Recording: sign in prompt, protected /messages, sign in / sign up errors, wrong password, Show password |
| `videos/4-admin.cy.js.mp4` | Recording: admin signs in, projects / education / messages from the database, sign out |

The terminal pictures are the real output of the commands; only the folder path at the top was shortened.

## Unit tests (`client/src/tests/`)

| File | What is tested |
|---|---|
| `api.test.js` | Saving / clearing the signed in user, sending the JWT token and JSON body, server error messages, 401 handling, "cannot reach the server" message |
| `formFields.test.jsx` | `FormField` label + error message, `PasswordField` Show / Hide and the strength meter |
| `Home.test.jsx` | Name, Latest update, Mission and links; the contact receipt and the Dismiss button |
| `Contact.test.jsx` | Every validation error, phone and email rules, the POST to `/api/contacts` and the receipt on Home, server errors, locked email for a signed in user |
| `SigninSignup.test.jsx` | Sign in checks, wrong password message, token saved after sign in; sign up checks and the redirect to sign in |
| `LayoutAndRoutes.test.jsx` | The menu for visitors and signed in users, Sign out, `ProtectedRoute` for `/messages`, the Services images (WebP, eager / lazy) |

To check that the tests really catch bugs, I changed the app on purpose twice (accepted a phone number
with 7 digits, and made all Services images load eagerly). The matching tests failed, and passed again
after the change was undone.

## End-to-end tests (`cypress/e2e/`)

| File | Tests |
|---|---|
| `1-navigation.cy.js` | Home page loads; every menu link opens the right page (url, tab title, heading, active link); About photo loads and the resume PDF opens; 4 Services images load; unknown url goes to Home; phone menu opens and closes |
| `2-contact-form.cy.js` | Empty form shows 5 errors; a filled form sends the right data and the receipt shows on Home |
| `3-sign-in.cy.js` | Projects asks visitors to sign in; `/messages` sends visitors to sign in; sign in form checks; wrong password gets `401` from the real API and the error is shown; Show password; sign up form checks |
| `4-admin.cy.js` | Admin signs in with the real API; projects from MongoDB (with the image loaded, Edit / Delete, Add form); education and messages pages; sign out |

The tests never change the live database. The contact form test answers the save request with
`cy.intercept`, so no fake messages are added, and the admin tests only read data.

## How to run them

```bash
npm install
npm install --prefix client

npm test             # unit tests
npm run cy:run       # end-to-end tests in Chrome, records the videos (cypress/videos)
npm run cy:open      # opens the Cypress app to watch the tests run
```

The admin tests need the admin password, otherwise they are skipped:

```bash
CYPRESS_ADMIN_PASSWORD=your-password npm run cy:run                 # macOS / Linux / Git Bash
$env:CYPRESS_ADMIN_PASSWORD="your-password"; npm run cy:run         # Windows PowerShell
```
