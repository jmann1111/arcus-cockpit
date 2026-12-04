import { useRef, useEffect } from 'react'

export default function CRTOverlay() {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    function resize() {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.scale(dpr, dpr)
    }

    resize()

    let resizeTimer
    function onResize() {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        resize()
      }, 150)
    }
    window.addEventListener('resize', onResize)

    const startTime = performance.now()

    function draw(now) {
      const t = (now - startTime) / 1000
      const w = window.innerWidth
      const h = window.innerHeight

      ctx.clearRect(0, 0, w, h)

      // === Warm phosphor wash ===
      ctx.globalAlpha = 0.02
      ctx.fillStyle = '#442200'
      ctx.fillRect(0, 0, w, h)

      // === Glossy haze (anime/retro arcade feel) ===
      // Subtle bright spot in upper-center like a screen reflection
      const hazeGrad = ctx.createRadialGradient(
        w * 0.45, h * 0.25, 0,
        w * 0.5, h * 0.4, h * 0.8
      )
      hazeGrad.addColorStop(0, 'rgba(200, 200, 220, 0.025)')
      hazeGrad.addColorStop(0.3, 'rgba(150, 150, 180, 0.012)')
      hazeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.globalAlpha = 1
      ctx.fillStyle = hazeGrad
      ctx.fillRect(0, 0, w, h)

      // Second haze (lower right, like reflected room light)
      const haze2 = ctx.createRadialGradient(
        w * 0.7, h * 0.8, 0,
        w * 0.7, h * 0.7, h * 0.5
      )
      haze2.addColorStop(0, 'rgba(180, 160, 140, 0.015)')
      haze2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = haze2
      ctx.fillRect(0, 0, w, h)

      // === Flicker (slightly stronger) ===
      const flicker = 1.0 - (0.02 * Math.sin(t * 3.7) + 0.012 * Math.sin(t * 7.3) + 0.008 * Math.random())
      ctx.globalAlpha = flicker

      // === Scanlines (visible but not overwhelming) ===
      const lineSpacing = Math.max(3, Math.floor(h / 250))
      const scanOffset = (t * 18) % lineSpacing
      ctx.fillStyle = 'rgba(0, 0, 0, 0.09)'
      for (let y = -lineSpacing + scanOffset; y < h; y += lineSpacing) {
        ctx.fillRect(0, y, w, 1)
      }

      // === Thicker drifting band ===
      const bandY = ((t * 3.5) % (h + 400)) - 200
      const bandGrad = ctx.createLinearGradient(0, bandY - 60, 0, bandY + 60)
      bandGrad.addColorStop(0, 'rgba(0, 0, 0, 0)')
      bandGrad.addColorStop(0.3, 'rgba(0, 0, 0, 0.03)')
      bandGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.04)')
      bandGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.03)')
      bandGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bandGrad
      ctx.fillRect(0, bandY - 60, w, 120)

      // === Warm noise ===
      ctx.globalAlpha = 0.012
      const noiseCount = Math.floor(w * h * 0.0001)
      ctx.fillStyle = 'rgba(180, 140, 60, 0.25)'
      for (let i = 0; i < noiseCount; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1)
      }

      // === Subtle edge darkening (very mild vignette, just to sell the CRT) ===
      ctx.globalAlpha = 1
      const edgeGrad = ctx.createRadialGradient(
        w / 2, h / 2, h * 0.35,
        w / 2, h / 2, h * 0.95
      )
      edgeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)')
      edgeGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0)')
      edgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.15)')
      ctx.fillStyle = edgeGrad
      ctx.fillRect(0, 0, w, h)

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', onResize)
      clearTimeout(resizeTimer)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  )
}
