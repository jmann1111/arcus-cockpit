import { useRef, useEffect } from 'react'

/*
  Spectrum analyzer / dot-matrix bar display.
  Animated columns of lit segments on black.
  Props:
    bands: number of frequency bands
    width/height: canvas dimensions
    color: glow color
    label: text label below
*/

export default function SpectrumAnalyzer({
  bands = 24,
  width = 400,
  height = 120,
  color = '#00D4FF',
  label = '',
  speed = 1,
  getAudioData = null,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const levelsRef = useRef(null)
  const targetsRef = useRef(null)
  const peaksRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const labelH = label ? 20 : 0
    const totalH = height + labelH

    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(totalH * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = totalH + 'px'
    ctx.scale(dpr, dpr)

    const rows = Math.floor(height / 6)
    const colW = Math.floor(width / bands)
    const segW = colW - 2
    const segH = 3

    // Initialize levels
    if (!levelsRef.current || levelsRef.current.length !== bands) {
      levelsRef.current = new Array(bands).fill(0)
      targetsRef.current = new Array(bands).fill(0)
      peaksRef.current = new Array(bands).fill(0)
    }

    let lastTargetChange = 0

    function draw(now) {
      // Get live audio data if available, otherwise use random
      const audioData = getAudioData ? getAudioData() : null

      if (audioData) {
        // Map frequency bins to our band count
        const binSize = Math.floor(audioData.length / bands)
        for (let i = 0; i < bands; i++) {
          let sum = 0
          for (let j = 0; j < binSize; j++) {
            sum += audioData[i * binSize + j]
          }
          targetsRef.current[i] = (sum / binSize / 255) * rows
        }
      } else if (now - lastTargetChange > 120 / speed) {
        lastTargetChange = now
        for (let i = 0; i < bands; i++) {
          const freqFactor = 1 - (i / bands) * 0.5
          const randomness = 0.3 + Math.random() * 0.7
          targetsRef.current[i] = randomness * freqFactor * rows
        }
      }

      // Smooth toward targets
      for (let i = 0; i < bands; i++) {
        const diff = targetsRef.current[i] - levelsRef.current[i]
        levelsRef.current[i] += diff * 0.15

        // Peak hold with decay
        if (levelsRef.current[i] > peaksRef.current[i]) {
          peaksRef.current[i] = levelsRef.current[i]
        } else {
          peaksRef.current[i] -= 0.15
        }
      }

      ctx.clearRect(0, 0, width, totalH)

      for (let i = 0; i < bands; i++) {
        const x = i * colW + 1
        const level = Math.floor(levelsRef.current[i])
        const peak = Math.floor(peaksRef.current[i])

        for (let j = 0; j < rows; j++) {
          const y = height - (j + 1) * (segH + 2)
          const lit = j < level

          ctx.globalAlpha = lit ? 0.9 : 0.04
          ctx.fillStyle = color
          ctx.fillRect(x, y, segW, segH)

          if (lit) {
            ctx.shadowColor = color
            ctx.shadowBlur = 3
            ctx.fillRect(x, y, segW, segH)
            ctx.shadowBlur = 0
          }
        }

        // Peak indicator
        if (peak > 0 && peak < rows) {
          const peakY = height - (peak + 1) * (segH + 2)
          ctx.globalAlpha = 0.8
          ctx.fillStyle = color
          ctx.shadowColor = color
          ctx.shadowBlur = 4
          ctx.fillRect(x, peakY, segW, segH)
          ctx.shadowBlur = 0
        }
      }

      ctx.globalAlpha = 1

      // Label
      if (label) {
        ctx.font = "10px 'Space Mono', monospace"
        ctx.fillStyle = color
        ctx.globalAlpha = 0.35
        ctx.fillText(label, 0, height + 16)
        ctx.globalAlpha = 1
      }

      // Frequency markers
      ctx.globalAlpha = 0.2
      ctx.font = "8px 'Space Mono', monospace"
      ctx.fillStyle = color
      const markers = ['63', '125', '250', '500', '1k', '2k', '4k', '8k', '16k']
      const markerStep = bands / markers.length
      for (let m = 0; m < markers.length; m++) {
        const mx = Math.floor(m * markerStep) * colW
        ctx.fillText(markers[m], mx, height + 16)
        // Tick mark
        ctx.fillRect(mx, height + 2, 1, 3)
      }
      ctx.globalAlpha = 1

      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(rafRef.current)
  }, [bands, width, height, color, label, speed, getAudioData])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}
