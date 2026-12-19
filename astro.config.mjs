// @ts-check
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import mdx from "@astrojs/mdx";

// Fully static: Netlify serves dist/ as plain files, no functions.
export default defineConfig({
  site: "https://spicy-walrus-le-website.netlify.app",
  integrations: [svelte(), mdx()],
  markdown: { shikiConfig: { theme: "tokyo-night" } },
});
