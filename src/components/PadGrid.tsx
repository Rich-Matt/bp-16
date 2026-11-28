import { useEffect, useRef, useState } from 'react'
import {
  decodeAudioFile,
  isAudioRunning,
  playPad,
  stopPad,
  unlockAudio,
} from '../audio/sampler'
import { Pad } from './Pad'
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

export type PadGridTriggers = {
  triggerStart: (padNumber: number, velocity?: number) => void
  triggerEnd: (padNumber: number) => void
}

export type PadGridProps = {
  learningPad?: number | null
  onRegisterTriggers?: (triggers: PadGridTriggers) => void
}

export function PadGrid({
  learningPad = null,
  onRegisterTriggers,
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

  const loadFile = (padNumber: number, file: File) => {
    void (async () => {
      try {
        const buffer = await decodeAudioFile(file)
        setSamples((prev) => {
          const next = new Map(prev)
          next.set(padNumber, { filename: file.name, buffer })
          return next
        })
        setPadError(padNumber, null)
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not load sample'
        setPadError(padNumber, message)
      }
    })()
  }

  const clearPad = (padNumber: number) => {
    stopPad(padNumber)
    setSamples((prev) => {
      if (!prev.has(padNumber)) return prev
      const next = new Map(prev)
      next.delete(padNumber)
      return next
    })
    setPadError(padNumber, null)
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
      className="pad-grid"
      role="group"
      aria-label="BP-16 pad grid, 16 pads"
    >
      {PAD_LAYOUT.map((padNumber) => (
        <Pad
          key={padNumber}
          number={padNumber}
          filename={samples.get(padNumber)?.filename ?? null}
          error={errors.get(padNumber) ?? null}
          isActive={activePads.has(padNumber)}
          isLearning={learningPad === padNumber}
          onTriggerStart={triggerStart}
          onTriggerEnd={triggerEnd}
          onLoadFile={loadFile}
          onClear={clearPad}
        />
      ))}
    </div>
  )
}
