import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry, walk } from './geometry.js'
import { buildBoysHostel, boysSite, hostelSites } from '../src/boysHostel.js'
import { shelterMap } from '../src/weather.js'
import { createInteriors } from '../src/createInteriors.js'
const g = geometry()
for (const site of hostelSites) {
  test('Block ' + site.id + ' has an accessible sheltered entrance and solid wings', () => {
    const geo = geometry()
    buildBoysHostel(geo, site)
    const room = createInteriors(geometry()).buildings.find((b) => b.name === 'Hostel ' + site.id)
    const p = { x: room.door[0] + 3 * Math.sin(site.angle), y: 0, z: room.door[1] + 3 * Math.cos(site.angle) }
    const { covered } = shelterMap(geo.walls)
    assert.equal(covered(p), false)
    walk(geo.walls, p, 0, -1, 25, false, site.angle)
    assert.ok(Math.hypot(p.x - room.door[0], p.z - room.door[1]) < 0.6)
    walk(geo.walls, p, 0, -1, 18, false, site.angle)
    assert.equal(covered(p), true)
    walk(geo.walls, p, 0, -1, 105, false, site.angle)
    assert.ok(Math.hypot(p.x - room.door[0], p.z - room.door[1]) < 10)
    walk(geo.walls, p, 0, 1, 85, false, site.angle)
    assert.equal(covered(p), false)
  })
}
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
