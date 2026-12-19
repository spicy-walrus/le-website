import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/qa/", "/existence/", "/tirades/", "/blog/fault-proxy/", "/blog/eleven-thousand-years/", "/blog/bug-nobody-files/"];

for (const path of PAGES) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    // .rain is decorative falling code (aria-hidden), faint on purpose.
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".rain").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

const animation = (page: import("@playwright/test").Page) =>
  page.locator(".mosaic .tile").first().evaluate((el) => getComputedStyle(el).animationName);

test("background animations stop under reduced motion", async ({ page }) => {
  await page.goto("/");
  expect(await animation(page)).toBe("none");
});

test.describe("without reduced motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test("background animations run", async ({ page }) => {
    await page.goto("/");
    expect(await animation(page)).toBe("flip");
  });
});
