import { useEffect, useRef, useState } from 'react'
import type { ParsedMidiMessage } from '../midi/parseMessage'
import { parseMidiMessage } from '../midi/parseMessage'
import {
  assignPadBinding,
  mappedPadCount,
  type PadMidiMap,
} from '../midi/padMap'
import {
  loadMidiAutoconnect,
  loadPreferredMidiInputId,
  saveMidiAutoconnect,
  savePreferredMidiInputId,
} from '../session/prefs'
import './MidiDiagnostics.css'

const MAX_LOG_ENTRIES = 100

type MidiPermission = 'idle' | 'unsupported' | 'pending' | 'granted' | 'denied'

type MidiInputInfo = {
  id: string
  name: string
  manufacturer: string
  state: MIDIPortDeviceState
  connection: MIDIPortConnectionState
}

type MidiLogEntry = {
  id: number
  at: string
  inputName: string
  type: string
  channel: number | null
  note: number | null
  velocity: number | null
  controller: number | null
  value: number | null
  raw: string
}

export type MidiConnectionInfo = {
  connected: boolean
  deviceLabel: string | null
  mappedCount: number
}

export type MidiDiagnosticsProps = {
  padMap: PadMidiMap
  learningPad: number | null
  onPadMapChange: (map: PadMidiMap) => void
  onLearningPadChange: (pad: number | null) => void
  onMidiMessage?: (message: ParsedMidiMessage) => void
  onConnectionInfo?: (info: MidiConnectionInfo) => void
  /** When false, keep MIDI alive but hide the diagnostics chrome (Play mode). */
  visible?: boolean
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
  })
}

function listInputs(access: MIDIAccess): MidiInputInfo[] {
  const inputs: MidiInputInfo[] = []
  for (const input of access.inputs.values()) {
    inputs.push({
      id: input.id,
      name: input.name || 'Unnamed input',
      manufacturer: input.manufacturer || '—',
      state: input.state,
      connection: input.connection,
    })
  }
  inputs.sort((a, b) => a.name.localeCompare(b.name))
  return inputs
}

/** True when the active selection filter would accept messages from a live input. */
function isListeningConnected(
  inputs: MidiInputInfo[],
  selectedInputId: string,
): boolean {
  if (selectedInputId === 'all') {
    return inputs.some((input) => input.state === 'connected')
  }
  return inputs.some(
    (input) => input.id === selectedInputId && input.state === 'connected',
  )
}

function pickDeviceLabel(
  inputs: MidiInputInfo[],
  selectedInputId: string,
): string | null {
  if (selectedInputId !== 'all') {
    const selected = inputs.find(
      (i) => i.id === selectedInputId && i.state === 'connected',
    )
    return selected?.name ?? null
  }
  const connected = inputs.filter((i) => i.state === 'connected')
  if (connected.length === 0) return null
  const mpd = connected.find((i) => /mpd218/i.test(i.name))
  if (mpd) return mpd.name
  return connected[0]?.name ?? null
}

export function MidiDiagnostics({
  padMap,
  learningPad,
  onPadMapChange,
  onLearningPadChange,
  onMidiMessage,
  onConnectionInfo,
  visible = true,
}: MidiDiagnosticsProps) {
  const [permission, setPermission] = useState<MidiPermission>(() =>
    typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator
      ? 'idle'
      : 'unsupported',
  )
  const [statusDetail, setStatusDetail] = useState('MIDI not connected')
  const [inputs, setInputs] = useState<MidiInputInfo[]>([])
  const [log, setLog] = useState<MidiLogEntry[]>([])
  const [selectedInputId, setSelectedInputId] = useState<string>(() =>
    loadPreferredMidiInputId(),
  )
  const [copyStatus, setCopyStatus] = useState<string | null>(null)
  const [deviceWarning, setDeviceWarning] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!visible) setExpanded(false)
  }, [visible])

  const accessRef = useRef<MIDIAccess | null>(null)
  const handlersRef = useRef(new Map<string, (event: MIDIMessageEvent) => void>())
  const nextIdRef = useRef(1)
  const selectedInputIdRef = useRef(selectedInputId)
  selectedInputIdRef.current = selectedInputId

  const onMidiMessageRef = useRef(onMidiMessage)
  onMidiMessageRef.current = onMidiMessage

  const learningPadRef = useRef(learningPad)
  learningPadRef.current = learningPad

  const padMapRef = useRef(padMap)
  padMapRef.current = padMap

  const onPadMapChangeRef = useRef(onPadMapChange)
  onPadMapChangeRef.current = onPadMapChange

  const onLearningPadChangeRef = useRef(onLearningPadChange)
  onLearningPadChangeRef.current = onLearningPadChange

  const onConnectionInfoRef = useRef(onConnectionInfo)
  onConnectionInfoRef.current = onConnectionInfo

  const applyPreferredInput = (nextInputs: MidiInputInfo[]) => {
    const preferred = loadPreferredMidiInputId()
    if (preferred === 'all') {
      setSelectedInputId('all')
      setDeviceWarning(null)
      return
    }
    if (nextInputs.some((input) => input.id === preferred)) {
      setSelectedInputId(preferred)
      setDeviceWarning(null)
      return
    }
    setSelectedInputId('all')
    setDeviceWarning(
      'Preferred MIDI input not found — listening to all inputs until it returns',
    )
  }

  const refreshInputs = (access: MIDIAccess) => {
    const next = listInputs(access)
    setInputs(next)
    applyPreferredInput(next)
    const connected = next.filter((i) => i.state === 'connected')
    if (connected.length === 0) {
      setStatusDetail('Connected to Web MIDI — no inputs detected')
    } else {
      setStatusDetail(
        `Listening · ${connected.length} input${connected.length === 1 ? '' : 's'}`,
      )
    }
  }

  const detachAll = () => {
    const access = accessRef.current
    if (!access) return
    for (const input of access.inputs.values()) {
      const handler = handlersRef.current.get(input.id)
      if (handler) input.removeEventListener('midimessage', handler)
    }
    handlersRef.current.clear()
  }

  const attachInputs = (access: MIDIAccess) => {
    detachAll()
    for (const input of access.inputs.values()) {
      const handler = (event: MIDIMessageEvent) => {
        const data = event.data
        if (!data || data.length === 0) return

        if (
          selectedInputIdRef.current !== 'all' &&
          selectedInputIdRef.current !== input.id
        ) {
          return
        }

        const parsed = parseMidiMessage(data)

        // Learn mode: next Note On (vel > 0) binds to the waiting virtual pad.
        const waitingPad = learningPadRef.current
        if (
          waitingPad !== null &&
          parsed.type === 'noteon' &&
          parsed.channel !== null &&
          parsed.note !== null &&
          (parsed.velocity ?? 0) > 0
        ) {
          const nextMap = assignPadBinding(padMapRef.current, waitingPad, {
            channel: parsed.channel,
            note: parsed.note,
          })
          onPadMapChangeRef.current(nextMap)
          const nextPad = waitingPad < 16 ? waitingPad + 1 : null
          onLearningPadChangeRef.current(nextPad)
        }

        onMidiMessageRef.current?.(parsed)

        const entry: MidiLogEntry = {
          id: nextIdRef.current++,
          at: formatTime(new Date()),
          inputName: input.name || 'Unnamed input',
          type: parsed.type,
          channel: parsed.channel,
          note: parsed.note,
          velocity: parsed.velocity,
          controller: parsed.controller,
          value: parsed.value,
          raw: parsed.raw,
        }

        setLog((prev) => {
          const next = [entry, ...prev]
          return next.length > MAX_LOG_ENTRIES
            ? next.slice(0, MAX_LOG_ENTRIES)
            : next
        })
      }
      handlersRef.current.set(input.id, handler)
      input.addEventListener('midimessage', handler)
    }
  }

  const connectMidi = async () => {
    if (!('requestMIDIAccess' in navigator)) {
      setPermission('unsupported')
      setStatusDetail('Web MIDI not available in this browser')
      return
    }

    if (accessRef.current) {
      accessRef.current.onstatechange = null
      detachAll()
      accessRef.current = null
    }

    setPermission('pending')
    setStatusDetail('Requesting MIDI access…')

    try {
      const access = await navigator.requestMIDIAccess({ sysex: false })
      accessRef.current = access
      setPermission('granted')

      const onStateChange = () => {
        refreshInputs(access)
        attachInputs(access)
      }

      access.onstatechange = onStateChange
      refreshInputs(access)
      attachInputs(access)
      saveMidiAutoconnect(true)
    } catch (err) {
      setPermission('denied')
      const message =
        err instanceof Error ? err.message : 'MIDI permission denied'
      setStatusDetail(message)
      accessRef.current = null
      setInputs([])
      setDeviceWarning(null)
    }
  }

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      if (!loadMidiAutoconnect()) return
      if (!('requestMIDIAccess' in navigator)) return
      if (cancelled) return
      await connectMidi()
    }

    void run()

    return () => {
      cancelled = true
      const access = accessRef.current
      if (access) access.onstatechange = null
      detachAll()
      accessRef.current = null
    }
  }, [])

  const mappedCount = mappedPadCount(padMap)

  useEffect(() => {
    const connected =
      permission === 'granted' &&
      isListeningConnected(inputs, selectedInputId)
    onConnectionInfoRef.current?.({
      connected,
      deviceLabel: connected
        ? pickDeviceLabel(inputs, selectedInputId)
        : null,
      mappedCount,
    })
  }, [permission, inputs, selectedInputId, mappedCount])

  const clearLog = () => {
    setLog([])
    setCopyStatus(null)
  }

  const copyLog = async () => {
    if (log.length === 0) return

    const header =
      'time\tinput\ttype\tchannel\tnote\tvelocity\tcc\tvalue\traw'
    const rows = log.map((entry) =>
      [
        entry.at,
        entry.inputName,
        entry.type,
        entry.channel ?? '',
        entry.note ?? '',
        entry.velocity ?? '',
        entry.controller ?? '',
        entry.value ?? '',
        entry.raw,
      ].join('\t'),
    )
    const text = [header, ...rows].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus('Copy failed')
    }

    window.setTimeout(() => setCopyStatus(null), 1500)
  }

  const startLearn = () => {
    onLearningPadChange(1)
    setExpanded(true)
  }

  const cancelLearn = () => {
    onLearningPadChange(null)
  }

  const clearMap = () => {
    onLearningPadChange(null)
    onPadMapChange({})
  }

  const mapRows = Object.entries(padMap)
    .map(([pad, binding]) => ({
      pad: Number(pad),
      channel: binding.channel,
      note: binding.note,
    }))
    .sort((a, b) => a.pad - b.pad)

  const permissionLabel =
    permission === 'idle'
      ? 'Not requested'
      : permission === 'pending'
        ? 'Pending'
        : permission === 'granted'
          ? 'Granted'
          : permission === 'denied'
            ? 'Denied / failed'
            : 'Unsupported'

  if (!visible) {
    return (
      <div className="midi midi--hidden" aria-hidden>
        {/* Connection effects stay mounted; chrome is suppressed in Play. */}
      </div>
    )
  }

  return (
    <section className="midi" aria-label="MIDI diagnostics">
      <button
        type="button"
        className="midi__toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span>MIDI Diagnostics</span>
        <span className="midi__chevron" aria-hidden>
          {expanded ? '▴' : '▾'}
        </span>
      </button>

      {expanded && (
        <div className="midi__body">
          <p className="midi__note">
            Learn a pad map, then hardware hits trigger virtual pads. CC/pressure
            ignored for playback.
          </p>

          <div className="midi__toolbar">
            <button
              type="button"
              className="midi__button midi__button--primary"
              onClick={() => void connectMidi()}
              disabled={permission === 'unsupported' || permission === 'pending'}
            >
              {permission === 'granted' ? 'Reconnect MIDI' : 'Connect MIDI'}
            </button>
            <button
              type="button"
              className="midi__button"
              onClick={() => void copyLog()}
              disabled={log.length === 0}
            >
              {copyStatus ?? 'Copy log'}
            </button>
            <button
              type="button"
              className="midi__button"
              onClick={clearLog}
              disabled={log.length === 0}
            >
              Clear log
            </button>
          </div>

          <dl className="midi__status">
            <div>
              <dt>Permission</dt>
              <dd>{permissionLabel}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{statusDetail}</dd>
            </div>
          </dl>

          <div className="midi__mapping">
            <div className="midi__devices-head">
              <h3 className="midi__subtitle">Pad map</h3>
              <span className="midi__log-cap">{mappedCount}/16</span>
            </div>

            <p className="midi__map-help">
              {learningPad !== null
                ? `Learning — hit the physical pad for virtual pad ${learningPad} (MPD218 notes are discovered live; channel 10 expected).`
                : 'No factory note map. Use Learn map, then hit physical pads 1→16 in order (bottom-left → top-right on the MPD).'}
            </p>

            <div className="midi__toolbar">
              {learningPad === null ? (
                <button
                  type="button"
                  className="midi__button midi__button--primary"
                  onClick={startLearn}
                  disabled={permission !== 'granted'}
                >
                  {mappedCount > 0 ? 'Re-learn map' : 'Learn map'}
                </button>
              ) : (
                <button
                  type="button"
                  className="midi__button"
                  onClick={cancelLearn}
                >
                  Cancel learn
                </button>
              )}
              <button
                type="button"
                className="midi__button"
                onClick={clearMap}
                disabled={mappedCount === 0 && learningPad === null}
              >
                Clear map
              </button>
            </div>

            {mapRows.length > 0 && (
              <div
                className="midi__map-table-scroll"
                role="region"
                aria-label="Pad map"
              >
                <table className="midi__table">
                  <thead>
                    <tr>
                      <th scope="col">Pad</th>
                      <th scope="col">Ch</th>
                      <th scope="col">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mapRows.map((row) => (
                      <tr key={row.pad}>
                        <td>{row.pad}</td>
                        <td>{row.channel}</td>
                        <td>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {permission === 'granted' && (
            <div className="midi__devices">
              <div className="midi__devices-head">
                <h3 className="midi__subtitle">Inputs</h3>
                <label className="midi__filter">
                  <span>Preferred input</span>
                  <select
                    value={
                      inputs.some((input) => input.id === selectedInputId)
                        ? selectedInputId
                        : 'all'
                    }
                    onChange={(event) => {
                      const id = event.target.value
                      setSelectedInputId(id)
                      savePreferredMidiInputId(id)
                      setDeviceWarning(null)
                    }}
                  >
                    <option value="all">All inputs</option>
                    {inputs.map((input) => (
                      <option key={input.id} value={input.id}>
                        {input.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {deviceWarning && <p className="midi__empty">{deviceWarning}</p>}

              {inputs.length === 0 ? (
                <p className="midi__empty">
                  No MIDI inputs. Plug in the MPD218 via USB, then use Reconnect
                  MIDI (or unplug/replug).
                </p>
              ) : (
                <ul className="midi__device-list">
                  {inputs.map((input) => (
                    <li key={input.id}>
                      <span className="midi__device-name">{input.name}</span>
                      <span className="midi__device-meta">
                        {input.manufacturer} · {input.state}/{input.connection}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="midi__log-wrap">
            <div className="midi__log-head">
              <h3 className="midi__subtitle">Incoming messages</h3>
              <span className="midi__log-cap">
                {log.length}/{MAX_LOG_ENTRIES}
              </span>
            </div>

            {log.length === 0 ? (
              <p className="midi__empty">
                No messages yet. Connect MIDI and press pads or knobs.
              </p>
            ) : (
              <div
                className="midi__table-scroll"
                role="region"
                aria-label="MIDI log"
              >
                <table className="midi__table">
                  <thead>
                    <tr>
                      <th scope="col">Time</th>
                      <th scope="col">Input</th>
                      <th scope="col">Type</th>
                      <th scope="col">Ch</th>
                      <th scope="col">Note</th>
                      <th scope="col">Vel</th>
                      <th scope="col">CC</th>
                      <th scope="col">Value</th>
                      <th scope="col">Raw</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.at}</td>
                        <td title={entry.inputName}>{entry.inputName}</td>
                        <td>{entry.type}</td>
                        <td>{entry.channel ?? '—'}</td>
                        <td>{entry.note ?? '—'}</td>
                        <td>{entry.velocity ?? '—'}</td>
                        <td>{entry.controller ?? '—'}</td>
                        <td>{entry.value ?? '—'}</td>
                        <td className="midi__raw">{entry.raw}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
