import type { Meta, StoryObj } from '@storybook/react'

const TOKENS = [
  { name: '--bp-bg', hex: '#292820', use: 'Page background / pad ink' },
  { name: '--bp-cream', hex: '#ebe9ce', use: 'Interface type + bottom pad row' },
  { name: '--bp-red', hex: '#cb352e', use: 'Pad row 13–16' },
  { name: '--bp-orange', hex: '#e9912e', use: 'Pad row 9–12' },
  { name: '--bp-yellow', hex: '#ded33e', use: 'Pad row 5–8' },
  { name: '--bp-panel', hex: '#323128', use: 'Panel surface' },
] as const

function ColourTokens() {
  return (
    <div className="app" style={{ maxWidth: '36rem', minHeight: 0, padding: 0 }}>
      <p className="app__divider" style={{ marginBottom: '1.25rem' }}>
        <span>Colour tokens</span>
        <span className="app__divider-line" aria-hidden />
      </p>
      <div
        style={{
          display: 'grid',
          gap: '0.75rem',
        }}
      >
        {TOKENS.map((token) => (
          <div
            key={token.name}
            style={{
              display: 'grid',
              gridTemplateColumns: '4.5rem 1fr',
              gap: '0.85rem',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '4.5rem',
                height: '2.75rem',
                background: token.hex,
                border:
                  token.hex === '#292820' || token.hex === '#323128'
                    ? '1px solid rgba(235, 233, 206, 0.35)'
                    : '1px solid transparent',
              }}
              aria-hidden
            />
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', 'Avenir Next', sans-serif",
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--bp-cream)',
                }}
              >
                {token.name}
              </div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', 'Avenir Next', sans-serif",
                  fontSize: '0.72rem',
                  color: 'var(--bp-cream)',
                  opacity: 0.75,
                }}
              >
                {token.hex.toUpperCase()} — {token.use}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="app__swatch" style={{ width: '100%', height: '0.55rem', marginTop: '1.5rem' }}>
        <span className="app__swatch-chip app__swatch-chip--red" />
        <span className="app__swatch-chip app__swatch-chip--orange" />
        <span className="app__swatch-chip app__swatch-chip--yellow" />
        <span className="app__swatch-chip app__swatch-chip--cream" />
      </div>
    </div>
  )
}

function TypographyTokens() {
  return (
    <div className="app" style={{ maxWidth: '36rem', minHeight: 0, padding: 0, gap: '1.5rem' }}>
      <div>
        <p className="app__divider">
          <span>Display</span>
          <span className="app__divider-line" aria-hidden />
        </p>
        <h1 className="app__title" style={{ fontSize: '3.2rem' }}>
          BP-16
        </h1>
        <p className="app__subtitle">Digital Rhythm Sampler</p>
        <p
          style={{
            margin: '0.75rem 0 0',
            fontFamily: "'Space Grotesk', 'Avenir Next', sans-serif",
            fontSize: '0.65rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--bp-cream)',
            opacity: 0.7,
          }}
        >
          Archivo Black — wordmark / pad numbers
        </p>
      </div>

      <div>
        <p className="app__divider">
          <span>UI labels</span>
          <span className="app__divider-line" aria-hidden />
        </p>
        <p className="app__midi-line">MIDI OFFLINE</p>
        <p className="app__session">16 PADS / SAVED</p>
        <p className="app__footer" style={{ margin: '0.85rem 0 0', opacity: 0.9 }}>
          Computer Controlled
        </p>
        <p
          style={{
            margin: '0.75rem 0 0',
            fontFamily: "'Space Grotesk', 'Avenir Next', sans-serif",
            fontSize: '0.65rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--bp-cream)',
            opacity: 0.7,
          }}
        >
          Space Grotesk — status, dividers, actions
        </p>
      </div>
    </div>
  )
}

const meta = {
  title: 'Classic/Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta

type Story = StoryObj

export const Colour: Story = {
  render: () => <ColourTokens />,
}

export const Typography: Story = {
  render: () => <TypographyTokens />,
}
