/** Lightweight localStorage prefs (MIDI map stays in padMap.ts). */

const PREFERRED_MIDI_KEY = 'bp16-preferred-midi-input-v1'
const MIDI_AUTOCONNECT_KEY = 'bp16-midi-autoconnect-v1'

export function loadPreferredMidiInputId(): string {
  try {
    return localStorage.getItem(PREFERRED_MIDI_KEY) ?? 'all'
  } catch {
    return 'all'
  }
}

export function savePreferredMidiInputId(id: string): void {
  try {
    localStorage.setItem(PREFERRED_MIDI_KEY, id)
  } catch {
    // private mode / quota — ignore
  }
}

export function loadMidiAutoconnect(): boolean {
  try {
    return localStorage.getItem(MIDI_AUTOCONNECT_KEY) === '1'
  } catch {
    return false
  }
}

export function saveMidiAutoconnect(enabled: boolean): void {
  try {
    if (enabled) localStorage.setItem(MIDI_AUTOCONNECT_KEY, '1')
    else localStorage.removeItem(MIDI_AUTOCONNECT_KEY)
  } catch {
    // ignore
  }
}
