import test from 'node:test'
import assert from 'node:assert/strict'
import { createInteriors } from '../src/createInteriors.js'
import { buildMayuri, messSite } from '../src/mayuri.js'
import { geometry, walk } from './geometry.js'

const g = geometry()
const boards = [],
  shortcuts = []
g.table = (x, z) => boards.push([x, z])
g.registerTable = (x, z) => shortcuts.push([x, z])
buildMayuri(g)
const interiors = createInteriors(g)
const hall = interiors.buildings.find((b) => b.name === 'Mayuri mess')
interiors.constructFloor(hall)
const { angle, approach } = messSite
const outdoor = (u, v) => ({
  x: hall.door[0] + u * Math.cos(angle) + (v - 2.5) * Math.sin(angle),
  y: 0,
  z: hall.door[1] - u * Math.sin(angle) + (v - 2.5) * Math.cos(angle),
})
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const indoor = (x, z) => ({ x: hall.x + x, y: 0, z: hall.z + z })

test('Mayuri keeps both arcade tables, the common table and two dining table shortcuts', () => {
  assert.equal(boards.length, 3)
  assert.deepEqual(shortcuts, [
    [3, 0],
    [-3, 0],
  ])
})

test('Mayuri map approach reaches the recessed entrance and can return to campus', () => {
  const p = { x: approach[0] * g.scale, y: 0, z: approach[1] * g.scale }
  walk(g.walls, p, 0, -1, 85, false, approach[2])
  assert.ok(distance(p, outdoor(0, 2.5)) < 0.4)
  walk(g.walls, p, 0, -1, 26, false, angle)
  assert.ok(distance(p, outdoor(0, 0)) < 0.6)
  assert.equal(p.y, 0.26)
  const exit = outdoor(0, 2.5)
  walk(g.walls, exit, 0, 1, 85, false, angle)
  assert.ok(distance(exit, outdoor(0, 14.5)) < 0.38)
  assert.equal(exit.y, 0)
})
test('Mayuri pillars and the exterior wall stop movement', () => {
  const p = outdoor(3, 10)
  walk(g.walls, p, 0, -1, 53, false, angle)
  const depth = (p) => (p.x - hall.door[0]) * Math.sin(angle) + (p.z - hall.door[1]) * Math.cos(angle) + 2.5
  assert.ok(Math.abs(depth(p) - 6.23) < 0.09)
  const wall = outdoor(7.5, 4)
  walk(g.walls, wall, 0, -1, 44, false, angle)
  assert.ok(Math.abs(depth(wall) - 0.5) < 0.1)
})
test('Mayuri stairs reach the upper walkway and return to the doors', () => {
  const p = outdoor(0, 3.5)
  walk(g.walls, p, -1, 0, 65, false, angle)
  assert.equal(p.y, 4.83)
  walk(g.walls, p, 0, -1, 19, false, angle)
  assert.ok(distance(p, outdoor(-8.5, 1.3)) < 0.55)
  walk(g.walls, p, 1, 0, 56, false, angle)
  assert.equal(p.y, 4.83)
  assert.ok(distance(p, outdoor(-0.8, 1.3)) < 0.56)
  walk(g.walls, p, -1, 0, 56, false, angle)
  walk(g.walls, p, 0, 1, 19, false, angle)
  walk(g.walls, p, 1, 0, 65, false, angle)
  assert.ok(distance(p, outdoor(0, 3.5)) < 0.6)
  assert.equal(p.y, 0.26)
})
test('Mayuri main aisle reaches the counter and the physical exit', () => {
  const p = indoor(0, 11)
  walk(hall.walls, p, 0, -1, 275)
  assert.ok(distance(p, indoor(0, -12.2)) < 0.13)
  walk(hall.walls, p, 0, 1, 315)
  assert.ok(distance(p, indoor(0, 16.35)) < 0.15)
})
for (let i = 0; i < hall.rooms.length; i++) {
  test('Mayuri main aisle connects to ' + interiors.roomNames[hall.rooms[i]], () => {
    const side = i % 2 ? 1 : -1,
      z = i < 2 ? -2.16 : 14.84
    const p = indoor(0, z)
    walk(hall.walls, p, side, 0, 175)
    assert.ok(distance(p, indoor(side * 16.5, z)) < 0.2)
    walk(hall.walls, p, -side, 0, 175)
    assert.ok(distance(p, indoor(0, z)) < 0.2)
  })
}
