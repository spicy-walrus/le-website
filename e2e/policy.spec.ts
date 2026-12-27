import { expect, test } from "@playwright/test";

const PAGES = ["/", "/qa/", "/existence/", "/tirades/", "/about/", "/about/?sky=night", "/blog/fault-proxy/", "/blog/sieving-spoil/", "/blog/meetings-checklist/"];

for (const path of PAGES) {
  test(`${path} does all it does within its own security policy`, async ({ page }) => {
    const refused: string[] = [];
    page.on("console", (m) => { if (/Content.Security.Policy/i.test(m.text())) refused.push(m.text()); });
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); // the islands below load too
    await page.waitForLoadState("networkidle");
    await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
    expect(refused).toEqual([]);
  });
}

test("a script that came in with a post's text doesn't run", async ({ page }) => {
  await page.route("**/blog/fault-proxy/", async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace("</h1>", '</h1><script>window.planted = 1</script><img src="/x" onerror="window.planted = 2">') });
  });
  await page.goto("/blog/fault-proxy/");
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => "planted" in window)).toBe(false);
});

test("the search still reads the posts' text, not only their titles", async ({ page }) => {
  await page.goto("/");
  const pagefind = page.waitForResponse((r) => r.url().includes("/pagefind/") && r.url().endsWith(".pf_fragment"));
  await page.getByRole("searchbox").fill("proxy");
  expect((await pagefind).status()).toBe(200);
});
