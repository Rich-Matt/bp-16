import { useMemo, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Waveform } from '../components/Waveform'
import { makeSyntheticBuffer } from './storyAudio'
import '../components/Waveform.css'

function WaveFrame({
  children,
  background = '#ebe9ce',
}: {
  children: ReactNode
  background?: string
}) {
  return (
    <div
      style={{
        width: '16rem',
        padding: '1rem',
        background,
      }}
    >
      {children}
    </div>
  )
}

const meta = {
  title: 'Classic/Waveform',
  component: Waveform,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Waveform>

export default meta

type Story = StoryObj<typeof Waveform>

export const Empty: Story = {
  decorators: [
    (Story) => (
      <WaveFrame>
        <Story />
      </WaveFrame>
    ),
  ],
  args: {
    buffer: null,
    color: '#292820',
  },
}

export const Synthetic: Story = {
  decorators: [
    (Story) => (
      <WaveFrame>
        <Story />
      </WaveFrame>
    ),
  ],
  render: function SyntheticWave() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.5, 90), [])
    return <Waveform buffer={buffer} color="#292820" />
  },
}

export const OnDark: Story = {
  decorators: [
    (Story) => (
      <WaveFrame background="#292820">
        <Story />
      </WaveFrame>
    ),
  ],
  render: function DarkWave() {
    const buffer = useMemo(() => makeSyntheticBuffer(0.45, 160), [])
    return <Waveform buffer={buffer} color="#ebe9ce" />
  },
}
