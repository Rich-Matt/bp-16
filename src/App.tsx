import { useCallback, useEffect, useRef, useState } from 'react'
import {
  MidiDiagnostics,
  type MidiConnectionInfo,
} from './components/MidiDiagnostics'
import {
  PadGrid,
  type PadGridTriggers,
  type SessionStatus,
} from './components/PadGrid'
import type { UiMode } from './components/Pad'
import type { ParsedMidiMessage } from './midi/parseMessage'
import {
  clearPadMapStorage,
  loadPadMap,
  lookupPad,
  savePadMap,
  type PadMidiMap,
} from './midi/padMap'
import {
  canRequestFullscreen,
  dismissRotateHint,
  enterPerformancePresentation,
  isRotateHintDismissed,
} from './ui/performanceChrome'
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
      return 'Ready'
  }
}

function App() {
  const [uiMode, setUiMode] = useState<UiMode>('play')
  const [padMap, setPadMap] = useState<PadMidiMap>(() => loadPadMap())
  const [learningPad, setLearningPad] = useState<number | null>(null)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle')
  const [sessionDetail, setSessionDetail] = useState<string | undefined>()
  const [midiInfo, setMidiInfo] = useState<MidiConnectionInfo>({
    connected: false,
    deviceLabel: null,
    mappedCount: 0,
  })
  const [rotateHintDismissed, setRotateHintDismissed] = useState(() =>
    isRotateHintDismissed(),
  )
  const [fullscreenAvailable] = useState(() => canRequestFullscreen())
  const triggersRef = useRef<PadGridTriggers | null>(null)
  const padMapRef = useRef(padMap)
  padMapRef.current = padMap
  const learningPadRef = useRef(learningPad)
  learningPadRef.current = learningPad
  const uiModeRef = useRef(uiMode)
  uiModeRef.current = uiMode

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
    if (uiModeRef.current === 'edit' && learningPadRef.current !== null) return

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

  const setMode = useCallback((mode: UiMode) => {
    setUiMode(mode)
    if (mode === 'play') {
      setLearningPad(null)
    }
  }, [])

  const onDismissRotateHint = useCallback(() => {
    dismissRotateHint()
    setRotateHintDismissed(true)
  }, [])

  const onEnterFullscreen = useCallback(() => {
    void enterPerformancePresentation()
  }, [])

  // When returning from fullscreen, orientation unlock is automatic.
  useEffect(() => {
    const onChange = () => {
      // no-op hook point for future chrome state; keeps listener intentional
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const midiStatusText = midiInfo.connected
    ? (midiInfo.deviceLabel ?? 'MIDI CONNECTED').toUpperCase()
    : 'MIDI OFFLINE'
  const mappedLine =
    midiInfo.mappedCount > 0
      ? `${midiInfo.mappedCount} PADS / ${sessionLabel(sessionStatus, sessionDetail).toUpperCase()}`
      : sessionLabel(sessionStatus, sessionDetail).toUpperCase()

  return (
    <div className={`app app--${uiMode}`}>
      <header className="app__header">
        <div className="app__brand">
          <h1 className="app__title">BP-16</h1>
          <p className="app__subtitle">Digital Rhythm Sampler</p>
        </div>

        <div className="app__status">
          <div className="app__mode" role="group" aria-label="Interface mode">
            <button
              type="button"
              className={`app__mode-btn${uiMode === 'play' ? ' app__mode-btn--active' : ''}`}
              aria-pressed={uiMode === 'play'}
              onClick={() => setMode('play')}
            >
              Play
            </button>
            <button
              type="button"
              className={`app__mode-btn${uiMode === 'edit' ? ' app__mode-btn--active' : ''}`}
              aria-pressed={uiMode === 'edit'}
              onClick={() => setMode('edit')}
            >
              Edit
            </button>
          </div>
          <p className="app__midi-line">
            <span>{midiStatusText}</span>
            <span
              className={`app__midi-led${midiInfo.connected ? ' app__midi-led--on' : ''}`}
              aria-hidden
            />
          </p>
          <p
            className={`app__session${sessionStatus === 'error' ? ' app__session--error' : ''}`}
            aria-live="polite"
          >
            {mappedLine}
          </p>
          {fullscreenAvailable ? (
            <div className="app__header-actions">
              <button
                type="button"
                className="app__chrome-btn"
                onClick={onEnterFullscreen}
                title="Fullscreen (then lock landscape when the browser allows)"
              >
                Full
              </button>
            </div>
          ) : null}
          <div className="app__swatch" aria-hidden>
            <span className="app__swatch-chip app__swatch-chip--red" />
            <span className="app__swatch-chip app__swatch-chip--orange" />
            <span className="app__swatch-chip app__swatch-chip--yellow" />
            <span className="app__swatch-chip app__swatch-chip--cream" />
          </div>
        </div>
      </header>

      <div
        className={`app__rotate-hint${rotateHintDismissed ? ' app__rotate-hint--dismissed' : ''}`}
        role="status"
      >
        <p className="app__rotate-hint-text">
          Rotate to landscape for the best play surface
        </p>
        <button
          type="button"
          className="app__rotate-hint-dismiss"
          onClick={onDismissRotateHint}
        >
          Dismiss
        </button>
      </div>

      <div className="app__divider app__divider--labeled">
        <span>Sample Pads</span>
        <span className="app__divider-line" />
        <span>Bank A</span>
      </div>

      <div className="app__main">
        <div className="app__pads">
          <PadGrid
            mode={uiMode}
            learningPad={uiMode === 'edit' ? learningPad : null}
            onRegisterTriggers={registerTriggers}
            onSessionStatus={handleSessionStatus}
          />
        </div>
      </div>

      <footer className="app__footer">
        <span>Computer Controlled</span>
        <span className="app__footer-rule" aria-hidden />
        <span>BP Series / 01</span>
      </footer>

      <MidiDiagnostics
        padMap={padMap}
        learningPad={uiMode === 'edit' ? learningPad : null}
        onPadMapChange={handlePadMapChange}
        onLearningPadChange={setLearningPad}
        onMidiMessage={handleMidiMessage}
        onConnectionInfo={setMidiInfo}
        visible={uiMode === 'edit'}
      />
    </div>
  )
}

export default App
