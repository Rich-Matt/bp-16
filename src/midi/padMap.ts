/** Learned MIDI note → virtual pad map. No factory defaults. */

export type MidiNoteBinding = {
  channel: number
  note: number
}

/** Virtual pad number (1–16) → MIDI note/channel. */
export type PadMidiMap = Record<number, MidiNoteBinding>

const STORAGE_KEY = 'bp16-midi-pad-map-v1'

export function bindingKey(channel: number, note: number): string {
  return `${channel}:${note}`
}

export function loadPadMap(): PadMidiMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as PadMidiMap
    if (!parsed || typeof parsed !== 'object') return {}
    const next: PadMidiMap = {}
    for (const [key, value] of Object.entries(parsed)) {
      const pad = Number(key)
      if (
        !Number.isInteger(pad) ||
        pad < 1 ||
        pad > 16 ||
        !value ||
        typeof value.channel !== 'number' ||
        typeof value.note !== 'number'
      ) {
        continue
      }
      next[pad] = { channel: value.channel, note: value.note }
    }
    return next
  } catch {
    return {}
  }
}

export function savePadMap(map: PadMidiMap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
}

export function clearPadMapStorage(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function mappedPadCount(map: PadMidiMap): number {
  return Object.keys(map).length
}

/** Find virtual pad for a MIDI note, or null if unmapped. */
export function lookupPad(
  map: PadMidiMap,
  channel: number,
  note: number,
): number | null {
  for (const [padKey, binding] of Object.entries(map)) {
    if (binding.channel === channel && binding.note === note) {
      return Number(padKey)
    }
  }
  return null
}

/** Assign note to pad; remove any other pad that had the same note. */
export function assignPadBinding(
  map: PadMidiMap,
  padNumber: number,
  binding: MidiNoteBinding,
): PadMidiMap {
  const next: PadMidiMap = { ...map }
  for (const [padKey, existing] of Object.entries(next)) {
    if (
      existing.channel === binding.channel &&
      existing.note === binding.note
    ) {
      delete next[Number(padKey)]
    }
  }
  next[padNumber] = binding
  return next
}
