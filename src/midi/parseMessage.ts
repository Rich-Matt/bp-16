/** Decode a MIDI message for the diagnostics log. No pad mapping. */

export type ParsedMidiMessage = {
  type: string
  channel: number | null
  note: number | null
  velocity: number | null
  controller: number | null
  value: number | null
  raw: string
}

function hexBytes(data: Uint8Array): string {
  return Array.from(data, (b) => b.toString(16).padStart(2, '0')).join(' ')
}

export function parseMidiMessage(data: Uint8Array): ParsedMidiMessage {
  const raw = hexBytes(data)
  if (data.length === 0) {
    return {
      type: 'empty',
      channel: null,
      note: null,
      velocity: null,
      controller: null,
      value: null,
      raw,
    }
  }

  const status = data[0]!
  const high = status & 0xf0
  const channel = (status & 0x0f) + 1
  const data1 = data[1] ?? null
  const data2 = data[2] ?? null

  // System messages (no channel)
  if (status >= 0xf0) {
    return {
      type: systemTypeName(status),
      channel: null,
      note: null,
      velocity: null,
      controller: null,
      value: data1,
      raw,
    }
  }

  switch (high) {
    case 0x80:
      return {
        type: 'noteoff',
        channel,
        note: data1,
        velocity: data2,
        controller: null,
        value: null,
        raw,
      }
    case 0x90:
      if (data2 === 0) {
        return {
          type: 'noteoff',
          channel,
          note: data1,
          velocity: 0,
          controller: null,
          value: null,
          raw,
        }
      }
      return {
        type: 'noteon',
        channel,
        note: data1,
        velocity: data2,
        controller: null,
        value: null,
        raw,
      }
    case 0xa0:
      return {
        type: 'aftertouch',
        channel,
        note: data1,
        velocity: data2,
        controller: null,
        value: null,
        raw,
      }
    case 0xb0:
      return {
        type: 'cc',
        channel,
        note: null,
        velocity: null,
        controller: data1,
        value: data2,
        raw,
      }
    case 0xc0:
      return {
        type: 'program',
        channel,
        note: null,
        velocity: null,
        controller: null,
        value: data1,
        raw,
      }
    case 0xd0:
      return {
        type: 'pressure',
        channel,
        note: null,
        velocity: null,
        controller: null,
        value: data1,
        raw,
      }
    case 0xe0:
      return {
        type: 'pitchbend',
        channel,
        note: null,
        velocity: null,
        controller: null,
        value: data1 !== null && data2 !== null ? data1 | (data2 << 7) : null,
        raw,
      }
    default:
      return {
        type: 'unknown',
        channel,
        note: data1,
        velocity: data2,
        controller: null,
        value: null,
        raw,
      }
  }
}

function systemTypeName(status: number): string {
  switch (status) {
    case 0xf0:
      return 'sysex'
    case 0xf1:
      return 'mtime'
    case 0xf2:
      return 'songpos'
    case 0xf3:
      return 'songselect'
    case 0xf6:
      return 'tunerequest'
    case 0xf8:
      return 'clock'
    case 0xfa:
      return 'start'
    case 0xfb:
      return 'continue'
    case 0xfc:
      return 'stop'
    case 0xfe:
      return 'active'
    case 0xff:
      return 'reset'
    default:
      return 'system'
  }
}
