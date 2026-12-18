// A generated ambient soundscape: filtered brown noise (the "water") plus a
// low drone. The filter closes as you go deeper, so the sound gets darker.
// No audio files are needed.

let ctx, noiseFilter, master, drone, droneGain, pingTimer

function brownNoiseBuffer(ac) {
  const len = ac.sampleRate * 4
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

function ping() {
  // An occasional soft, distant sonar-like tone.
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = 520 + Math.random() * 260
  g.gain.setValueAtTime(0, ctx.currentTime)
  g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.05)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5)
  o.connect(g).connect(master)
  o.start()
  o.stop(ctx.currentTime + 3.6)
  pingTimer = setTimeout(ping, 7000 + Math.random() * 9000)
}

export function startAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const src = ctx.createBufferSource()
    src.buffer = brownNoiseBuffer(ctx)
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
  ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.5)
  clearTimeout(pingTimer)
  pingTimer = setTimeout(ping, 3000)
}

export function stopAudio() {
  if (!ctx) return
  clearTimeout(pingTimer)
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
}

export function setAudioDepth(d) {
  if (!ctx) return
  const t = Math.min(1, Math.log10(1 + d) / 4)
  noiseFilter.frequency.setTargetAtTime(1400 * (1 - t) + 140 * t, ctx.currentTime, 0.3)
  droneGain.gain.setTargetAtTime(0.25 * t, ctx.currentTime, 0.5)
  drone.frequency.setTargetAtTime(55 - 14 * t, ctx.currentTime, 0.5)
}
