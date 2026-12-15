import type { Meta, StoryObj } from '@storybook/react'

function TechnicalDividers() {
  return (
    <div className="app" style={{ maxWidth: '28rem', minHeight: 0, padding: '1rem' }}>
      <p className="app__divider">
        <span>Pads</span>
        <span className="app__divider-line" aria-hidden />
      </p>

      <div
        style={{
          height: '4rem',
          border: '1px dashed rgba(235, 233, 206, 0.25)',
          marginBottom: '0.75rem',
        }}
        aria-hidden
      />

      <footer className="app__footer">
        <span>Computer Controlled</span>
        <span className="app__footer-rule" aria-hidden />
        <span>BP Series / 01</span>
      </footer>
    </div>
  )
}

const meta = {
  title: 'Classic/Dividers',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta

type Story = StoryObj

export const LabelsAndRules: Story = {
  render: () => <TechnicalDividers />,
}
