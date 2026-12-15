# Storybook design system catalog

**Shipped foundation (Matt approved 2026-12-01):** lean Classic component / token catalog. More ideas later — no further catalog code changes in this pass. PR [#2](https://github.com/Rich-Matt/bp-16/pull/2) stays **draft**; do not merge to `main`.

## Branch strategy

| Branch | Role |
| --- | --- |
| `design/classic` | Classic visual SoT + live GitHub Pages demo |
| `design/storybook` | This catalog — scaffolded **off** `design/classic` |
| `main` | Functional M5.1 baseline — **not** merged with Storybook or Classic for this experiment |

## Stack

- Storybook **10.6.9** + `@storybook/react-vite` + `@storybook/addon-docs`
- Vite 8 / React 19 / TypeScript (same app stack)
- Config: `.storybook/` · stories: `src/stories/*.stories.tsx`
- Synthetic `AudioBuffer` helpers only (`storyAudio.ts`) — no WAV/MP3 or sample packs in the repo

## Intent

Living catalog for Classic colour/typography tokens and UI pieces in isolation. Complements this Design Evolution Log: the log keeps **decisions**; Storybook shows **components**. Project plan: Context `docs/storybook-design-system-plan.md`.

## Run locally

```bash
# on design/storybook
npm install
npm run storybook          # http://localhost:6006 (or http://127.0.0.1:6006/)
npm run build-storybook    # → storybook-static/
```

## Tokens (Classic / Concept A.3)

| Token | Hex | Use |
| --- | --- | --- |
| `--bp-bg` | `#292820` | Page background / pad ink |
| `--bp-cream` | `#ebe9ce` | Interface type + bottom pad row |
| `--bp-red` | `#cb352e` | Pad row 13–16 |
| `--bp-orange` | `#e9912e` | Pad row 9–12 |
| `--bp-yellow` | `#ded33e` | Pad row 5–8 |
| `--bp-panel` | `#323128` | Panel surface |

Typography: **Archivo Black** (wordmark / pad numbers) · **Space Grotesk** (status, dividers, actions). Classic CSS variables remain authoritative; stories mirror them.

## v1 stories covered

| Story group | Stories / states |
| --- | --- |
| Classic/Tokens | Colour, Typography |
| Classic/Pad | PlayEmpty, PlayLoaded, PlayTriggered, EditEmpty, EditLoaded, FourColours, Interactive |
| Classic/PadGrid | PlayLoaded4x4, EditLoaded4x4, PlayEmpty4x4 |
| Classic/ModeToggle | PlayDefault, EditActive |
| Classic/FormFactors | DesktopUnified, PortraitUnified, LandscapeUnified (Classic — Unified Performance Layout) |
| Classic/Waveform | Empty, Synthetic peaks, OnDark |
| Classic/HeaderStatus | PlayMidiOffline, EditMidiConnected (+ device label + mode toggle), SessionError — session copy is plain **SAVED** (no “N PADS / …” restore line) |
| Classic/Dividers | LabelsAndRules (section divider + footer strip) |

**Minimal Performance pass:** catalog brought onto `design/minimal-performance` (merged from `design/storybook`). Still deferred: MidiDiagnostics interactivity, session/IndexedDB, real MIDI in stories.

## Relation to Classic / Pages / Project plan

- Visual source of truth remains Classic CSS on `design/classic`.
- Storybook is additive tooling on `design/storybook` — app build/tests unchanged.
- Optional later: publish `storybook-static` under GitHub Pages (separate path). Not required for v1.
- New visual iterations: log here (with media) first; update stories when tokens/components change.
- No sample packs, no copyrighted instrument refs in Storybook assets.

## Screenshots (Project store)

Captured from local Storybook on this branch (not committed to git):

| File | Shows |
| --- | --- |
| `media/storybook/ui-storybook-sidebar.png` | Full Storybook chrome — Classic sidebar (Dividers, HeaderStatus, Pad, Tokens, Waveform) + Colour tokens canvas |
| `media/storybook/ui-storybook-tokens-colour.png` | Colour tokens story iframe only (swatches + roles) |

## Out of scope (this foundation)

Merge to `main`, M6 polish / visual redesign, addon sprawl, Pages deploy for the catalog.
