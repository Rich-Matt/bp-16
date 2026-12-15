/** Synthetic AudioBuffer helpers for stories — no sample files in the repo. */

let sharedCtx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = new AudioContext()
  }
  return sharedCtx
}

/** Short bursty waveform suitable for pad previews. */
export function makeSyntheticBuffer(
  durationSec = 0.35,
  frequency = 110,
): AudioBuffer {
  const ctx = getCtx()
  const sampleRate = ctx.sampleRate
  const length = Math.max(1, Math.floor(durationSec * sampleRate))
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate
    const envelope = Math.exp(-t * 8)
    const tone = Math.sin(2 * Math.PI * frequency * t)
    const click = Math.sin(2 * Math.PI * frequency * 4 * t) * 0.35
    data[i] = (tone + click) * envelope * 0.85
  }

  return buffer
}
