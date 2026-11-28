# v0.1 decisions

Living notes for the early POC. Not a full design system.

## Stack

- Vite + TypeScript + React + plain CSS
- Raw Web Audio API and (later) Web MIDI — no Tone.js / audio frameworks
- Chrome on macOS as the target runtime
- Public GitHub repo `Rich-Matt/bp-16`, MIT

## Pad layout

- 4×4 grid matching Akai MPD218 feel
- Numbering bottom-left → top-right: bottom row 1–4, then 5–8, 9–12, top 13–16
- Keyboard map mirrors the on-screen layout (Z X C V · A S D F · Q W E R · 1 2 3 4)

## Prototype look

- Functional industrial UI, not final branding
- Neutral grey surfaces, dark pads, orange active / drag-over states
- Simple monospace / technical typography

## Audio policy

- Same-pad retrigger **cuts** the previous voice on that pad
- Different pads **layer** (polyphony)
- Decode samples ahead into `AudioBuffer`s; unlock `AudioContext` on first user gesture
- Prefer wired USB over Bluetooth for lower latency when using hardware later

## M2 sample UX

- Drag-drop WAV/MP3 onto a pad, or use Load (file picker)
- Show filename; Clear removes the sample
- Visual states: empty, loaded, drag-over, triggered; decode errors shown on the pad
- No sample assets shipped in the repo (Matt tests with local packs such as XR10)

## M3 — Web Audio hardening

What we changed and why:

1. **Sync play after unlock** — Once the context is running, hits play in the same event turn instead of awaiting `resume()` every time (extra promise latency).
2. **Short fade on cut** — Same-pad stop uses an ~8ms gain ramp so hard `stop()` doesn’t click.
3. **Voice cleanup** — Each voice is a buffer source + gain; nodes disconnect when the voice ends or is cut.
4. **Poly headroom** — Per-voice gain ~0.85 so a few layered pads are less likely to clip the destination.

Left alone on purpose: UI layout, keyboard map, load/clear flow, same-pad cut / cross-pad poly policy, no master bus redesign, no MIDI.

## M4 — MIDI diagnostics

- Native Web MIDI API only (Chrome)
- Explicit **Connect MIDI** flow; show permission + connection status
- List MIDI inputs; refresh on connect/disconnect (`statechange`)
- Diagnostic log: type, channel, note, velocity, CC/value, raw hex; Copy log + Clear log; cap 100 rows
- Layout: pads left / MIDI panel right (top-aligned), stacked on narrow viewports
- **Hardware note (Matt):** MPD218 Note On/Off + velocity observed on **channel 10** — not a hard-coded map; still discover notes in M5
- **No** assumed full MPD218 note map
- Agents cannot verify physical hardware — Matt confirms on USB MPD218

## M5 — MIDI hardware mapping

- **Approach:** guided **Learn map** (hit physical pad for virtual pads 1→16). No factory/default note table in code.
- Bindings store **channel + note** per virtual pad; persisted in `localStorage` (`bp16-midi-pad-map-v1`)
- Note On (vel &gt; 0) → light pad + play sample if loaded; velocity scales gain; Note Off / Note On vel 0 → unlight only
- Same-pad cut / cross-pad poly unchanged; CC and pressure ignored for triggering
- Mouse, keyboard, drag-drop load unchanged; diagnostics panel + two-column layout kept
- Re-learn / Clear map supported without code changes

## M5.1 — Session persistence

- Pad sample **bytes** auto-saved/restored in **IndexedDB** (`bp16-session` / `samples`) — not localStorage, not GitHub
- MIDI pad map stays in **localStorage** (`bp16-midi-pad-map-v1`)
- Preferred MIDI input + autoconnect flag in localStorage; reconnect on load when browser still grants MIDI
- Auto-save on load/replace/clear; header shows Restoring / Saving / Saved / storage errors
- Missing preferred device: warn and fall back to all inputs until it returns
- No kits/project manager UI

### M5.1 fix — restore vs AudioContext unlock

- **Bug:** Restore called `decodeAudioArrayBuffer` → `unlockAudio()` → `await resume()`. With no user gesture, Chrome leaves the context suspended and `resume()` stays pending, so pads stayed empty until a gesture (e.g. drag-drop) unblocked decode and then all samples appeared at once.
- **Fix:** Decode uses the shared context **without** resuming; only playback unlocks audio. Restore merges any load/clear that happened mid-restore so user edits are not wiped.
