import { useState, useEffect, useCallback, useRef } from 'react'
import AudioEngine from '../audio/AudioEngine'

export default function useAudio() {
  const [active, setActive] = useState(false)
  const [bpm, setBpm] = useState(0)
  const engineRef = useRef(null)

  const start = useCallback(async () => {
    const engine = AudioEngine.getInstance()
    engineRef.current = engine
    const ok = await engine.startCapture()
    setActive(ok)
    return ok
  }, [])

  const stop = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.stopCapture()
      engineRef.current = null
    }
    setActive(false)
  }, [])

  // Poll BPM
  useEffect(() => {
    if (!active) return
    const interval = setInterval(() => {
      const engine = AudioEngine.getInstance()
      setBpm(engine.getBPM())
    }, 500)
    return () => clearInterval(interval)
  }, [active])

  const getFrequencyData = useCallback(() => {
    return engineRef.current?.getFrequencyData() || null
  }, [])

  const getWaveformData = useCallback(() => {
    return engineRef.current?.getWaveformData() || null
  }, [])

  const getLastBeatTime = useCallback(() => {
    return engineRef.current?.getLastBeatTime() || 0
  }, [])

  return { active, bpm, start, stop, getFrequencyData, getWaveformData, getLastBeatTime }
}
