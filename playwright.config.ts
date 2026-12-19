import { defineConfig, devices } from "@playwright/test";

// Runs against the built site (pnpm build first). Reduced motion keeps screenshots still.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4321", reducedMotion: "reduce", trace: "retain-on-failure" },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  // Screenshot baselines are made in the Playwright Linux image (pnpm e2e:update), so they are only compared on Linux.
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  // Tiny static server over dist/, like Netlify (astro preview backgrounds itself when not in a terminal).
  webServer: { command: "node e2e/serve.mjs 4321", url: "http://localhost:4321", reuseExistingServer: !process.env.CI },
});
