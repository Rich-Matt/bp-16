import { useEffect, useRef, useState } from 'react'
import { maybeApplyFactoryKit } from '../audio/factoryKit'
import {
  decodeAudioArrayBuffer,
  isAudioRunning,
  isSupportedAudioFile,
  playPad,
  stopPad,
  unlockAudio,
} from '../audio/sampler'
import { mergeRestoredSamples } from '../session/restoreMerge'
import {
  deleteStoredSample,
  getAllStoredSamples,
  putStoredSample,
} from '../session/sampleStore'
import { Pad, type UiMode } from './Pad'
import './PadGrid.css'

/** Visual order: top row 13–16 … bottom row 1–4 (MPD218-style). */
const PAD_LAYOUT = [
  13, 14, 15, 16,
  9, 10, 11, 12,
  5, 6, 7, 8,
  1, 2, 3, 4,
] as const

/** Keyboard map mirrors on-screen layout (top keys → top pads). */
const KEY_TO_PAD: Record<string, number> = {
  '1': 13,
  '2': 14,
  '3': 15,
  '4': 16,
  q: 9,
  w: 10,
  e: 11,
  r: 12,
  a: 5,
  s: 6,
  d: 7,
  f: 8,
  z: 1,
  x: 2,
  c: 3,
  v: 4,
}

type PadSample = {
  filename: string
  buffer: AudioBuffer
}

export type SessionStatus =
  | 'idle'
  | 'restoring'
  | 'saving'
  | 'saved'
  | 'error'

export type PadGridTriggers = {
  triggerStart: (padNumber: number, velocity?: number) => void
  triggerEnd: (padNumber: number) => void
}

export type PadGridProps = {
  mode?: UiMode
  learningPad?: number | null
  onRegisterTriggers?: (triggers: PadGridTriggers) => void
  onSessionStatus?: (status: SessionStatus, detail?: string) => void
}

export function PadGrid({
  mode = 'play',
  learningPad = null,
  onRegisterTriggers,
  onSessionStatus,
}: PadGridProps) {
  const [activePads, setActivePads] = useState<ReadonlySet<number>>(
    () => new Set(),
  )
  const [samples, setSamples] = useState<ReadonlyMap<number, PadSample>>(
    () => new Map(),
  )
  const [errors, setErrors] = useState<ReadonlyMap<number, string>>(
    () => new Map(),
  )

  const samplesRef = useRef(samples)
  samplesRef.current = samples

  const onSessionStatusRef = useRef(onSessionStatus)
  onSessionStatusRef.current = onSessionStatus

  /** Non-null while restore is in flight; records load/clear that must win. */
  const restoreEditsRef = useRef<Map<number, PadSample | null> | null>(null)

  const setPadError = (padNumber: number, message: string | null) => {
    setErrors((prev) => {
      const next = new Map(prev)
      if (message === null) next.delete(padNumber)
      else next.set(padNumber, message)
      return next
    })
  }

  const triggerStart = (padNumber: number, velocity = 127) => {
    setActivePads((prev) => {
      if (prev.has(padNumber)) return prev
      const next = new Set(prev)
      next.add(padNumber)
      return next
    })

    const sample = samplesRef.current.get(padNumber)
    if (!sample) return

    const play = () => playPad(padNumber, sample.buffer, velocity)

    if (isAudioRunning()) {
      play()
      return
    }

    void unlockAudio()
      .then(() => {
        const current = samplesRef.current.get(padNumber)
        if (current) playPad(padNumber, current.buffer, velocity)
      })
      .catch(() => {
        // Autoplay / resume can fail; visual feedback still works.
      })
  }

  const triggerEnd = (padNumber: number) => {
    setActivePads((prev) => {
      if (!prev.has(padNumber)) return prev
      const next = new Set(prev)
      next.delete(padNumber)
      return next
    })
  }

  const triggerStartRef = useRef(triggerStart)
  const triggerEndRef = useRef(triggerEnd)
  triggerStartRef.current = triggerStart
  triggerEndRef.current = triggerEnd

  useEffect(() => {
    onRegisterTriggers?.({
      triggerStart: (padNumber, velocity) =>
        triggerStartRef.current(padNumber, velocity),
      triggerEnd: (padNumber) => triggerEndRef.current(padNumber),
    })
  }, [onRegisterTriggers])

  // Restore samples from IndexedDB on mount (decode must not wait on unlock).
  useEffect(() => {
    let cancelled = false
    restoreEditsRef.current = new Map()
    onSessionStatusRef.current?.('restoring')

    void (async () => {
      try {
        const stored = await getAllStoredSamples()
        if (cancelled) return

        const restored = new Map<number, PadSample>()
        let failed = 0
        for (const row of stored) {
          if (!Number.isInteger(row.pad) || row.pad < 1 || row.pad > 16) continue
          try {
            const buffer = await decodeAudioArrayBuffer(row.data)
            restored.set(row.pad, { filename: row.filename, buffer })
          } catch {
            failed += 1
          }
        }

        if (cancelled) return

        const edits = restoreEditsRef.current
        restoreEditsRef.current = null
        const next = mergeRestoredSamples(restored, edits)
        setSamples(next)

        if (failed > 0) {
          onSessionStatusRef.current?.(
            'error',
            `Restored with ${failed} unreadable sample${failed === 1 ? '' : 's'}`,
          )
        } else if (next.size > 0) {
          onSessionStatusRef.current?.(
            'saved',
            `Restored ${next.size} sample${next.size === 1 ? '' : 's'}`,
          )
        } else {
          // Empty saved session → optional factory kit (no-op until licensed assets).
          // Never runs when IndexedDB already had samples (hasSavedSession path above).
          const factory = await maybeApplyFactoryKit(
            false,
            async (pad, data, filename) => {
              const buffer = await decodeAudioArrayBuffer(data)
              await putStoredSample({
                pad,
                filename,
                mimeType: 'application/octet-stream',
                data: data.slice(0),
              })
              const sample = { filename, buffer }
              restoreEditsRef.current?.set(pad, sample)
              setSamples((prev) => {
                const merged = new Map(prev)
                merged.set(pad, sample)
                return merged
              })
            },
          )
          if (cancelled) return
          if (factory.status === 'error') {
            onSessionStatusRef.current?.('error', factory.message)
          } else if (factory.status === 'loaded') {
            onSessionStatusRef.current?.(
              'saved',
              `Factory kit · ${factory.count} samples`,
            )
          } else {
            onSessionStatusRef.current?.('saved')
          }
        }
      } catch (err) {
        restoreEditsRef.current = null
        if (cancelled) return
        const message =
          err instanceof Error ? err.message : 'Could not restore session'
        onSessionStatusRef.current?.('error', message)
      }
    })()

    return () => {
      cancelled = true
      restoreEditsRef.current = null
    }
  }, [])

  const loadFile = (padNumber: number, file: File) => {
    void (async () => {
      if (!isSupportedAudioFile(file)) {
        setPadError(padNumber, 'Unsupported format — use WAV or MP3')
        return
      }

      onSessionStatusRef.current?.('saving')
      try {
        const data = await file.arrayBuffer()
        const buffer = await decodeAudioArrayBuffer(data)
        await putStoredSample({
          pad: padNumber,
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          data: data.slice(0),
        })

        const sample = { filename: file.name, buffer }
        restoreEditsRef.current?.set(padNumber, sample)

        setSamples((prev) => {
          const next = new Map(prev)
          next.set(padNumber, sample)
          return next
        })
        setPadError(padNumber, null)
        onSessionStatusRef.current?.('saved')
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not load sample'
        setPadError(padNumber, message)
        onSessionStatusRef.current?.('error', message)
      }
    })()
  }

  const clearPad = (padNumber: number) => {
    stopPad(padNumber)
    restoreEditsRef.current?.set(padNumber, null)

    setSamples((prev) => {
      if (!prev.has(padNumber)) return prev
      const next = new Map(prev)
      next.delete(padNumber)
      return next
    })
    setPadError(padNumber, null)

    onSessionStatusRef.current?.('saving')
    void deleteStoredSample(padNumber)
      .then(() => onSessionStatusRef.current?.('saved'))
      .catch((err) => {
        const message =
          err instanceof Error ? err.message : 'Could not update session'
        onSessionStatusRef.current?.('error', message)
      })
  }

  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false
      const tag = target.tagName
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      )
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTypingTarget(event.target)) return
      const pad = KEY_TO_PAD[event.key.toLowerCase()]
      if (pad === undefined) return
      event.preventDefault()
      if (event.repeat) return
      triggerStartRef.current(pad)
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const pad = KEY_TO_PAD[event.key.toLowerCase()]
      if (pad === undefined) return
      event.preventDefault()
      triggerEndRef.current(pad)
    }

    const clearAll = () => setActivePads(new Set())

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearAll)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearAll)
    }
  }, [])

  return (
    <div
      className={`pad-grid pad-grid--${mode}`}
      role="group"
      aria-label="BP-16 pad grid, 16 pads"
      onContextMenu={(event) => event.preventDefault()}
    >
      {PAD_LAYOUT.map((padNumber) => {
        const sample = samples.get(padNumber)
        return (
          <Pad
            key={padNumber}
            number={padNumber}
            mode={mode}
            filename={sample?.filename ?? null}
            buffer={sample?.buffer ?? null}
            error={errors.get(padNumber) ?? null}
            isActive={activePads.has(padNumber)}
            isLearning={mode === 'edit' && learningPad === padNumber}
            onTriggerStart={triggerStart}
            onTriggerEnd={triggerEnd}
            onLoadFile={loadFile}
            onClear={clearPad}
          />
        )
      })}
    </div>
  )
}
