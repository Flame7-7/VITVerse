// Use the local arrival clock so peers don't need synchronized system clocks.
export function trackPose(history, state, at) {
  const last = history.at(-1)
  if (last) {
    const a = last.state.pos,
      b = state.pos
    // Never animate a teleport across the campus or between interior scenes.
    if (at - last.at > 600 || Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 18) history.length = 0
  }
  history.push({ state, at })
  if (history.length > 8) history.shift()
}

export function readPose(history, at, out) {
  if (!history.length) return
  while (history.length > 1 && history[1].at <= at) history.shift()
  const a = history[0],
    b = history[1] || a
  const t = a === b ? 0 : Math.max(0, Math.min(1, (at - a.at) / Math.max(1, b.at - a.at)))
  const start = a.state.pos,
    end = b.state.pos
  for (let i = 0; i < 3; i++) out[i] = start[i] + (end[i] - start[i]) * t
  const angle = end[3] - start[3]
  out[3] = start[3] + Math.atan2(Math.sin(angle), Math.cos(angle)) * t
  return t < 0.5 ? a.state : b.state
}
