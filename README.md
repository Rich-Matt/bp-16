# BP-16

Browser-based digital rhythm sampler / beat pad, driven by an Akai MPD218 USB MIDI controller. Personal creative instrument — load samples, hit pads, hear sound. Not a DAW.

**Live demo (Classic visual experiment):** [https://rich-matt.github.io/bp-16/](https://rich-matt.github.io/bp-16/)

![BP-16 Classic UI — 16 pads loaded, MPD218 connected](./docs/design-evolution/classic-ui.png)

**v0.1 is an early proof of concept.** Expect rough edges. The live demo publishes the **Classic** visual experiment from branch `design/classic`. Functional baseline stays on `main`.

## Features

- 4×4 pad grid (MPD218-style numbering)
- Drag-drop or Load WAV/MP3 onto pads; Clear removes a sample
- Web Audio playback with velocity sensitivity and same-pad cut / cross-pad polyphony
- Web MIDI: Connect MIDI, guided Learn map, diagnostics log
- Session restore: samples in IndexedDB; MIDI map in localStorage (client-side only)
- Keyboard triggers mirrored to the on-screen layout

## Requirements

- [Google Chrome](https://www.google.com/chrome/) on macOS (target runtime for Web MIDI / Web Audio)
- Optional: Akai MPD218 (or another class-compliant MIDI pad controller) over **wired USB**
- For local development: [Node.js LTS](https://nodejs.org/) (20+)

## Connect a MIDI controller

1. Open the [live demo](https://rich-matt.github.io/bp-16/) (or local `npm run dev`) in **Chrome**.
2. Expand **MIDI Diagnostics** → **Connect MIDI** and allow MIDI access when Chrome prompts.
3. Prefer the MPD218 (or your pad) as the preferred input if multiple devices appear.
4. Choose **Learn map**, then hit physical pads **1→16** in order (bottom-left → top-right on the MPD). Channel/note bindings are discovered live — there is no factory note table in the app.
5. Load WAV/MP3 onto pads (drag-drop or **Load**), then play from the controller, mouse, or keyboard.

Hardware MIDI mapping should be verified on your own machine; agents cannot validate physical controllers for you.

## Clone, install, run

```bash
git clone https://github.com/Rich-Matt/bp-16.git
cd bp-16
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build
npm run preview
```

GitHub Pages builds use `VITE_BASE=/bp-16/` so assets resolve under `https://rich-matt.github.io/bp-16/`.

## Design system catalog (Storybook)

Classic visual tokens and components are documented in a lean Storybook catalog on branch `design/storybook` (off `design/classic` — not merged to `main`).

```bash
npm install
npm run storybook
```

Opens at `http://localhost:6006`. Static build: `npm run build-storybook` → `storybook-static/`.

Stories cover colour/typography tokens, Pad states (empty / loaded via synthetic buffer — no sample packs in git), Waveform, header MIDI status, and technical dividers. See Project Context plan `docs/storybook-design-system-plan.md` and [docs/design-evolution](./docs/design-evolution/).

## Design notes

See [docs/design-evolution](./docs/design-evolution/) for stack, pad layout, audio policy, and the M6.1 Classic visual experiment (including screenshot inventory). Vintage instrument reference photos used during design stay in Project Context only and are **not** in this repository.

## Privacy / assets

- No sample packs are shipped in the repo. Samples you load stay in your browser (IndexedDB).
- The README screenshot is an app UI capture only — not third-party product photography.

## License

MIT — see [LICENSE](./LICENSE).
