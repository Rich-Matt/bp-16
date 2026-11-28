import { MidiDiagnostics } from './components/MidiDiagnostics'
import { PadGrid } from './components/PadGrid'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">BP-16</h1>
        <p className="app__subtitle">Sample pads</p>
      </header>

      <div className="app__main">
        <div className="app__pads">
          <PadGrid />
          <p className="app__hint">
            Drop WAV/MP3 onto a pad or use Load. Trigger: click or keys Z X C V
            · A S D F · Q W E R · 1 2 3 4
          </p>
        </div>

        <MidiDiagnostics />
      </div>
    </div>
  )
}

export default App
