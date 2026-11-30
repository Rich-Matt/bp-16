import { useMemo, useState, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Pad } from '../components/Pad'
import { makeSyntheticBuffer } from './storyAudio'
import '../components/Pad.css'
import '../components/Waveform.css'

const noop = () => {}

function PadFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className="app"
      style={{
        maxWidth: '11rem',
        minHeight: 0,
        padding: '1rem',
        background: 'var(--bp-bg)',
      }}
    >
      {children}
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

export const Empty: Story = {
  args: {
    number: 1,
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

export const Loaded: Story = {
  render: function LoadedPad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.4, 98), [])
    return (
      <Pad
        number={13}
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

export const Active: Story = {
  render: function ActivePad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.3, 140), [])
    return (
      <Pad
        number={9}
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

export const Learning: Story = {
  args: {
    number: 5,
    isActive: false,
    isLearning: true,
    filename: null,
    error: null,
    buffer: null,
    onTriggerStart: noop,
    onTriggerEnd: noop,
    onLoadFile: noop,
    onClear: noop,
  },
}

export const ErrorState: Story = {
  args: {
    number: 4,
    isActive: false,
    filename: null,
    error: 'Unsupported format',
    buffer: null,
    onTriggerStart: noop,
    onTriggerEnd: noop,
    onLoadFile: noop,
    onClear: noop,
  },
}

export const Interactive: Story = {
  render: function InteractivePad() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.35, 120), [])
    const [active, setActive] = useState(false)
    return (
      <Pad
        number={16}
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
