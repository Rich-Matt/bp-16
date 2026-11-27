import './Pad.css'

export type PadProps = {
  number: number
  isActive: boolean
  isEmpty?: boolean
  onTriggerStart: (padNumber: number) => void
  onTriggerEnd: (padNumber: number) => void
}

export function Pad({
  number,
  isActive,
  isEmpty = true,
  onTriggerStart,
  onTriggerEnd,
}: PadProps) {
  const label = isEmpty ? `Pad ${number}, empty` : `Pad ${number}`

  return (
    <button
      type="button"
      className={`pad${isActive ? ' pad--active' : ''}${isEmpty ? ' pad--empty' : ''}`}
      aria-label={label}
      aria-pressed={isActive}
      data-pad={number}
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
      <span className="pad__status">{isEmpty ? 'Empty' : 'Loaded'}</span>
    </button>
  )
}
