/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";
import { svelteTesting } from "@testing-library/svelte/vite";
import { configDefaults } from "vitest/config";

export default getViteConfig({
  // Resolves Svelte's browser build in tests and cleans up after each test.
  plugins: [svelteTesting()],
  test: { exclude: [...configDefaults.exclude, "e2e/**"] }, // e2e/ is Playwright's
});
