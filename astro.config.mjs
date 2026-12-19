// @ts-check
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import mdx from "@astrojs/mdx";
import netlify from "@astrojs/netlify";

// Pages prerender to static HTML; API routes opt into on-demand rendering with `prerender = false`.
export default defineConfig({
  site: "https://spicy-walrus-le-website.netlify.app",
  integrations: [svelte(), mdx()],
  adapter: netlify(),
  markdown: { shikiConfig: { theme: "tokyo-night" } },
});
