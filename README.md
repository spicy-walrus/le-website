# le website

A personal blog in three moods: **QA**, **Existence** and **Titillating tirades**. Astro with Svelte islands, hosted on Netlify.

## Run it

```sh
pnpm install
pnpm dev          # starts a background dev server; `pnpm astro dev stop` stops it
pnpm test         # Vitest
pnpm check        # astro check (types)
pnpm build
```

Posts are Markdown in `src/content/blog/` with `title`, `description`, `date` and `kind` (`qa`, `existence` or `tirade`).

Designs: [designs/](designs/README.md).
