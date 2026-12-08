import { defineConfig } from "cypress";

/*
 * Cypress end-to-end tests (npm run cy:run).
 * They open the deployed portfolio in a real browser and click through it
 * like a visitor. To test a local copy instead:
 *   CYPRESS_BASE_URL=http://localhost:5173 npm run cy:run
 * The admin tests only run when the admin password is given:
 *   CYPRESS_ADMIN_PASSWORD=... npm run cy:run
 */
export default defineConfig({
  e2e: {
    baseUrl: "https://jude-portfolio-a4.netlify.app",
    supportFile: false,
    viewportWidth: 1280,
    viewportHeight: 800,
    // The live API runs on Netlify Functions, the first request can be slow
    defaultCommandTimeout: 10000,
    // Record a video of every test file (cypress/videos)
    video: true,
    setupNodeEvents(on) {
      // Headless Chrome opens a small window by default, so the videos and
      // screenshots would be cut off. Use a bigger window instead.
      on("before:browser:launch", (browser, launchOptions) => {
        if (browser.family === "chromium" && browser.isHeadless) {
          launchOptions.args.push("--window-size=1600,1000");
        }
        return launchOptions;
      });
    },
  },
});
