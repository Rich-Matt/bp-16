# Performance Edition — Iteration 02 (landscape + responsive)

Branch: `design/minimal-performance` (continues Minimal Performance UI). **Draft PR #3** — do **not** merge; do **not** deploy Pages.

Baseline tip before this iteration: `8df2b3e` (Edit number-divider harden). Matt approved Minimal UI as the design baseline.

## Intent

One instrument, three form factors (see Project store `media/minimal-performance/ref-form-factors-i02.png` / `i02/ref-form-factors-i02.png`):

| Form factor | Behaviour |
| --- | --- |
| Desktop | Centred, generously sized square-ish stage |
| Portrait | Tall rectangular pads, edge-to-edge |
| Landscape | Wide rectangular pads filling viewport width **and** height |

Viewport decides proportions — never force a square grid when that wastes space or causes scroll.

## Bug fixed

Short landscape viewports (`max-height: 480px` + `max-width: 900px`) previously re-applied `aspect-ratio: 1 / 1` on `.app__pads`, producing a square stage taller than the viewport (scroll / clipped rows) instead of a wide performance surface.

## Decisions

- **Landscape Play:** compact header (BP-16 + Play/Edit + compact MIDI/Saved); hide subtitle, colour swatch, SAMPLE PADS / BANK A divider, and footer so pads dominate.
- **Landscape Edit:** Edit remains reachable; decorative chrome stays slim; MIDI Diagnostics still available.
- **Gutters / palette:** 4×4, 1px hairlines, Classic tokens, square corners — unchanged.
- **Waveforms:** stretch with pad width (canvas `width: 100%`).
- **Shared Edit sample panel:** backlog only — see `docs` backlog in Project store (`docs/backlog-edit-sample-panel.md`). Not implemented in I02.

## Why edge-to-edge

On a phone held landscape, the screen *is* the instrument. Maximising the 16-pad play surface (wide cells, minimal chrome) keeps hits large and scroll-free — performance-first over decorative labels.

## Screenshots (Project store)

`/cursor/stores/bc-e5f1862f-bfc0-42cb-9cf5-ad352459793a/media/minimal-performance/i02/`

### Before

| File | Viewport |
| --- | --- |
| `before/before-desktop-1280x800-play.png` | Desktop |
| `before/before-portrait-390x844-play.png` | Phone portrait |
| `before/before-landscape-844x390-play.png` | Phone landscape (pre-fix) |
| `before/before-tablet-portrait-768x1024-play.png` | Tablet portrait |
| `before/before-tablet-landscape-1024x768-play.png` | Tablet landscape |

### After

| File | Viewport |
| --- | --- |
| `after/after-desktop-1280x800-play.png` | Desktop |
| `after/after-portrait-390x844-play.png` | Phone portrait |
| `after/after-landscape-844x390-play.png` | Phone landscape (filled) |
| `after/after-tablet-portrait-768x1024-play.png` | Tablet portrait |
| `after/after-tablet-landscape-1024x768-play.png` | Tablet landscape |

Reference mock: `i02/ref-form-factors-i02.png`.

## Commit SHAs

| Ref | SHA |
| --- | --- |
| Minimal UI approved tip | `8df2b3e` |
| I02 landscape / responsive | *(tip after this entry)* |

## Out of scope

Shared Edit sample panel UI; merge to `main`; Pages deploy; palette changes.
