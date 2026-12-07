# My Portfolio - COMP229 Assignment 3

Full stack MERN portfolio (MongoDB, Express, React, Node) by Jude Anandaraj.
The React frontend (Assignment 1) is connected to the Express + MongoDB backend (Assignment 2).

## Deployment (Netlify)

The whole app is deployed on Netlify:

- The React app is built into `client/dist` and served as the website.
- The Express API runs as a Netlify Function (`netlify/functions/api.mjs`). It uses the same
  Express app as `npm start`, so every route stays the same.
- `netlify.toml` has the build settings and sends `/api/*` and `/auth/*` to the function.
  Every other url is a React page.
- The database is MongoDB Atlas. Netlify needs these environment variables:
  `MONGODB_URI`, `JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`.
- Every push to the `main` branch on GitHub deploys the site again automatically.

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

## Server status and connected database

- The terminal prints a summary when the server is ready: the server url, the database
  provider (MongoDB Atlas or local), cluster host, database name, ping, and document counts.
- Open http://localhost:3000 in the browser for the status page (same look as the portfolio):
  connected database, collections, and every API route with who can use it.
- `GET /api/status` returns the same information as JSON (a health check).
- No passwords are ever shown, only the cluster host and the database name.
- When deployed with `NODE_ENV=production`, the status page is turned off: `/` returns a short
  welcome message and `/api/status` only says whether the server and database are ok.

## Admin account (hardcoded)

When the server connects to MongoDB it creates the admin account in the `users` collection
(`server/helpers/seedAdmin.js`), with the credentials in `config/config.js`:

- Email: `admin@portfolio.com`
- Password: `Admin@12345`

(These can be changed with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`.)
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
- `client/src/components/RecordManager.jsx` - project and qualification records (read for users, add/edit/delete for admin)
- `client/src/pages/Contact.jsx` - the contact form now saves to the `contacts` collection
- `client/src/pages/Messages.jsx` - contact messages (admin can edit/delete)
