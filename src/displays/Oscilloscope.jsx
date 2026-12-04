import { useRef, useEffect } from 'react'

/*
  CRT oscilloscope display.
  Thick grid lines, bright phosphor trace, moving lit square cursor
  that advances one column per second.
  Matches the real oscilloscope reference: white trace on dark grid.
*/

export default function Oscilloscope({
  width = 320,
  height = 140,
  color = '#C8C8C8',
  gridColor = 'rgba(180, 180, 180, 0.18)',
  frequency = 1.5,
  amplitude = 0.7,
  getWaveformData = null,
  getLastBeatTime = null,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const trailRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.scale(dpr, dpr)

    const cols = 14
    const rows = 8
    const cellW = (width - 2) / cols
    const cellH = (height - 2) / rows
    const startTime = performance.now()

    function draw(now) {
      const t = (now - startTime) / 1000

      ctx.clearRect(0, 0, width, height)

      // === Outer border ===
      ctx.strokeStyle = 'rgba(180, 180, 180, 0.3)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(1, 1, width - 2, height - 2)

      // === Grid lines ===
      ctx.strokeStyle = gridColor
      ctx.lineWidth = 1

      // Vertical grid lines
      for (let i = 0; i <= cols; i++) {
        const x = 1 + i * cellW
        ctx.beginPath()
        ctx.moveTo(x, 1)
        ctx.lineTo(x, height - 1)
        ctx.stroke()
      }

      // Horizontal grid lines
      for (let i = 0; i <= rows; i++) {
        const y = 1 + i * cellH
        ctx.beginPath()
        ctx.moveTo(1, y)
        ctx.lineTo(width - 1, y)
        ctx.stroke()
      }

      // === Moving lit square cursor (BPM-synced if available, else 1/sec) ===
      let cursorCol
      if (getLastBeatTime) {
        const lastBeat = getLastBeatTime()
        const beatAge = (now - lastBeat) / 1000
        cursorCol = Math.floor(beatAge * 2) % cols // advances on beat
      } else {
        cursorCol = Math.floor(t) % cols
      }
      const cursorX = 1 + cursorCol * cellW
      const cursorY = 1

      ctx.fillStyle = '#fff'
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = 15
      ctx.globalAlpha = 0.95
      ctx.fillRect(cursorX + 1, cursorY + 1, cellW - 2, cellH - 2)
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1

      // === Waveform trace (live audio or fallback sine) ===
      const waveform = getWaveformData ? getWaveformData() : null
      const points = []

      if (waveform) {
        // Map waveform buffer to screen width
        const step = waveform.length / width
        for (let x = 0; x < width; x++) {
          const idx = Math.floor(x * step)
          const sample = (waveform[idx] - 128) / 128 // normalize to -1..1
          points.push(height / 2 + sample * height * 0.4)
        }
      } else {
        for (let x = 0; x < width; x++) {
          const phase = t * frequency * Math.PI * 2
          const normalized = x / width * Math.PI * 4
          const y = height / 2
            + Math.sin(normalized + phase) * (height * amplitude * 0.38)
            + Math.sin(normalized * 2.7 + phase * 0.6) * (height * amplitude * 0.06)
          points.push(y)
        }
      }

      // Persistence trails
      trailRef.current.push([...points])
      if (trailRef.current.length > 5) trailRef.current.shift()

      for (let f = 0; f < trailRef.current.length; f++) {
        const trail = trailRef.current[f]
        const age = (trailRef.current.length - f) / trailRef.current.length
        ctx.strokeStyle = color
        ctx.globalAlpha = (1 - age) * 0.12
        ctx.lineWidth = 1.5
        ctx.beginPath()
        for (let x = 0; x < width; x++) {
          if (x === 0) ctx.moveTo(x, trail[x])
          else ctx.lineTo(x, trail[x])
        }
        ctx.stroke()
      }

      // Main trace (bright, thick)
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      ctx.shadowColor = color
      ctx.shadowBlur = 8
      ctx.beginPath()
      for (let x = 0; x < width; x++) {
        if (x === 0) ctx.moveTo(x, points[x])
        else ctx.lineTo(x, points[x])
      }
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, color, gridColor, frequency, amplitude, getWaveformData, getLastBeatTime])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
