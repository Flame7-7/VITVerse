import test from 'node:test'
import assert from 'node:assert/strict'
import { competition, gates, stalls, promptAt, validLife, standings } from '../src/lifeRules.js'
import { decodeMessage, readRoomPacket } from '../src/protocol.js'
import { stageSite } from '../src/stage.js'
import { scale } from '../src/campusLayout.js'
function fixture(cup) {
  let t = 100
  const g = competition(cup, () => t)
  const people = new Map([0, 1, 2].map((i) => [i, { pos: [400 + i, 0, 450, 0], action: 'idle' }]))
  g.roster(people)
  return {
    g,
    people,
    t: () => t,
    step(ms = 0, goals = 0) {
      t += ms
      const s = g.tick((id) => people.get(id), goals)
      assert.ok(validLife(s))
      return s
    },
  }
}
test('Public occupancy and activity packets reject forged commands and malformed state', () => {
  const f = fixture()
  const s = f.step()
  assert.ok(readRoomPacket({ activities: s }, true))
  assert.equal(decodeMessage({ activities: s }), null)
  for (const life of [
    ['team', 10],
    ['room', 82],
    ['start', 1],
    ['group', NaN],
    ['<script>', 0],
    ['__proto__', 0],
    ['leave', 0, 1],
  ])
    assert.equal(decodeMessage({ life }), null)
  assert.equal(readRoomPacket({ online: 7 }), null)
  assert.equal(readRoomPacket({ online: 2000 }, true), null)
  assert.equal(readRoomPacket({ online: 31 }, true).count, 31)
  assert.equal(decodeMessage({ online: 31 }), null)
  s[2][0][6] = -1
  assert.equal(readRoomPacket({ activities: s }, true), null)
  s[2][0][6] = 0
  s[3][3] = [0, 0]
  assert.equal(validLife(s), false)
})
test('A seeker must wait, can tag nearby players and loses if a hider lasts until timeout', () => {
  const { g, step, people } = fixture()
  for (const id of people.keys()) g.command(id, ['queue', 0])
  g.command(1, ['start', 0])
  people.get(2).pos[0] = 427
  assert.equal(step(29000)[3][0], 1)
  assert.deepEqual(step(1001)[3].slice(0, 5), [2, 150000, 0, [0, 1, 2], [1]])
  assert.equal(step(150000)[3][0], 4)
  assert.equal(step(9200)[3][3].length, 0)
})
test('A disconnect removes the player from visits and group moves and cancels a round if the seeker leaves', () => {
  const { g, step, people } = fixture()
  g.command(0, ['room', 81])
  g.command(0, ['group', 1])
  g.command(1, ['group', 1])
  assert.equal(step()[2][0][6], 81)
  assert.deepEqual(step()[4][2], [0, 1])
  assert.deepEqual(step(45001)[4][2], [])
  for (const id of people.keys()) g.command(id, ['queue', 0])
  g.command(1, ['start', 0])
  people.delete(0)
  g.roster(people)
  assert.equal(step()[3][0], 5)
  people.set(0, { pos: [0, 0, 0], action: 'idle' })
  g.roster(people)
  assert.equal(step()[2][2][6], 0)
})
test('Cup goals, lap and dance points are shared across public campuses, with no duplicate rewards', () => {
  const cup = standings(),
    { g, step, people, t } = fixture(cup)
  const other = fixture(cup)
  g.command(0, ['team', 3])
  g.kick(0)
  assert.equal(step(200, 1)[1][3], 3)
  assert.equal(step(200, 1)[1][3], 3)
  g.command(0, ['team', 6])
  g.command(0, ['lap', 1])
  const player = people.get(0)
  for (let i = 1; i <= 12; i++) {
    const [x, z] = gates[i % 12]
    player.pos = [x, 0, z, 0]
    step(1550, 1)
  }
  assert.equal(step(0, 1)[1][3], 8)
  const { x, z } = stageSite(scale)
  Object.assign(player, { action: 'dance', club: true, pos: [x, 0.96, z, 0] })
  g.command(0, ['dance', 1])
  for (let i = 0; i < 5; i++) {
    const delay = 6000 - (t() % 5000)
    player.move = promptAt(t() + delay)
    step(delay, 1)
    step(100, 1)
  }
  assert.equal(other.step()[1][3], 12)
  assert.equal(step(1, 1)[2][0][8], 1)
})
test('Stamp cards reset for each festival and flight cannot complete the track', () => {
  const { g, step, people } = fixture()
  g.command(0, ['festival', 1])
  const p = people.get(0)
  for (const [x, z] of stalls) {
    p.pos = [x, 0, z, 0]
    step(500)
  }
  assert.equal(step()[2][0][5], 7)
  p.action = 'fly'
  g.command(0, ['lap', 1])
  assert.equal(step(2500)[2][0][3], 0)
  assert.equal(step(300000)[5][1], 0)
  g.command(1, ['festival', 0])
  assert.equal(step()[2][0][5], 0)
})
