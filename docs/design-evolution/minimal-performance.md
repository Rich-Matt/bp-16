# Minimal Performance UI

Branch: `design/minimal-performance` (from `design/classic` tip). **Draft PR only** — do **not** merge; do **not** deploy to GitHub Pages until Matt approves.

Classic tip preserved at `design/classic` (`d41f6d9`) — Pages continues to serve Classic from that branch.

## Intent

Refine Classic into a minimal, performance-first instrument: maximum playing surface, minimum chrome. Touchscreens treat the screen as the playing surface. Palette stays Concept A.3 / Classic — no new colours.

## Decisions

| Topic | Choice |
| --- | --- |
| Pad chrome | Removed horizontal divider under pad number in **Play and Edit** (no `.pad__rule`; defensive CSS so Edit Load/Clear layout cannot revive a hairline under the number). Play mode shows number (UL), LED (UR), waveform (centre), sample name (bottom). Flat fills only — no gradients/shadows/textures. |
| Play / Edit | Compact header toggle; **Play** default. Play hides Load/Clear and MIDI Diagnostics chrome; keeps compact MIDI + Saved in header; desktop drag-drop load still works. Edit reveals Load/Clear (colour-matched) + MIDI Diagnostics; playback still works. |
| Grid | **4×4 at every viewport** (supersedes phone 2-col). **1px** H+V gutters via grid `gap` + dark stage fill (no extra pad borders). Mobile/tablet: edge-to-edge pads; header/footer keep safe-area insets. Desktop: centred comfortable stage, not extreme wide stretch. Short viewports may scroll rather than crush pads. |
| Touch | `touch-action: none` on grid/hit; no context menu / text select on pads; pointer capture with multi-pointer tracking; `preventDefault` on pointerdown to block touch→mouse double-fire; mouse, keyboard, MIDI unchanged. |
| Factory kit | Scaffold only (`src/audio/factoryKit.ts`); empty kit until Matt supplies licensed samples; never overwrites a saved IndexedDB session. |
| Storybook | Merged `design/storybook` onto this branch; lean updates: Play/Edit pads, four colours, full 4×4 grid, mode toggle. |
| Deploy | **No** push to `design/classic`; Pages workflow stays on Classic only. |

## Palette (unchanged)

| Token | Hex |
| --- | --- |
| Background | `#292820` |
| Cream | `#EBE9CE` |
| Red | `#CB352E` |
| Orange | `#E9912E` |
| Yellow | `#DED33E` |
| Panel | `#323128` |

Dark charcoal typography on all four pad colours (including red).

## Commit SHAs

| Ref | SHA | Notes |
| --- | --- | --- |
| Classic tip (recoverable / Pages) | `d41f6d9` | Pre-change baseline |
| Storybook merge onto this branch | `02b1724` | Brings lean catalog forward |
| Minimal Performance implementation | `ff64df1` | App + Storybook + this log |

## Screenshots (Project store)

Under Context `media/minimal-performance/` (not in git):

### Before (Classic reference)

| File | Shows |
| --- | --- |
| `before/ui-classic-full.png` | Classic desktop empty |
| `before/ui-classic-loaded-full.png` | Classic desktop loaded |
| `before/ui-classic-mobile.png` | Classic mobile |
| `before/concept-a3-mockup.png` | Concept A.3 mockup lineage |

### After — Play + Edit (loaded where noted)

Desktop hero shots: `after-play-empty-desktop-1280.png`, `after-play-loaded-desktop-1280.png`, `after-play-loaded-triggered-desktop-1280.png`, `after-edit-loaded-desktop-1280.png`.

Viewport matrix (Play + Edit each): 320, 375, 390, 430; mobile landscape 844×390; tablet portrait 768×1024; tablet landscape 1024×768; desktop 1280 / 1440 / 1920.

Capture notes: synthetic WAVs for review only — not committed. MIDI not connected in these shots.

## Out of scope

Trim / pitch / volume / mute groups; full kit manager; merge to `main`; public Pages update; new palette.
