import { useMemo, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Pad, type UiMode } from '../components/Pad'
import { makeSyntheticBuffer } from './storyAudio'
import '../components/Pad.css'
import '../components/PadGrid.css'
import '../components/Waveform.css'

const PAD_LAYOUT = [
  13, 14, 15, 16,
  9, 10, 11, 12,
  5, 6, 7, 8,
  1, 2, 3, 4,
] as const

const noop = () => {}

function StoryPadGrid({ mode }: { mode: UiMode }) {
  const buffers = useMemo(() => {
    const map = new Map<number, AudioBuffer>()
    for (const n of PAD_LAYOUT) {
      map.set(n, makeSyntheticBuffer(0.28, 70 + n * 8))
    }
    return map
  }, [])
  const [active, setActive] = useState<number | null>(null)

  return (
    <div
      className="app"
      style={{
        maxWidth: '22rem',
        minHeight: 0,
        padding: '1rem',
        background: 'var(--bp-bg)',
      }}
    >
      <div style={{ aspectRatio: '1 / 1', width: '100%' }}>
        <div className={`pad-grid pad-grid--${mode}`} role="group" aria-label="Pad grid">
          {PAD_LAYOUT.map((padNumber) => (
            <Pad
              key={padNumber}
              number={padNumber}
              mode={mode}
              filename={`pad-${padNumber}.wav`}
              buffer={buffers.get(padNumber) ?? null}
              error={null}
              isActive={active === padNumber}
              onTriggerStart={(n) => setActive(n)}
              onTriggerEnd={() => setActive(null)}
              onLoadFile={noop}
              onClear={noop}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function EmptyPlayGrid() {
  return (
    <div
      className="app"
      style={{
        maxWidth: '22rem',
        minHeight: 0,
        padding: '1rem',
        background: 'var(--bp-bg)',
      }}
    >
      <div style={{ aspectRatio: '1 / 1', width: '100%' }}>
        <div className="pad-grid pad-grid--play" role="group" aria-label="Empty pad grid">
          {PAD_LAYOUT.map((padNumber) => (
            <Pad
              key={padNumber}
              number={padNumber}
              mode="play"
              filename={null}
              buffer={null}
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
  )
}

const meta = {
  title: 'Classic/PadGrid',
  parameters: { layout: 'centered' },
} satisfies Meta

export default meta

type Story = StoryObj

export const PlayLoaded4x4: Story = {
  render: () => <StoryPadGrid mode="play" />,
}

export const EditLoaded4x4: Story = {
  render: () => <StoryPadGrid mode="edit" />,
}

export const PlayEmpty4x4: Story = {
  render: () => <EmptyPlayGrid />,
}
