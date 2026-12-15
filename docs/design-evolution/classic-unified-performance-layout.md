# Classic — Unified Performance Layout

Branch: `design/minimal-performance` (continues draft PR #3). **Do not merge. Do not deploy Pages.**

## Discovery

While reviewing Performance Edition I02, browser zoom / landscape Play revealed the preferred instrument: compact header + edge-to-edge 4×4 filling the viewport. That landscape Play look works as a **universal** layout on desktop too — one instrument, one layout, any screen size.

## Recoverable baseline

I02 tip preserved: **`65319cd`** (`design/minimal-performance` before this iteration).

Visual targets:
- Matt desktop unified (authoritative for desktop): `media/minimal-performance/unified/ref-matt-desktop-unified.png`
- I02 landscape Play (form-factor lineage): `media/minimal-performance/i02/after/after-landscape-844x390-play.png` (also `unified/target-landscape-play.png`)

## Principle

Maximum playing surface. Minimum interface. Viewport determines pad proportions — no centred max-width stage, no fixed grid/pad aspect ratios.

## Decisions

| Topic | Choice |
| --- | --- |
| Layout | Single fluid flex/CSS Grid app shell; `.app__pads` fills remaining viewport; 4×4 equal columns/rows; 1px gutters; no outer grid margin |
| Header | Compact single row everywhere: **BP-16** left; Play/Edit + MIDI + Saved right |
| Play chrome | Hide subtitle, Sample Pads / Bank A divider, colour swatch, footer |
| Desktop | Same layout language as landscape Play (no separate centred square instrument) |
| Portrait | Same layout (tall cells); lightweight dismissible “rotate to landscape” hint on phone portrait; portrait remains fully playable |
| Landscape-first | Optional **Full** control explores fullscreen + `screen.orientation.lock('landscape')` when the UA allows (often fullscreen-gated); no CSS rotate hacks |
| Edit | Unchanged musically; Load/Clear still on pads; MIDI Diagnostics still Edit-only |
| Shared Edit panel | Still backlog only |

## Post-approval refinements (Matt)

Unified layout approved; keep fluid shell. Small readability / touch pass:

| Topic | Choice |
| --- | --- |
| Wordmark | `BP-16` never wraps (`white-space: nowrap`, no shrink) |
| Play/Edit | Larger touch targets (wider padding / min size) without growing header height much |
| Saved | Plain **SAVED** after restore/save — drop “Restored N samples” / “N PADS / …” session copy |
| Sample filename | Slightly larger `.pad__status` type |
| Waveforms | Slightly taller viz slot (CSS height); peak amp factor unchanged |

## Screenshots (Project store)

`/cursor/stores/bc-e5f1862f-bfc0-42cb-9cf5-ad352459793a/media/minimal-performance/unified/`

### Before (I02 tip look)

| File | Viewport |
| --- | --- |
| `before/before-desktop-1280x800-play.png` | Desktop (centred stage) |
| `before/before-portrait-390x844-play.png` | Phone portrait |
| `before/before-landscape-844x390-play.png` | Phone landscape |
| `before/before-tablet-portrait-768x1024-play.png` | Tablet portrait |
| `before/before-tablet-landscape-1024x768-play.png` | Tablet landscape |

### After (unified + refinements)

| File | Viewport |
| --- | --- |
| `after/after-desktop-1280x800-play.png` | Desktop |
| `after/after-portrait-390x844-play.png` | Phone portrait (+ rotate hint if not dismissed) |
| `after/after-landscape-844x390-play.png` | Phone landscape |
| `after/after-tablet-portrait-768x1024-play.png` | Tablet portrait |
| `after/after-tablet-landscape-1024x768-play.png` | Tablet landscape |

## Commit SHAs

| Ref | SHA |
| --- | --- |
| I02 recoverable tip | `65319cd` |
| Unified Performance Layout | `bd61b7b` |
| Post-approval refinements | *(tip after this entry)* |

## Out of scope

Merge; Pages; Edit panel redesign; new musical features; palette changes.
