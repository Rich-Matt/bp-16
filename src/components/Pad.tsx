import { useRef, useState } from 'react'
import './Pad.css'

export type PadProps = {
  number: number
  isActive: boolean
  isLearning?: boolean
  filename: string | null
  error: string | null
  onTriggerStart: (padNumber: number) => void
  onTriggerEnd: (padNumber: number) => void
  onLoadFile: (padNumber: number, file: File) => void
  onClear: (padNumber: number) => void
}

export function Pad({
  number,
  isActive,
  isLearning = false,
  filename,
  error,
  onTriggerStart,
  onTriggerEnd,
  onLoadFile,
  onClear,
}: PadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const dragDepth = useRef(0)

  const isEmpty = filename === null
  const statusText = error ?? (isEmpty ? 'Empty' : filename)
  const ariaLabel = error
    ? `Pad ${number}, error: ${error}`
    : isEmpty
      ? `Pad ${number}, empty`
      : `Pad ${number}, ${filename}`

  const className = [
    'pad',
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

  return (
    <div
      className={className}
      data-pad={number}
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
        <span className="pad__number">{number}</span>
        <span className="pad__status" title={statusText}>
          {statusText}
        </span>
      </button>

      <div className="pad__actions">
        <button
          type="button"
          className="pad__action"
          aria-label={`Load sample onto pad ${number}`}
          onClick={() => inputRef.current?.click()}
        >
          Load
        </button>
        {!isEmpty && (
          <button
            type="button"
            className="pad__action"
            aria-label={`Clear sample from pad ${number}`}
            onClick={() => onClear(number)}
          >
            Clear
          </button>
        )}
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
