import { useCallback, useRef, useState } from 'react'
import { MidiDiagnostics } from './components/MidiDiagnostics'
import {
  PadGrid,
  type PadGridTriggers,
  type SessionStatus,
} from './components/PadGrid'
import type { ParsedMidiMessage } from './midi/parseMessage'
import {
  clearPadMapStorage,
  loadPadMap,
  lookupPad,
  savePadMap,
  type PadMidiMap,
} from './midi/padMap'
import './App.css'

function sessionLabel(status: SessionStatus, detail?: string): string {
  switch (status) {
    case 'restoring':
      return 'Restoring…'
    case 'saving':
      return 'Saving…'
    case 'saved':
      return detail ?? 'Saved'
    case 'error':
      return detail ?? 'Storage error'
    default:
      return 'Session ready'
  }
}

function App() {
  const [padMap, setPadMap] = useState<PadMidiMap>(() => loadPadMap())
  const [learningPad, setLearningPad] = useState<number | null>(null)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle')
  const [sessionDetail, setSessionDetail] = useState<string | undefined>()
  const triggersRef = useRef<PadGridTriggers | null>(null)
  const padMapRef = useRef(padMap)
  padMapRef.current = padMap
  const learningPadRef = useRef(learningPad)
  learningPadRef.current = learningPad

  const registerTriggers = useCallback((triggers: PadGridTriggers) => {
    triggersRef.current = triggers
  }, [])

  const handleSessionStatus = useCallback(
    (status: SessionStatus, detail?: string) => {
      setSessionStatus(status)
      setSessionDetail(detail)
    },
    [],
  )

  const handlePadMapChange = useCallback((map: PadMidiMap) => {
    setPadMap(map)
    if (Object.keys(map).length === 0) clearPadMapStorage()
    else savePadMap(map)
  }, [])

  const handleMidiMessage = useCallback((message: ParsedMidiMessage) => {
    if (learningPadRef.current !== null) return

    if (message.type !== 'noteon' && message.type !== 'noteoff') return
    if (message.channel === null || message.note === null) return

    const pad = lookupPad(
      padMapRef.current,
      message.channel,
      message.note,
    )
    if (pad === null) return

    const triggers = triggersRef.current
    if (!triggers) return

    const velocity = message.velocity ?? 0
    if (message.type === 'noteon' && velocity > 0) {
      triggers.triggerStart(pad, velocity)
      return
    }

    triggers.triggerEnd(pad)
  }, [])

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">BP-16</h1>
        <p className="app__subtitle">Sample pads</p>
        <p
          className={`app__session${sessionStatus === 'error' ? ' app__session--error' : ''}`}
          aria-live="polite"
        >
          {sessionLabel(sessionStatus, sessionDetail)}
        </p>
      </header>

      <div className="app__main">
        <div className="app__pads">
          <PadGrid
            learningPad={learningPad}
            onRegisterTriggers={registerTriggers}
            onSessionStatus={handleSessionStatus}
          />
          <p className="app__hint">
            Drop WAV/MP3 onto a pad or use Load. Samples and MIDI map restore
            after refresh. Trigger: click, keys, or mapped MIDI.
          </p>
        </div>

        <MidiDiagnostics
          padMap={padMap}
          learningPad={learningPad}
          onPadMapChange={handlePadMapChange}
          onLearningPadChange={setLearningPad}
          onMidiMessage={handleMidiMessage}
        />
      </div>
    </div>
  )
}

export default App
