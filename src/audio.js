/**
 * FestiveAudio — barcha musiqa va tovushlar Web Audio API orqali jonli yaratiladi.
 * Tashqi audio fayllar kerak emas. Musiqa tugmasi butun ovozni boshqaradi.
 */

const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12)

// 4 bar, 32 sakkizlik nota — iliq qo‘ng‘iroqcha ohangi (D major: I–vi–IV–V)
const MELODY = [
  78, 81, 86, 81, 78, 76, 74, 76,
  78, 83, 86, 83, 81, 78, 76, 78,
  79, 83, 86, 83, 81, 79, 78, 79,
  76, 81, 85, 81, 79, 76, 74, 76,
]

// Har bir bar uchun bass + akkord notalari
const CHORDS = [
  [50, 62, 66, 69],
  [47, 59, 62, 66],
  [43, 55, 59, 62],
  [45, 57, 61, 64],
]

const STEP_DURATION = 0.28
const LOOP_STEPS = MELODY.length

export class FestiveAudio {
  constructor() {
    this.ctx = null
    this.master = null
    this.noiseBuffer = null
    this.enabled = false
    this.timer = null
    this.nextNoteTime = 0
    this.step = 0
    this.volume = 0.24

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return
      if (document.hidden) {
        this.ctx.suspend().catch(() => {})
      } else if (this.enabled) {
        this.ctx
          .resume()
          .then(() => {
            this.nextNoteTime = this.ctx.currentTime + 0.12
          })
          .catch(() => {})
      }
    })
  }

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) throw new Error('Web Audio API qo‘llab-quvvatlanmaydi')

    this.ctx = new AudioCtx()

    const compressor = this.ctx.createDynamicsCompressor()
    compressor.threshold.value = -18
    compressor.knee.value = 18
    compressor.ratio.value = 4
    compressor.attack.value = 0.004
    compressor.release.value = 0.22

    this.master = this.ctx.createGain()
    this.master.gain.value = 0
    this.master.connect(compressor)
    compressor.connect(this.ctx.destination)

    // Yumshoq shakar (shaker) uchun oq shovqin
    const length = Math.floor(this.ctx.sampleRate * 0.12)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length)
    }
    this.noiseBuffer = buffer
  }

  async enable() {
    try {
      this.init()
      if (this.ctx.state === 'suspended') await this.ctx.resume()
      this.enabled = true
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now)
      this.master.gain.exponentialRampToValueAtTime(this.volume, now + 0.45)
      this.startMusic()
      return true
    } catch (error) {
      console.warn('Audio ishga tushmadi:', error)
      this.enabled = false
      return false
    }
  }

  disable() {
    this.enabled = false
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now)
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
    }
  }

  startMusic() {
    if (!this.ctx || !this.enabled || this.timer) return
    this.nextNoteTime = this.ctx.currentTime + 0.1
    this.step = 0
    this.timer = window.setInterval(() => this.scheduler(), 80)
    this.scheduler()
  }

  scheduler() {
    if (!this.ctx || !this.enabled) return
    while (this.nextNoteTime < this.ctx.currentTime + 0.32) {
      this.scheduleStep(this.step, this.nextNoteTime)
      this.nextNoteTime += STEP_DURATION
      this.step = (this.step + 1) % LOOP_STEPS
    }
  }

  scheduleStep(step, time) {
    const note = MELODY[step]
    const pan = Math.sin(step * 0.72) * 0.32

    this.playBell(midiToFreq(note), time, 0.105, 0.9, pan)

    if (step % 4 === 2) {
      this.playBell(midiToFreq(note - 12), time, 0.032, 0.75, -pan)
    }

    if (step % 8 === 0) {
      const bar = Math.floor(step / 8) % CHORDS.length
      const chord = CHORDS[bar]
      this.playBass(midiToFreq(chord[0]), time, 2.15, 0.075)
      for (let i = 1; i < chord.length; i += 1) {
        this.playPad(midiToFreq(chord[i]), time, 2.15, 0.026)
      }
    }

    if (step % 2 === 1) {
      this.playShaker(time, 0.011)
    }

    if (step % 8 === 4) {
      this.playBell(midiToFreq(note + 12), time + 0.14, 0.028, 0.55, pan * 0.6)
    }
  }

  playBell(freq, time, gainValue, duration, pan = 0) {
    if (!this.ctx || !this.master) return
    const ctx = this.ctx

    const out = ctx.createGain()
    out.gain.value = 1

    let destination = this.master
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner()
      panner.pan.value = pan
      panner.connect(this.master)
      destination = panner
    }
    out.connect(destination)

    const partials = [
      { ratio: 1, gain: 1, decay: duration },
      { ratio: 2.01, gain: 0.24, decay: duration * 0.55 },
      { ratio: 3.02, gain: 0.08, decay: duration * 0.32 },
    ]

    partials.forEach((partial) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq * partial.ratio

      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, time)
      env.gain.linearRampToValueAtTime(gainValue * partial.gain, time + 0.008)
      env.gain.exponentialRampToValueAtTime(0.0001, time + partial.decay)

      osc.connect(env)
      env.connect(out)
      osc.start(time)
      osc.stop(time + partial.decay + 0.06)
    })
  }

  playPad(freq, time, duration, gainValue) {
    if (!this.ctx || !this.master) return
    const ctx = this.ctx

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1150
    filter.Q.value = 0.4

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(gainValue, time + 0.45)
    env.gain.setValueAtTime(gainValue, time + duration * 0.62)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    filter.connect(env)
    env.connect(this.master)

    const detunes = [-5, 6]
    detunes.forEach((detune, index) => {
      const osc = ctx.createOscillator()
      osc.type = index === 0 ? 'triangle' : 'sine'
      osc.frequency.value = freq
      osc.detune.value = detune
      osc.connect(filter)
      osc.start(time)
      osc.stop(time + duration + 0.08)
    })
  }

  playBass(freq, time, duration, gainValue) {
    if (!this.ctx || !this.master) return
    const ctx = this.ctx

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 360
    filter.Q.value = 0.5

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(gainValue, time + 0.03)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.value = freq * 2
    const sub = ctx.createGain()
    sub.gain.value = 0.16

    osc.connect(filter)
    osc2.connect(sub)
    sub.connect(filter)
    filter.connect(env)
    env.connect(this.master)

    osc.start(time)
    osc2.start(time)
    osc.stop(time + duration + 0.06)
    osc2.stop(time + duration + 0.06)
  }

  playShaker(time, gainValue) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return
    const ctx = this.ctx

    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 6200

    const env = ctx.createGain()
    env.gain.setValueAtTime(gainValue, time)
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.07)

    source.connect(filter)
    filter.connect(env)
    env.connect(this.master)
    source.start(time)
    source.stop(time + 0.1)
  }

  playTone(freq, time, duration, gainValue, type = 'triangle') {
    if (!this.ctx || !this.master) return
    const ctx = this.ctx

    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freq, time)
    osc.frequency.exponentialRampToValueAtTime(Math.max(freq * 0.82, 40), time + duration)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 900

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(gainValue, time + 0.015)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)

    osc.connect(filter)
    filter.connect(env)
    env.connect(this.master)
    osc.start(time)
    osc.stop(time + duration + 0.05)
  }

  correct() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime + 0.02
    const notes = [86, 90, 93, 98]
    notes.forEach((note, index) => {
      this.playBell(midiToFreq(note), now + index * 0.075, 0.115, 0.65, (index - 1.5) * 0.16)
    })
    this.playPad(midiToFreq(74), now, 0.9, 0.03)
    this.playPad(midiToFreq(78), now, 0.9, 0.025)
    this.playPad(midiToFreq(81), now, 0.9, 0.025)
  }

  wrong() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime + 0.02
    this.playTone(midiToFreq(45), now, 0.24, 0.075, 'triangle')
    this.playTone(midiToFreq(42), now + 0.15, 0.32, 0.07, 'triangle')
  }

  win() {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime + 0.05
    const fanfare = [74, 78, 81, 86, 81, 86, 90, 98]
    fanfare.forEach((note, index) => {
      this.playBell(midiToFreq(note), now + index * 0.115, 0.12, 1.15, (index % 2 === 0 ? -1 : 1) * 0.2)
    })

    const chord = [62, 66, 69, 74]
    chord.forEach((note) => this.playPad(midiToFreq(note), now, 3.2, 0.032))
    this.playBass(midiToFreq(50), now, 2.8, 0.085)

    const sparkles = [98, 102, 105, 110]
    sparkles.forEach((note, index) => {
      this.playBell(midiToFreq(note), now + 1.05 + index * 0.14, 0.055, 0.8, (index - 1.5) * 0.25)
    })
  }
}
