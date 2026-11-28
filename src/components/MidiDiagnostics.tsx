import { useEffect, useRef, useState } from 'react'
import { parseMidiMessage } from '../midi/parseMessage'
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

export function MidiDiagnostics() {
  const [permission, setPermission] = useState<MidiPermission>(() =>
    typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator
      ? 'idle'
      : 'unsupported',
  )
  const [statusDetail, setStatusDetail] = useState('MIDI not connected')
  const [inputs, setInputs] = useState<MidiInputInfo[]>([])
  const [log, setLog] = useState<MidiLogEntry[]>([])
  const [selectedInputId, setSelectedInputId] = useState<string>('all')
  const [copyStatus, setCopyStatus] = useState<string | null>(null)

  const accessRef = useRef<MIDIAccess | null>(null)
  const handlersRef = useRef(new Map<string, (event: MIDIMessageEvent) => void>())
  const nextIdRef = useRef(1)
  const selectedInputIdRef = useRef(selectedInputId)
  selectedInputIdRef.current = selectedInputId

  const refreshInputs = (access: MIDIAccess) => {
    const next = listInputs(access)
    setInputs(next)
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
    } catch (err) {
      setPermission('denied')
      const message =
        err instanceof Error ? err.message : 'MIDI permission denied'
      setStatusDetail(message)
      accessRef.current = null
      setInputs([])
    }
  }

  useEffect(() => {
    return () => {
      const access = accessRef.current
      if (access) access.onstatechange = null
      detachAll()
      accessRef.current = null
    }
  }, [])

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

  return (
    <section className="midi" aria-label="MIDI diagnostics">
      <header className="midi__header">
        <h2 className="midi__title">MIDI diagnostics</h2>
        <p className="midi__note">
          Raw input log only — no pad mapping yet (M5).
        </p>
      </header>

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

      {permission === 'granted' && (
        <div className="midi__devices">
          <div className="midi__devices-head">
            <h3 className="midi__subtitle">Inputs</h3>
            <label className="midi__filter">
              <span>Log from</span>
              <select
                value={selectedInputId}
                onChange={(event) => setSelectedInputId(event.target.value)}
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
          <div className="midi__table-scroll" role="region" aria-label="MIDI log">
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
    </section>
  )
}
