# M6.2 — Touch tablet / mobile layout (Classic)

Branch: `design/classic` (experiment only — **not** merged to `main`). PR #1 stays draft.

## Intent

Make the Classic 4×4 usable as a **touch instrument** on phone and tablet when MIDI may be unavailable (e.g. iPhone Safari). Pads grow; chrome tightens. No new features; samples UX unchanged (“samples later”).

Plan (approved): Project Context `docs/mobile-tablet-layout-plan.md`.

## Breakpoints

| Band | CSS | Behaviour |
| --- | --- | --- |
| Desktop | default `> 900px` | Unchanged Classic (viewport-height pad width clamp) |
| Tablet | `max-width: 900px` | Full-width pad stage; larger type / action min-heights; MIDI toggle slightly taller |
| Mobile | `max-width: 520px` | Compact header (stacked status); smaller wordmark clamp; larger hit padding; ~44px-ish Load/Clear |

## Decisions

- Keep **4×4** (no 2×8 reflow).
- Tablet/mobile: `.app__pads` is a **definite square stage** (`aspect-ratio: 1` + width capped by `100dvh` chrome budget); `.pad-grid` fills it with `grid-template-rows: repeat(4, minmax(0, 1fr))` so cells stay square (content can no longer stretch the grid taller than wide).
- Desktop `> 900px` keeps the existing height-based pad width clamp.
- MIDI Diagnostics remains **collapsed by default** (`useState(false)`); CSS-only taller toggle hit area — no React layout fork.
- Classic palette / typography / square industrial pads unchanged.

## Files

- `src/App.css`, `src/components/Pad.css`, `src/components/PadGrid.css`, `src/components/MidiDiagnostics.css`

## Screenshots (Project store)

Under `media/mobile-tablet/` (not in git):

| File | Shows |
| --- | --- |
| `ui-mobile-390.png` | ~iPhone portrait empty Classic |
| `ui-tablet-768.png` | ~iPad portrait empty Classic |

## Out of scope

Merge to `main`, sample packs, PWA, landscape-specific layouts, Storybook updates, M6 polish beyond this layout pass.
