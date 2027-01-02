import { kickoff, advanceBall, strike } from '../src/ball.js'
import { decodeMessage, readRoomPacket } from '../src/protocol.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry, walk } from './geometry.js'
import { buildCampus } from '../src/buildCampus.js'
import { redShed } from '../src/redShed.js'
import {
  paths,
  checkpoints,
  hostelBoundary,
  rearWalkEnd,
  ab2EntryAt,
  boundaryRoadZ,
  ab2Site,
  entryOffset,
  scale,
  frontRoadZ,
  football,
  coveredRoutes,
  track,
} from '../src/campusLayout.js'
import { stageSite } from '../src/stage.js'
const g = geometry()
test('Both goals score once and return the ball to midfield', () => {
  const pos = [football.x, 0, football.z]
  for (const side of [-1, 1]) {
    const b = kickoff()
    assert.equal(strike(b, [0, 0, 0], 0), false)
    assert.equal(strike(b, pos, (side * Math.PI) / 2), true)
    assert.equal(strike(b, pos, 0), false)
    for (let i = 0; i < 150; i++) advanceBall(b, 1 / 60)
    assert.ok(b.pause > 0)
    assert.equal(strike(b, pos, 0), false)
    for (let i = 0; i < 150; i++) advanceBall(b, 1 / 60)
    assert.deepEqual(b, { ...kickoff(), scores: side > 0 ? [0, 1] : [1, 0] })
  }
})
test('A wide shot rebounds and stops inside the pitch', () => {
  const b = kickoff()
  strike(b, [football.x, 0, football.z], 1.2)
  for (let i = 0; i < 300; i++) advanceBall(b, 1 / 60)
  assert.deepEqual(b.scores, [0, 0])
  assert.ok(Math.abs(b.x) < football.length / 2 && Math.abs(b.z) < football.width / 2)
  assert.equal(Math.hypot(b.vx, b.vz), 0)
})
test('Only finite kick angles and bounded ball updates are allowed', () => {
  for (const kick of [NaN, Infinity, 7, '1', null]) assert.equal(decodeMessage({ shot: kick }), null)
  assert.equal(decodeMessage({ shot: 1 }).yaw, 1)
  const state = {
    pos: [0, 0, 0, 0],
    action: 'idle',
    look: [0, 0, 0, 0, 0, 0, 0],
    move: 0,
    club: false,
    playing: false,
    sound: 0,
    time: 0,
  }
  const packet = (ball) => readRoomPacket({ frame: [{ id: 0, state }], sent: 1, ball })
  assert.ok(packet([0, 0, 0, 0, false]))
  for (const ball of [
    [999, 0, 0, 0, false],
    [0, 0, -1, 0, true],
    [0, 0, 0, 0, 1],
    [NaN, 0, 0, 0, true],
  ])
    assert.equal(packet(ball), null)
})
buildCampus({ ...g, road: () => {}, garden: () => {} })
redShed(g)
test('Both lanes of each hostel hut are open and the fenced wall stops walkers', () => {
  const x = hostelBoundary * scale
  for (const gate of checkpoints) {
    for (const lane of [-1.6, 1.6]) {
      const p = { x: x + 6, z: gate * scale + lane, y: 0 }
      walk(g.walls, p, -1, 0, 86, false)
      assert.ok(p.x < x - 5, JSON.stringify(p))
    }
    const p = { x: x + 6, z: gate * scale - 10, y: 0 }
    walk(g.walls, p, -1, 0, 86, false)
    assert.ok(p.x > x && p.x < x + 1)
  }
})
test('Main road stays open beside the relocated booth', () => {
  const x = hostelBoundary*scale
  assert.ok(Math.abs((boundaryRoadZ-checkpoints[0])*scale-10.5)<.01)
  const p = {x:x-7,y:0,z:boundaryRoadZ*scale}
  walk(g.walls,p,1,0,100,false)
  assert.ok(p.x>x+6)
})
test('Both rear AB2 entrances are accessible from the road', () => {
  for(const offset of [32,-30.5]) {
    const p={x:ab2Site.x*scale+offset,y:0,z:rearWalkEnd[1]}
    walk(g.walls,p,0,-1,offset>0?137:176,false)
    assert.ok(ab2EntryAt(p),JSON.stringify(p))
    assert.equal(p.y,0)
  }
})
test('The covered walk stops at the pavement across from AB2', () => {
  const route = coveredRoutes.find((path) => Math.abs(path[0][0]-rearWalkEnd[0])<.01)
  assert.ok(Math.abs(route[0][1]-rearWalkEnd[1])<.01)
  assert.ok(route.every(([x,z]) => x>460 || z>=rearWalkEnd[1]-.01))
  const [start, ...points] = [...route].reverse()
  const p = { x: start[0], z: start[1], y: 0 }
  for (const [x, z] of points) {
    const dx = x - p.x,
      dz = z - p.z
    walk(g.walls, p, 0, 1, Math.round(Math.hypot(dx, dz) / 0.15) + 5, false, Math.atan2(dx, dz))
    assert.ok(Math.hypot(p.x - x, p.z - z) < 0.8, JSON.stringify({ p, x, z }))
  }
})
test('The Block 1 approach is uncovered and both straights and bends are clear for jogging', () => {
  for (const route of coveredRoutes) for (const [x] of route) assert.ok(x <= paths.crossing[0])
  const r = track.radius - track.lane / 2
  const c = Math.cos(track.angle),
    s = Math.sin(track.angle)
  const lap = []
  for (const side of [1, -1]) {
    for (let step = 0; step <= 32; step++) {
      const a = Math.PI * (step / 32 - 0.5)
      const dx = side * (track.straight / 2 + r * Math.cos(a)),
        dz = side * r * Math.sin(a)
      lap.push([track.x * scale + dx * c + dz * s, track.z * scale + dz * c - dx * s])
    }
  }
  const p = { x: lap[0][0], z: lap[0][1], y: 0 }
  for (const [x, z] of [...lap.slice(1), lap[0]]) {
    const dx = x - p.x,
      dz = z - p.z
    walk(g.walls, p, 0, 1, Math.round(Math.hypot(dx, dz) / 0.15) + 5, false, Math.atan2(dx, dz))
    assert.ok(Math.hypot(p.x - x, p.z - z) < 0.3)
  }
})
test('Block 1 to AB2 via the west shed, open path and portico stairs', () => {
  const p = { x: paths.blockDoor[0], z: paths.blockDoor[1], y: 0 }
  for (const [x, z] of [
    paths.blockTurn,
    paths.west,
    paths.stairTurn,
    [ab2Site.x * scale - entryOffset, ab2Site.z * scale + 5.6],
  ]) {
    const dx = x - p.x,
      dz = z - p.z
    const frames = Math.round(Math.hypot(dx, dz) / 0.15) + 5
    walk(g.walls, p, 0, 1, frames, false, Math.atan2(dx, dz))
    assert.ok(Math.hypot(p.x - x, p.z - z) < 0.3, JSON.stringify({ p, x, z }))
  }
  assert.ok(p.y > 1.1)
})
test('Both goal mouths are open and the stage stays off the pitch and road', () => {
  const stage = stageSite(scale)
  assert.ok(stage.z + 7.5 < frontRoadZ * scale - 5.5)
  assert.ok(football.z + football.width / 2 + football.border < stage.z - 10.6)
  for (const k of [-1, 1]) {
    const p = { x: football.x, z: football.z, y: 0 }
    walk(g.walls, p, k, 0, 245, false)
    assert.ok(Math.abs(p.x - football.x) > 32 && Math.abs(p.x - football.x) < 34)
  }
})
