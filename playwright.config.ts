import { defineConfig, devices } from "@playwright/test";
/** Two shops run side by side: one without a payment provider, one against a simulated Mollie. Run `npm run build` first. */
const base = { ADMIN_EMAIL: "owner@example.com", ADMIN_PASSWORD: "e2e-only-password-1", INSECURE_COOKIES: "1", DATABASE_URL: "", STRIPE_SECRET_KEY: "", RESEND_API_KEY: "", PAYMENT_PROVIDER: "" };
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
export default defineConfig({
  testDir: "tests/e2e", workers: 1, timeout: 60_000, expect: { timeout: 15_000 }, reporter: "list", globalSetup: "./tests/e2e/setup.ts",
  use: { baseURL: "http://localhost:3100", launchOptions, contextOptions: { reducedMotion: "reduce" } },
  projects: [{ name: "desktop", testIgnore: /mobile/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, launchOptions } }, { name: "mobile", testMatch: /mobile/, use: { ...devices["Pixel 7"], launchOptions } }],
  webServer: [
    { command: "npx next start -p 3100", port: 3100, env: { ...base, SITE_URL: "http://localhost:3100", LOCAL_DB_DIR: "data/e2e/a", UPLOAD_DIR: "data/e2e/uploads", MOLLIE_API_KEY: "" } },
    { command: "npx next start -p 3101", port: 3101, env: { ...base, SITE_URL: "http://localhost:3101", LOCAL_DB_DIR: "data/e2e/b", MOLLIE_API_KEY: "test_simulated", MOLLIE_API_BASE: "http://localhost:4010" } },
    { command: "npx tsx tests/e2e/fake-mollie.ts", port: 4010 },
  ],
});
