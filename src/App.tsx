import { PadGrid } from './components/PadGrid'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">BP-16</h1>
        <p className="app__subtitle">Virtual pad grid</p>
      </header>

      <PadGrid />

      <p className="app__hint">
        Click or hold a pad. Keys: Z X C V · A S D F · Q W E R · 1 2 3 4
      </p>
    </div>
  )
}

export default App
