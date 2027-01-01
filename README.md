# le website

[![CI](https://github.com/spicy-walrus/le-website/actions/workflows/ci.yml/badge.svg)](https://github.com/spicy-walrus/le-website/actions/workflows/ci.yml)

A personal blog in three moods, each with its own page design: **QA** (a test log with falling code),
**Existence** (a travel map) and **Titillating tirades** (art deco).
Live at **https://spicy-walrus.com**.

## How it's built

- [Astro](https://astro.build) 7, fully static. Svelte 5 islands for the interactive parts: search, topic chips, tabs, layer picker, vote.
- [Pagefind](https://pagefind.app) search, indexed at build time.
- Posts are Markdown with a list of typed blocks, edited in [Sveltia CMS](https://sveltiacms.app) at `/admin`.
- Hosted on Netlify: `main` goes live by the **Publish** button; pull requests get team-only previews.
- No server, database, cookies or analytics. All motion stops under *Reduce Motion* and by the button in the footer.

## Run it

```sh
pnpm install
pnpm dev          # background dev server; `pnpm astro dev stop` stops it
pnpm test         # unit tests (Vitest)
pnpm check        # types (astro check)
pnpm unused       # code, exports and packages that nothing uses (Knip)
pnpm mutants      # puts small mistakes into the logic and looks whether a test notices (Stryker, about a minute)
pnpm build
pnpm e2e          # Playwright against dist/ (build first)
pnpm e2e:update   # remake screenshot baselines in the Playwright Linux image (needs Docker)
```

CI runs on pull requests and pushes to `main`. It checks production dependencies and flags high or critical advisories across the full lockfile. Screenshot comparisons only run on Linux.

## Writing posts

Open `/admin` on the live site and sign in with a GitHub token (fine-grained, this repo only, Contents: read and write).

- **Posts:** a title, description, date and topic, plus **blocks** you add and reorder: text, pull quote, table, and each
  design's pieces (code tabs, test bar, layer picker, photos, argument, dialogue, vote).
- **Site settings:** your name, the home page headline, intro, About and Now tiles, GitHub link, each topic page's title and intro, and the About page (headline, bio, optional photo, and the list of places).

Saves go to the **`content` branch** as drafts: no build, nothing goes live. To publish a batch, merge `content` into `main`
with a pull request `content → main` on GitHub: `main` takes nothing before its checks are green. Then press **Publish**.

Block types live in `src/lib/blocks.ts`, site text in `src/data/site.json` (schema in `src/lib/site.ts`); both are mirrored in
`public/admin/config.yml`, and unit tests fail if they drift apart. A new block type also needs a case in `src/components/Blocks.astro`.

## Publishing

GitHub → **Actions** → **Publish** → **Run workflow**. It runs all checks, asks Netlify to build `main` and waits for
`/version.txt` to match the chosen commit. It then checks the security headers on `/` and `/admin/` and the script policy on the home page.
If that last check fails, the site may already be live. To repeat the check without publishing, run
`node scripts/check-live-site.mjs <full-commit-sha>` with Node 24.

Each run stands under **Deployments**. A push alone puts nothing live. Each publish costs 15 of the month's 300 Netlify credits,
and once they are used up nothing can go live until they renew.

Set up once: a build hook in Netlify (Project configuration → Build & deploy → Build hooks, branch `main`), kept on GitHub as the
secret `NETLIFY_BUILD_HOOK` of the environment `production`.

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
