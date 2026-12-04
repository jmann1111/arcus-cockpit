/*
  AudioEngine -- singleton that captures system audio or mic
  and provides frequency + waveform data for the spectrum and oscilloscope.
  Also does simple BPM detection via onset energy tracking.
*/

let instance = null

export default class AudioEngine {
  constructor() {
    if (instance) return instance
    instance = this

    this.audioCtx = null
    this.analyser = null
    this.analyserWaveform = null
    this.source = null
    this.stream = null
    this.active = false

    // BPM detection state
    this.energyHistory = []
    this.beatTimes = []
    this.lastBeatTime = 0
    this.bpm = 0

    // Pre-allocate buffers
    this.freqData = null
    this.waveData = null
  }

  static getInstance() {
    if (!instance) instance = new AudioEngine()
    return instance
  }

  async startCapture() {
    if (this.active) return true

    try {
      // Try system audio first (screen share with audio)
      // Falls back to mic if user cancels
      try {
        this.stream = await navigator.mediaDevices.getDisplayMedia({
          video: { width: 1, height: 1 }, // minimal video (required)
          audio: true,
        })
        // Stop the video track immediately, we only want audio
        this.stream.getVideoTracks().forEach(t => t.stop())
      } catch {
        // Fallback to mic
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }

      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      this.source = this.audioCtx.createMediaStreamSource(this.stream)

      // Frequency analyser (for spectrum)
      this.analyser = this.audioCtx.createAnalyser()
      this.analyser.fftSize = 256
      this.analyser.smoothingTimeConstant = 0.75

      // Waveform analyser (for oscilloscope)
      this.analyserWaveform = this.audioCtx.createAnalyser()
      this.analyserWaveform.fftSize = 2048
      this.analyserWaveform.smoothingTimeConstant = 0.5

      this.source.connect(this.analyser)
      this.source.connect(this.analyserWaveform)

      this.freqData = new Uint8Array(this.analyser.frequencyBinCount)
      this.waveData = new Uint8Array(this.analyserWaveform.frequencyBinCount)

      this.active = true
      this._detectBPMLoop()
      return true
    } catch (err) {
      console.warn('Audio capture failed:', err)
      return false
    }
  }

  stopCapture() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop())
      this.stream = null
    }
    if (this.audioCtx) {
      this.audioCtx.close()
      this.audioCtx = null
    }
    this.active = false
    this.analyser = null
    this.analyserWaveform = null
    this.source = null
    instance = null
  }

  getFrequencyData() {
    if (!this.active || !this.analyser) return null
    this.analyser.getByteFrequencyData(this.freqData)
    return this.freqData
  }

  getWaveformData() {
    if (!this.active || !this.analyserWaveform) return null
    this.analyserWaveform.getByteTimeDomainData(this.waveData)
    return this.waveData
  }

  getBPM() {
    return this.bpm
  }

  getLastBeatTime() {
    return this.lastBeatTime
  }

  _detectBPMLoop() {
    if (!this.active) return

    const freqData = this.getFrequencyData()
    if (freqData) {
      // Sum energy in low frequencies (bass = beats)
      let energy = 0
      for (let i = 0; i < 8; i++) {
        energy += freqData[i]
      }
      energy /= 8

      this.energyHistory.push(energy)
      if (this.energyHistory.length > 60) this.energyHistory.shift()

      // Average energy
      const avg = this.energyHistory.reduce((a, b) => a + b, 0) / this.energyHistory.length

      // Beat = energy spike above 1.4x average
      const now = performance.now()
      if (energy > avg * 1.4 && energy > 80 && now - this.lastBeatTime > 200) {
        this.lastBeatTime = now
        this.beatTimes.push(now)
        if (this.beatTimes.length > 12) this.beatTimes.shift()

        // Calculate BPM from beat intervals
        if (this.beatTimes.length > 3) {
          let totalInterval = 0
          for (let i = 1; i < this.beatTimes.length; i++) {
            totalInterval += this.beatTimes[i] - this.beatTimes[i - 1]
          }
          const avgInterval = totalInterval / (this.beatTimes.length - 1)
          this.bpm = Math.round(60000 / avgInterval)
        }
      }
    }

    requestAnimationFrame(() => this._detectBPMLoop())
  }
}
