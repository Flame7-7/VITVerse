import test from 'node:test'
import assert from 'node:assert/strict'
import { createInteriors } from '../src/createInteriors.js'
import { buildGirlsHostel, g1Site } from '../src/girlsHostel.js'
import { geometry, walk } from './geometry.js'

const g = geometry()
buildGirlsHostel(g)
const building = createInteriors(g)
const g1 = building.buildings.find((b) => b.name === 'Hostel G1')
building.constructFloor(g1)
const { angle } = g1Site
function outside(x, z) {
  return {
    x: g1.door[0] + x * Math.cos(angle) + (z - 5) * Math.sin(angle),
    y: 0,
    z: g1.door[1] - x * Math.sin(angle) + (z - 5) * Math.cos(angle),
  }
}
const distance = (p, other) => Math.hypot(p.x - other.x, p.z - other.z)
test('G1 gate lines up with the front steps and the registered exit', () => {
  const p = outside(0, 29 * g.scale)
  walk(g.walls, p, 0, -1, 110, false, angle)
  assert.ok(distance(p, outside(0, 5)) < 0.8)
  walk(g.walls, p, 0, -1, 40, false, angle)
  assert.ok(distance(p, outside(0, 0)) < 0.62)
  assert.equal(p.y, 0.54)
  walk(g.walls, p, 0, 1, 140, false, angle)
  assert.ok(distance(p, outside(0, 20)) < 1)
  assert.equal(p.y, 0)
})
test('G1 boundary and gate leaves block the player away from the opening', () => {
  for (const x of [-16, -3.5, 3.5, 16]) {
    const p = outside(x, 19)
    walk(g.walls, p, 0, -1, 70, false, angle)
    assert.ok(distance(p, outside(x, 14.6)) < 0.18)
  }
})
for (const [index, room] of g1.rooms.entries()) {
  test('G1 lobby connects both ways to ' + room, () => {
    const side = index % 2 ? 1 : -1
    const p = { x: g1.x + side * 4, y: 0, z: g1.z + (index < 2 ? -8.5 : 8.5) }
    walk(g1.walls, p, side, 0, 108)
    assert.ok(side * (p.x - g1.x) > 13.25, 'blocked entering ' + room)
    walk(g1.walls, p, -side, 0, 108)
    assert.ok(side * (p.x - g1.x) < 4.4, 'blocked returning from ' + room)
    assert.equal(p.y, 0)
  })
}
test('G1 stair landing is reachable and lift doors are solid', () => {
  const p = { x: g1.x + 6.3, y: 0, z: g1.z - 10 }
  walk(g1.walls, p, 0, -1, 77)
  assert.ok(p.y > 2.4 && p.y < 2.5)
  walk(g1.walls, p, 0, 1, 80)
  assert.equal(p.y, 0)
  const q = { x: g1.x, y: 0, z: g1.z + 11 }
  walk(g1.walls, q, 0, -1, 310)
  assert.ok(q.z - g1.z >= -15.3 && q.z - g1.z < -15)
})
test('G1 has its own layout and the other hostels keep theirs', () => {
  assert.deepEqual(g1.rooms, ['single', 'games', 'reading', 'triple'])
  for (const b of building.buildings.filter((b) => b.kind === 'court'))
    assert.deepEqual(b.rooms, ['sleep', 'living', 'reading', 'sleep'])
})

test('each hostel has a reachable lift and four open upstairs bedrooms', () => {
  const hostels = building.buildings.filter(b => b.name.startsWith('Hostel '))
  assert.equal(hostels.length, 10)
  for (const b of hostels) {
    if (!b.built) building.constructFloor(b)
    const p = { x: b.x, y: 0, z: b.z + 11 }
    walk(b.walls, p, 0, -1, 295)
    assert.ok(p.z < b.z - 14, b.name)
    const floor = b.upper
    assert.equal(floor.lower, b)
    building.constructFloor(floor)
    for (const [index, kind] of floor.rooms.entries()) {
      const side = index % 2 ? 1 : -1
      const q = { x: floor.x, y: 0, z: floor.z + (index < 2 ? -8.5 : 8.5) }
      walk(floor.walls, q, side, 0, 145)
      assert.ok(side * (q.x - floor.x) > 12, b.name + ' ' + kind)
      walk(floor.walls, q, -side, 0, 145)
      assert.ok(Math.abs(q.x - floor.x) < 1)
    }
  }
})
