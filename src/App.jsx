import { useState, useCallback, useRef, useEffect } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import CRTOverlay from './components/CRTOverlay'
// import CockpitFrame from './components/CockpitFrame'
import Boot from './components/Boot'
import Header from './components/Header'
import MainLayout from './components/MainLayout'

function Starfield() {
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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const w0 = window.innerWidth, h0 = window.innerHeight

    // Stars
    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random() * w0,
      y: Math.random() * h0,
      size: 0.3 + Math.random() * 1.2,
      twinkleSpeed: 0.5 + Math.random() * 2,
      twinkleOffset: Math.random() * Math.PI * 2,
      brightness: 0.12 + Math.random() * 0.3,
    }))

    // Shooting stars (spawn occasionally, streak across)
    const shootingStars = []
    let lastShoot = 0

    // Distant asteroid belt (tiny dots drifting very slowly in a band)
    const asteroids = Array.from({ length: 40 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: w0 * 0.3 + Math.random() * w0 * 0.25,
      speed: 0.002 + Math.random() * 0.004,
      size: 0.4 + Math.random() * 0.8,
      brightness: 0.03 + Math.random() * 0.05,
      cy: h0 * 0.35 + (Math.random() - 0.5) * h0 * 0.1,
    }))

    const startTime = performance.now()
    function draw(now) {
      const t = (now - startTime) / 1000
      const w = window.innerWidth, h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      // Stars
      for (const star of stars) {
        const twinkle = star.brightness + Math.sin(t * star.twinkleSpeed + star.twinkleOffset) * 0.08
        ctx.fillStyle = `rgba(200, 210, 220, ${twinkle})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Shooting stars -- spawn one every 15-30 seconds
      if (now - lastShoot > 15000 + Math.random() * 15000) {
        lastShoot = now
        const startX = Math.random() * w * 0.8
        const startY = Math.random() * h * 0.4
        shootingStars.push({
          x: startX, y: startY,
          vx: 3 + Math.random() * 4,
          vy: 1 + Math.random() * 2,
          life: 1,
          length: 30 + Math.random() * 50,
        })
      }

      // Draw + update shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i]
        s.x += s.vx
        s.y += s.vy
        s.life -= 0.015

        if (s.life <= 0) { shootingStars.splice(i, 1); continue }

        ctx.strokeStyle = `rgba(180, 180, 200, ${s.life * 0.15})`
        ctx.lineWidth = 0.5
        ctx.shadowColor = 'rgba(180, 180, 200, 0.1)'
        ctx.shadowBlur = 2
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x - s.vx * (s.length / 5), s.y - s.vy * (s.length / 5))
        ctx.stroke()

        // Dim head
        ctx.fillStyle = `rgba(200, 200, 210, ${s.life * 0.2})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, 1, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // Distant asteroid belt (very subtle elliptical band of tiny dots)
      for (const a of asteroids) {
        a.angle += a.speed
        const ax = w * 0.5 + Math.cos(a.angle) * a.radius
        const ay = a.cy + Math.sin(a.angle) * a.radius * 0.06 // very flat ellipse
        ctx.fillStyle = `rgba(160, 140, 120, ${a.brightness})`
        ctx.beginPath()
        ctx.arc(ax, ay, a.size, 0, Math.PI * 2)
        ctx.fill()
      }

      rafRef.current = requestAnimationFrame(draw)
    }
    rafRef.current = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(rafRef.current); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />
}

function App() {
  const [phase, setPhase] = useState('boot')

  const handleBootComplete = useCallback(() => {
    setPhase('ready')
  }, [])

  return (
    <div style={{ background: '#000', width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Starfield />
      {/* cockpit frame removed */}

      <AnimatePresence mode="wait">
        {phase === 'boot' && (
          <Motion.div key="boot" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Boot onComplete={handleBootComplete} />
          </Motion.div>
        )}

        {phase === 'ready' && (
          <Motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{
              width: '100vw',
              height: '100vh',
              display: 'flex',
              flexDirection: 'column',
              background: 'transparent',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <Header />
            <MainLayout />
          </Motion.div>
        )}
      </AnimatePresence>

      <CRTOverlay />
    </div>
  )
}

export default App
