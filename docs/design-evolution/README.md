# Design evolution

Lightweight log of product and technical decisions for BP-16. Newest entries at the bottom of each file (or listed here when more files appear).

**Standing practice:** document each significant visual iteration in the log (and keep screenshot artifacts) before making further design changes.

## Entries

- [v0.1 decisions](./v0-1-decisions.md) — stack, pad layout, prototype look, audio policy, M2–M5.1 (session persistence)
- [M6.1 Classic visual experiment](./m6-1-classic.md) — Concept A.3 restyle on branch `design/classic` (not merged); screenshot inventory; live demo on GitHub Pages
- [classic-ui.png](./classic-ui.png) — redistributable Classic UI screenshot used in the README (not vintage instrument refs)
- [M6.2 touch tablet / mobile layout](./m6-2-mobile-tablet.md) — bigger square pads ≤900 / ≤520 on `design/classic`; MIDI collapsed-first; not merged to `main`
- [Storybook catalog](./storybook-catalog.md) — **2026-12-01 foundation (Matt approved):** Storybook 10.6 + Vite on `design/storybook` (off Classic); tokens + Pad / Waveform / HeaderStatus / Dividers stories; PR #2 draft — not merged to `main`
- [Minimal Performance UI](./minimal-performance.md) — Play/Edit, 4×4 + 1px gutters, touch performance on `design/minimal-performance`; Storybook lean update; **draft PR / no Pages** until Matt reviews
- [Performance Edition I02](./performance-edition-i02.md) — landscape fill + responsive form factors; compact landscape header; shared Edit panel backlog only; continues draft PR #3
- [Classic — Unified Performance Layout](./classic-unified-performance-layout.md) — one fluid layout for all viewports (landscape Play look everywhere); I02 tip `65319cd` recoverable; draft PR #3

