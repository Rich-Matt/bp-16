import { useMemo, useState, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Pad } from '../components/Pad'
import { makeSyntheticBuffer } from './storyAudio'
import '../components/Pad.css'
import '../components/Waveform.css'

const noop = () => {}

function PadFrame({
  children,
  width = '11rem',
}: {
  children: ReactNode
  width?: string
}) {
  return (
    <div
      className="app"
      style={{
        maxWidth: width,
        minHeight: 0,
        padding: '1rem',
        background: 'var(--bp-bg)',
      }}
    >
      <div style={{ aspectRatio: '1 / 1', width: '100%' }}>{children}</div>
    </div>
  )
}

const meta = {
  title: 'Classic/Pad',
  component: Pad,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <PadFrame>
        <Story />
      </PadFrame>
    ),
  ],
} satisfies Meta<typeof Pad>

export default meta

type Story = StoryObj<typeof Pad>

export const PlayEmpty: Story = {
  args: {
    number: 1,
    mode: 'play',
    isActive: false,
    filename: null,
    error: null,
    buffer: null,
    onTriggerStart: noop,
    onTriggerEnd: noop,
    onLoadFile: noop,
    onClear: noop,
  },
}

export const PlayLoaded: Story = {
  render: function PlayLoadedPad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.4, 98), [])
    return (
      <Pad
        number={13}
        mode="play"
        isActive={false}
        filename="kick-synth.wav"
        error={null}
        buffer={buffer}
        onTriggerStart={noop}
        onTriggerEnd={noop}
        onLoadFile={noop}
        onClear={noop}
      />
    )
  },
}

export const PlayTriggered: Story = {
  render: function PlayTriggeredPad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.3, 140), [])
    return (
      <Pad
        number={9}
        mode="play"
        isActive
        filename="snare-synth.wav"
        error={null}
        buffer={buffer}
        onTriggerStart={noop}
        onTriggerEnd={noop}
        onLoadFile={noop}
        onClear={noop}
      />
    )
  },
}

export const EditEmpty: Story = {
  args: {
    number: 5,
    mode: 'edit',
    isActive: false,
    filename: null,
    error: null,
    buffer: null,
    onTriggerStart: noop,
    onTriggerEnd: noop,
    onLoadFile: noop,
    onClear: noop,
  },
}

export const EditLoaded: Story = {
  render: function EditLoadedPad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.35, 120), [])
    return (
      <Pad
        number={16}
        mode="edit"
        isActive={false}
        filename="tom-synth.wav"
        error={null}
        buffer={buffer}
        onTriggerStart={noop}
        onTriggerEnd={noop}
        onLoadFile={noop}
        onClear={noop}
      />
    )
  },
}

export const FourColours: Story = {
  decorators: [
    (Story) => (
      <PadFrame width="28rem">
        <Story />
      </PadFrame>
    ),
  ],
  render: function ColourRow() {
    const red = useMemo(() => makeSyntheticBuffer(0.3, 80), [])
    const orange = useMemo(() => makeSyntheticBuffer(0.3, 120), [])
    const yellow = useMemo(() => makeSyntheticBuffer(0.3, 160), [])
    const cream = useMemo(() => makeSyntheticBuffer(0.3, 200), [])
    const pads = [
      { n: 13 as const, buffer: red },
      { n: 9 as const, buffer: orange },
      { n: 5 as const, buffer: yellow },
      { n: 1 as const, buffer: cream },
    ]
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '1px',
          background: '#1a1914',
          height: '7rem',
        }}
      >
        {pads.map(({ n, buffer }) => (
          <Pad
            key={n}
            number={n}
            mode="play"
            isActive={false}
            filename={`pad-${n}.wav`}
            error={null}
            buffer={buffer}
            onTriggerStart={noop}
            onTriggerEnd={noop}
            onLoadFile={noop}
            onClear={noop}
          />
        ))}
      </div>
    )
  },
}

export const Interactive: Story = {
  render: function InteractivePad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.35, 120), [])
    const [active, setActive] = useState(false)
    return (
      <Pad
        number={16}
        mode="play"
        isActive={active}
        filename="tom-synth.wav"
        error={null}
        buffer={buffer}
        onTriggerStart={() => setActive(true)}
        onTriggerEnd={() => setActive(false)}
        onLoadFile={noop}
        onClear={noop}
      />
    )
  },
}
