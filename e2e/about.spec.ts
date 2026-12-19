import { expect, test } from "@playwright/test";

// The sky (and the {time} word in the small heading) follow the visitor's clock; ?sky= overrides it.
const word = (page: import("@playwright/test").Page) => page.locator(".kicker .sky-word").evaluate((e) => getComputedStyle(e, "::after").content);

for (const [hour, sky] of [[6, "dawn"], [12, "day"], [18, "dusk"], [23, "night"]] as const) {
  test(`at ${hour}:00 the About page shows the ${sky} sky`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 20, hour, 0));
    await page.goto("/about/");
    await expect(page.locator(".about-page")).toHaveAttribute("data-sky", sky);
    expect(await word(page)).toBe(`"${sky[0].toUpperCase()}${sky.slice(1)}"`);
  });
}

test("?sky= overrides the clock, and the moon replaces the sun at night", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 20, 12, 0));
  await page.goto("/about/?sky=night");
  await expect(page.locator(".about-page")).toHaveAttribute("data-sky", "night");
  await expect(page.locator(".scene .moon")).toBeVisible();
  await expect(page.locator(".scene .sun")).toBeHidden();
});
