import { useRef, useEffect } from 'react'

export default function GlobeDisplay({
  width = 400,
  height = 400,
  globeColor = '#C0C0C0',
  orbitColor = '#CC4040',
  satColor = '#CC8830',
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
    const R = Math.min(width, height) * 0.4

    const startTime = performance.now()

    const satellites = [
      { tiltDeg: 30, phase: 0, speed: 0.25, orbitR: 1.2, size: 10, color: '#CC4040' },
      { tiltDeg: -50, phase: 2.1, speed: -0.18, orbitR: 1.3, size: 7, color: '#CC8830' },
      { tiltDeg: 70, phase: 4.2, speed: 0.35, orbitR: 1.15, size: 5, color: '#D4B844' },
    ]

    function draw(now) {
      const t = (now - startTime) / 1000
      const rot = t * 0.15

      ctx.clearRect(0, 0, width, height)

      // Side tick marks
      ctx.strokeStyle = globeColor
      ctx.globalAlpha = 0.12
      ctx.lineWidth = 1
      for (let i = 0; i <= 10; i++) {
        const y = cy - R * 1.15 + (i / 10) * R * 2.3
        const tl = i % 5 === 0 ? 8 : 4
        ctx.beginPath(); ctx.moveTo(cx - R * 1.15, y); ctx.lineTo(cx - R * 1.15 - tl, y); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx + R * 1.15, y); ctx.lineTo(cx + R * 1.15 + tl, y); ctx.stroke()
      }

      // === ORBIT RINGS (each different color, occluded behind globe) ===
      for (const sat of satellites) {
        const tilt = sat.tiltDeg * Math.PI / 180
        const oR = R * sat.orbitR
        const segments = 120

        // Compute 3D points on the tilted orbit circle
        const pts = []
        for (let i = 0; i <= segments; i++) {
          const a = (i / segments) * Math.PI * 2
          // Circle in XY plane
          const x3d = Math.cos(a) * oR
          const y3d = Math.sin(a) * oR
          // Rotate around X axis by tilt
          const ry = y3d * Math.cos(tilt)
          const rz = y3d * Math.sin(tilt)
          // Screen projection
          const sx = cx + x3d
          const sy = cy + ry * 0.35 - rz * 0.5
          // Check if this 3D point is behind the globe:
          // Point is behind if its screen position is inside the globe circle
          // AND its z-depth is negative (further from viewer)
          const dx = sx - cx
          const dy = sy - cy
          const distFromCenter = Math.sqrt(dx * dx + dy * dy)
          const behind = distFromCenter < R && rz < 0
          pts.push({ x: sx, y: sy, behind })
        }

        // Draw each segment individually with correct opacity
        ctx.setLineDash([6, 4])
        for (let i = 1; i < pts.length; i++) {
          const isBehind = pts[i].behind || pts[i-1].behind
          ctx.strokeStyle = sat.color
          ctx.globalAlpha = isBehind ? 0.07 : 0.5
          ctx.lineWidth = isBehind ? 0.4 : 1.2
          ctx.beginPath()
          ctx.moveTo(pts[i-1].x, pts[i-1].y)
          ctx.lineTo(pts[i].x, pts[i].y)
          ctx.stroke()
        }
        ctx.setLineDash([])
      }

      // === GLOBE OUTLINE ===
      ctx.strokeStyle = globeColor
      ctx.globalAlpha = 0.3
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.stroke()

      // === LATITUDE LINES (evenly spaced from top to bottom) ===
      const latCount = 9
      for (let i = 1; i < latCount; i++) {
        // Evenly divide the sphere from -R to +R
        const yOff = -R + (i / latCount) * 2 * R
        const latR = Math.sqrt(R * R - yOff * yOff) // radius of circle at this height

        ctx.strokeStyle = globeColor
        ctx.globalAlpha = 0.12
        ctx.lineWidth = 0.6
        ctx.beginPath()
        ctx.ellipse(cx, cy + yOff, latR, latR * 0.08, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // === LONGITUDE LINES (great circles, rotating) ===
      const lonCount = 12
      for (let i = 0; i < lonCount; i++) {
        const lon = (i / lonCount) * Math.PI + rot

        ctx.strokeStyle = globeColor
        ctx.globalAlpha = 0.1
        ctx.lineWidth = 0.6
        ctx.beginPath()

        for (let j = 0; j <= 50; j++) {
          const lat = (j / 50) * Math.PI * 2 - Math.PI
          const x = cx + Math.cos(lat) * Math.sin(lon) * R
          const y = cy + Math.sin(lat) * R
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      // === SATELLITES (follow same tilted orbit math) ===
      for (const sat of satellites) {
        const a = t * sat.speed + sat.phase
        const tilt = sat.tiltDeg * Math.PI / 180
        const oR = R * sat.orbitR

        const px = Math.cos(a) * oR
        const py = Math.sin(a) * oR
        const ry = py * Math.cos(tilt)
        const rz = py * Math.sin(tilt)
        const sx = cx + px
        const sy = cy + ry * 0.35 - rz * 0.5

        const behind = rz < -R * 0.3 && Math.abs(ry * 0.35) < R * 0.4
        const alpha = behind ? 0.15 : 0.85

        // Draw satellite cross
        ctx.save()
        ctx.translate(sx, sy)
        ctx.globalAlpha = alpha
        ctx.strokeStyle = sat.color
        ctx.lineWidth = 1.5
        ctx.shadowColor = sat.color
        ctx.shadowBlur = 4
        const s = sat.size
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(-s * 1.2, 0); ctx.lineTo(s * 1.2, 0); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.7); ctx.lineTo(s * 0.5, -s * 0.7); ctx.stroke()
        ctx.shadowBlur = 0
        ctx.restore()
      }

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [width, height, globeColor, orbitColor, satColor])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
