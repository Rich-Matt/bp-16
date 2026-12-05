import { useEffect, useRef } from 'react'
import './Waveform.css'

export type WaveformProps = {
  buffer: AudioBuffer | null
  /** Stroke / fill colour for the waveform path. */
  color?: string
  className?: string
}

/** Downsample an AudioBuffer channel into peak pairs for canvas drawing. */
function extractPeaks(buffer: AudioBuffer, bucketCount: number): Float32Array {
  const channel = buffer.getChannelData(0)
  const peaks = new Float32Array(bucketCount * 2)
  const length = channel.length

  for (let i = 0; i < bucketCount; i++) {
    // Proportional boundaries so every sample is covered (no dropped tail).
    const start = Math.floor((i * length) / bucketCount)
    const end = Math.floor(((i + 1) * length) / bucketCount)
    let min = 1
    let max = -1
    for (let j = start; j < end; j++) {
      const sample = channel[j]!
      if (sample < min) min = sample
      if (sample > max) max = sample
    }
    if (end <= start) {
      min = 0
      max = 0
    }
    peaks[i * 2] = min
    peaks[i * 2 + 1] = max
  }

  return peaks
}

export function Waveform({
  buffer,
  color = '#292820',
  className = '',
}: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const draw = () => {
      const dpr = window.devicePixelRatio || 1
      const cssWidth = canvas.clientWidth || 120
      const cssHeight = canvas.clientHeight || 36
      canvas.width = Math.max(1, Math.floor(cssWidth * dpr))
      canvas.height = Math.max(1, Math.floor(cssHeight * dpr))

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssWidth, cssHeight)

      if (!buffer || buffer.length === 0) {
        return
      }

      const bucketCount = Math.max(32, Math.floor(cssWidth))
      const peaks = extractPeaks(buffer, bucketCount)
      const mid = cssHeight / 2
      const amp = cssHeight * 0.42

      ctx.fillStyle = color
      ctx.beginPath()
      for (let i = 0; i < bucketCount; i++) {
        const x = (i / Math.max(1, bucketCount - 1)) * cssWidth
        const max = peaks[i * 2 + 1]!
        const y = mid - max * amp
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      for (let i = bucketCount - 1; i >= 0; i--) {
        const x = (i / Math.max(1, bucketCount - 1)) * cssWidth
        const min = peaks[i * 2]!
        const y = mid - min * amp
        ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
    }

    draw()
    const observer = new ResizeObserver(() => draw())
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [buffer, color])

  return (
    <canvas
      ref={canvasRef}
      className={`waveform ${className}`.trim()}
      aria-hidden
    />
  )
}
