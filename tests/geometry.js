import { initialMotion, movePlayer } from '../src/physics.js'

// Collect the real solids without creating WebGL resources in Node.
export function geometry() {
  const walls = []
  let ox = 0,
    oz = 0,
    angle = 0
  const point = (x, z) => [
    ox + x * Math.cos(angle) + z * Math.sin(angle),
    oz + z * Math.cos(angle) - x * Math.sin(angle),
  ]
  function frame(x, z, a, draw) {
    const saved = [ox, oz, angle]
    ;[ox, oz] = point(x, z)
    angle += a
    draw()
    ;[ox, oz, angle] = saved
  }
  function solid(x, z, w, d, top = 6, base = 0) {
    walls.push([...point(x, z), w / 2, d / 2, Math.cos(angle), Math.sin(angle), base, top])
  }
  const noop = () => {}
  return {
    walls,
    at: (x, z, a, draw) => frame(x * 0.7, z * 0.7, a, draw),
    frame,
    solid,
    box: noop,
    post: noop,
    ground: noop,
    hedge: noop,
    tiledFloor: noop,
    tree: noop,
    sign: noop,
    table: noop,
    registerTable: noop,
    flushGeometry: noop,
    scale: 0.7,
    leaf: {},
    canopy: {},
    random: () => 0.5,
  }
}

export function walk(walls, p, x, z, frames, inside = true, yaw = 0) {
  const v = { ...initialMotion(), yaw, inside }
  for (let i = 0; i < frames; i++)
    movePlayer(p, v, { x, z, run: false, vertical: 0 }, walls, inside ? 5.75 : 72, 1 / 60)
}
