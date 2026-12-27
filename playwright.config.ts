import { defineConfig, devices } from "@playwright/test";

// Runs against the built site (pnpm build first). Reduced motion keeps screenshots still.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4388", reducedMotion: "reduce", trace: "retain-on-failure" },
  // A small absolute budget: a percentage of a full page let a whole name change through.
  expect: { toHaveScreenshot: { maxDiffPixels: 50 } },
  // Screenshot baselines are made in the Playwright Linux image (pnpm e2e:update), so they are only compared on Linux.
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  // Tiny static server over dist/, like Netlify (astro preview backgrounds itself when not in a terminal).
  // Its own port, and never a server that is there already: that one may serve something else (astro dev sits on 4321).
  // Builds the site from the test fixtures (not the real content) into dist-test, then serves it.
  webServer: { command: "pnpm build:test && node e2e/serve.mjs 4388 dist-test", url: "http://localhost:4388", reuseExistingServer: false, timeout: 180_000 },
});
