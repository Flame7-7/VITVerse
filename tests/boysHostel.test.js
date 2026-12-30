import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry, walk } from './geometry.js'
import { buildBoysHostel, boysSite } from '../src/boysHostel.js'
import { createInteriors } from '../src/createInteriors.js'
const g = geometry()
buildBoysHostel(g)
const b = createInteriors(geometry()).buildings.find((b) => b.name === 'Hostel 5')
function point(x, z) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a)
  return {
    x: b.door[0] + c * x + s * (z - boysSite.door),
    z: b.door[1] - s * x + c * (z - boysSite.door),
    y: 0,
  }
}
test('Block 5 arcade and courtyard connect to the interior door in both directions', () => {
  const p = point(0, 8)
  walk(g.walls, p, 0, -1, 165, false, b.a)
  assert.ok(Math.hypot(p.x - b.door[0], p.z - b.door[1]) < 0.5)
  walk(g.walls, p, 0, 1, 165, false, b.a)
  const start = point(0, 8)
  assert.ok(Math.hypot(p.x - start.x, p.z - start.z) < 0.5)
})
test('Block 5 walls and pillars prevent walking through the wings', () => {
  for (const x of [-8, 5, 8]) {
    const p = point(x, 8)
    walk(g.walls, p, 0, -1, 130, false, b.a)
    const entry = point(x, 0)
    assert.ok(Math.hypot(p.x - entry.x, p.z - entry.z) < 5)
  }
})
