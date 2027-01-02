// Walls use the local X/Z axes of each rotated building. Heights are absolute in game units.
import { avatarScale } from './appearance.js'
// Keep horizontal clearance for the wide hairstyles and swinging sleeves.
const RADIUS = 0.46
export const HEIGHT = 3.28 * avatarScale
const STEP = 0.38
const EPS = 0.00001
const GRACE = 0.12
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const damp = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt)

export function initialMotion() {
  return { knock: 0, vx: 0, vy: 0, vz: 0, grounded: true, walking: false, flying: false, grace: GRACE, queued: 0 }
}
export function queueJump(v) {
  if (!v.flying) v.queued = GRACE
}
export function toggleFlight(v) {
  v.flying = !v.flying
  v.vy = v.flying ? 9 : Math.min(0, v.vy)
  v.grounded = false
  v.grace = v.queued = 0
}
export function stickInput(x, z) {
  const r = Math.hypot(x, z)
  if (r <= 0.12) return { x: 0, z: 0, strength: 0 }
  return { x: x / r, z: z / r, strength: clamp((r - 0.12) / 0.88, 0, 1) }
}
export function turnToward(from, to, dt) {
  const diff = to - from
  return from + Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-17 * dt))
}
function overlaps(wall, x, z) {
  const [u, v, w, d, c, s] = wall
  return Math.abs((x - u) * c - (z - v) * s) < w + RADIUS && Math.abs((x - u) * s + (z - v) * c) < d + RADIUS
}
// Return the new foot height, or null if a wall or low ceiling blocks this step.
export function tryStep(x, z, p, v, walls, ceiling) {
  let y = p.y
  if (v.terrain && !v.inside) {
    const ground = v.terrain(x,z)
    if (ground > y + EPS) {
      if (ground-y > STEP || v.flying || !v.grounded) return null
      y = ground
    } else if (v.grounded && !v.flying && y-ground <= STEP && y > 0 && Math.abs(y-v.terrain(p.x,p.z)) < EPS) {
      y = ground
    }
  }
  for (const wall of walls) {
    if (!overlaps(wall, x, z)) continue
    const base = wall[6],
      top = wall[7]
    if (base >= p.y + HEIGHT - EPS) ceiling = Math.min(ceiling, base)
    else if (top > p.y + EPS) {
      if (!v.grounded || v.flying || v.vy > 0 || top - p.y > STEP) return null
      y = Math.max(y, top)
    }
  }
  return y + HEIGHT <= ceiling + EPS ? y : null
}
function vertical(p, v, walls, ceiling, axis, dt) {
  let floor = !v.inside && v.terrain ? v.terrain(p.x,p.z) : 0
  for (const wall of walls) {
    if (!overlaps(wall, p.x, p.z)) continue
    if (wall[7] <= p.y + EPS) floor = Math.max(floor, wall[7])
    if (wall[6] >= p.y + HEIGHT - EPS) ceiling = Math.min(ceiling, wall[6])
  }
  if (v.flying) {
    v.vy = damp(v.vy, axis * (v.inside ? 5 : 12), 8, dt)
    if (Math.abs(v.vy) < 0.005) v.vy = 0
  } else {
    if (v.queued > 0 && v.grace > 0) {
      v.vy = 8
      v.grace = v.queued = 0
    }
    v.queued = Math.max(0, v.queued - dt)
    v.vy = Math.max(-38, v.vy - 21 * dt)
  }
  p.y += v.vy * dt
  if (p.y > ceiling - HEIGHT) {
    p.y = ceiling - HEIGHT
    v.vy = 0
  }
  if (p.y <= floor) {
    p.y = floor
    v.vy = 0
  }
  v.grounded = !v.flying && p.y === floor
  v.grace = v.grounded ? GRACE : Math.max(0, v.grace - dt)
}
export function movePlayer(p, v, input, walls, ceiling, dt) {
  // Restrict the swept area before substepping, including maximum sprint displacement.
  const near = walls.filter(([u, b, w, d]) => Math.abs(p.x - u) < w + d + 3 && Math.abs(p.z - b) < w + d + 3)
  const speed = v.inside
    ? input.run
      ? 10
      : 5.8
    : v.ride === 'bike'
      ? input.run
        ? 30
        : 21
      : v.ride === 'scooter'
        ? input.run
          ? 36
          : 26
        : input.run
          ? 20
          : 9
  const s = Math.sin(v.yaw),
    c = Math.cos(v.yaw)
  const dx = (input.x * c + input.z * s) * speed
  const dz = (input.z * c - input.x * s) * speed
  const rate = v.ride ? (dx || dz ? 5 : 10) : dx || dz ? 12 : 19
  const n = Math.max(1, Math.ceil(dt * 90))
  const h = dt / n
  for (let i = 0; i < n; i++) {
    if (v.knock > 0) {
      v.knock -= h
      v.vx *= Math.exp(-2*h)
      v.vz *= Math.exp(-2*h)
    } else {
      v.vx = damp(v.vx, dx, rate, h)
      v.vz = damp(v.vz, dz, rate, h)
    }
    if (Math.abs(v.vx) < 0.01) v.vx = 0
    if (Math.abs(v.vz) < 0.01) v.vz = 0
    let x = p.x + v.vx * h,
      z = p.z + v.vz * h
    if (!v.inside) {
      x = clamp(x, -58, 806)
      z = clamp(z, -10, 640)
    }
    if (x !== p.x) {
      const y = tryStep(x, p.z, p, v, near, ceiling)
      if (y !== null) {
        p.x = x
        p.y = y
      }
    }
    if (z !== p.z) {
      const y = tryStep(p.x, z, p, v, near, ceiling)
      if (y !== null) {
        p.z = z
        p.y = y
      }
    }
    vertical(p, v, near, ceiling, input.vertical, h)
  }
  v.walking = Math.hypot(v.vx, v.vz) > 0.2
  return v.walking ? Math.atan2(-v.vx, -v.vz) : null
}

// Intersect the entire camera path with each padded oriented box in its local frame.
// This catches thin walls and the undersides of canopies even at a steep viewing angle.
export function cameraLimit(origin, dir, length, walls, ceiling, pad = 0.2, terrain) {
  let limit = length
  if (dir.y < 0) limit = Math.min(limit, (pad - origin.y) / dir.y)
  if (dir.y > 0) limit = Math.min(limit, (ceiling - pad - origin.y) / dir.y)
  for (const [u, v, w, d, c, s, base, top] of walls) {
    const x = origin.x - u,
      z = origin.z - v
    if (Math.abs(x) > w + d + length + pad || Math.abs(z) > w + d + length + pad) continue
    let near = 0,
      far = limit
    function slab(start, delta, min, max) {
      if (Math.abs(delta) < EPS) return start >= min && start <= max
      const a = (min - start) / delta,
        b = (max - start) / delta
      near = Math.max(near, Math.min(a, b))
      far = Math.min(far, Math.max(a, b))
      return near <= far
    }
    if (
      slab(origin.y, dir.y, base - pad, top + pad) &&
      slab(x * c - z * s, dir.x * c - dir.z * s, -w - pad, w + pad) &&
      slab(x * s + z * c, dir.x * s + dir.z * c, -d - pad, d + pad)
    )
      limit = near
  }
  if (terrain) {
    for (let d=.25;d<=limit;d+=.25) {
      if (terrain(origin.x+dir.x*d,origin.z+dir.z*d) > origin.y+dir.y*d-pad) {
        limit = d-.25
        break
      }
    }
  }
  return Math.max(0, limit)
}
export function easeCamera(current, zoom, limit, dt, ahead = limit) {
  // Start pulling in before a corner crosses the sight line. Only the current
  // obstruction is a hard bound, so prediction alone never jumps the camera.
  const goal = Math.min(zoom, Math.max(0, Math.min(limit, ahead) - 0.45))
  if (current === null) return goal
  return Math.min(limit, damp(current, goal, goal < current ? 18 : 6, dt))
}
