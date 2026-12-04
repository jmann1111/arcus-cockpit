import { useRef, useEffect } from 'react'

/*
  Animated scrolling line chart.
  Shows a continuously updating time series.
  Grid background, glowing trace line, auto-scrolling.
*/

export default function LineChart({
  width = 300,
  height = 100,
  color = '#5AA898',
  getValue = () => Math.random(),
  gridColor = null,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const dataRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.scale(dpr, dpr)

    const maxPoints = Math.floor(width / 2)
    if (dataRef.current.length === 0) {
      for (let i = 0; i < maxPoints; i++) dataRef.current.push(0.5)
    }

    let lastPush = 0
    const gc = gridColor || `${color}15`

    function draw(now) {
      // Push new data point every 100ms
      if (now - lastPush > 100) {
        lastPush = now
        dataRef.current.push(getValue())
        if (dataRef.current.length > maxPoints) dataRef.current.shift()
      }

      ctx.clearRect(0, 0, width, height)

      // Grid
      ctx.strokeStyle = gc
      ctx.lineWidth = 0.5
      const gridX = 30, gridY = 20
      for (let x = 0; x < width; x += gridX) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke()
      }
      for (let y = 0; y < height; y += gridY) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      }

      // Data line
      const data = dataRef.current
      const step = width / (maxPoints - 1)

      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.7
      ctx.shadowColor = color
      ctx.shadowBlur = 4
      ctx.beginPath()
      for (let i = 0; i < data.length; i++) {
        const x = i * step
        const y = height - data[i] * height * 0.85 - height * 0.05
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.shadowBlur = 0

      // Fill under the line (very subtle)
      ctx.globalAlpha = 0.03
      ctx.fillStyle = color
      ctx.lineTo(width, height)
      ctx.lineTo(0, height)
      ctx.closePath()
      ctx.fill()

      // Latest value dot
      if (data.length > 0) {
        const lastVal = data[data.length - 1]
        const lx = (data.length - 1) * step
        const ly = height - lastVal * height * 0.85 - height * 0.05
        ctx.fillStyle = color
        ctx.globalAlpha = 0.8
        ctx.shadowColor = color
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(lx, ly, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, color, getValue, gridColor])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
