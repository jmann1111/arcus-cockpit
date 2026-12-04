import { useState, useRef, useCallback, useEffect, useContext } from 'react'
import { FlightDeckScale, useLock, useHandles, undoListeners, pushUndo, isWidgetState } from '../state/layout'

// Instrument angles in the demo’s reference layout, measured in degrees.
const startingAngles = {
  peaklevel: [8, -10, 1], machines: [4, -12, 1], fleet: [4, -10, 2],
  sysflow: [6, 10, -2], hitlist: [7, 10, -2], projects: [4, 12, -1],
  redpanel: [14, -4, 2], syslevels: [10, 5, -2],
}

export default function Widget({
  children, id, defaultX = 0, defaultY = 0, defaultW = 200, defaultH = 150, label = '', color = '#D4B844',
}) {
  const deckScale = useContext(FlightDeckScale)
  const key = `arcus-widget-${id}`
  const [saved] = useState(() => {
    try {
      const state = JSON.parse(localStorage.getItem(key))
      return isWidgetState(state) ? state : null
    } catch {
      return null
    }
  })

  const [pos, setPos] = useState(saved ? { x: saved.x, y: saved.y } : { x: defaultX, y: defaultY })
  const [scale, setScale] = useState(saved?.scale || (id === 'targeting' ? 1.35 : 1))
  const [rot, setRot] = useState(() => {
    const [x, y, z] = startingAngles[id] || [0, 0, 0]
    return saved?.rot || { x, y, z }
  })
  const [minimized, setMinimized] = useState(saved?.minimized || false)
  const [dragging, setDragging] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [rotating, setRotating] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 })
  const [locked] = useLock()
  const [handles] = useHandles()
  const dragStart = useRef({}); const resizeStart = useRef({}); const rotateStart = useRef({}); const spinStart = useRef({})

  useEffect(() => {
    const l = (k, s) => { if (k === key) { setPos({ x: s.x, y: s.y }); setScale(s.scale); setRot(s.rot || { x: 0, y: 0, z: 0 }); setMinimized(s.minimized || false) } }
    undoListeners.add(l); return () => undoListeners.delete(l)
  }, [key])
  useEffect(() => { if (id) localStorage.setItem(key, JSON.stringify({ x: pos.x, y: pos.y, scale, rot, minimized })) }, [pos, scale, rot, minimized, key, id])

  const pushCurrent = useCallback(() => pushUndo(key, { x: pos.x, y: pos.y, scale, rot, minimized }), [key, pos, scale, rot, minimized])
  const showHandles = !locked && handles

  // Move
  const onDragStart = useCallback((e) => {
    if (locked || e.target.dataset?.handle) return
    e.preventDefault(); pushCurrent()
    const cx = e.touches ? e.touches[0].clientX : e.clientX
    const cy = e.touches ? e.touches[0].clientY : e.clientY
    dragStart.current = { mx: cx, my: cy, x: pos.x, y: pos.y }; setDragging(true)
  }, [pos, locked, pushCurrent])

  useEffect(() => {
    if (!dragging) return
    const m = (e) => { const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY; setPos({ x: dragStart.current.x + (cx - dragStart.current.mx) / deckScale, y: dragStart.current.y + (cy - dragStart.current.my) / deckScale }) }
    const u = () => setDragging(false)
    window.addEventListener('mousemove', m); window.addEventListener('mouseup', u); window.addEventListener('touchmove', m); window.addEventListener('touchend', u)
    return () => { window.removeEventListener('mousemove', m); window.removeEventListener('mouseup', u); window.removeEventListener('touchmove', m); window.removeEventListener('touchend', u) }
  }, [dragging, deckScale])

  // Resize
  const onResizeStart = useCallback((e) => {
    if (locked) return; e.preventDefault(); e.stopPropagation(); pushCurrent()
    resizeStart.current = { mx: e.touches ? e.touches[0].clientX : e.clientX, scale }; setResizing(true)
  }, [scale, locked, pushCurrent])

  useEffect(() => {
    if (!resizing) return
    const m = (e) => { const cx = e.touches ? e.touches[0].clientX : e.clientX; setScale(Math.max(0.3, Math.min(5, resizeStart.current.scale + (cx - resizeStart.current.mx) / (200 * deckScale)))) }
    const u = () => setResizing(false)
    window.addEventListener('mousemove', m); window.addEventListener('mouseup', u); window.addEventListener('touchmove', m); window.addEventListener('touchend', u)
    return () => { window.removeEventListener('mousemove', m); window.removeEventListener('mouseup', u); window.removeEventListener('touchmove', m); window.removeEventListener('touchend', u) }
  }, [resizing, deckScale])

  // Tilt (X/Y)
  const onRotateStart = useCallback((e) => {
    if (locked) return; e.preventDefault(); e.stopPropagation(); pushCurrent()
    const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY
    rotateStart.current = { mx: cx, my: cy, rx: rot.x, ry: rot.y }; setRotating(true)
  }, [rot, locked, pushCurrent])

  useEffect(() => {
    if (!rotating) return
    const m = (e) => { const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY; setRot(p => ({ ...p, x: rotateStart.current.rx - (cy - rotateStart.current.my) * 0.15, y: rotateStart.current.ry + (cx - rotateStart.current.mx) * 0.15 })) }
    const u = () => setRotating(false)
    window.addEventListener('mousemove', m); window.addEventListener('mouseup', u); window.addEventListener('touchmove', m); window.addEventListener('touchend', u)
    return () => { window.removeEventListener('mousemove', m); window.removeEventListener('mouseup', u); window.removeEventListener('touchmove', m); window.removeEventListener('touchend', u) }
  }, [rotating])

  // Spin (Z)
  const onSpinStart = useCallback((e) => {
    if (locked) return; e.preventDefault(); e.stopPropagation(); pushCurrent()
    spinStart.current = { mx: e.touches ? e.touches[0].clientX : e.clientX, rz: rot.z || 0 }; setSpinning(true)
  }, [rot, locked, pushCurrent])

  useEffect(() => {
    if (!spinning) return
    const m = (e) => { const cx = e.touches ? e.touches[0].clientX : e.clientX; setRot(p => ({ ...p, z: spinStart.current.rz + (cx - spinStart.current.mx) * 0.15 })) }
    const u = () => setSpinning(false)
    window.addEventListener('mousemove', m); window.addEventListener('mouseup', u); window.addEventListener('touchmove', m); window.addEventListener('touchend', u)
    return () => { window.removeEventListener('mousemove', m); window.removeEventListener('mouseup', u); window.removeEventListener('touchmove', m); window.removeEventListener('touchend', u) }
  }, [spinning])

  // Context menu
  const onContextMenu = useCallback((e) => { if (locked) return; e.preventDefault(); setMenuPos({ x: e.clientX, y: e.clientY }); setShowMenu(true) }, [locked])
  useEffect(() => { if (!showMenu) return; const c = () => setShowMenu(false); window.addEventListener('click', c); return () => window.removeEventListener('click', c) }, [showMenu])

  const resetRotation = useCallback(() => { pushCurrent(); setRot({ x: 0, y: 0, z: 0 }); setShowMenu(false) }, [pushCurrent])
  const resetScale = useCallback(() => { pushCurrent(); setScale(1); setShowMenu(false) }, [pushCurrent])
  const resetAll = useCallback(() => { pushCurrent(); setPos({ x: defaultX, y: defaultY }); setScale(1); setRot({ x: 0, y: 0, z: 0 }); setShowMenu(false) }, [pushCurrent, defaultX, defaultY])

  const hasRot = rot.x !== 0 || rot.y !== 0 || (rot.z && rot.z !== 0)
  // Apply Z first (spin), then Y (left/right tilt), then X (forward/back tilt)
  // This way tilt always works relative to the current spin orientation
  const tx = hasRot ? `perspective(600px) rotateZ(${rot.z || 0}deg) rotateY(${rot.y}deg) rotateX(${rot.x}deg)` : undefined

  // Scaled dimensions for handle positioning
  const renderedScale = scale * deckScale
  const sw = defaultW * renderedScale
  const sh = (defaultH - (label ? 20 : 0)) * renderedScale

  return (
    <>
      <div ref={useRef(null)} onMouseDown={onDragStart} onTouchStart={onDragStart}
        onContextMenu={onContextMenu}
        onDoubleClick={locked ? undefined : () => { pushCurrent(); setMinimized(!minimized) }}
        style={{ position: 'absolute', left: pos.x * deckScale, top: pos.y * deckScale, cursor: locked ? 'default' : (dragging ? 'grabbing' : 'grab'), userSelect: 'none', zIndex: dragging || resizing || rotating || spinning ? 100 : 1, transform: tx }}>
        {label && <div style={{ fontFamily: 'var(--font-mono)', fontSize: `${Math.max(7, 9 * scale)}px`, letterSpacing: '3px', textTransform: 'uppercase', color, opacity: 0.35, marginBottom: minimized ? 0 : `${4 * scale}px`, lineHeight: '14px', whiteSpace: 'nowrap' }}>{label}</div>}
        {!minimized && (
          <div style={{ position: 'relative', width: sw, height: sh }}>
            <div style={{ width: defaultW, height: defaultH - (label ? 20 : 0), transform: `scale(${renderedScale})`, transformOrigin: 'top left' }}>{children}</div>
            {showHandles && (
              <>
                {/* SPIN: top-left corner */}
                <div data-handle="true" onMouseDown={onSpinStart} onTouchStart={onSpinStart}
                  style={{ position: 'absolute', left: -10, top: -10, width: 20, height: 20, cursor: 'ew-resize', opacity: 0.5, zIndex: 50 }}>
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="5" stroke={color} strokeWidth="1.5" fill="none" strokeDasharray="3 2" />
                    <path d="M14 6 L16 4 M14 6 L12 4" stroke={color} strokeWidth="1" />
                  </svg>
                </div>
                {/* TILT: top-right corner */}
                <div data-handle="true" onMouseDown={onRotateStart} onTouchStart={onRotateStart}
                  style={{ position: 'absolute', right: -10, top: -10, width: 20, height: 20, cursor: 'crosshair', opacity: 0.5, zIndex: 50 }}>
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="5" stroke={color} strokeWidth="1.5" fill="none" />
                    <path d="M10 5 L10 2 M15 10 L18 10" stroke={color} strokeWidth="1" />
                  </svg>
                </div>
                {/* RESIZE: center-bottom */}
                <div data-handle="true" onMouseDown={onResizeStart} onTouchStart={onResizeStart}
                  style={{ position: 'absolute', left: '50%', bottom: -12, marginLeft: -10, width: 20, height: 20, cursor: 'ew-resize', opacity: 0.4, zIndex: 50 }}>
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <line x1="4" y1="10" x2="16" y2="10" stroke={color} strokeWidth="1.5" />
                    <path d="M6 7 L3 10 L6 13 M14 7 L17 10 L14 13" stroke={color} strokeWidth="1" fill="none" />
                  </svg>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {showMenu && (
        <div onClick={(e) => e.stopPropagation()} style={{
          position: 'fixed', left: menuPos.x, top: menuPos.y, zIndex: 9000,
          background: '#1a1a1a', border: '1px solid #333', borderRadius: '4px',
          padding: '8px 0', minWidth: '200px',
          fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#aaa',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        }}>
          {/* Rotation inputs */}
          <RotInput label="ROTATE X" value={rot.x} onChange={(v) => { pushCurrent(); setRot(p => ({ ...p, x: v })) }} />
          <RotInput label="ROTATE Y" value={rot.y} onChange={(v) => { pushCurrent(); setRot(p => ({ ...p, y: v })) }} />
          <RotInput label="ROTATE Z" value={rot.z || 0} onChange={(v) => { pushCurrent(); setRot(p => ({ ...p, z: v })) }} />
          <RotInput label="SCALE" value={Math.round(scale * 100) / 100} onChange={(v) => { pushCurrent(); setScale(Math.max(0.1, v)) }} step={0.1} />
          <div style={{ height: '1px', background: '#333', margin: '6px 0' }} />
          <MenuItem onClick={resetRotation}>RESET ROTATION</MenuItem>
          <MenuItem onClick={resetScale}>RESET SCALE</MenuItem>
          <div style={{ height: '1px', background: '#333', margin: '4px 0' }} />
          <MenuItem onClick={resetAll} color="#8B2020">RESET ALL</MenuItem>
          <div style={{ height: '1px', background: '#333', margin: '4px 0' }} />
          <MenuItem onClick={() => setShowMenu(false)}>CLOSE</MenuItem>
        </div>
      )}
    </>
  )
}

function RotInput({ label, value, onChange, step = 1 }) {
  const [local, setLocal] = useState(String(Math.round(value * 10) / 10))

  useEffect(() => {
    setLocal(String(Math.round(value * 10) / 10))
  }, [value])

  const commit = () => {
    const num = parseFloat(local)
    if (!isNaN(num)) onChange(num)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '4px 14px', gap: '8px' }}>
      <span style={{ fontSize: '9px', letterSpacing: '2px', color: '#777', width: '70px', flexShrink: 0 }}>{label}</span>
      <input
        type="number"
        value={local}
        step={step}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit() }}
        style={{
          width: '65px', background: '#111', border: '1px solid #333', borderRadius: '2px',
          color: '#ddd', fontFamily: 'var(--font-mono)', fontSize: '11px', padding: '3px 6px',
          outline: 'none', textAlign: 'right',
        }}
        onFocus={(e) => e.target.style.borderColor = '#666'}
        onBlurCapture={(e) => e.target.style.borderColor = '#333'}
      />
      <span style={{ fontSize: '8px', color: '#555' }}>{label === 'SCALE' ? 'x' : 'deg'}</span>
    </div>
  )
}

function MenuItem({ children, onClick, color = '#aaa' }) {
  return (
    <div onClick={onClick} style={{ padding: '6px 14px', cursor: 'pointer', letterSpacing: '1px', color }}
      onMouseEnter={(e) => e.target.style.background = '#2a2a2a'}
      onMouseLeave={(e) => e.target.style.background = 'transparent'}>
      {children}
    </div>
  )
}
