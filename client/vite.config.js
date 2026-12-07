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
});
