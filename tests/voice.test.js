import test from 'node:test'
import assert from 'node:assert/strict'
import { gainAt, callerFor, RANGE } from '../src/voice.js'
import { readRoomPacket, decodeMessage, validAddress } from '../src/protocol.js'

test('distance is silent for missing positions and fades to zero at 30', () => {
  assert.equal(gainAt(0), 1)
  assert.equal(gainAt(3), 1)
  assert.equal(gainAt(16.5), 0.5)
  assert.equal(gainAt(30), 0)
  for (let n = 0; n < RANGE; n++) assert.ok(gainAt(n) >= gainAt(n + 1))
  for (const d of [Infinity, NaN, undefined, -1, 40]) assert.equal(gainAt(d), 0)
})

test('all twelve talkers elect exactly one caller per pair, independent of the host', () => {
  const calls = new Set()
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 12; j++) {
      const a = { id: i, voice: true },
        b = { id: j, voice: true }
      if (i === j) {
        assert.equal(callerFor(a, b), null)
        continue
      }
      const caller = callerFor(a, b)
      assert.equal(caller, callerFor(b, a))
      assert.equal(caller, Math.min(i, j))
      calls.add(caller + '-' + Math.max(i, j))
      assert.equal(callerFor({ ...a, voice: 'listen' }, b), j)
      assert.equal(callerFor(a, { ...b, voice: 'listen' }), i)
      assert.equal(callerFor({ ...a, voice: 'listen' }, { ...b, voice: 'listen' }), null)
      assert.equal(callerFor(a, { ...b, voice: false }), null)
    }
  assert.equal(calls.size, 66)
})

test('only valid host notices can signal a kick, and guest actions cannot assign voice endpoints', () => {
  assert.deepEqual(readRoomPacket({ kicked: true }), { type: 'kicked' })
  for (const packet of [
    { kicked: true },
    { kicked: true, id: 2 },
    { kick: 1 },
    { voice: true, from: 0 },
    { voice: 'talk' },
    { voice: 'listen', address: 'a' },
  ])
    assert.equal(decodeMessage(packet), null)
  for (const packet of [
    { kicked: 1 },
    { kicked: true, seat: 1 },
    { from: 0, data: { kicked: true } },
    { from: 1, data: { voice: true } },
  ])
    assert.equal(readRoomPacket(packet), null)
  assert.deepEqual(decodeMessage({ voice: 'listen' }), { type: 'voice', ready: 'listen' })
})
test('voice participants get unique validated endpoints, opted-out guests get none', () => {
  const host = { id: 0, name: 'Mango', voice: true, address: 'campus-host' }
  const listener = { id: 1, name: 'Pixel', voice: 'listen', address: 'abc-123' }
  const off = { id: 2, name: 'Comet', voice: false, address: null }
  const roster = [host, listener, off]
  assert.equal(readRoomPacket({ you: 1, roster }).roster.size, 3)
  assert.equal(readRoomPacket({ you: 2, roster }), null)
  const redacted = roster.map((p) => ({ ...p, address: null }))
  assert.equal(readRoomPacket({ you: 2, roster: redacted }).roster.size, 3)
  assert.equal(readRoomPacket({ you: 1, roster: redacted }), null)
  for (const address of ['', 'hello there', 'a'.repeat(256), {}, '<span>'])
    assert.equal(validAddress(address), false)
  for (const patch of [
    { address: host.address },
    { voice: false },
    { address: null },
    { voice: 1 },
    { address: 'evil/test' },
  ]) {
    assert.equal(readRoomPacket({ you: 1, roster: [host, { ...listener, ...patch }] }), null)
  }
})
