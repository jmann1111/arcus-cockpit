import { useRef, useEffect } from 'react'

/*
  Horizontal segmented level meter.
  Like a peak level meter on a vintage receiver.
  Props:
    value: 0-1 fill level
    width/height: dimensions
    segments: number of segments
    color: primary color
    label: text label
    markers: array of strings for scale markers
*/

export default function LevelMeter({
  value = 0.6,
  width = 300,
  height = 16,
  segments = 30,
  color = '#00D4FF',
  label = '',
  markers = [],
  animate = true,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const currentRef = useRef(value)

  useEffect(() => {
    currentRef.current = value
  }, [value])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const labelH = label ? 18 : 0
    const markerH = markers.length ? 14 : 0
    const totalH = height + labelH + markerH

    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(totalH * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = totalH + 'px'
    ctx.scale(dpr, dpr)

    const segW = Math.floor((width - segments + 1) / segments)
    const segGap = 2

    let displayVal = 0

    function draw() {
      // Smooth toward target
      const target = currentRef.current
      if (animate) {
        displayVal += (target - displayVal) * 0.08
        // Add subtle jitter
        displayVal += (Math.random() - 0.5) * 0.005
      } else {
        displayVal = target
      }

      ctx.clearRect(0, 0, width, totalH)

      const litCount = Math.floor(displayVal * segments)

      // Label above
      if (label) {
        ctx.font = "10px 'Space Mono', monospace"
        ctx.fillStyle = color
        ctx.globalAlpha = 0.4
        ctx.fillText(label, 0, 12)
        ctx.globalAlpha = 1
      }

      const barY = labelH

      for (let i = 0; i < segments; i++) {
        const x = i * (segW + segGap)
        const lit = i < litCount

        ctx.globalAlpha = lit ? 0.9 : 0.05
        ctx.fillStyle = color

        if (lit) {
          ctx.shadowColor = color
          ctx.shadowBlur = 3
        }

        ctx.fillRect(x, barY, segW, height)
        ctx.shadowBlur = 0
      }

      // Scale markers below
      if (markers.length) {
        ctx.globalAlpha = 0.25
        ctx.font = "8px 'Space Mono', monospace"
        ctx.fillStyle = color
        for (let m = 0; m < markers.length; m++) {
          const mx = (m / (markers.length - 1)) * (width - 20)
          ctx.fillText(markers[m], mx, barY + height + 12)
        }
      }

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, segments, color, label, markers, animate])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
