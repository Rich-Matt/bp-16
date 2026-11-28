import { describe, expect, it } from 'vitest'
import { mergeRestoredSamples } from './restoreMerge'

describe('mergeRestoredSamples', () => {
  it('returns restored map when there were no user edits', () => {
    const restored = new Map([
      [1, { filename: 'a.wav' }],
      [2, { filename: 'b.wav' }],
    ])
    const merged = mergeRestoredSamples(restored, null)
    expect(merged.get(1)?.filename).toBe('a.wav')
    expect(merged.get(2)?.filename).toBe('b.wav')
    expect(merged.size).toBe(2)
  })

  it('keeps a sample loaded during restore instead of overwriting it', () => {
    const restored = new Map([
      [1, { filename: 'old-1.wav' }],
      [2, { filename: 'old-2.wav' }],
    ])
    const edits = new Map<number, { filename: string } | null>([
      [1, { filename: 'new-1.wav' }],
    ])
    const merged = mergeRestoredSamples(restored, edits)
    expect(merged.get(1)?.filename).toBe('new-1.wav')
    expect(merged.get(2)?.filename).toBe('old-2.wav')
  })

  it('keeps a clear that happened during restore', () => {
    const restored = new Map([
      [1, { filename: 'a.wav' }],
      [2, { filename: 'b.wav' }],
    ])
    const edits = new Map<number, { filename: string } | null>([[2, null]])
    const merged = mergeRestoredSamples(restored, edits)
    expect(merged.has(1)).toBe(true)
    expect(merged.has(2)).toBe(false)
  })
})
