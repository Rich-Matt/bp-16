import { useRef, useState, type CSSProperties } from 'react'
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

export type PadProps = {
  number: number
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

  const isEmpty = filename === null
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

  return (
    <div
      className={className}
      data-pad={number}
      style={{ '--pad-row': padColor } as CSSProperties}
      onDragEnter={(event) => {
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
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          onTriggerStart(number)
        }}
        onPointerUp={() => onTriggerEnd(number)}
        onPointerCancel={() => onTriggerEnd(number)}
        onLostPointerCapture={() => onTriggerEnd(number)}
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
        onBlur={() => onTriggerEnd(number)}
      >
        <div className="pad__top">
          <span className="pad__number">{padLabel}</span>
          <span
            className={`pad__led${isActive ? ' pad__led--on' : ''}`}
            aria-hidden
          />
        </div>
        <div className="pad__rule" aria-hidden />
        <div className="pad__wave">
          <Waveform buffer={isEmpty || error ? null : buffer} color="#292820" />
        </div>
        <span className="pad__status" title={label}>
          {label}
        </span>
      </button>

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
