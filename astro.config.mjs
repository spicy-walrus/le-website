// @ts-check
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import { readableComments } from "./src/lib/shiki.mjs";

// Fully static: Netlify serves dist/ as plain files, no functions.
export default defineConfig({
  site: "https://spicy-walrus.com",
  integrations: [svelte()],
  // Only scripts of this build run, by their hashes: what somebody writes into a post can't bring its own. Not for /admin,
  // a plain file. Pagefind's index is WebAssembly; the live facts of a repository come from GitHub; islands set style="".
  security: {
    csp: {
      directives: ["default-src 'self'", "connect-src 'self' https://api.github.com", "img-src 'self' data:", "font-src 'self' data:", "object-src 'none'", "base-uri 'self'", "form-action 'self'"],
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
      styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: "attribute" }] },
    },
  },
  markdown: { shikiConfig: { theme: "tokyo-night", transformers: [readableComments] } },
});
