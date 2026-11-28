import { afterEach, describe, expect, it, vi } from 'vitest'

type FakeContext = {
  state: AudioContextState
  resume: ReturnType<typeof vi.fn>
  decodeAudioData: ReturnType<typeof vi.fn>
}

describe('decodeAudioArrayBuffer', () => {
  afterEach(() => {
    vi.resetModules()
    vi.unstubAllGlobals()
  })

  it('decodes without awaiting AudioContext.resume (UI restore must not wait for gesture)', async () => {
    let resolveResume: (() => void) | null = null
    const resume = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveResume = resolve
        }),
    )
    const decodeAudioData = vi.fn(async (data: ArrayBuffer) => ({
      duration: 0.1,
      length: 100,
      numberOfChannels: 1,
      sampleRate: 44100,
      byteLength: data.byteLength,
    }))

    const fakeCtx: FakeContext = {
      state: 'suspended',
      resume,
      decodeAudioData,
    }

    vi.stubGlobal(
      'AudioContext',
      vi.fn(function AudioContext() {
        return fakeCtx
      }),
    )

    const { decodeAudioArrayBuffer } = await import('./sampler')

    const data = new ArrayBuffer(8)
    const result = await decodeAudioArrayBuffer(data)

    expect(decodeAudioData).toHaveBeenCalledTimes(1)
    expect(resume).not.toHaveBeenCalled()
    expect(result).toMatchObject({ duration: 0.1 })
    expect(resolveResume).toBeNull()
  })

  it('unlockAudio still resumes a suspended context for playback', async () => {
    const resume = vi.fn(async () => {
      fakeCtx.state = 'running'
    })
    const fakeCtx: FakeContext = {
      state: 'suspended',
      resume,
      decodeAudioData: vi.fn(),
    }

    vi.stubGlobal(
      'AudioContext',
      vi.fn(function AudioContext() {
        return fakeCtx
      }),
    )

    const { unlockAudio } = await import('./sampler')
    const ctx = await unlockAudio()

    expect(resume).toHaveBeenCalledTimes(1)
    expect(ctx.state).toBe('running')
  })
})
