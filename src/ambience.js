// One independent bus for environmental sounds. Never route voice or stage audio here.
export function campusAudio({ $, panel }, climate) {
  const key = 'vitverse.ambience'
  let volume = 0.42
  try {
    const saved = localStorage.getItem(key)
    if (saved !== null && Number.isFinite(+saved)) volume = Math.min(1, Math.max(0, +saved))
  } catch {}
  let ctx,
    master,
    birds,
    rain,
    wind,
    footfalls,
    step = 0,
    side = 0,
    last = 0
  function noise(seconds, make) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
    const samples = b.getChannelData(0)
    let low = 0,
      mid = 0
    for (let i = 0; i < samples.length; i++) {
      const white = Math.random() * 2 - 1
      low += 0.022 * (white - low)
      mid += 0.23 * (white - mid)
      samples[i] = make(i / ctx.sampleRate, low, mid, white)
    }
    return b
  }
  function loop(buffer) {
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(master)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(gain)
    source.start()
    return gain.gain
  }
  function start() {
    if (!volume || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = volume
      master.connect(ctx.destination)
      wind = loop(noise(6, (t, l) => l * (0.13 + 0.05 * Math.sin((t * Math.PI) / 3))))
      rain = loop(
        noise(4, (t, l, m, w) => l * 0.4 + m * 0.16 + w * 0.024 + (Math.random() < 0.0007 ? w * 0.2 : 0)),
      )
      footfalls = [0, 1, 2, 3].map((i) =>
        noise(0.23, (t, l, m) => {
          const hit = t - (0.057 + 0.005 * i)
          const sole = Math.exp(-t * 35) + 0.42 * (hit > 0 ? Math.exp(-hit * 25) : 0)
          return (
            Math.min(1, t * 430) * sole * (l * 1.7 + m * 0.39 + 0.28 * Math.sin(t * (600 + i * 45 - 800 * t)))
          )
        }),
      )
      fetch('birds.wav')
        .then((r) => r.arrayBuffer())
        .then((data) => ctx.decodeAudioData(data))
        .then((buffer) => {
          birds = loop(buffer)
        })
        .catch(() => {})
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, start, { passive: true })
  function adjust() {
    if (master) master.gain.setTargetAtTime(document.hidden ? 0 : volume, ctx.currentTime, 0.04)
  }
  document.addEventListener('visibilitychange', adjust)
  $('ambience').onclick = () => {
    panel(
      'Campus sounds',
      '<label for="ambientLevel">Birds, breeze, rain and footsteps</label><input type="range" min="0" max="100" id="ambientLevel" style="width:100%;margin:20px 0;accent-color:#bdfc60"><output id="levelText"></output><p>Voice and stage music have separate controls.</p>',
    )
    const level = $('ambientLevel')
    level.value = Math.round(volume * 100)
    const show = () => {
      $('levelText').textContent = volume ? level.value + '%' : 'Muted'
    }
    show()
    level.oninput = () => {
      volume = level.valueAsNumber / 100
      start()
      adjust()
      show()
      try {
        localStorage.setItem(key, String(volume))
      } catch {}
    }
  }
  return (action, inside, onStage, covered) => {
    if (!ctx || ctx.state !== 'running' || !volume || document.hidden) return
    const now = ctx.currentTime,
      dt = Math.min(0.12, now - last)
    last = now
    const outside = inside ? 0.055 : onStage ? 0.2 : 1
    const wet = climate.rain
    birds?.setTargetAtTime(outside * climate.day * (1 - wet * 0.78) * 0.58, now, 0.35)
    wind.setTargetAtTime(outside * (1 - 0.72 * climate.day), now, 0.32)
    rain.setTargetAtTime(wet * outside * (covered ? 0.27 : 0.53), now, 0.24)
    if (action !== 'walk' && action !== 'run') {
      step = 0
      return
    }
    step -= dt
    if (step > 0) return
    const running = action === 'run'
    step = running ? 0.209 : 0.338
    const foot = ctx.createBufferSource(),
      gain = ctx.createGain()
    foot.buffer = footfalls[side++ % 4]
    foot.playbackRate.value = 0.94 + Math.random() * 0.12 + (running ? 0.1 : 0)
    gain.gain.value = running ? 0.36 : 0.26
    foot.connect(gain).connect(master)
    foot.start()
  }
}
