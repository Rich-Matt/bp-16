import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import type { UiMode } from '../components/Pad'

function ModeToggleDemo({ initial = 'play' as UiMode }) {
  const [mode, setMode] = useState<UiMode>(initial)
  return (
    <div className="app" style={{ maxWidth: '16rem', minHeight: 0, padding: '1rem' }}>
      <div className="app__mode" role="group" aria-label="Interface mode">
        <button
          type="button"
          className={`app__mode-btn${mode === 'play' ? ' app__mode-btn--active' : ''}`}
          aria-pressed={mode === 'play'}
          onClick={() => setMode('play')}
        >
          Play
        </button>
        <button
          type="button"
          className={`app__mode-btn${mode === 'edit' ? ' app__mode-btn--active' : ''}`}
          aria-pressed={mode === 'edit'}
          onClick={() => setMode('edit')}
        >
          Edit
        </button>
      </div>
      <p className="app__session" style={{ marginTop: '0.75rem', textAlign: 'left' }}>
        Mode · {mode.toUpperCase()}
      </p>
    </div>
  )
}

const meta = {
  title: 'Classic/ModeToggle',
  parameters: { layout: 'centered' },
} satisfies Meta

export default meta

type Story = StoryObj

export const PlayDefault: Story = {
  render: () => <ModeToggleDemo initial="play" />,
}

export const EditActive: Story = {
  render: () => <ModeToggleDemo initial="edit" />,
}
