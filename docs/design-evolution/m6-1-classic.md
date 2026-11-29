# M6.1 — Classic visual design experiment

Branch: `design/classic` (experiment only — not merged to `main`).

## Intent

Restyle the functional M5.1 baseline to match **Concept A.3** (primary mockup), with TR-808/909 / Jupiter / Juno cues for typography and industrial flatness only. No new musical features; audio, MIDI, keyboard, drag-drop, and persistence stay as on `main` (`11bc620`).

## Palette (locked to brief)

| Token | Hex | Use |
| --- | --- | --- |
| Warm charcoal | `#292820` | Page background + pad ink / Load button fill |
| Cream | `#EBE9CE` | Interface type + bottom pad row |
| Red | `#CB352E` | Top pad row (13–16) |
| Orange | `#E9912E` | Row 9–12 |
| Yellow | `#DED33E` | Row 5–8 |

## UI decisions

- Oversized **BP-16** wordmark (Archivo Black) + subtitle **DIGITAL RHYTHM SAMPLER**
- Pad grid is the hero; MIDI + saved status sit compact in the header
- MIDI Diagnostics becomes a **collapsible** full-width panel under the footer strip
- Pads: square corners, charcoal typography on **all** row colours (including red), charcoal Load with row-coloured label, clear outline Clear, number / divider / LED / buffer-derived waveform
- Trigger feedback: momentary brightness bump + LED on
- Footer: **COMPUTER CONTROLLED** · **BP SERIES / 01**
- Fonts: Archivo Black (wordmark / pad numbers), Space Grotesk (UI labels)

## Contrast note (flag for Matt)

Red row `#CB352E` + charcoal `#292820` matches Concept A.3 and the brief (“do not switch red pads to white text”). Contrast is weaker than cream/yellow rows; **no palette change made**. If red-row labels feel hard to read in use, consider a slightly lighter red — review before changing.

## Screenshot inventory (Project store)

Stored under Project Context `media/m6-1-classic/` (not committed to git). Empty-state baseline shots from the first M6.1 capture are **preserved** — later captures use new filenames only.

### Empty baseline (initial capture set — do not overwrite)

| File | Shows |
| --- | --- |
| `ui-classic-full.png` | Desktop empty pads, MIDI offline, diagnostics collapsed |
| `ui-classic-mobile.png` | Narrow viewport empty layout |
| `ui-classic-midi-open.png` | Empty pads with MIDI Diagnostics expanded |

### Loaded / MIDI / playback (follow-up captures)

| File | Shows |
| --- | --- |
| `ui-classic-loaded-full.png` | All 16 pads loaded (XR10 kit WAVs for capture only; not in repo) with buffer waveforms; MIDI offline |
| `ui-classic-playback.png` | All 16 loaded; pad 13 actively triggered (LED + brightness) |
| `ui-classic-midi-connected.png` | All 16 loaded; **real** Akai MPD218 Port A connected (green header LED); diagnostics collapsed |
| `ui-classic-loaded-midi-playback.png` | Combo: 16 loaded + MPD218 connected + pad 13 triggered |

Capture notes: samples loaded from Matt’s local XR10 pack via Chrome CDP into a temporary profile (not committed). MIDI connected shot used headed Chrome with Web MIDI permission; device reported as **MPD218 Port A** (Akai). No fake “MIDI Connected” UI state.

## Standing practice — visual iterations

**Document each significant visual iteration in this Design Evolution Log (with screenshots under `media/…`) before making further design changes.** Keep prior screenshot filenames; add new files for new states or iterations. Continue maintaining `docs/design-evolution/` for the life of the project.

## Review follow-ups (functional, no visual redesign)

On `design/classic` after Copilot review on PR #1: short-viewport pad grid keeps a usable minimum width and scrolls; header MIDI LED/label only reflects the active input filter; waveform peak buckets use proportional sample boundaries so the buffer tail is not dropped.

## Public demo (approved to share)

Matt approved Classic as the first design experiment to publish.

- **Live URL:** https://rich-matt.github.io/bp-16/
- **Source branch for Pages:** `design/classic` (GitHub Actions → Pages artifact). `main` stays the functional baseline and is **not** merged with Classic for this demo.
- **Repo screenshot for README:** `docs/design-evolution/classic-ui.png` (copy of Project-store `ui-classic-midi-connected.png` — app UI only).
- **Not published:** Roland/vintage instrument reference photos (`ref-*.jpg` / `ref-*.png` in Project store), Concept mockup sources beyond what’s needed in Context, and any audio sample packs (client-side only; never committed).

## Out of scope

Sequencer, kits UI, effects, master bus redesign, factory MIDI map, merge to `main`.
