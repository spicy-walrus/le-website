import site from "./fixtures/site.json" with { type: "json" };
import { expect, test } from "@playwright/test";

const TOPICS = [
  { tab: "QA", short: "qa", path: "/qa/", heading: "QA" },
  { tab: "Existence", short: "existence", path: "/existence/", heading: "Existence" },
  { tab: "Titillating tirades", short: "tirades", path: "/tirades/", heading: "Titillating tirades" },
];

test("home marks its own tab as current", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
});

for (const t of TOPICS) {
  test(`the ${t.tab} tab opens its topic page, which links to its posts`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: t.tab, exact: true }).click();
    await expect(page).toHaveURL(t.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(t.heading);
    // The topic page marks its own tab (QA's tabs use short names).
    await expect(page.getByRole("navigation", { name: "Main" }).locator('[aria-current="page"]')).toContainText(t.short === "qa" ? "qa" : t.tab);
    const first = page.locator("main, article, .listing, .runs, .entries").getByRole("link").first();
    const href = await first.getAttribute("href");
    expect(href).toMatch(/^\/blog\/.+\/$/);
    await first.click();
    await expect(page).toHaveURL(href!);
  });
}

test("the About tab opens the about page, which shows the Site settings text", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL("/about/");
  await expect(page.getByRole("navigation", { name: "Main" }).locator('[aria-current="page"]')).toContainText("About");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(site.about.headline);
  const stages = page.locator(".stage");
  await expect(stages).toHaveCount(site.about.stages.length);
  await expect(stages.filter({ hasText: "Playing" })).toHaveCount(site.about.stages.filter((s) => s.current).length);
  await page.getByRole("link", { name: /Existence/ }).filter({ hasText: /trip/ }).click();
  await expect(page).toHaveURL("/existence/");
});

test("the editor page and its config are served", async ({ page, request }) => {
  const config = await request.get("/admin/config.yml");
  expect(config.ok()).toBe(true);
  expect(await config.text()).toContain("repo: spicy-walrus/le-website");
  await page.goto("/admin/");
  await expect(page.locator('script[src*="@sveltia/cms@"]')).toHaveAttribute("integrity", /^sha384-/);
  // The hash matches the pinned file, so the browser runs it (a wrong hash blocks it). Needs the network.
  await page.waitForFunction(() => "CMS" in window, null, { timeout: 20_000 });
});

for (const path of ["/", "/about/", "/qa/", "/existence/", "/tirades/", "/blog/fault-proxy/", "/blog/eleven-thousand-years/", "/blog/bug-nobody-files/"]) {
  test(`the footer on ${path} links to GitHub and LinkedIn from Site settings`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: /github/i })).toHaveAttribute("href", site.github);
    await expect(footer.getByRole("link", { name: /linkedin/i })).toHaveAttribute("href", site.linkedin);
  });
}
