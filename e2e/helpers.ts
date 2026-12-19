import { expect, type Locator, type Page } from "@playwright/test";

/** Scroll a Svelte island into view and wait until Astro has hydrated it (the `ssr` marker goes). */
export async function hydrated(page: Page, inside: Locator) {
  await inside.first().scrollIntoViewIfNeeded();
  await expect(page.locator("astro-island", { has: inside.first() })).not.toHaveAttribute("ssr");
}
