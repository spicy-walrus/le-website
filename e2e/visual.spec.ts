import { expect, test } from "@playwright/test";

// Baselines come from the Playwright Linux image (pnpm e2e:update); fonts render differently elsewhere.
test.skip(process.platform !== "linux", "screenshot baselines are Linux-only");

const PAGES = { home: "/", about: "/about/?sky=dusk", qa: "/blog/fault-proxy/", existence: "/blog/eleven-thousand-years/", tirade: "/blog/bug-nobody-files/" };

for (const [name, path] of Object.entries(PAGES)) {
  test(`${name} looks the same`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}
