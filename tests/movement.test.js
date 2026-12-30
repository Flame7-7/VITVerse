import test from 'node:test'
import assert from 'node:assert/strict'
import {
  cameraLimit,
  HEIGHT,
  easeCamera,
  initialMotion,
  movePlayer,
  queueJump,
  stickInput,
  toggleFlight,
  turnToward,
} from '../src/physics.js'

const idle = { x: 0, z: 0, vertical: 0 }
function player({ x = 0, y = 0, z = 0, walls = [], ceiling = 72 } = {}) {
  const p = { x, y, z }
  const v = { ...initialMotion(), yaw: 0 }
  function frames(n, input = {}, dt = 1 / 60) {
    for (let i = 0; i < n; i++) movePlayer(p, v, { ...idle, ...input }, walls, ceiling, dt)
  }
  return { v, p, frames }
}
test('smooth acceleration, braking and shortest turn across the angle boundary', () => {
  const { v, frames } = player()
  frames(1, { x: 1 })
  assert.ok(v.vx > 0 && v.vx < 3)
  frames(42, { x: 1 })
  assert.ok(v.vx > 8.99 && v.vx <= 9)
  frames(1)
  assert.ok(v.vx > 0 && v.vx < 8)
  frames(30)
  assert.equal(v.vx, 0)
  assert.ok(!v.walking)
  const facing = turnToward(3.1, -3.1, 0.016)
  assert.ok(facing > 3.1 && facing < Math.PI)
})
test('sprint distance stays consistent at different frame rates, with no wall tunneling', () => {
  const slow = player(),
    fast = player()
  slow.frames(20, { x: 1, run: true }, 1 / 20)
  fast.frames(120, { x: 1, run: true }, 1 / 120)
  assert.ok(Math.abs(slow.p.x - fast.p.x) < 0.06)
  const thin = player({ walls: [[2, 0, 0.01, 3, 1, 0, 0, 6]] })
  thin.frames(20, { x: 1, run: true }, 0.055)
  assert.ok(thin.p.x <= 1.53 && thin.p.x > 1.3)
  const edge = player({ x: 805 })
  edge.frames(20, { x: 1, run: true })
  assert.equal(edge.p.x, 806)
})
test('jump works shortly after leaving a ledge, expires, and cannot double jump', () => {
  const leave = () => {
    const a = player({ x: 1.45, y: 3, walls: [[0, 0, 1, 3, 1, 0, 0, 3]] })
    a.frames(1, { x: 1 })
    assert.equal(a.v.grounded, false)
    return a
  }
  const early = leave()
  early.frames(4)
  queueJump(early.v)
  early.frames(1)
  assert.ok(early.v.vy > 7)
  early.frames(6)
  queueJump(early.v)
  early.frames(1)
  assert.ok(early.v.vy < 6)
  const late = leave()
  late.frames(9)
  queueJump(late.v)
  late.frames(1)
  assert.ok(late.v.vy < 0)
})
test('jump input is buffered once on landing', () => {
  const { v, p, frames } = player({ y: 0.15 })
  Object.assign(v, { grounded: false, grace: 0, vy: -3 })
  queueJump(v)
  frames(6)
  assert.ok(v.vy > 6 && p.y > 0)
  frames(90)
  assert.ok(v.grounded && p.y === 0)
})
test('flight hovers, clears buildings, lands on a roof and respects indoor ceilings', () => {
  const { v, p, frames } = player({ walls: [[6, 0, 3, 5, 1, 0, 0, 5]] })
  toggleFlight(v)
  frames(40, { vertical: 1 })
  const start = p.y
  frames(42, { x: 1 })
  assert.ok(p.x > 4 && p.x < 8 && p.y > start)
  frames(30)
  const y = p.y
  frames(10)
  assert.ok(Math.abs(y - p.y) < 0.001)
  toggleFlight(v)
  frames(90)
  assert.equal(p.y, 5)
  assert.ok(v.grounded)
  const room = player({ ceiling: 5.75 })
  room.v.inside = true
  toggleFlight(room.v)
  room.frames(90, { vertical: 1 })
  assert.equal(room.p.y, 5.75 - HEIGHT)
  room.frames(90, { vertical: -1 })
  assert.equal(room.p.y, 0)
  const canopy = player({ walls: [[0, 0, 4, 4, 1, 0, 4, 4.5]] })
  toggleFlight(canopy.v)
  canopy.frames(60, { vertical: 1 })
  assert.equal(canopy.p.y, 4 - HEIGHT)
})
test('players climb successive theatre steps and cannot step through a low roof', () => {
  const steps = Array.from({ length: 6 }, (_, i) => [0, 7 + i, 14, 0.55, 1, 0, 0, i * 0.34 + 0.23])
  const a = player({ z: 5, walls: steps })
  a.frames(47, { z: 1 })
  assert.ok(Math.abs(a.p.y - 1.93) < 1e-6)
  const low = player({ z: 5, walls: [...steps, [0, 7, 14, 0.55, 1, 0, HEIGHT + 0.1, 4]] })
  low.frames(30, { z: 1 })
  assert.ok(low.p.z < 6.01 && low.p.y === 0)
})
test('camera shortens against a rotated wall, floor and overhang, then eases back out', () => {
  const o = { x: 0, y: 2.5, z: 0 },
    d = { x: 0, y: 0, z: 1 }
  const a = Math.SQRT1_2
  const limit = cameraLimit(o, d, 10, [[0, 5, 4, 0.3, a, a, 0, 6]], 72)
  assert.ok(Math.abs(limit - (5 - 0.5 / a)) < 1e-6)
  assert.equal(cameraLimit(o, d, 10, [[0, 5, 4, 0.3, a, a, 3, 6]], 72), 10)
  assert.equal(cameraLimit(o, { ...d, y: -1, z: 0 }, 10, [], 72), 2.3)
  assert.equal(cameraLimit(o, { ...d, y: 1, z: 0 }, 10, [[0, 0, 3, 3, 1, 0, 5.2, 5.6]], 72), 2.5)
  const approaching = easeCamera(10, 10, 17, 1 / 60, limit)
  assert.ok(approaching > limit && approaching < 10)
  const close = easeCamera(10, 10, limit, 1 / 60)
  assert.ok(close <= limit)
  const back = easeCamera(close, 10, 17, 1 / 60)
  assert.ok(back > close && back < close + 1)
})
test('joystick ignores drift, scales partial input and clamps diagonal displacement', () => {
  assert.equal(stickInput(0.07, -0.05).strength, 0)
  assert.ok(Math.abs(stickInput(0, -0.56).strength - 0.5) < 1e-6)
  const full = stickInput(2, -2)
  assert.equal(full.strength, 1)
  assert.ok(Math.abs(Math.hypot(full.x, full.z) - 1) < 1e-6)
})
