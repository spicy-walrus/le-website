# Security policy

le website is a personal, fully static blog: plain HTML, CSS and a little JavaScript served by Netlify.
There is no server code, no database, no user accounts and no cookies. The tirade vote is kept in the
visitor's own browser (localStorage) and never sent anywhere.

## Supported versions

Only the live site (https://spicy-walrus-le-website.netlify.app) and the `main` branch are supported.
Older commits and deploy previews are not.

## Reporting a vulnerability

Please report privately through GitHub: on this repository's **Security** tab, choose
**Report a vulnerability**. Do not open a public issue for a security problem.

Include what you found, where (URL or file), how to reproduce it, and what an attacker could do with it.

This is a one-person project, so replies are best effort: I aim to acknowledge a report within 7 days
and to fix confirmed issues as soon as I reasonably can. I'll credit you in the fix if you'd like.

## In scope

- The site's pages and their JavaScript (search, filters, tabs, layer picker, vote)
- The editor setup in `public/admin/` (Sveltia CMS configuration and how it signs in)
- Build and CI configuration in this repository, including dependencies
- Anything committed here that should not be (for example a leaked secret)

## Out of scope

- Netlify, GitHub and Sveltia CMS themselves: please report those to their maintainers
- Denial of service, rate limiting or load testing against the live site
- Missing hardening headers or best-practice findings with no demonstrated impact
- Social engineering

## How the editor signs in

`/admin` signs in with a GitHub personal access token that the editor stores in its own browser.
Tokens should be fine-grained, limited to this repository, with Contents read and write only.
If a token is exposed, revoke it at https://github.com/settings/personal-access-tokens and make a new one.

## Already in place

- GitHub secret scanning and push protection
- Dependabot security updates
- A pnpm override for one transitive dependency with a known fix (see `pnpm-workspace.yaml`)
- Accessibility, unit and end-to-end tests on every push (see the CI workflow)
