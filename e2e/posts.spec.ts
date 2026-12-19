import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

test("QA code tabs switch between the rules file and the terminal", async ({ page }) => {
  await page.goto("/blog/fault-proxy/");
  const tabs = page.getByRole("tablist", { name: "Code samples" });
  await expect(page.getByText("[[rule]]").first()).toBeVisible();
  // Layout guard: the tabs sit above the code (a global .tabs rule once laid them side by side).
  const tabsBox = (await tabs.boundingBox())!;
  const codeBox = (await page.locator("[data-codetabs] pre").first().boundingBox())!;
  expect(tabsBox.y + tabsBox.height).toBeLessThanOrEqual(codeBox.y + 1);
  await tabs.getByRole("tab", { name: "terminal" }).click();
  await expect(tabs.getByRole("tab", { name: "terminal" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("listening on 127.0.0.1:9091")).toBeVisible();
  await expect(page.getByText("[[rule]]").first()).toBeHidden();
});

test("Existence day tabs and layer picker change what they show", async ({ page }) => {
  await page.goto("/blog/eleven-thousand-years/");
  await hydrated(page, page.getByRole("tab", { name: "Day 3" }));
  await page.getByRole("tab", { name: "Day 3" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("The quieter sister site");
  const layers = page.getByRole("group", { name: "Layers, top to bottom" });
  await hydrated(page, layers);
  await layers.getByRole("button", { name: /Bedrock/ }).click();
  await expect(page.getByText("Where the stone came from")).toBeVisible();
});

test("the tirade vote is remembered in this browser after a reload", async ({ page }) => {
  await page.goto("/blog/bug-nobody-files/");
  const choice = page.getByRole("group", { name: "Choose one" }).getByRole("button", { name: /Nowhere/ });
  await hydrated(page, choice);
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await hydrated(page, page.getByRole("group", { name: "Choose one" }));
  await expect(page.getByRole("group", { name: "Choose one" }).getByRole("button", { name: /Nowhere/ })).toHaveAttribute("aria-pressed", "true");
});
