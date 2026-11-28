/** Minimal Web Audio sampler: decode ahead, same-pad cut, poly across pads. */

let sharedContext: AudioContext | null = null
const activeSources = new Map<number, AudioBufferSourceNode>()

const AUDIO_EXTENSIONS = new Set(['wav', 'mp3'])

function getContext(): AudioContext {
  if (!sharedContext) {
    sharedContext = new AudioContext()
  }
  return sharedContext
}

export function isSupportedAudioFile(file: File): boolean {
  const name = file.name.toLowerCase()
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : ''
  if (AUDIO_EXTENSIONS.has(ext)) return true
  const type = file.type.toLowerCase()
  return (
    type === 'audio/wav' ||
    type === 'audio/wave' ||
    type === 'audio/x-wav' ||
    type === 'audio/mpeg' ||
    type === 'audio/mp3'
  )
}

export async function unlockAudio(): Promise<AudioContext> {
  const ctx = getContext()
  if (ctx.state === 'suspended') {
    await ctx.resume()
  }
  return ctx
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  if (!isSupportedAudioFile(file)) {
    throw new Error('Unsupported format — use WAV or MP3')
  }
  const ctx = await unlockAudio()
  const data = await file.arrayBuffer()
  try {
    return await ctx.decodeAudioData(data.slice(0))
  } catch {
    throw new Error('Could not decode audio file')
  }
}

export function stopPad(padNumber: number): void {
  const existing = activeSources.get(padNumber)
  if (!existing) return
  try {
    existing.stop()
  } catch {
    // already stopped
  }
  existing.disconnect()
  activeSources.delete(padNumber)
}

/** Start playback; cuts any previous voice on the same pad. */
export function playPad(padNumber: number, buffer: AudioBuffer): void {
  const ctx = getContext()
  stopPad(padNumber)

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(ctx.destination)
  source.onended = () => {
    if (activeSources.get(padNumber) === source) {
      activeSources.delete(padNumber)
    }
  }
  activeSources.set(padNumber, source)
  source.start()
}
