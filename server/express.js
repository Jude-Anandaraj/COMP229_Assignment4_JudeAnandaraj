
import express from "express";
import cookieParser from "cookie-parser";
import compress from "compression";
import cors from "cors";
import helmet from "helmet";

// Import all API routes
import userRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/auth.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import projectRoutes from "./routes/project.routes.js";
import qualificationRoutes from "./routes/qualification.routes.js";
import config from "../config/config.js";
import { getDbInfo } from "./helpers/dbInfo.js";
import statusPage from "./statusPage.js";

const app = express();

// Security middleware
app.use(helmet());

// Enable CORS for React frontend
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true
  })
);

// Parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Other middleware
app.use(cookieParser());
app.use(compress());

// Register all API routes 
app.use("/", userRoutes);
app.use("/", authRoutes);
app.use("/", contactRoutes);
app.use("/", projectRoutes);
app.use("/", qualificationRoutes);

// The detailed status page (database, collections, routes) is only shown
// while developing. When deployed (NODE_ENV=production) it stays private.
const isProduction = config.env === "production";

// Home route of the backend
app.get("/", async (req, res) => {
  if (isProduction) {
    return res.json({ message: "Welcome to My Portfolio application." });
  }
  const db = await getDbInfo();
  if (req.accepts(["json", "html"]) === "html") {
    return res.type("html").send(
      statusPage({ db, port: config.port, env: config.env, clientUrl: config.clientUrl })
    );
  }
  res.json({ message: "Welcome to My Portfolio application.", database: db });
});

// Health check (for the hosting service). Details only while developing.
app.get("/api/status", async (req, res) => {
  const db = await getDbInfo();
  const healthy = db.state === "connected";
  res.status(healthy ? 200 : 503).json(
    isProduction
      ? { server: "ok", database: healthy ? "ok" : "unavailable" }
      : { server: "ok", uptimeSeconds: Math.round(process.uptime()), database: db }
  );
});

// Unknown API urls
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      error: "Please sign in first"
    });
  }

  // Broken JSON in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  console.error("Express error:", err);

  const status =
    err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  return res.status(status).json({
    error:
      status >= 500
        ? "Internal server error"
        : err.message
  });
});

export default app;
