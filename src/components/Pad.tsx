import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Waveform } from './Waveform'
import './Pad.css'

/** Row colours for Concept A.3 (top→bottom: red, orange, yellow, cream). */
const PAD_ROW_COLORS = {
  red: '#CB352E',
  orange: '#E9912E',
  yellow: '#DED33E',
  cream: '#EBE9CE',
} as const

type PadRowTone = keyof typeof PAD_ROW_COLORS

function rowToneForPad(padNumber: number): PadRowTone {
  if (padNumber >= 13) return 'red'
  if (padNumber >= 9) return 'orange'
  if (padNumber >= 5) return 'yellow'
  return 'cream'
}

export type UiMode = 'play' | 'edit'

export type PadProps = {
  number: number
  mode?: UiMode
  isActive: boolean
  isLearning?: boolean
  filename: string | null
  error: string | null
  buffer: AudioBuffer | null
  onTriggerStart: (padNumber: number) => void
  onTriggerEnd: (padNumber: number) => void
  onLoadFile: (padNumber: number, file: File) => void
  onClear: (padNumber: number) => void
}

function displayName(filename: string | null, error: string | null): string {
  if (error) return error
  if (!filename) return 'EMPTY'
  const base = filename.replace(/\.[^.]+$/, '')
  return base.toUpperCase()
}

export function Pad({
  number,
  mode = 'play',
  isActive,
  isLearning = false,
  filename,
  error,
  buffer,
  onTriggerStart,
  onTriggerEnd,
  onLoadFile,
  onClear,
}: PadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const dragDepth = useRef(0)
  /** Active pointer ids on this pad — supports multi-touch + blocks ghost clicks. */
  const activePointers = useRef<Set<number>>(new Set())

  const isEmpty = filename === null
  const isEdit = mode === 'edit'
  const tone = rowToneForPad(number)
  const padColor = PAD_ROW_COLORS[tone]
  const label = displayName(filename, error)
  const ariaLabel = error
    ? `Pad ${number}, error: ${error}`
    : isEmpty
      ? `Pad ${number}, empty`
      : `Pad ${number}, ${filename}`

  const className = [
    'pad',
    `pad--${tone}`,
    isEmpty ? 'pad--empty' : 'pad--loaded',
    isEdit ? 'pad--edit' : 'pad--play',
    isActive ? 'pad--active' : '',
    isLearning ? 'pad--learning' : '',
    dragOver ? 'pad--drag-over' : '',
    error ? 'pad--error' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const acceptFile = (file: File | undefined) => {
    if (!file) return
    onLoadFile(number, file)
  }

  const padLabel = String(number).padStart(2, '0')

  const beginPointer = (event: PointerEvent<HTMLButtonElement>) => {
    // Ignore non-primary mouse buttons; touch/pen have button 0.
    if (event.pointerType === 'mouse' && event.button !== 0) return
    // Suppress compatibility mouse events after touch (prevents double-fire).
    event.preventDefault()
    if (activePointers.current.has(event.pointerId)) return
    activePointers.current.add(event.pointerId)
    event.currentTarget.setPointerCapture(event.pointerId)
    onTriggerStart(number)
  }

  const endPointer = (event: PointerEvent<HTMLButtonElement>) => {
    if (!activePointers.current.has(event.pointerId)) return
    activePointers.current.delete(event.pointerId)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    // Keep pad lit while another finger is still down on this pad.
    if (activePointers.current.size === 0) {
      onTriggerEnd(number)
    }
  }

  return (
    <div
      className={className}
      data-pad={number}
      style={{ '--pad-row': padColor } as CSSProperties}
      onContextMenu={(event) => {
        event.preventDefault()
      }}
      onDragEnter={(event) => {
        if (!isEdit && mode === 'play') {
          // Desktop Play still allows drag-drop load per brief.
        }
        event.preventDefault()
        event.stopPropagation()
        dragDepth.current += 1
        setDragOver(true)
      }}
      onDragOver={(event) => {
        event.preventDefault()
        event.stopPropagation()
        event.dataTransfer.dropEffect = 'copy'
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        event.stopPropagation()
        dragDepth.current = Math.max(0, dragDepth.current - 1)
        if (dragDepth.current === 0) setDragOver(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        event.stopPropagation()
        dragDepth.current = 0
        setDragOver(false)
        const file = event.dataTransfer.files?.[0]
        acceptFile(file)
      }}
    >
      <button
        type="button"
        className="pad__hit"
        aria-label={ariaLabel}
        aria-pressed={isActive}
        onPointerDown={beginPointer}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onLostPointerCapture={(event) => {
          if (!activePointers.current.has(event.pointerId)) return
          activePointers.current.delete(event.pointerId)
          if (activePointers.current.size === 0) {
            onTriggerEnd(number)
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== ' ' && event.key !== 'Enter') return
          event.preventDefault()
          if (event.repeat) return
          onTriggerStart(number)
        }}
        onKeyUp={(event) => {
          if (event.key !== ' ' && event.key !== 'Enter') return
          event.preventDefault()
          onTriggerEnd(number)
        }}
        onBlur={() => {
          activePointers.current.clear()
          onTriggerEnd(number)
        }}
      >
        {/* No pad__rule — number divider removed for Play and Edit (brief). */}
        <div className="pad__top">
          <span className="pad__number">{padLabel}</span>
          <span
            className={`pad__led${isActive ? ' pad__led--on' : ''}`}
            aria-hidden
          />
        </div>
        <div className="pad__wave">
          <Waveform buffer={isEmpty || error ? null : buffer} color="#292820" />
        </div>
        <span className="pad__status" title={label}>
          {label}
        </span>
      </button>

      {isEdit ? (
        <div className="pad__actions">
          <button
            type="button"
            className="pad__action pad__action--load"
            aria-label={`Load sample onto pad ${number}`}
            onClick={() => inputRef.current?.click()}
          >
            Load
          </button>
          <button
            type="button"
            className="pad__action pad__action--clear"
            aria-label={`Clear sample from pad ${number}`}
            onClick={() => onClear(number)}
            disabled={isEmpty}
          >
            Clear
          </button>
        </div>
      ) : null}

      <input
        ref={inputRef}
        className="pad__file"
        type="file"
        accept=".wav,.mp3,audio/wav,audio/mpeg,audio/mp3"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          acceptFile(file)
        }}
      />
    </div>
  )
}
