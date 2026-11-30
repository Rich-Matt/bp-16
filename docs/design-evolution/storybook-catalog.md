# Storybook design system catalog

Branch: `design/storybook` (scaffolded from `design/classic` — experiment only, **not** merged to `main`).

Stack: Storybook **10.6** + `@storybook/react-vite` (Vite 8 peer support; satisfies the “Storybook 8+” brief).

## Intent

Living catalog for Classic colour/typography tokens and UI pieces (Pad, Waveform, header status, dividers). Complements the Design Evolution Log: this log keeps **decisions**; Storybook shows **components** in isolation.

## Run locally

```bash
npm install
npm run storybook          # http://localhost:6006
npm run build-storybook    # → storybook-static/
```

## v1 coverage

| Story group | Notes |
| --- | --- |
| Classic/Tokens | `--bp-*` palette + Archivo Black / Space Grotesk roles |
| Classic/Pad | Empty, loaded (synthetic `AudioBuffer`), active, learning, error |
| Classic/Waveform | Empty + synthetic peaks (no WAV/MP3 in repo) |
| Classic/HeaderStatus | MIDI offline / connected LED + session line |
| Classic/Dividers | Section divider + footer strip |

## Relation to Classic / Pages

- Visual source of truth remains Classic CSS on `design/classic`.
- Optional later: publish `storybook-static` under GitHub Pages (separate path). Not required for v1.
- No sample packs, no copyrighted instrument refs in Storybook assets.
