import { useEffect, useState } from 'react'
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

export function PadGrid() {
  const [activePads, setActivePads] = useState<ReadonlySet<number>>(
    () => new Set(),
  )

  const triggerStart = (padNumber: number) => {
    setActivePads((prev) => {
      if (prev.has(padNumber)) return prev
      const next = new Set(prev)
      next.add(padNumber)
      return next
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
      triggerStart(pad)
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const pad = KEY_TO_PAD[event.key.toLowerCase()]
      if (pad === undefined) return
      event.preventDefault()
      triggerEnd(pad)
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
          isEmpty
          isActive={activePads.has(padNumber)}
          onTriggerStart={triggerStart}
          onTriggerEnd={triggerEnd}
        />
      ))}
    </div>
  )
}
