// @ts-check
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import { readableComments } from "./src/lib/shiki.mjs";

// Fully static: Netlify serves dist/ as plain files, no functions.
export default defineConfig({
  site: "https://spicy-walrus-le-website.netlify.app",
  integrations: [svelte()],
  markdown: { shikiConfig: { theme: "tokyo-night", transformers: [readableComments] } },
});
