# le website

[![CI](https://github.com/spicy-walrus/le-website/actions/workflows/ci.yml/badge.svg)](https://github.com/spicy-walrus/le-website/actions/workflows/ci.yml)

A personal blog in three moods, each with its own page design: **QA** (a test log with falling code),
**Existence** (a travel map) and **Titillating tirades** (art deco).
Live at **https://spicy-walrus-le-website.netlify.app**.

## How it's built

- [Astro](https://astro.build) 7, fully static. Svelte 5 islands for the interactive parts: search, topic chips, tabs, layer picker, vote.
- [Pagefind](https://pagefind.app) search, indexed at build time.
- Posts are Markdown with a list of typed blocks, edited in [Sveltia CMS](https://sveltiacms.app) at `/admin`.
- Hosted on Netlify: every push to `main` deploys; pull requests get team-only previews.
- No server, database, cookies or analytics. All motion stops under *Reduce Motion*.

## Run it

```sh
pnpm install
pnpm dev          # background dev server; `pnpm astro dev stop` stops it
pnpm test         # unit tests (Vitest)
pnpm check        # types (astro check)
pnpm build
pnpm e2e          # Playwright against dist/ (build first)
pnpm e2e:update   # remake screenshot baselines in the Playwright Linux image (needs Docker)
```

CI runs all of it on every push and pull request. Screenshot comparisons only run on Linux.

## Writing posts

Open `/admin` on the live site and sign in with a GitHub token (fine-grained, this repo only, Contents: read and write).

- **Posts:** a title, description, date and topic, plus **blocks** you add and reorder: text, pull quote, table, and each
  design's pieces (code tabs, test bar, layer picker, photos, argument, dialogue, vote).
- **Site settings:** your name, the home page headline, intro, About and Now tiles, GitHub link, each topic page's title and intro, and the About page (headline, bio, optional photo, and the list of places).

Saves go to the **`content` branch** as drafts: no build, nothing goes live. To publish a batch, merge `content` into `main`
(a pull request `content → main` on GitHub, or `git merge origin/content` locally and push). That is one deploy.

Block types live in `src/lib/blocks.ts`, site text in `src/data/site.json` (schema in `src/lib/site.ts`); both are mirrored in
`public/admin/config.yml`, and unit tests fail if they drift apart. A new block type also needs a case in `src/components/Blocks.astro`.

## Where things are

| Path | What |
| --- | --- |
| `src/content/blog/` | Posts |
| `src/data/site.json` | Site settings (page text) |
| `src/layouts/` | The three post designs (also used for the topic pages) |
| `src/components/` | Blocks, islands, buttons, nav |
| `src/styles/` | Theme tokens and the shared button styles |
| `public/admin/` | Editor (Sveltia CMS) |
| `e2e/` | Playwright tests and screenshot baselines |
| `designs/` | The design concepts this was built from |

## Security

See [SECURITY.md](SECURITY.md). Please report vulnerabilities privately through the repository's **Security** tab.
