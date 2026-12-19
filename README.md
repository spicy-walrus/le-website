# le website

A personal blog in three moods: **QA**, **Existence** and **Titillating tirades**. Astro with Svelte islands, hosted on Netlify.

## Run it

```sh
pnpm install
pnpm dev          # starts a background dev server; `pnpm astro dev stop` stops it
pnpm test         # Vitest
pnpm check        # astro check (types)
pnpm build
pnpm e2e          # Playwright against dist/ (build first); screenshots are compared on Linux only
pnpm e2e:update   # remake the screenshot baselines in the Playwright Linux image (needs Docker)
```

Posts are Markdown in `src/content/blog/` with `title`, `description`, `date` and `kind` (`qa`, `existence` or `tirade`).

Designs: [designs/](designs/README.md).
