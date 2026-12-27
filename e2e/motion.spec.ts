import { expect, test, type Locator } from "@playwright/test";

// Hover motion is a mouse thing; phones don't hover.
test.skip(({ isMobile }) => isMobile, "hover only");

const anim = (el: Locator, pseudo?: string) => el.evaluate((e, p) => getComputedStyle(e, p).animationName, pseudo ?? null);
const style = (el: Locator, prop: string) => el.evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
const away = (page: import("@playwright/test").Page) => page.mouse.move(0, 0);

test.describe("with motion allowed", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the mosaic background runs", async ({ page }) => {
    await page.goto("/");
    expect(await anim(page.locator(".mosaic .tile").first())).toBe("flip");
  });

  const CARDS = [
    { card: "a.tile.qa", inner: ".rain span", name: "fall" },
    { card: "a.tile.ex", inner: ".route", name: "march" },
    { card: "a.tile.ex", inner: "circle", name: "bob" },
    { card: "a.tile.tt", inner: ".rays", name: "spin" },
    { card: ".tile.visits", inner: ".live", name: "live" },
  ];
  for (const c of CARDS) {
    test(`hovering ${c.card} starts its ${c.name} motion, leaving stops it`, async ({ page }) => {
      await page.goto("/");
      const inner = page.locator(c.card).locator(c.inner).first();
      expect(await anim(inner)).toBe("none");
      await page.locator(c.card).hover();
      await expect.poll(() => anim(inner)).toBe(c.name);
      await away(page);
      await expect.poll(() => anim(inner)).toBe("none");
    });
  }

  test("a post card's edge gets a running trace line on hover", async ({ page }) => {
    await page.goto("/");
    const rect = page.locator("a.tile.qa .trace rect");
    expect(await style(rect, "opacity")).toBe("0");
    await page.locator("a.tile.qa").hover();
    await expect.poll(() => style(rect, "opacity")).toBe("1");
    expect(await anim(rect)).toBe("trace");
  });

  test("home buttons and tabs: tile cell flips and the pulse ring runs", async ({ page }) => {
    await page.goto("/");
    const github = page.locator("#about a.btn--tile").first();
    await github.hover();
    await expect.poll(() => anim(github, "::after")).toBe("btn-ring");
    expect(await anim(github.locator(".btn__cell"))).toBe("btn-flip");
    const tab = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "QA", exact: true });
    await tab.hover();
    await expect.poll(() => anim(tab.locator(".tab__cell"))).toBe("btn-flip");
  });

  test("QA: terminal buttons glow and the current tab's cursor blinks", async ({ page }) => {
    await page.goto("/blog/fault-proxy/");
    const btn = page.locator(".repo a.btn--term");
    await btn.hover();
    await expect.poll(() => anim(btn)).toBe("btn-glow");
    expect(await anim(page.locator('.tab--qa[aria-current="page"]'), "::after")).toBe("blink");
  });

  test("Existence: stamp buttons tilt on hover", async ({ page }) => {
    await page.goto("/blog/eleven-thousand-years/");
    const back = page.locator("footer a.btn--stamp", { hasText: "Back home" });
    expect(await style(back, "transform")).toBe("none");
    await back.hover();
    await expect.poll(() => style(back, "transform")).not.toBe("none");
  });

  test("Tirades: deco buttons get the silver sheen on hover", async ({ page }) => {
    await page.goto("/blog/bug-nobody-files/");
    const back = page.locator("footer a.btn--deco", { hasText: "Back home" });
    await back.hover();
    await expect.poll(() => anim(back)).toBe("btn-sheen, btn-halo");
  });

  test("About: the runner follows the hills, and a gust slows him down and pushes him back", async ({ page }) => {
    const ground = page.locator(".scene .ground");
    const runner = page.locator(".scene .runner");
    const travelled = async (ms: number) => {
      const at = () => ground.evaluate((g) => -parseFloat((g as HTMLElement).style.backgroundPositionX || "0"));
      const start = await at();
      const heights = new Set<string>();
      for (let t = 0; t < ms; t += 100) {
        heights.add(await runner.evaluate((r) => (r as SVGElement).style.bottom));
        await page.waitForTimeout(100);
      }
      return { px: (await at()) - start, heights };
    };
    await page.goto("/about/?sky=dusk");
    const calm = await travelled(1500); // the first random gust can't start before 2.5 s
    expect(calm.px).toBeGreaterThan(40);
    expect(calm.heights.size).toBeGreaterThan(1);

    await page.goto("/about/?sky=dusk&gust");
    await page.waitForTimeout(1500);
    await expect(page.locator(".scene")).toHaveClass(/gusting/);
    const gusty = await travelled(1500);
    expect(gusty.px).toBeLessThan(calm.px / 2);
    expect(await runner.evaluate((r) => (r as SVGElement).style.translate)).toMatch(/^-2\d/);
  });

  test("About: the scene stops while it is scrolled out of view, and carries on when it is back", async ({ page }) => {
    const ground = page.locator(".scene .ground");
    const at = () => ground.evaluate((g) => parseFloat((g as HTMLElement).style.backgroundPositionX || "0"));
    await page.goto("/about/?sky=dusk");
    await page.waitForTimeout(300);
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(page.locator(".scene")).not.toBeInViewport();
    await page.waitForTimeout(200);
    const parked = await at();
    await page.waitForTimeout(500);
    expect(await at()).toBe(parked);
    await page.locator(".scene").scrollIntoViewIfNeeded();
    await expect.poll(at).not.toBe(parked);
  });

  test("About: blocks bump and pop a gem, tabs hop", async ({ page }) => {
    await page.goto("/about/");
    const blk = page.locator("a.blk").first();
    const before = await blk.boundingBox();
    await blk.hover();
    await expect.poll(async () => (await blk.boundingBox())!.y).toBeLessThan(before!.y);
    await expect.poll(() => anim(blk.locator(".gem"))).toBe("pop");
    const tab = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "QA", exact: true });
    await tab.hover();
    await expect.poll(() => anim(tab.locator("svg"))).toBe("px-hop");
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the background and hover motion stay still", async ({ page }) => {
    await page.goto("/");
    expect(await anim(page.locator(".mosaic .tile").first())).toBe("none");
    await page.locator("a.tile.qa").hover();
    expect(await anim(page.locator("a.tile.qa .rain span").first())).toBe("none");
    expect(await anim(page.locator("a.tile.qa .trace rect"))).toBe("none");
    const github = page.locator("#about a.btn--tile").first();
    await github.hover();
    expect(await anim(github, "::after")).toBe("none");
  });

  test("the About scene stands still", async ({ page }) => {
    await page.goto("/about/");
    for (const sel of [".scene .ground", ".scene .far", ".runner", ".star", ".streak", ".leaf"]) expect(await anim(page.locator(sel).first())).toBe("none");
    await expect(page.locator(".runner .f1")).toBeHidden();
    await expect(page.locator(".about-page")).not.toHaveClass(/js-scene/); // the wind-and-hills script stays off
    expect(await page.locator(".scene .ground").evaluate((g) => (g as HTMLElement).style.backgroundPositionX)).toBe("");
  });
});

test.describe("the button in the footer", () => {
  test.use({ reducedMotion: "no-preference" });
  const moving = () => document.getAnimations().filter((a) => a.playState === "running").length;

  for (const path of ["/", "/about/", "/qa/", "/existence/", "/tirades/"]) {
    test(`${path}: holds everything still, there and on the next page, until it is pressed again`, async ({ page }) => {
      await page.goto(path);
      expect(await page.evaluate(moving)).toBeGreaterThan(0);
      const button = page.getByRole("button", { name: /^\W*Motion: / });
      await button.click();
      await expect(button).toContainText("Motion: off");
      expect(await page.evaluate(moving)).toBe(0);
      await page.goto("/qa/");
      expect(await page.evaluate(moving)).toBe(0);
      await page.getByRole("button", { name: /Motion: off/ }).click();
      expect(await page.evaluate(moving)).toBeGreaterThan(0);
    });
  }

  test("About: the runner stops and goes on", async ({ page }) => {
    await page.goto("/about/?gust");
    const at = () => page.locator(".ground").evaluate((e) => (e as HTMLElement).style.backgroundPositionX);
    const start = await at();
    await expect.poll(at).not.toBe(start);
    await page.getByRole("button", { name: /Motion: on/ }).click();
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(100);
    const held = await at();
    await page.waitForTimeout(400);
    expect(await at()).toBe(held);
  });
});

test("with reduced motion there is no such button", async ({ page }) => {
  await page.goto("/qa/");
  await expect(page.getByRole("button", { name: /Motion/ })).toHaveCount(0);
});
