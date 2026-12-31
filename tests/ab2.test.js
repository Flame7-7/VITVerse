import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAB2Field } from '../src/ab2.js'
import { createInteriors } from '../src/createInteriors.js'
import { geometry, walk } from './geometry.js'

test('AB2 field corner has a through passage between solid piers', () => {
  const g = geometry()

  buildAB2Field(g)
  const p = { x: 30, y: 0, z: 3 }
  walk(g.walls, p, 0, -1, 60, false)
  assert.ok(p.z < -4)
  walk(g.walls, p, 1, 0, 60, false)
  assert.ok(p.x > 37)
  const blocked = { x: 35.47, y: 0, z: 3 }
  walk(g.walls, blocked, 0, -1, 60, false)
  assert.ok(blocked.z >= 0.39 && blocked.z < 0.5)
})

const interiors = createInteriors(geometry())
test('The AB2 hostel corner can be climbed from both sides', () => {
  const g = geometry()
  buildAB2Field(g)
  for (const [x, z, dx, dz] of [
    [-30.75, 3, 0, -1],
    [-40, -7, 1, 0],
  ]) {
    const p = { x, z, y: 0 }
    walk(g.walls, p, dx, dz, 68, false)
    assert.equal(p.y, 1.19)
  }
})
const block = interiors.buildings.find((b) => b.name === 'AB2')
interiors.constructFloor(block)

test('AB2 classroom aisle is open up to the teaching desk', () => {
  const p = { x: block.x + 16.5, y: 0, z: block.z - 2.16 }
  walk(block.walls, p, 0, -1, 150)
  assert.ok(p.z - block.z < -13.6 && p.z - block.z > -14)
  assert.equal(p.y, 0)
})

test('AB2 tiered hall aisle can be climbed and descended without jumping', () => {
  const p = { x: block.x + 16.5, y: 0, z: block.z + 1.9 }
  walk(block.walls, p, 0, 1, 120)
  assert.ok(p.z - block.z > 12.5)
  assert.equal(p.y, 1.04)
  walk(block.walls, p, 0, -1, 120)
  assert.ok(p.z - block.z < 2.1)
  assert.equal(p.y, 0)
})

test('Both AB2 teaching room doorways connect to the corridor', () => {
  for (const offset of [-8.5, 8.5]) {
    const p = { x: block.x + 5, y: 0, z: block.z + offset }
    walk(block.walls, p, 1, 0, 60)
    assert.ok(p.x - block.x > 9.7)
    walk(block.walls, p, -1, 0, 60)
    assert.ok(p.x - block.x < 5.2)
  }
})
