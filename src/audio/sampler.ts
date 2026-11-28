/**
 * Minimal Web Audio sampler: decode ahead, same-pad cut, poly across pads.
 *
 * M3 hardening (why):
 * - Play synchronously when the AudioContext is already running (avoid
 *   promise latency on every hit after the first unlock).
 * - Fade out ~8ms on same-pad cut so abrupt stop() doesn’t click.
 * - Fixed per-voice gain for a little poly headroom; disconnect nodes
 *   when a voice ends so nothing leaks.
 */

type Voice = {
  source: AudioBufferSourceNode
  gain: GainNode
}

let sharedContext: AudioContext | null = null
const activeVoices = new Map<number, Voice>()

const AUDIO_EXTENSIONS = new Set(['wav', 'mp3'])
/** Slightly under unity so a few layered pads are less likely to clip. */
const VOICE_GAIN = 0.85
/** Short fade when cutting a pad’s previous voice. */
const CUT_FADE_SEC = 0.008

function getContext(): AudioContext {
  if (!sharedContext) {
    sharedContext = new AudioContext()
  }
  return sharedContext
}

export function isAudioRunning(): boolean {
  return sharedContext?.state === 'running'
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

/**
 * Decode sample bytes without unlocking/resuming the AudioContext.
 * Restore and file load must not wait on a user gesture — only playback does.
 */
export async function decodeAudioArrayBuffer(
  data: ArrayBuffer,
): Promise<AudioBuffer> {
  const ctx = getContext()
  try {
    return await ctx.decodeAudioData(data.slice(0))
  } catch {
    throw new Error('Could not decode audio file')
  }
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  if (!isSupportedAudioFile(file)) {
    throw new Error('Unsupported format — use WAV or MP3')
  }
  const data = await file.arrayBuffer()
  return decodeAudioArrayBuffer(data)
}

function disconnectVoice(voice: Voice): void {
  try {
    voice.source.onended = null
    voice.source.disconnect()
  } catch {
    // already disconnected
  }
  try {
    voice.gain.disconnect()
  } catch {
    // already disconnected
  }
}

export function stopPad(padNumber: number): void {
  const existing = activeVoices.get(padNumber)
  if (!existing) return
  activeVoices.delete(padNumber)

  const ctx = getContext()
  const now = ctx.currentTime
  const { source, gain } = existing

  try {
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0, now + CUT_FADE_SEC)
    source.stop(now + CUT_FADE_SEC)
  } catch {
    disconnectVoice(existing)
    return
  }

  source.onended = () => {
    disconnectVoice(existing)
  }
}

/**
 * Start playback; cuts any previous voice on the same pad.
 * @param velocity MIDI velocity 1–127 (default 127). Scales voice gain.
 */
export function playPad(
  padNumber: number,
  buffer: AudioBuffer,
  velocity = 127,
): void {
  const ctx = getContext()
  if (ctx.state !== 'running') return

  stopPad(padNumber)

  const vel = Math.max(0, Math.min(127, velocity)) / 127
  const gain = ctx.createGain()
  gain.gain.value = VOICE_GAIN * vel
  gain.connect(ctx.destination)

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(gain)

  const voice: Voice = { source, gain }
  source.onended = () => {
    if (activeVoices.get(padNumber) === voice) {
      activeVoices.delete(padNumber)
    }
    disconnectVoice(voice)
  }

  activeVoices.set(padNumber, voice)
  source.start(ctx.currentTime)
}
