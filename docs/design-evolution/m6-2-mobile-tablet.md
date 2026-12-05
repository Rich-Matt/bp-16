# M6.2 — Touch tablet / mobile layout (Classic)

Branch: `design/classic` (experiment only — **not** merged to `main`). PR #1 stays draft.

## Intent

Make the Classic pads usable as a **touch instrument** on phone and tablet when MIDI may be unavailable (e.g. iPhone Safari). Pads grow; chrome tightens. No new features; samples UX unchanged (“samples later”).

Plan (approved, then revised): Project Context `docs/mobile-tablet-layout-plan.md` — phone reflow updated after Matt feedback (rows of 2, not denser 4×4).

## Breakpoints

| Band | CSS | Behaviour |
| --- | --- | --- |
| Desktop | default `> 900px` | Unchanged Classic (viewport-height pad width clamp) |
| Tablet | `max-width: 900px` | Full-width **4×4** square stage; larger type / action min-heights; MIDI toggle slightly taller |
| Mobile | `max-width: 520px` | Compact header; **8×2** large square pads (2 columns); page scrolls; MIDI collapsed-first |

## Decisions

- **Phone ≤520px: 2 columns × 8 rows** of large square pads (Matt: larger hit targets; previous denser 4×4 felt too small on LAN phone preview).
- Tablet 521–900px: keep **4×4** square stage (2-col would make impractically tall rows on iPad-width).
- Desktop `> 900px` unchanged.
- MIDI Diagnostics remains **collapsed by default** (`useState(false)`); CSS-only taller toggle hit area — no React layout fork.
- Classic palette / typography / square industrial pads unchanged.

## Files

- `src/App.css`, `src/components/Pad.css`, `src/components/PadGrid.css`, `src/components/MidiDiagnostics.css`

## Screenshots (Project store)

Under `media/mobile-tablet/` (not in git):

| File | Shows |
| --- | --- |
| `ui-mobile-390.png` | ~iPhone portrait full scroll — 2-col large pads |
| `ui-mobile-390-top.png` | ~iPhone first viewport |
| `ui-mobile-390-scroll.webm` | Phone scroll through 8×2 pads |
| `ui-tablet-768.png` | ~iPad portrait — 4×4 Classic |

## Out of scope

Merge to `main`, sample packs, PWA, landscape-specific layouts, Storybook updates, M6 polish beyond this layout pass.
