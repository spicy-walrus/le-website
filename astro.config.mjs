// @ts-check
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import mdx from "@astrojs/mdx";

// Tokyo Night's comment grey is 2.8:1 on its background; this one is 5.2:1 (WCAG AA).
const readableComments = {
  name: "readable-comments",
  /** @param {{ properties: Record<string, unknown> }} node */
  span(node) {
    const s = node.properties.style;
    if (typeof s === "string") node.properties.style = s.replace(/#51597d/gi, "#838cba");
  },
};

// Fully static: Netlify serves dist/ as plain files, no functions.
export default defineConfig({
  site: "https://spicy-walrus-le-website.netlify.app",
  integrations: [svelte(), mdx()],
  markdown: { shikiConfig: { theme: "tokyo-night", transformers: [readableComments] } },
});
