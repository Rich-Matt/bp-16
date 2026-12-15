import { useMemo } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Pad } from '../components/Pad'
import { makeSyntheticBuffer } from './storyAudio'
import '../components/Pad.css'
import '../components/PadGrid.css'
import '../components/Waveform.css'
import '../App.css'

const PAD_LAYOUT = [
  13, 14, 15, 16,
  9, 10, 11, 12,
  5, 6, 7, 8,
  1, 2, 3, 4,
] as const

const noop = () => {}

/** Universal layout frame — same chrome as Classic Unified Performance Layout. */
function UnifiedInstrument({
  width,
  height,
  label,
}: {
  width: number
  height: number
  label: string
}) {
  const buffers = useMemo(() => {
    const map = new Map<number, AudioBuffer>()
    for (const n of PAD_LAYOUT) {
      map.set(n, makeSyntheticBuffer(0.25, 70 + n * 7))
    }
    return map
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <p
        className="app__session"
        style={{ margin: 0, textAlign: 'left', opacity: 0.85, padding: '0.5rem' }}
      >
        {label} · {width}×{height} · unified fluid grid
      </p>
      <div
        className="app app--play"
        style={{
          width,
          height,
          maxWidth: width,
          minHeight: height,
          maxHeight: height,
          padding: 0,
          margin: 0,
          overflow: 'hidden',
        }}
      >
        <header className="app__header">
          <div className="app__brand">
            <h1 className="app__title">BP-16</h1>
          </div>
          <div className="app__status">
            <div className="app__mode" role="group" aria-label="Interface mode">
              <button type="button" className="app__mode-btn app__mode-btn--active">
                Play
              </button>
              <button type="button" className="app__mode-btn">
                Edit
              </button>
            </div>
            <p className="app__midi-line">
              <span>MIDI OFFLINE</span>
              <span className="app__midi-led" aria-hidden />
            </p>
            <p className="app__session">SAVED</p>
          </div>
        </header>
        <div className="app__main">
          <div className="app__pads">
            <div className="pad-grid pad-grid--play" role="group" aria-label="Pad grid">
              {PAD_LAYOUT.map((padNumber) => (
                <Pad
                  key={padNumber}
                  number={padNumber}
                  mode="play"
                  filename={`pad-${padNumber}.wav`}
                  buffer={buffers.get(padNumber) ?? null}
                  error={null}
                  isActive={false}
                  onTriggerStart={noop}
                  onTriggerEnd={noop}
                  onLoadFile={noop}
                  onClear={noop}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const meta = {
  title: 'Classic/FormFactors',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta

type Story = StoryObj

/** Same layout language on desktop — fills the frame, compact header. */
export const DesktopUnified: Story = {
  render: () => <UnifiedInstrument width={960} height={540} label="Desktop" />,
}

/** Portrait phone — tall cells, same chrome. */
export const PortraitUnified: Story = {
  render: () => <UnifiedInstrument width={320} height={568} label="Portrait" />,
}

/** Landscape phone — wide cells (visual target for all viewports). */
export const LandscapeUnified: Story = {
  render: () => <UnifiedInstrument width={844} height={390} label="Landscape" />,
}
