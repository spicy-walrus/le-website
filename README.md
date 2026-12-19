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

## Editing posts

Open **/admin** on the live site and sign in with a GitHub token (fine-grained, this repo only, Contents: read and write).
Each post is a title, description, date and topic, plus a list of **blocks**: text, pull quote, table, and each design's
interactive pieces (code tabs, layer picker, photos, argument, dialogue, vote…). Saving commits to `main`; Netlify publishes in about a minute.

Posts live in `src/content/blog/*.md`. The block types are defined in `src/lib/blocks.ts` and mirrored in
`public/admin/config.yml`; a unit test fails if the two drift apart.

Designs: [designs/](designs/README.md).
