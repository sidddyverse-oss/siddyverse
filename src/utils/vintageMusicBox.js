/**
 * ============================================================================
 * vintageMusicBox.js — 100% CSP-Safe ('self') Web Audio Celesta & Vinyl Synth
 * Zero external audio URLs, zero workers, zero blob/data fetches.
 * ============================================================================
 */

const NOTE_FREQ = {
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
}

export const VINYL_TRACKS = [
  {
    id: 'birthday-box',
    code: 'SIDE A · 01',
    title: 'Birthday Music Box',
    bpm: 86,
    // [noteOrNotes, beats]
    events: [
      [['C4'], 0.75],
      [['C4'], 0.25],
      [['F3', 'D4'], 1.0],
      [['C4'], 1.0],
      [['A3', 'F4'], 1.0],
      [['C3', 'E4'], 2.0],

      [['C4'], 0.75],
      [['C4'], 0.25],
      [['C3', 'D4'], 1.0],
      [['C4'], 1.0],
      [['Bb3', 'G4'], 1.0],
      [['F3', 'F4'], 2.0],

      [['C4'], 0.75],
      [['C4'], 0.25],
      [['F3', 'C5'], 1.0],
      [['A4'], 1.0],
      [['Bb3', 'F4'], 1.0],
      [['E4'], 1.0],
      [['D3', 'D4'], 1.75],

      [['Bb4'], 0.75],
      [['Bb4'], 0.25],
      [['F3', 'A4'], 1.0],
      [['F4'], 1.0],
      [['C3', 'G4'], 1.0],
      [['F3', 'A3', 'F4'], 2.5],
    ],
  },
  {
    id: 'meadow-waltz',
    code: 'SIDE A · 02',
    title: 'Meadow Golden Waltz',
    bpm: 82,
    events: [
      [['F3', 'A4'], 1.0],
      [['C4'], 1.0],
      [['E4'], 1.0],
      [['A4'], 1.0],
      [['G4'], 1.0],
      [['C4'], 1.0],

      [['D3', 'F4'], 1.0],
      [['A3'], 1.0],
      [['C4'], 1.0],
      [['F4'], 1.0],
      [['E4'], 1.0],
      [['A3'], 1.0],

      [['Bb2', 'D4'], 1.0],
      [['F3'], 1.0],
      [['A3'], 1.0],
      [['D4'], 1.0],
      [['C4'], 1.0],
      [['F3'], 1.0],

      [['C3', 'E4'], 1.0],
      [['G3'], 1.0],
      [['C4'], 1.0],
      [['G4'], 1.5],
      [['E4'], 1.5],
    ],
  },
  {
    id: 'coastal-twilight',
    code: 'SIDE B · 01',
    title: 'Coastal Twilight',
    bpm: 76,
    events: [
      [['C3', 'E4'], 1.5],
      [['G4'], 0.75],
      [['B4'], 0.75],
      [['C5'], 1.5],
      [['G4'], 1.5],

      [['A3', 'C4'], 1.5],
      [['E4'], 0.75],
      [['G4'], 0.75],
      [['B4'], 1.5],
      [['E4'], 1.5],

      [['F3', 'A4'], 1.5],
      [['C5'], 0.75],
      [['A4'], 0.75],
      [['G4'], 1.5],
      [['E4'], 1.5],

      [['G3', 'D4'], 1.5],
      [['G4'], 1.5],
      [['B4'], 1.5],
      [['D5'], 1.5],
    ],
  },
]

class VintageMusicBoxEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.noteBus = null
    this.crackleGain = null
    this.crackleNode = null
    this.isPlaying = false
    this.crackleEnabled = true
    this.trackIndex = 0
    this.stepIndex = 0
    this.stepTimer = null
    this.listeners = new Set()
  }

  subscribe(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  emit() {
    const snapshot = this.getState()
    this.listeners.forEach((fn) => fn(snapshot))
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      crackleEnabled: this.crackleEnabled,
      trackIndex: this.trackIndex,
      track: VINYL_TRACKS[this.trackIndex],
    }
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume()
      }
      return this.ctx
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null

    const ctx = new AudioCtx()
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0.24
    master.connect(ctx.destination)
    this.masterGain = master

    // Warm vintage tape low-pass + soft stereo echo
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 2350
    filter.Q.value = 0.7

    const delay = ctx.createDelay(1.0)
    delay.delayTime.value = 0.27
    const feedback = ctx.createGain()
    feedback.gain.value = 0.22
    const wet = ctx.createGain()
    wet.gain.value = 0.2

    filter.connect(master)
    filter.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(master)

    this.noteBus = filter
    return ctx
  }

  startCrackle() {
    const ctx = this.ensureContext()
    if (!ctx || this.crackleNode) return

    const sampleRate = ctx.sampleRate
    const length = sampleRate * 3
    const buffer = ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < length; i += 1) {
      const r = Math.random()
      if (r > 0.9988) {
        data[i] = (Math.random() * 2 - 1) * 0.55
      } else if (r > 0.992) {
        data[i] = (Math.random() * 2 - 1) * 0.08
      } else {
        data[i] = (Math.random() * 2 - 1) * 0.008
      }
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1250
    bp.Q.value = 0.9

    const gain = ctx.createGain()
    gain.gain.value = this.crackleEnabled ? 0.05 : 0

    source.connect(bp)
    bp.connect(gain)
    gain.connect(this.masterGain)
    source.start()

    this.crackleNode = source
    this.crackleGain = gain
  }

  stopCrackle() {
    if (this.crackleNode) {
      try {
        this.crackleNode.stop()
        this.crackleNode.disconnect()
      } catch {
        // Ignore already-stopped source
      }
      this.crackleNode = null
      this.crackleGain = null
    }
  }

  playTone(freq, durationSec = 1.4, velocity = 0.35, startOffset = 0) {
    const ctx = this.ensureContext()
    if (!ctx || !this.noteBus) return

    const now = ctx.currentTime + startOffset
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(velocity, now + 0.018)
    env.gain.exponentialRampToValueAtTime(0.0008, now + durationSec)
    env.connect(this.noteBus)

    // Warm fundamental sine
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq, now)
    osc1.connect(env)

    // Soft triangle body
    const bodyGain = ctx.createGain()
    bodyGain.gain.value = 0.22
    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 2, now)
    osc2.connect(bodyGain)
    bodyGain.connect(env)

    // Delicate music-box tine attack overtone
    const tineEnv = ctx.createGain()
    tineEnv.gain.setValueAtTime(0.08 * velocity, now)
    tineEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
    const osc3 = ctx.createOscillator()
    osc3.type = 'sine'
    osc3.frequency.setValueAtTime(freq * 3, now)
    osc3.connect(tineEnv)
    tineEnv.connect(this.noteBus)

    osc1.start(now)
    osc2.start(now)
    osc3.start(now)

    const stopAt = now + durationSec + 0.05
    osc1.stop(stopAt)
    osc2.stop(stopAt)
    osc3.stop(stopAt)
  }

  scheduleNextStep() {
    if (!this.isPlaying) return
    const track = VINYL_TRACKS[this.trackIndex]
    const [notes, beats] = track.events[this.stepIndex % track.events.length]
    const beatMs = (60 / track.bpm) * 1000
    const stepMs = beats * beatMs

    notes.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName]
      if (freq) {
        const isBass = freq < 245
        this.playTone(
          freq,
          isBass ? Math.max(1.8, (stepMs / 1000) * 1.45) : Math.max(1.25, (stepMs / 1000) * 1.25),
          isBass ? 0.22 : 0.34,
          idx * 0.018
        )
      }
    })

    this.stepIndex = (this.stepIndex + 1) % track.events.length
    this.stepTimer = window.setTimeout(() => this.scheduleNextStep(), stepMs)
  }

  play() {
    if (this.isPlaying) return
    const ctx = this.ensureContext()
    if (!ctx) return

    this.isPlaying = true
    this.startCrackle()
    window.clearTimeout(this.stepTimer)
    this.scheduleNextStep()
    this.emit()
  }

  pause() {
    if (!this.isPlaying) return
    this.isPlaying = false
    window.clearTimeout(this.stepTimer)
    this.stopCrackle()
    this.emit()
  }

  toggle() {
    if (this.isPlaying) this.pause()
    else this.play()
  }

  selectTrack(index) {
    const safeIndex = ((index % VINYL_TRACKS.length) + VINYL_TRACKS.length) % VINYL_TRACKS.length
    this.trackIndex = safeIndex
    this.stepIndex = 0
    if (this.isPlaying) {
      window.clearTimeout(this.stepTimer)
      this.scheduleNextStep()
    } else {
      this.play()
    }
    this.emit()
  }

  toggleCrackle() {
    this.crackleEnabled = !this.crackleEnabled
    if (this.crackleGain && this.ctx) {
      this.crackleGain.gain.setValueAtTime(this.crackleEnabled ? 0.05 : 0, this.ctx.currentTime)
    }
    this.emit()
  }

  playCelebrationChime() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const notes = ['F4', 'A4', 'C5', 'E5', 'F5']
    notes.forEach((n, idx) => {
      const freq = NOTE_FREQ[n]
      if (freq) this.playTone(freq, 1.5, 0.26, idx * 0.085)
    })
  }
}

export const musicBox = new VintageMusicBoxEngine()
