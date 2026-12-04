import { useRef, useEffect } from 'react'

/*
  Wire-diagram style system flow panel.
  Shows connected blocks with routing lines, like a signal flow diagram.
  Inspired by the ACOUSTIC > VOLUME > SPEAKERS panel in the reference.
*/

export default function WireDiagram({
  width = 360,
  height = 120,
  color = '#00D4FF',
  nodes = [],  // [{label, x, y, w, h}]
  connections = [], // [{from, to}] indices into nodes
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

    const startTime = performance.now()

    function draw(now) {
      const t = (now - startTime) / 1000
      ctx.clearRect(0, 0, width, height)

      // Draw connections first (behind nodes)
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.3
      ctx.lineWidth = 1
      for (const conn of connections) {
        const from = nodes[conn.from]
        const to = nodes[conn.to]
        if (!from || !to) continue

        const fx = from.x + from.w
        const fy = from.y + from.h / 2
        const tx = to.x
        const ty = to.y + to.h / 2
        const midX = (fx + tx) / 2

        ctx.beginPath()
        ctx.moveTo(fx, fy)
        ctx.lineTo(midX, fy)
        ctx.lineTo(midX, ty)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        // Animated signal dot traveling along path
        const pathT = (t * 0.5 + conn.from * 0.3) % 1
        let dotX, dotY
        if (pathT < 0.33) {
          dotX = fx + (midX - fx) * (pathT / 0.33)
          dotY = fy
        } else if (pathT < 0.66) {
          dotX = midX
          dotY = fy + (ty - fy) * ((pathT - 0.33) / 0.33)
        } else {
          dotX = midX + (tx - midX) * ((pathT - 0.66) / 0.34)
          dotY = ty
        }

        ctx.globalAlpha = 0.8
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(dotX, dotY, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.globalAlpha = 0.3
      }

      // Draw nodes
      for (const node of nodes) {
        // Box
        ctx.strokeStyle = color
        ctx.globalAlpha = 0.5
        ctx.lineWidth = 1
        ctx.strokeRect(node.x, node.y, node.w, node.h)

        // Label
        ctx.fillStyle = color
        ctx.globalAlpha = 0.7
        ctx.font = `${Math.min(10, node.h * 0.4)}px 'Space Mono', monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.label, node.x + node.w / 2, node.y + node.h / 2)
        ctx.textAlign = 'left'
        ctx.textBaseline = 'alphabetic'
      }

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, color, nodes, connections])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
