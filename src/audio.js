// Web Audio is only constructed inside the Sound button's activation handler.
export class Soundtrack {
  volume = 0.58
  enabled = false
  index = 0
  samples = {}
  loops = {}
  lastCue = -1

  setup() {
    const ctx = (this.ctx = new AudioContext())
    this.master = new GainNode(ctx, { gain: 0 })
    this.master
      .connect(new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 5 }))
      .connect(ctx.destination)
    const noise = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate))
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    const wind = new AudioBufferSourceNode(ctx, { buffer: noise, loop: true })
    this.breeze = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 340, Q: 0.83 })
    const gust = new OscillatorNode(ctx, { frequency: 0.12 })
    gust.connect(new GainNode(ctx, { gain: 85 })).connect(this.breeze.frequency)
    wind
      .connect(this.breeze)
      .connect(new GainNode(ctx, { gain: 0.12 }))
      .connect(this.master)
    wind.start()
    gust.start()
    for (const key of ['score', 'sea', 'blade', 'thunder']) {
      fetch('/audio/' + key + '.mp3')
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((buffer) => {
          if (ctx.state === 'closed') return
          this.samples[key] = buffer
          if (key !== 'score' && key !== 'sea') return
          const track = new AudioBufferSourceNode(ctx, { buffer, loop: true })
          const level = (this.loops[key] = new GainNode(ctx, { gain: 0 }))
          track.connect(level).connect(this.master)
          track.start()
          this.mix()
        })
        .catch(() => {
          if (ctx.state !== 'closed') console.warn('Could not load ' + key)
        })
    }
  }
  mix() {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, t, 0.055)
    this.loops.sea?.gain.setTargetAtTime([0.72, 1, 0.18, 0, 0.1, 0.5][this.index], t, 0.55)
    this.loops.score?.gain.setTargetAtTime([0.74, 0.95, 1, 0.78, 0.65, 1][this.index], t, 0.4)
    this.breeze.frequency.setTargetAtTime([280, 450, 1050, 660, 215, 350][this.index], t, 0.6)
  }
  setVolume(value) {
    this.volume = value
    this.mix()
  }
  toggle(on) {
    if (on && !this.ctx) this.setup()
    if (!this.ctx) return
    this.enabled = on
    clearTimeout(this.suspend)
    if (on) this.ctx.resume()
    else this.suspend = setTimeout(() => this.ctx.suspend(), 320)
    this.mix()
  }
  sample(key, gain, delay = 0) {
    if (!this.samples[key]) return
    const node = new AudioBufferSourceNode(this.ctx, { buffer: this.samples[key] })
    node.connect(new GainNode(this.ctx, { gain })).connect(this.master)
    node.start(this.ctx.currentTime + delay)
  }
  sweep(startHz, endHz, duration, gain, noise = false, peak = 0.05, delay = 0) {
    const c = this.ctx,
      t = c.currentTime + delay
    let node, input, pitch
    if (noise) {
      node = new AudioBufferSourceNode(c, { buffer: this.noise })
      input = new BiquadFilterNode(c, { type: 'bandpass', Q: 1.9 })
      node.connect(input)
      pitch = input.frequency
    } else {
      node = input = new OscillatorNode(c)
      pitch = node.frequency
    }
    pitch.setValueAtTime(startHz, t)
    pitch.exponentialRampToValueAtTime(endHz, t + duration)
    const envelope = new GainNode(c, { gain: 0.0001 })
    envelope.gain.setValueAtTime(0.0001, t)
    envelope.gain.exponentialRampToValueAtTime(gain, t + duration * peak)
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    input.connect(envelope).connect(this.master)
    node.start(t)
    node.stop(t + duration)
  }
  transition() {
    if (!this.enabled) return
    this.sweep(180, 3200, 0.78, 0.6, true, 0.55)
    this.sweep(2200, 120, 1.03, 0.32, true, 0.36, 0.15)
  }
  // The film's wind-up and contact sounds are independent of the chapter
  // stingers. Replaying an action doesn't restart the music or ambience.
  gather(index) {
    if (!this.enabled) return
    const end = [0, 1700, 2400, 3100, 4700, 1900][index]
    this.sweep(145, end, 0.61, 0.36, true, 0.82)
    this.sweep(54, 108, 0.56, 0.13, false, 0.73)
  }
  strike(index) {
    if (!this.enabled) return
    this.sweep(index === 5 ? 175 : 123, 32, 1.18, 0.47, false, 0.024)
    if (index === 1) {
      this.sweep(340, 95, 1.41, 0.62, true, 0.07)
      this.sweep(4800, 360, 1.62, 0.34, true, 0.16, 0.04)
    } else if (index === 2) {
      for (const delay of [0, 0.31, 0.65]) {
        this.sweep(155, 49, 0.45, 0.41, false, 0.03, delay)
        this.sweep(1600, 110, 0.22, 0.55, true, 0.04, delay)
      }
    } else if (index === 3) {
      this.sweep(2300, 140, 0.7, 0.57, true)
      this.sweep(180, 1650, 0.92, 0.45, true, 0.33, 0.17)
    } else if (index === 4) {
      this.sample('blade', 0.72)
      this.sweep(4400, 72, 0.66, 0.61, true, 0.08)
    } else {
      this.sweep(480, 85, 1.68, 0.65, true, 0.05)
      this.sweep(2500, 8000, 1.7, 0.2, true, 0.12)
    }
  }
  reveal(index, blade = false) {
    this.index = index
    if (!this.enabled) return
    this.mix()
    if (this.ctx.currentTime - this.lastCue < 0.29) return
    this.lastCue = this.ctx.currentTime
    this.sweep(index === 5 ? 175 : 122, 32, 1.85, 0.56, false, 0.018)
    this.sweep(410, 50, 1.35, 0.71, true)
    if (index === 1 || index === 2) this.sample('thunder', index === 1 ? 0.8 : 1)
    if (index === 2 || index === 5) {
      this.sweep(70, 40, 0.54, 0.45, false, 0.045, 0.31)
      this.sweep(115, 38, 0.85, 0.6, false, 0.02, 0.65)
      this.sweep(800, 4900, 1.5, 0.28, true, 0.25)
    }
    if (index === 3) {
      this.sweep(260, 1850, 1.4, 0.5, true, 0.35)
      this.sweep(660, 110, 1.9, 0.11, false, 0.16)
    }
    if (index === 4 || blade) this.sample('blade', 0.95)
  }
  hide(hidden) {
    if (!this.enabled) return
    if (hidden) this.ctx.suspend()
    else this.ctx.resume()
  }
  dispose() {
    clearTimeout(this.suspend)
    this.ctx?.close()
  }
}
