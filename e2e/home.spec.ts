import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const titles = (page: import("@playwright/test").Page) => page.locator("#latest .post-title");

test("topic chips filter the list and update the address", async ({ page }) => {
  await page.goto("/");
  await expect(titles(page)).toHaveCount(7);
  const chips = page.getByRole("group", { name: "Filter by topic" });
  await hydrated(page, chips);
  await chips.getByRole("button", { name: "QA" }).click();
  await expect(titles(page)).toHaveCount(2);
  await expect(page).toHaveURL(/\?topic=qa/);
});

test("?topic= preselects a chip", async ({ page }) => {
  await page.goto("/?topic=existence#latest");
  await hydrated(page, page.getByRole("group", { name: "Filter by topic" }));
  await expect(page.getByRole("group", { name: "Filter by topic" }).getByRole("button", { name: "Existence" })).toHaveAttribute("aria-pressed", "true");
  await expect(titles(page)).toHaveCount(2);
});

test("search finds a word that is only in a post body (Pagefind), and says when nothing matches", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("searchbox", { name: "Search posts" });
  await hydrated(page, box);
  await box.fill("vulture");
  await expect(titles(page)).toHaveText(["Eleven thousand years, seen from a walkway"]);
  await box.fill("qwxzv");
  await expect(page.locator("#latest [role=status]")).toContainText("No posts match");
  await box.fill("");
  await expect(titles(page)).toHaveCount(7);
});
