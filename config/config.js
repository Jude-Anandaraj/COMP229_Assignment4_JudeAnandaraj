// Settings for the server. The values come from the .env file (loaded by
// "npm start" / "npm run dev"), otherwise the default values below are used.
const config = {
  env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3000,
  // Where the React frontend runs (used for links on the backend status page)
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "jude_portfolio_secret_key",
  // The database url (with its password) lives only in .env, never in the code.
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/Portfolio",
  // The hardcoded admin account. It is created in the database when the
  // server starts (see server/helpers/seedAdmin.js).
  admin: {
    name: process.env.ADMIN_NAME || "Portfolio Admin",
    email: process.env.ADMIN_EMAIL || "admin@portfolio.com",
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
  },
};

export default config;
