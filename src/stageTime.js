export const loopLength = 32
export const wrap = (t) => ((t % loopLength) + loopLength) % loopLength
export const difference = (a, b) => wrap(a - b + 16) - 16
const routines = [
  [9, 10, 11, 7, 9, 5, 10, 11],
  [1, 2, 6, 7, 3, 5, 8, 4],
]
export const groupMove = (seconds, song = 1) => routines[song][Math.floor(wrap(seconds) / 4)]
// Use the least delayed of recent round trips to estimate the host's monotonic clock.
export function hostClock() {
  let samples = [],
    pending = null
  return {
    reset() {
      samples = []
      pending = null
    },
    ping(now) {
      pending = now
      return { ping: now }
    },
    reply(echo, server, now) {
      if (pending === null || echo !== pending || now - echo > 2500 || now < echo) return
      pending = null
      samples.push({ rtt: now - echo, offset: server - (echo + now) / 2 })
      if (samples.length > 8) samples.shift()
    },
    age(stamp, now) {
      if (!samples.length || stamp === undefined) return 0
      const best = samples.reduce((a, b) => (a.rtt <= b.rtt ? a : b))
      return Math.min(0.75, Math.max(0, (now + best.offset - stamp) / 1000))
    },
  }
}
export function timeline(now) {
  let at = now(),
    position = 0,
    playing = true,
    track = 0,
    initialized = false
  function time() {
    return wrap(position + (playing ? (now() - at) / 1000 : 0))
  }
  function set(song, seconds, run) {
    track = song
    position = wrap(seconds)
    playing = run
    at = now()
    initialized = true
  }
  return {
    time,
    set,
    sync(state, delay) {
      const target = wrap(state.time + (state.playing ? delay : 0))
      const drift = difference(target, time())
      const hard =
        !initialized ||
        track !== state.sound ||
        playing !== state.playing ||
        !state.playing ||
        Math.abs(drift) > 0.24
      set(state.sound, hard ? target : time() + drift * 0.14, state.playing)
    },
    get playing() {
      return playing
    },
    get track() {
      return track
    },
  }
}
