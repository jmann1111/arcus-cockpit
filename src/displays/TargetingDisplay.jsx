import { useRef, useEffect } from 'react'

/*
  Targeting/crosshair display.
  Red crosshairs with tracking dots, distance readout.
  Like a weapons targeting system or nav computer.
*/

export default function TargetingDisplay({
  width = 300,
  height = 200,
  color = '#8B2020',
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.scale(dpr, dpr)

    const cx = width / 2
    const cy = height / 2
    const startTime = performance.now()

    // Tracking dots that orbit slowly
    const dots = Array.from({ length: 5 }, (_, i) => ({
      angle: (i / 5) * Math.PI * 2,
      radius: 0.3 + Math.random() * 0.4,
      speed: 0.1 + Math.random() * 0.15,
    }))

    function draw(now) {
      const t = (now - startTime) / 1000
      ctx.clearRect(0, 0, width, height)

      const maxR = Math.min(width, height) * 0.45

      // Horizontal crosshair line (full width)
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.3
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(width, cy)
      ctx.stroke()

      // Vertical crosshair line (full height)
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, height)
      ctx.stroke()

      // Center brackets
      ctx.globalAlpha = 0.5
      ctx.lineWidth = 1.5
      const bSize = 15
      const bGap = 6
      // Top-left bracket
      ctx.beginPath()
      ctx.moveTo(cx - bGap - bSize, cy - bGap)
      ctx.lineTo(cx - bGap, cy - bGap)
      ctx.lineTo(cx - bGap, cy - bGap - bSize)
      ctx.stroke()
      // Top-right
      ctx.beginPath()
      ctx.moveTo(cx + bGap + bSize, cy - bGap)
      ctx.lineTo(cx + bGap, cy - bGap)
      ctx.lineTo(cx + bGap, cy - bGap - bSize)
      ctx.stroke()
      // Bottom-left
      ctx.beginPath()
      ctx.moveTo(cx - bGap - bSize, cy + bGap)
      ctx.lineTo(cx - bGap, cy + bGap)
      ctx.lineTo(cx - bGap, cy + bGap + bSize)
      ctx.stroke()
      // Bottom-right
      ctx.beginPath()
      ctx.moveTo(cx + bGap + bSize, cy + bGap)
      ctx.lineTo(cx + bGap, cy + bGap)
      ctx.lineTo(cx + bGap, cy + bGap + bSize)
      ctx.stroke()

      // Range rings
      ctx.globalAlpha = 0.08
      ctx.lineWidth = 0.7
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath()
        ctx.arc(cx, cy, maxR * (i / 3), 0, Math.PI * 2)
        ctx.stroke()
      }

      // Tracking dots on horizontal line
      for (const dot of dots) {
        const angle = dot.angle + t * dot.speed
        const dx = Math.cos(angle) * maxR * dot.radius
        const dotX = cx + dx
        const dotY = cy

        ctx.fillStyle = color
        ctx.globalAlpha = 0.7
        ctx.shadowColor = color
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(dotX, dotY, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Distance numbers along the line
      ctx.globalAlpha = 0.3
      ctx.font = "8px 'Space Mono', monospace"
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue
        const x = cx + (i / 3) * maxR * 0.85
        ctx.fillText(String(Math.abs(i * 2500)), x, cy - 8)
        // Tick
        ctx.globalAlpha = 0.2
        ctx.fillRect(x, cy - 3, 1, 6)
        ctx.globalAlpha = 0.3
      }

      // Corner readouts
      ctx.globalAlpha = 0.35
      ctx.textAlign = 'left'
      ctx.font = "9px 'Space Mono', monospace"
      ctx.fillText('RNG  7000', 8, 16)
      ctx.fillText('PONG  239', 8, 28)
      ctx.textAlign = 'right'
      ctx.fillText('TRACK: 5', width - 8, 16)
      ctx.fillText('LOCK: ON', width - 8, 28)

      ctx.globalAlpha = 1
      ctx.textAlign = 'left'
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, color])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
