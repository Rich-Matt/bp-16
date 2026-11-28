# BP-16

BP-16 is a browser-based digital sampler / beat pad driven by an Akai MPD218 USB MIDI controller. Personal creative instrument — load samples, hit pads, hear sound. Not a DAW.

**v0.1 is an early proof of concept.** Expect rough edges and incomplete features.

## Requirements

- [Node.js LTS](https://nodejs.org/) (20+)
- [Google Chrome](https://www.google.com/chrome/) on macOS (target runtime for Web MIDI / Web Audio)

## Clone, install, run

```bash
git clone https://github.com/Rich-Matt/bp-16.git
cd bp-16
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Design notes

See [docs/design-evolution](./docs/design-evolution/) for stack, pad layout, and audio policy decisions.

## License

MIT — see [LICENSE](./LICENSE).
