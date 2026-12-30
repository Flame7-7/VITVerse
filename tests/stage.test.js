import { ab2Site, entryOffset } from '../src/campusLayout.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { timeline, hostClock, groupMove, difference } from '../src/stageTime.js'
import { decodeMessage, readRoomPacket } from '../src/protocol.js'
import { stageSite, height } from '../src/stage.js'
test('Dhol Rush cycles the new group steps every eight beats', () => {
  assert.deepEqual(
    [0, 4, 8, 32].map((t) => groupMove(t, 0)),
    [9, 10, 11, 9],
  )
})

test('host time corrects for transit and unrelated browser clock origins', () => {
  const clock = hostClock()
  clock.ping(1000)
  clock.reply(1000, 5020, 1040)
  assert.ok(Math.abs(clock.age(5110, 1140) - 0.03) < 0.0001)
  clock.reply(1000, 0, 1050)
  assert.equal(clock.age(5000, 1100), 0.1)
  clock.reset()
  assert.equal(clock.age(5000, 1100), 0)
})
test('late join, pause, resumption and clock wrap keep dancers on the same bar', () => {
  let now = 10
  const t = timeline(() => now)
  t.sync({ playing: true, time: 31.95, sound: 1 }, 0.1)
  assert.ok(Math.abs(t.time() - 0.05) < 0.001)
  assert.equal(t.track, 1)
  now += 4000
  assert.equal(groupMove(t.time()), 2)
  t.sync({ playing: false, time: 4.2, sound: 1 }, 0.12)
  now += 45000
  assert.ok(Math.abs(t.time() - 4.2) < 0.001)
  t.set(1, t.time(), true)
  now += 4000
  assert.equal(groupMove(t.time()), 6)
  assert.ok(Math.abs(difference(0.1, 31.9) - 0.2) < 0.001)
})
test('malformed clock messages and forged relayed song changes are rejected', () => {
  for (const stamp of [-1, Infinity, NaN, '0', {}, Number.MAX_VALUE]) {
    assert.equal(decodeMessage({ ping: stamp }), null)
    assert.equal(readRoomPacket({ echo: 1, server: stamp }), null)
  }
  assert.equal(readRoomPacket({ from: 2, data: { song: 1 } }), null)
  assert.equal(readRoomPacket({ echo: 0, server: 3 }).type, 'pong')
})
test('platform leaves the AB2 arrival point, doorway and tour stop clear', () => {
  const site = stageSite(0.7)
  function on(u, v, y = height) {
    const [x, z] = site.point(u, v)
    return site.onStage({ x, y, z })
  }
  assert.ok(on(0, 0) && on(8, 5))
  assert.ok(!on(0, 0, 9) && !on(0, -38) && !on(-3, -29.7) && !on(0, 10.6) && !on(0, -16))
  assert.ok(!site.onStage({ x: ab2Site.x * 0.7 - entryOffset, z: (ab2Site.z - 29) * 0.7, y: height }))
})
