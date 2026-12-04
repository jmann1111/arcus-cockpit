import { useRef, useEffect } from 'react'

/*
  7-segment LED display with SLANTED segments.
  Italic/slanted like real VFD/LED displays.
  Each digit leans right ~8 degrees.
*/

// Segment definitions: which segments are lit
// 0=top, 1=top-right, 2=bot-right, 3=bottom, 4=bot-left, 5=top-left, 6=middle
const SEGS = {
  '0': [1,1,1,1,1,1,0], '1': [0,1,1,0,0,0,0], '2': [1,1,0,1,1,0,1],
  '3': [1,1,1,1,0,0,1], '4': [0,1,1,0,0,1,1], '5': [1,0,1,1,0,1,1],
  '6': [1,0,1,1,1,1,1], '7': [1,1,1,0,0,0,0], '8': [1,1,1,1,1,1,1],
  '9': [1,1,1,1,0,1,1], ' ': [0,0,0,0,0,0,0], '-': [0,0,0,0,0,0,1],
  'A': [1,1,1,0,1,1,1], 'B': [0,0,1,1,1,1,1], 'C': [1,0,0,1,1,1,0],
  'D': [0,1,1,1,1,0,1], 'E': [1,0,0,1,1,1,1], 'F': [1,0,0,0,1,1,1],
  'G': [1,0,1,1,1,1,0], 'H': [0,1,1,0,1,1,1], 'I': [0,0,0,0,1,1,0],
  'J': [0,1,1,1,0,0,0], 'K': [0,1,1,0,1,1,1], 'L': [0,0,0,1,1,1,0],
  'M': [1,1,1,0,1,1,0], 'N': [1,1,1,0,1,1,0], 'O': [1,1,1,1,1,1,0],
  'P': [1,1,0,0,1,1,1], 'Q': [1,1,1,0,0,1,1], 'R': [1,1,1,0,1,1,1],
  'S': [1,0,1,1,0,1,1], 'T': [1,0,0,0,1,1,1], 'U': [0,1,1,1,1,1,0],
  'V': [0,1,1,1,1,1,0], 'W': [0,1,1,1,1,1,0], 'X': [0,1,1,0,1,1,1],
  'Y': [0,1,1,1,0,1,1], 'Z': [1,1,0,1,1,0,1],
}

export default function SegmentDisplay({
  value = '0000',
  color = '#E8A930',
  size = 48,
  dimOpacity = 0.06,
  label = '',
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const skew = 0.14 // slant factor (radians ~8 degrees)
    const digitW = size * 0.55
    const digitH = size
    const segThick = Math.max(2, size * 0.09)
    const gap = size * 0.1
    const colonW = size * 0.2
    const dotW = size * 0.15

    // Measure total width
    let totalW = size * 0.15 // extra for skew overhang
    for (const ch of value) {
      if (ch === ':') totalW += colonW + gap
      else if (ch === '.') totalW += dotW
      else totalW += digitW + gap
    }

    const labelH = label ? size * 0.32 : 0
    const totalH = digitH + labelH + 4

    canvas.width = Math.ceil(totalW * dpr)
    canvas.height = Math.ceil(totalH * dpr)
    canvas.style.width = Math.ceil(totalW) + 'px'
    canvas.style.height = Math.ceil(totalH) + 'px'
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, totalW, totalH)

    // Apply skew transform for slanted digits
    ctx.save()
    ctx.transform(1, 0, -skew, 1, size * 0.12, 0)

    let x = 0
    for (const ch of value) {
      if (ch === ':') {
        const r = Math.max(1.5, size * 0.035)
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 4
        ctx.beginPath()
        ctx.arc(x + colonW / 2, digitH * 0.3, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(x + colonW / 2, digitH * 0.7, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        x += colonW + gap
      } else if (ch === '.') {
        const r = Math.max(1.5, size * 0.035)
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 4
        ctx.beginPath()
        ctx.arc(x + dotW / 2, digitH - r * 2, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        x += dotW
      } else {
        drawDigit(ctx, x, 0, digitW, digitH, segThick, ch.toUpperCase(), color, dimOpacity)
        x += digitW + gap
      }
    }

    ctx.restore()

    // Label below (not skewed)
    if (label) {
      ctx.font = `${Math.round(size * 0.2)}px 'Space Mono', monospace`
      ctx.fillStyle = color
      ctx.globalAlpha = 0.35
      ctx.fillText(label, 2, digitH + labelH)
      ctx.globalAlpha = 1
    }
  }, [value, color, size, dimOpacity, label])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}

function drawDigit(ctx, x, y, w, h, t, ch, color, dimOp) {
  const segs = SEGS[ch] || SEGS[' ']
  const pad = t * 0.5
  const halfH = h / 2

  // Helper to draw one segment
  function seg(sx, sy, sw, sh, lit) {
    ctx.globalAlpha = lit ? 1 : dimOp
    ctx.fillStyle = color
    if (lit) {
      ctx.shadowColor = color
      ctx.shadowBlur = 5
    }
    ctx.fillRect(sx, sy, sw, sh)
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  }

  // Horizontal segments
  seg(x + pad + t, y, w - 2 * pad - 2 * t, t, segs[0])           // top
  seg(x + pad + t, y + halfH - t / 2, w - 2 * pad - 2 * t, t, segs[6]) // middle
  seg(x + pad + t, y + h - t, w - 2 * pad - 2 * t, t, segs[3])   // bottom

  // Vertical segments
  seg(x + w - pad - t, y + pad + t, t, halfH - pad - t - t / 2, segs[1])  // top-right
  seg(x + w - pad - t, y + halfH + t / 2 + pad, t, halfH - pad - t - t / 2, segs[2])  // bot-right
  seg(x + pad, y + halfH + t / 2 + pad, t, halfH - pad - t - t / 2, segs[4])  // bot-left
  seg(x + pad, y + pad + t, t, halfH - pad - t - t / 2, segs[5])  // top-left
}
