import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
    // Set PW_CHROME_PATH to use an installed Chrome instead of `npx playwright install chromium`.
    launchOptions: process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {},
  },
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      // Test values only: a dummy business number and ops passphrase, no sheet.
      BUSINESS_WHATSAPP_NUMBER: "254700000000",
      OPS_PASSPHRASE: "test-passphrase-123",
      SHEET_ENDPOINT_URL: "",
      SHEET_SHARED_SECRET: "",
    },
  },
});
