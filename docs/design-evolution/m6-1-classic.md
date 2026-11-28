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

## Out of scope

Sequencer, kits UI, effects, master bus redesign, factory MIDI map, merge to `main`.
