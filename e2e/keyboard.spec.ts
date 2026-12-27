import { expect, test } from "@playwright/test";

const PAGES = ["/", "/about/", "/qa/", "/existence/", "/tirades/", "/blog/fault-proxy/", "/blog/sieving-spoil/", "/blog/meetings-checklist/"];

for (const path of PAGES) {
  test(`${path}: whoever goes by the Tab key sees each stop`, async ({ page }) => {
    await page.goto(path);
    const shot = async () => page.screenshot({ animations: "disabled", caret: "hide" });
    const unseen: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null;
        if (!e || e === document.body || e.tagName === "PRE") return null;
        e.scrollIntoView({ block: "center", behavior: "instant" });
        return `${e.tagName} ${(e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 40)}`;
      });
      if (name === null) { if (i > 5) break; continue; }
      const on = await shot();
      // The same moment without the ring: the element keeps the focus, only what marks it is gone.
      await page.evaluate(() => (document.activeElement as HTMLElement).style.setProperty("outline", "none", "important"));
      if (on.equals(await shot())) unseen.push(name);
      await page.evaluate(() => (document.activeElement as HTMLElement).style.removeProperty("outline"));
    }
    expect(unseen).toEqual([]);
  });
}

test("the first stop leads past the menu", async ({ page }) => {
  await page.goto("/qa/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to the content" })).toBeInViewport();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.closest("main") !== null)).toBe(true);
});

test("code samples: the arrows go along the tabs", async ({ page }) => {
  await page.goto("/blog/fault-proxy/");
  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
});
