import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The backend runs on port 3000. Vite sends every /api and /auth request
// to it, so the React code can call "/api/projects" without a full url.
const backend = process.env.API_TARGET || "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": backend,
      "/auth": backend,
    },
  },
  // Unit tests (npm test): Vitest runs the files in src/tests in a fake
  // browser (jsdom), and setup.js adds the extra expect() checks.
  test: {
    environment: "jsdom",
    setupFiles: "./src/tests/setup.js",
    include: ["src/tests/**/*.test.{js,jsx}"],
    // "tree" lists every test under its file and describe() block
    reporters: ["tree"],
  },
});
