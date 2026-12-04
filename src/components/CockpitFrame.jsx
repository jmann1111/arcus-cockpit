import { useRef, useEffect } from 'react'

export default function CockpitFrame() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    function draw() {
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      const beamColor = '#2A2926'
      const beamHighlight = '#3D3A35'
      const beamDark = '#1A1917'
      const accentOrange = 'rgba(180, 100, 40, 0.35)'
      const panelColor = '#1C1B19'
      const panelLine = 'rgba(70, 67, 62, 0.3)'

      // === KEY GEOMETRY from reference ===
      // Beams converge to a point ~30% from top center
      const convergePt = { x: w * 0.5, y: h * 0.22 }

      // Dashboard horizontal bar ~38% down
      const dashY = h * 0.38

      // Beam endpoints at dashboard level
      const lBeamDash = w * 0.28
      const rBeamDash = w * 0.72

      // Beam starting points (come from edges but not as far out)
      const lBeamStart = { x: w * 0.0, y: h * -0.08 }
      const rBeamStart = { x: w * 1.0, y: h * -0.08 }

      // Wall edges
      const wallThick = w * 0.02

      // Beam thickness
      const bt = w * 0.032

      // Side panel bottoms
      const lPanelBotX = w * 0.10
      const rPanelBotX = w * 0.90

      // === DRAW ORDER: panels first, then beams on top ===

      // === LEFT WALL (thin strip at far left) ===
      ctx.fillStyle = panelColor
      ctx.fillRect(0, 0, wallThick, h)

      // === RIGHT WALL ===
      ctx.fillRect(w - wallThick, 0, wallThick, h)

      // === TOP ROOF (thin strip across top connecting to beams) ===
      ctx.fillStyle = panelColor
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(w, 0)
      ctx.lineTo(w, h * 0.04)
      ctx.lineTo(0, h * 0.04)
      ctx.closePath()
      ctx.fill()

      // === LEFT SIDE PANEL (below dashboard, angled) ===
      const lPanelGrad = ctx.createLinearGradient(0, dashY, lBeamDash * 0.5, h)
      lPanelGrad.addColorStop(0, '#232220')
      lPanelGrad.addColorStop(1, '#181715')
      ctx.fillStyle = lPanelGrad
      ctx.beginPath()
      ctx.moveTo(0, dashY * 0.75)
      ctx.lineTo(lBeamDash, dashY)
      ctx.lineTo(lPanelBotX, h)
      ctx.lineTo(0, h)
      ctx.closePath()
      ctx.fill()

      // === RIGHT SIDE PANEL ===
      const rPanelGrad = ctx.createLinearGradient(rBeamDash, dashY, w, h)
      rPanelGrad.addColorStop(0, '#232220')
      rPanelGrad.addColorStop(1, '#181715')
      ctx.fillStyle = rPanelGrad
      ctx.beginPath()
      ctx.moveTo(w, dashY * 0.75)
      ctx.lineTo(rBeamDash, dashY)
      ctx.lineTo(rPanelBotX, h)
      ctx.lineTo(w, h)
      ctx.closePath()
      ctx.fill()

      // === DASHBOARD (center console between the two side panels) ===
      const dashGrad = ctx.createLinearGradient(0, dashY, 0, h)
      dashGrad.addColorStop(0, '#262422')
      dashGrad.addColorStop(0.15, '#201F1C')
      dashGrad.addColorStop(1, '#141312')
      ctx.fillStyle = dashGrad
      ctx.beginPath()
      ctx.moveTo(lBeamDash, dashY)
      ctx.lineTo(rBeamDash, dashY)
      ctx.lineTo(rPanelBotX, h)
      ctx.lineTo(lPanelBotX, h)
      ctx.closePath()
      ctx.fill()

      // === DASHBOARD TOP BAR (the thick horizontal crossbar with instruments) ===
      const barH = h * 0.06
      const barGrad = ctx.createLinearGradient(0, dashY - barH, 0, dashY)
      barGrad.addColorStop(0, '#2E2C28')
      barGrad.addColorStop(0.5, '#353230')
      barGrad.addColorStop(1, '#2A2826')
      ctx.fillStyle = barGrad
      ctx.beginPath()
      ctx.moveTo(lBeamDash - w * 0.02, dashY - barH)
      ctx.lineTo(rBeamDash + w * 0.02, dashY - barH)
      ctx.lineTo(rBeamDash, dashY)
      ctx.lineTo(lBeamDash, dashY)
      ctx.closePath()
      ctx.fill()

      // Bar edge highlights
      ctx.strokeStyle = beamHighlight
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(lBeamDash - w * 0.02, dashY - barH)
      ctx.lineTo(rBeamDash + w * 0.02, dashY - barH)
      ctx.stroke()
      ctx.strokeStyle = beamDark
      ctx.beginPath()
      ctx.moveTo(lBeamDash, dashY)
      ctx.lineTo(rBeamDash, dashY)
      ctx.stroke()

      // Dots/indicators on the dashboard bar
      ctx.fillStyle = 'rgba(100, 95, 85, 0.4)'
      const dotY = dashY - barH / 2
      for (let i = 0; i < 15; i++) {
        const dotX = w * 0.38 + i * (w * 0.24 / 15)
        ctx.beginPath()
        ctx.arc(dotX, dotY, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      // Orange dots in the row
      ctx.fillStyle = 'rgba(200, 120, 40, 0.4)'
      for (let i = 0; i < 4; i++) {
        const dotX = w * 0.35 + i * 8
        ctx.beginPath()
        ctx.arc(dotX, dotY, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // === LEFT BEAM (thick diagonal strut) ===
      drawBeam(ctx, lBeamStart.x, lBeamStart.y, convergePt.x - w * 0.08, convergePt.y, bt, beamColor, beamHighlight, beamDark)

      // Continuation from convergence down to dashboard
      drawBeam(ctx, convergePt.x - w * 0.08, convergePt.y, lBeamDash, dashY - barH, bt * 0.7, beamColor, beamHighlight, beamDark)

      // === RIGHT BEAM ===
      drawBeam(ctx, rBeamStart.x, rBeamStart.y, convergePt.x + w * 0.08, convergePt.y, bt, beamColor, beamHighlight, beamDark)

      drawBeam(ctx, convergePt.x + w * 0.08, convergePt.y, rBeamDash, dashY - barH, bt * 0.7, beamColor, beamHighlight, beamDark)

      // === CONVERGENCE AREA (where beams meet -- small junction piece) ===
      ctx.fillStyle = '#2E2B28'
      ctx.beginPath()
      ctx.arc(convergePt.x, convergePt.y, bt * 1.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = beamHighlight
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(convergePt.x, convergePt.y, bt * 1.2, 0, Math.PI * 2)
      ctx.stroke()

      // Small struts from convergence going down-left and down-right to dashboard bar ends
      ctx.strokeStyle = beamHighlight
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(convergePt.x - bt * 0.8, convergePt.y + bt * 0.5)
      ctx.lineTo(lBeamDash + w * 0.03, dashY - barH)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(convergePt.x + bt * 0.8, convergePt.y + bt * 0.5)
      ctx.lineTo(rBeamDash - w * 0.03, dashY - barH)
      ctx.stroke()

      // === PANEL EDGE LINES ===
      ctx.strokeStyle = panelLine
      ctx.lineWidth = 0.7

      // Left panel inner edge
      ctx.beginPath()
      ctx.moveTo(lBeamDash, dashY)
      ctx.lineTo(lPanelBotX, h)
      ctx.stroke()

      // Right panel inner edge
      ctx.beginPath()
      ctx.moveTo(rBeamDash, dashY)
      ctx.lineTo(rPanelBotX, h)
      ctx.stroke()

      // === ORANGE ACCENT LINES ===
      ctx.strokeStyle = accentOrange
      ctx.lineWidth = 1.5

      // Left panel accent
      ctx.beginPath()
      ctx.moveTo(lBeamDash - 10, dashY + 15)
      ctx.lineTo(lPanelBotX + 10, h - 30)
      ctx.stroke()

      // Right panel accent
      ctx.beginPath()
      ctx.moveTo(rBeamDash + 10, dashY + 15)
      ctx.lineTo(rPanelBotX - 10, h - 30)
      ctx.stroke()

      // === ORANGE RECTANGLES on side panels ===
      ctx.strokeStyle = accentOrange
      ctx.lineWidth = 1

      // Left
      const lrx = (lPanelBotX + 0) / 2
      const lry = dashY + (h - dashY) * 0.35
      ctx.strokeRect(lrx - 30, lry, 60, (h - dashY) * 0.22)

      // Right
      const rrx = (rPanelBotX + w) / 2
      ctx.strokeRect(rrx - 30, lry, 60, (h - dashY) * 0.22)

      // === PANEL DETAIL LINES ===
      ctx.strokeStyle = panelLine
      ctx.lineWidth = 0.4

      // Horizontal lines on dashboard
      for (let i = 1; i <= 3; i++) {
        const y = dashY + (h - dashY) * (i * 0.22)
        ctx.beginPath()
        ctx.moveTo(lPanelBotX + 5, y)
        ctx.lineTo(rPanelBotX - 5, y)
        ctx.stroke()
      }

      // === RIVETS ===
      ctx.fillStyle = 'rgba(90, 85, 80, 0.25)'

      // Along left beam
      for (let t = 0.2; t < 0.9; t += 0.12) {
        const rx = lBeamStart.x + (convergePt.x - w * 0.08 - lBeamStart.x) * t
        const ry = lBeamStart.y + (convergePt.y - lBeamStart.y) * t
        ctx.beginPath()
        ctx.arc(rx + bt * 0.2, ry + bt * 0.1, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Along right beam
      for (let t = 0.2; t < 0.9; t += 0.12) {
        const rx = rBeamStart.x + (convergePt.x + w * 0.08 - rBeamStart.x) * t
        const ry = rBeamStart.y + (convergePt.y - rBeamStart.y) * t
        ctx.beginPath()
        ctx.arc(rx - bt * 0.2, ry + bt * 0.1, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Along dashboard bar
      for (let x = lBeamDash + 15; x < rBeamDash - 15; x += 25) {
        ctx.beginPath()
        ctx.arc(x, dashY - 2, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }

      // === WALL FRAME LINES (inner edge of side walls) ===
      ctx.strokeStyle = beamHighlight
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(wallThick, h * 0.04)
      ctx.lineTo(wallThick, h)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(w - wallThick, h * 0.04)
      ctx.lineTo(w - wallThick, h)
      ctx.stroke()
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  return (
    <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />
  )
}

function drawBeam(ctx, x1, y1, x2, y2, thickness, fill, highlight, dark) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const px = Math.cos(angle + Math.PI / 2) * thickness
  const py = Math.sin(angle + Math.PI / 2) * thickness

  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(x1 - px, y1 - py)
  ctx.lineTo(x1 + px, y1 + py)
  ctx.lineTo(x2 + px, y2 + py)
  ctx.lineTo(x2 - px, y2 - py)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = highlight
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x1 - px, y1 - py)
  ctx.lineTo(x2 - px, y2 - py)
  ctx.stroke()

  ctx.strokeStyle = dark
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x1 + px, y1 + py)
  ctx.lineTo(x2 + px, y2 + py)
  ctx.stroke()
}
