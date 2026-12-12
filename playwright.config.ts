import { defineConfig, devices } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? process.env.TEST_PORT ?? "3102";
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  outputDir: "reports/playwright/artifacts",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    ["junit", { outputFile: "reports/playwright/junit.xml" }],
    ["html", { outputFolder: "reports/playwright/html", open: "never" }],
  ],
  use: {
    baseURL,
    locale: "pt-BR",
    timezoneId: "UTC",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "api",
      testDir: "./tests/api",
    },
    {
      name: "contract",
      testDir: "./tests/contract",
    },
    {
      name: "e2e-chromium",
      testDir: "./tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        browserName: "chromium",
      },
    },
  ],
});
