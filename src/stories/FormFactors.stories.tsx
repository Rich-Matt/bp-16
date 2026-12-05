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

function MiniInstrument({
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
        style={{ margin: 0, textAlign: 'left', opacity: 0.85 }}
      >
        {label} · {width}×{height}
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
        <header
          className="app__header"
          style={{ padding: '0.35rem 0.5rem', alignItems: 'center' }}
        >
          <div className="app__brand">
            <h1 className="app__title" style={{ fontSize: '1.25rem' }}>
              BP-16
            </h1>
          </div>
          <div className="app__mode" role="group" aria-label="Interface mode">
            <button type="button" className="app__mode-btn app__mode-btn--active">
              Play
            </button>
            <button type="button" className="app__mode-btn">
              Edit
            </button>
          </div>
        </header>
        <div className="app__main" style={{ minHeight: 0, flex: 1 }}>
          <div
            className="app__pads"
            style={{
              aspectRatio: 'auto',
              width: '100%',
              height: '100%',
              maxHeight: 'none',
              margin: 0,
            }}
          >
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

/** Desktop — centred square-ish stage (story frame approximates proportions). */
export const DesktopCentred: Story = {
  render: () => <MiniInstrument width={420} height={480} label="Desktop" />,
}

/** Mobile portrait — tall rectangular pads. */
export const PortraitTall: Story = {
  render: () => <MiniInstrument width={320} height={560} label="Portrait" />,
}

/** Mobile landscape — wide rectangular pads filling the frame. */
export const LandscapeWide: Story = {
  render: () => <MiniInstrument width={640} height={280} label="Landscape" />,
}
