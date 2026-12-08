# My Portfolio - COMP229 Assignment 4

Full stack MERN portfolio (MongoDB, Express, React, Node) by Jude Anandaraj.
The React frontend (Assignment 1) is connected to the Express + MongoDB backend (Assignment 2),
with sign in, user roles and admin CRUD (Assignment 3). Assignment 4 deploys it to the cloud.

- Live site: https://jude-portfolio-a4.netlify.app
- GitHub: https://github.com/Jude-Anandaraj/COMP229_Assignment4_JudeAnandaraj
- Part I, testing (screenshots and videos): `docs/screenshots/part1-testing/`
- Part II, performance (Lighthouse before / after): `docs/screenshots/part2-performance/`
- Part III, deployment screenshots: `docs/screenshots/part3-deployment/`
- Part IV, CI/CD demo: `docs/screenshots/part4-cicd/`

## Deployment (Netlify)

The whole app is deployed on Netlify:

- The React app is built into `client/dist` and served as the website.
- The Express API runs as a Netlify Function (`netlify/functions/api.mjs`). It uses the same
  Express app as `npm start`, so every route stays the same.
- `netlify.toml` has the build settings and sends `/api/*` and `/auth/*` to the function.
  Every other url is a React page.
- The database is MongoDB Atlas. Netlify needs these environment variables:
  `MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`.
- Every push to the `main` branch on GitHub deploys the site again automatically,
  and every pull request gets a Deploy Preview.

## How to run

1. Put your settings in `.env` in this folder (see `.env.example`):
   `PORT`, `JWT_SECRET`, `MONGODB_URI`, and optionally `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
2. Install the packages:

```bash
npm install
npm install --prefix client
```

3. Start the backend and the frontend together:

```bash
npm run dev
```

- Backend: http://localhost:3000
- Frontend: http://localhost:5173 (Vite sends `/api` and `/auth` calls to the backend)

`npm start` runs only the backend.

4. The projects and education entries are stored in the database. To add (or update) them, run:

```bash
npm run seed
```

It saves the entries from `server/data/portfolioContent.js`. An entry with the same title is
updated, not duplicated, and nothing else in the database is changed.

## Testing

Unit tests (Vitest + React Testing Library, `client/src/tests/`). They use fake server answers,
so the backend does not need to be running:

```bash
npm test
```

End-to-end tests (Cypress, `cypress/e2e/`). They open the deployed site in Chrome and record a
video of every test file in `cypress/videos`:

```bash
npm run cy:run     # run all tests (headless Chrome)
npm run cy:open    # open the Cypress app and watch the tests
```

- The admin tests run only with the admin password: `CYPRESS_ADMIN_PASSWORD=... npm run cy:run`
  (Windows PowerShell: `$env:CYPRESS_ADMIN_PASSWORD="..."; npm run cy:run`).
- To test a local copy instead of the live site: `CYPRESS_BASE_URL=http://localhost:5173 npm run cy:run`.
- If Cypress says its app is not installed, run `npx cypress install` once.
- The tests do not change the live database (the contact form save is answered by `cy.intercept`).

Results, screenshots and videos: `docs/screenshots/part1-testing/`.

## Server status and connected database

- The terminal prints a summary when the server is ready: the server url, the database
  provider (MongoDB Atlas or local), cluster host, database name, ping, and document counts.
- Open http://localhost:3000 in the browser for the status page (same look as the portfolio):
  connected database, collections, and every API route with who can use it.
- `GET /api/status` returns the same information as JSON (a health check).
- No passwords are ever shown, only the cluster host and the database name.
- On the deployed site (`NODE_ENV=production`) the status page is turned off: `/` is the React
  website, and `/api/status` only says whether the server and database are ok
  (`{"server":"ok","database":"ok"}`).

## Admin account (hardcoded)

When the server connects to MongoDB it creates the admin account in the `users` collection
(`server/helpers/seedAdmin.js`), with the credentials in `config/config.js`:

- Email: `admin@portfolio.com`
- Password: `Admin@12345`

(These can be changed with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`.)
These defaults are only for running it locally. On the deployed site the admin password is set
with the `ADMIN_PASSWORD` environment variable in Netlify, so it is not in the code.
Everyone else signs up on the Sign up page and always gets the `user` role.

## User roles

| | Guest | User | Admin |
|---|---|---|---|
| Sign up / Sign in | yes | - | - |
| Send the contact form | yes | yes | yes |
| Read projects and qualifications | - | yes | yes |
| Read messages | - | only their own | all |
| Create, update, delete projects, qualifications, messages | - | - | yes |

## API

| Method | URL | Who |
|---|---|---|
| POST | `/auth/signin` | anyone - returns a JWT token |
| GET | `/auth/signout` | anyone |
| POST | `/api/users` | anyone (sign up) |
| GET / DELETE | `/api/users` | admin |
| GET / PUT / DELETE | `/api/users/:userId` | that user or admin |
| GET | `/api/projects`, `/api/projects/:id` | signed in |
| POST / PUT / DELETE | `/api/projects`, `/api/projects/:id` | admin |
| GET | `/api/qualifications`, `/api/qualifications/:id` | signed in |
| POST / PUT / DELETE | `/api/qualifications`, `/api/qualifications/:id` | admin |
| POST | `/api/contacts` | anyone (contact form) |
| GET | `/api/contacts`, `/api/contacts/:id` | signed in (users see their own) |
| PUT / DELETE | `/api/contacts`, `/api/contacts/:id` | admin |

Protected routes need the header `Authorization: Bearer <token>`.

## Frontend

- `client/src/api.js` - every call to the backend
- `client/src/context/AuthContext.jsx` - signed in user and role (React context state)
- `client/src/components/ProtectedRoute.jsx` - pages that need sign in
- `client/src/pages/Signin.jsx`, `Signup.jsx` - the auth forms
- `client/src/pages/Projects.jsx`, `Education.jsx` - projects and qualifications from the database
  (read for users, add/edit/delete for the admin)
- `client/src/components/useRecords.js` - loads the records from the API into React state
- `client/src/components/RecordForm.jsx` - the admin's add / edit form
- `client/src/components/AdminActions.jsx` - the admin's Edit and Delete buttons (Delete asks first)
- `client/src/components/SignInPrompt.jsx` - shown to visitors instead of the records
- `client/src/pages/Contact.jsx` - the contact form now saves to the `contacts` collection
- `client/src/pages/Messages.jsx` - contact messages (admin can edit/delete)