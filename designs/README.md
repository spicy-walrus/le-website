# Designs

Concepts made on a Claude Design canvas. `canvas/` holds the canvas index and every artboard as a `.dc.html` source file.
They need the canvas runtime to render, so treat them as a reference for layout, colours, type and copy, not as pages to open directly.

## Picks

| Page | File | Notes |
| --- | --- | --- |
| Home | `canvas/BentoTokyoFlip.dc.html` | Tokyo Night bento with the flip-mosaic background |
| QA post | `canvas/QAPost.dc.html` | Dark test-log layout with falling code |
| Existence post | `canvas/ExPinsSunset.dc.html` | Travel pins, Sunset palette, moving routes and planes |
| Titillating tirades post | `canvas/TiradeNavyMotion.dc.html` | Art deco, navy and silver, with motion |
| Buttons | `canvas/ButtonsByTheme.dc.html` | One behaviour (icon, fill, pulse, motion), a look per page: tile, terminal, stamp, deco. Concepts in `canvas/Buttons.dc.html` |

Everything else in `canvas/` is an earlier round kept for reference.

## Shared rules from the concepts

- Every moving background stops under `prefers-reduced-motion: reduce`.
- Read counts and reactions come from the Rust API; one reaction per reader, no accounts or cookies.
- Copy in the concepts is sample text. `[YOUR NAME]`, `[CITY]`, `[KM]` and similar are placeholders.
