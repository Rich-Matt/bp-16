import type { Meta, StoryObj } from '@storybook/react'

type StatusProps = {
  connected: boolean
  deviceLabel?: string
  sessionText: string
  sessionError?: boolean
}

function HeaderStatus({
  connected,
  deviceLabel,
  sessionText,
  sessionError = false,
}: StatusProps) {
  const midiStatusText = connected
    ? (deviceLabel ?? 'MIDI CONNECTED').toUpperCase()
    : 'MIDI OFFLINE'

  return (
    <div className="app" style={{ maxWidth: '28rem', minHeight: 0, padding: '1rem' }}>
      <header className="app__header" style={{ paddingBottom: 0 }}>
        <div className="app__brand">
          <h1 className="app__title" style={{ fontSize: '2.4rem' }}>
            BP-16
          </h1>
          <p className="app__subtitle">Digital Rhythm Sampler</p>
        </div>
        <div className="app__status">
          <p className="app__midi-line">
            <span>{midiStatusText}</span>
            <span
              className={`app__midi-led${connected ? ' app__midi-led--on' : ''}`}
              aria-hidden
            />
          </p>
          <p
            className={`app__session${sessionError ? ' app__session--error' : ''}`}
          >
            {sessionText}
          </p>
          <div className="app__swatch" aria-hidden>
            <span className="app__swatch-chip app__swatch-chip--red" />
            <span className="app__swatch-chip app__swatch-chip--orange" />
            <span className="app__swatch-chip app__swatch-chip--yellow" />
            <span className="app__swatch-chip app__swatch-chip--cream" />
          </div>
        </div>
      </header>
    </div>
  )
}

const meta = {
  title: 'Classic/HeaderStatus',
  component: HeaderStatus,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof HeaderStatus>

export default meta

type Story = StoryObj<typeof HeaderStatus>

export const MidiOffline: Story = {
  args: {
    connected: false,
    sessionText: 'READY',
  },
}

export const MidiConnected: Story = {
  args: {
    connected: true,
    deviceLabel: 'MPD218 Port A',
    sessionText: '16 PADS / SAVED',
  },
}

export const SessionError: Story = {
  args: {
    connected: false,
    sessionText: 'Storage error',
    sessionError: true,
  },
}
