import { createStore } from './store'

// A generated ambient soundscape: filtered brown noise (the "water") and a low
// drone, both darkening with depth, plus events tied to depth: whale song in
// the twilight zone, sonar pings, and creaks of pressure in the trenches.
// No audio files are needed.

export const soundStore = createStore(false)

let ctx, master, noiseFilter, drone, droneGain, echo, noiseBuf
let pingTimer
let lastWhale = -1e9
let lastCreak = 0

function brownNoiseBuffer(ac, seconds = 4) {
  const len = ac.sampleRate * seconds
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = last * 3.5
  }
  return buf
}

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // A feedback delay gives events a cavernous echo.
  echo = ctx.createDelay(2)
  echo.delayTime.value = 0.42
  const fb = ctx.createGain()
  fb.gain.value = 0.42
  const echoFilter = ctx.createBiquadFilter()
  echoFilter.type = 'lowpass'
  echoFilter.frequency.value = 900
  echo.connect(echoFilter).connect(fb).connect(echo)
  echoFilter.connect(master)

  noiseBuf = brownNoiseBuffer(ctx)
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  src.loop = true
  noiseFilter = ctx.createBiquadFilter()
  noiseFilter.type = 'lowpass'
  noiseFilter.frequency.value = 1400
  const noiseGain = ctx.createGain()
  noiseGain.gain.value = 0.55
  src.connect(noiseFilter).connect(noiseGain).connect(master)
  src.start()

  drone = ctx.createOscillator()
  drone.type = 'sine'
  drone.frequency.value = 55
  droneGain = ctx.createGain()
  droneGain.gain.value = 0
  drone.connect(droneGain).connect(master)
  drone.start()
}

function out(node) {
  node.connect(master)
  node.connect(echo)
}

function ping() {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = 520 + Math.random() * 260
  g.gain.setValueAtTime(0, ctx.currentTime)
  g.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.05)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5)
  o.connect(g)
  out(g)
  o.start()
  o.stop(ctx.currentTime + 3.6)
  pingTimer = setTimeout(ping, 9000 + Math.random() * 9000)
}

// A rising and falling moan with vibrato, loosely like humpback song.
export function whaleCall() {
  if (!ctx || !soundStore.get()) return
  const now = ctx.currentTime
  const o = ctx.createOscillator()
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  const f = ctx.createBiquadFilter()
  const g = ctx.createGain()
  o.type = 'triangle'
  const base = 150 + Math.random() * 60
  o.frequency.setValueAtTime(base, now)
  o.frequency.exponentialRampToValueAtTime(base * 2.6, now + 1.4)
  o.frequency.exponentialRampToValueAtTime(base * 1.5, now + 3.2)
  o.frequency.exponentialRampToValueAtTime(base * 0.9, now + 4.2)
  lfo.frequency.value = 5.5
  lfoGain.gain.value = 9
  lfo.connect(lfoGain).connect(o.frequency)
  f.type = 'lowpass'
  f.frequency.value = 800
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(0.09, now + 0.6)
  g.gain.setValueAtTime(0.09, now + 3.2)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4)
  o.connect(f).connect(g)
  out(g)
  o.start(now)
  lfo.start(now)
  o.stop(now + 4.5)
  lfo.stop(now + 4.5)
}

// A short, resonant groan: the sound of something under enormous pressure.
function creak() {
  if (!ctx) return
  const now = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 22
  bp.frequency.setValueAtTime(110 + Math.random() * 80, now)
  bp.frequency.linearRampToValueAtTime(220 + Math.random() * 140, now + 0.9)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(0.9, now + 0.15)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1)
  src.connect(bp).connect(g)
  out(g)
  src.start(now, Math.random() * 2, 1.2)
}

export function startAudio() {
  if (!ctx) build()
  ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.5)
  clearTimeout(pingTimer)
  pingTimer = setTimeout(ping, 3000)
  soundStore.set(true)
}

export function stopAudio() {
  soundStore.set(false)
  if (!ctx) return
  clearTimeout(pingTimer)
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
}

export const toggleAudio = () => (soundStore.get() ? stopAudio() : startAudio())

export function setAudioDepth(d) {
  if (!ctx || !soundStore.get()) return
  const t = Math.min(1, Math.log10(1 + d) / 4)
  noiseFilter.frequency.setTargetAtTime(1400 * (1 - t) + 140 * t, ctx.currentTime, 0.3)
  droneGain.gain.setTargetAtTime(0.25 * t, ctx.currentTime, 0.5)
  drone.frequency.setTargetAtTime(55 - 14 * t, ctx.currentTime, 0.5)

  const now = performance.now()
  if (d > 250 && d < 1000 && now - lastWhale > 22000) {
    lastWhale = now
    whaleCall()
  }
  if (d > 6000 && now - lastCreak > 5000 + Math.random() * 7000) {
    lastCreak = now
    creak()
  }
}
