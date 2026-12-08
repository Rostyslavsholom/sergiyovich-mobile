import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/ui",
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  use: {
    baseURL: "http://127.0.0.1:3901",
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
      env: { ...process.env, XDG_CACHE_HOME: "/tmp/sergiyovich-browser-cache" },
    },
  },
  webServer: {
    command: "node scripts/preview.mjs",
    env: { PORT: "3901" },
    url: "http://127.0.0.1:3901",
    reuseExistingServer: !process.env.CI,
  },
  reporter: "list",
});
