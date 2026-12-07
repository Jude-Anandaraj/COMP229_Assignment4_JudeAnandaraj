/*
 * Netlify runs this file as a serverless function for every /api/... and
 * /auth/... request (see the redirects in netlify.toml).
 * It uses the same Express app as "npm start", so all the routes,
 * controllers and models stay exactly the same.
 */
import serverless from "serverless-http";
import mongoose from "mongoose";
import app from "../../server/express.js";
import config from "../../config/config.js";
import seedAdmin from "../../server/helpers/seedAdmin.js";

// Netlify keeps the function running between requests,
// so the database connection is only opened once
let connecting = null;

function connectToDatabase() {
  if (!connecting) {
    connecting = mongoose
      .connect(config.mongoUri)
      .then(() => seedAdmin()) // make sure the hardcoded admin account exists
      .catch((err) => {
        connecting = null; // try again on the next request
        throw err;
      });
  }
  return connecting;
}

// Requests arrive as /.netlify/functions/api/api/projects.
// basePath removes the first part, so Express sees /api/projects as usual.
const expressHandler = serverless(app, {
  basePath: "/.netlify/functions/api",
});

export async function handler(event, context) {
  // Answer right away, do not wait for the open database connection to close
  context.callbackWaitsForEmptyEventLoop = false;
  try {
    await connectToDatabase();
  } catch (err) {
    console.error("Unable to connect to the database:", err.message);
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "The database is not available right now" }),
    };
  }
  return expressHandler(event, context);
}
