import { useEffect, useRef, useState } from 'react'

/*
  Starfighter cockpit boot sequence.
  Systems initialize one by one with segment-style numbers,
  scanlines intensify, status lines appear, then transition to main view.
*/

const WHITE = '#D8D8D8'
const TEAL = '#5AA898'
const AMBER = '#D4B844'
const RED = '#8B2020'

const BOOT_LINES = [
  { text: 'ARCUS MISSION CONTROL v0.1.0', color: WHITE, delay: 0 },
  { text: '------------------------------', color: WHITE, delay: 50 },
  { text: 'INITIALIZING CORE SYSTEMS...', color: TEAL, delay: 200 },
  { text: 'CPU SUBSYSTEM.............. OK', color: TEAL, delay: 350 },
  { text: 'MEMORY ALLOCATOR........... OK', color: TEAL, delay: 450 },
  { text: 'NETWORK INTERFACE.......... OK', color: TEAL, delay: 550 },
  { text: 'FLIGHT BUS................. CONNECTED', color: AMBER, delay: 700 },
  { text: 'FLIGHT RECORDER............ READY', color: AMBER, delay: 850 },
  { text: 'SURVEY FLEET............... 7 UNITS', color: AMBER, delay: 1000 },
  { text: 'LOADING TARGETING SYSTEM...', color: RED, delay: 1200 },
  { text: 'TARGETING.................. ARMED', color: RED, delay: 1400 },
  { text: 'TELEMETRY UPLINK........... ACTIVE', color: TEAL, delay: 1550 },
  { text: 'HELM....................... ONLINE', color: TEAL, delay: 1650 },
  { text: 'COMMS...................... ONLINE', color: TEAL, delay: 1750 },
  { text: 'RADAR...................... ONLINE', color: TEAL, delay: 1850 },
  { text: '------------------------------', color: WHITE, delay: 2000 },
  { text: 'ALL SYSTEMS NOMINAL', color: WHITE, delay: 2100 },
  { text: 'FLIGHT DECK READY', color: WHITE, delay: 2250 },
]

export default function Boot({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState(0)
  const [phase, setPhase] = useState('title') // title -> boot -> count -> done
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  // Scanline overlay for boot screen
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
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

    const start = performance.now()
    function draw(now) {
      const t = (now - start) / 1000
      const w = window.innerWidth, h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      // Scanlines (more intense during boot)
      const spacing = Math.max(3, Math.floor(h / 250))
      const offset = (t * 20) % spacing
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
      ctx.globalAlpha = 1
      for (let y = -spacing + offset; y < h; y += spacing) {
        ctx.fillRect(0, y, w, 1)
      }

      // Warm wash
      ctx.globalAlpha = 0.025
      ctx.fillStyle = '#442200'
      ctx.fillRect(0, 0, w, h)

      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(draw)
    }
    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // Title phase: show ARCUS big, then transition to boot
  useEffect(() => {
    if (phase !== 'title') return
    const timer = setTimeout(() => setPhase('boot'), 750)
    return () => clearTimeout(timer)
  }, [phase])

  // Boot phase: reveal lines one by one
  useEffect(() => {
    if (phase !== 'boot') return
    const timers = BOOT_LINES.map((line, i) =>
      setTimeout(() => setVisibleLines(i + 1), line.delay)
    )
    // After last line, go straight to done
    const lastDelay = BOOT_LINES[BOOT_LINES.length - 1].delay
    const doneTimer = setTimeout(() => setPhase('done'), lastDelay + 400)
    return () => { timers.forEach(clearTimeout); clearTimeout(doneTimer) }
  }, [phase])

  // Done phase: call onComplete
  useEffect(() => {
    if (phase !== 'done') return
    const timer = setTimeout(onComplete, 400)
    return () => clearTimeout(timer)
  }, [phase, onComplete])

  const fadeOut = phase === 'done'

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: fadeOut ? 0 : 1,
      transition: 'opacity 0.4s ease',
    }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 101 }} />

      <div style={{ zIndex: 102, width: '600px', maxWidth: '90vw' }}>

        {/* ARCUS title */}
        {phase === 'title' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '48px', fontWeight: 700,
              letterSpacing: '20px', color: WHITE,
              textShadow: `0 0 12px ${WHITE}44, 0 0 30px ${WHITE}15`,
              marginBottom: '12px',
            }}>
              ARCUS
            </div>
            <div style={{
              fontFamily: 'var(--font-jp)', fontSize: '28px', fontWeight: 300,
              color: WHITE, opacity: 0.5,
              textShadow: `0 0 8px ${WHITE}33`,
            }}>
              アーカス
            </div>
          </div>
        )}

        {/* Boot log */}
        {(phase === 'boot' || phase === 'done') && (
          <div style={{ fontFamily: 'var(--font-mono)' }}>
            {/* Header */}
            <div style={{
              fontSize: '24px', fontWeight: 700, letterSpacing: '12px',
              color: WHITE, textShadow: `0 0 10px ${WHITE}44`,
              marginBottom: '20px', textAlign: 'center',
            }}>
              ARCUS
            </div>

            {/* Boot lines */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                <div key={i} style={{
                  fontSize: '12px', letterSpacing: '1px',
                  color: line.color, opacity: 0.7,
                  textShadow: `0 0 4px ${line.color}33`,
                  animation: i === visibleLines - 1 ? 'none' : undefined,
                }}>
                  {line.text}
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div style={{
              marginTop: '16px', width: '100%', height: '2px',
              background: `${WHITE}15`,
            }}>
              <div style={{
                height: '100%',
                width: phase === 'done' ? '100%' : `${(visibleLines / BOOT_LINES.length) * 100}%`,
                background: TEAL,
                boxShadow: `0 0 6px ${TEAL}66`,
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
