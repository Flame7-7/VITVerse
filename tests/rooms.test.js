import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CAPACITY,
  readRoomPacket,
  decodeMessage,
  readHello,
  uniqueName,
  requestedCampus,
  roomKey,
  firstSeat,
  createLimiter,
} from '../src/protocol.js'
import { trackPose, readPose } from '../src/motion.js'

test('public links cannot select an arbitrary PeerJS address', () => {
  assert.equal(requestedCampus('#campus-12'), 12)
  for (const key of ['#other-address', '#campus-0', '#campus-01', '#campus-1/private', '#campus-100'])
    assert.equal(requestedCampus(key), null)
  assert.notEqual(roomKey('https://game.example', 1), roomKey('https://game.example', 2))
  assert.notEqual(roomKey('https://a.example', 1), roomKey('https://b.example', 1))
})
test('user names have a limited alphabet and are de-duplicated', () => {
  const players = [
    { id: 0, name: 'Mango' },
    { id: 1, name: 'Mango-2' },
  ]
  assert.equal(uniqueName('mango', players), 'mango-3')
  assert.equal(readHello({ hello: 'आकाश' }), 'आकाश')
  for (const hello of ['', 1, '<img>', 'Test\nName', 'a'.repeat(19), null, []])
    assert.equal(readHello({ hello }), null)
  assert.equal(readHello({ hello: 'Mango', id: 0 }), null)
  assert.equal(decodeMessage({ chat: 'text\u202E' }), null)
})
test('host, 29 guests, no 31st seat, immediate seat reuse', () => {
  const roster = Array.from({ length: CAPACITY }, (_, id) => ({
    id,
    name: 'Pixel' + id,
    voice: false,
    address: null,
  }))
  const packet = readRoomPacket({ roster, you: 1 })
  assert.equal(packet.roster.size, 30)
  assert.equal(firstSeat(packet.roster), null)
  packet.roster.delete(7)
  assert.equal(firstSeat(packet.roster), 7)
  assert.equal(readRoomPacket({ roster: [...roster, { id: CAPACITY, name: 'extra' }], you: 1 }), null)
  assert.equal(readRoomPacket({ roster: [roster[0], roster[0]], you: 1 }), null)
  assert.equal(readRoomPacket({ roster, you: 0 }), null)
  assert.equal(readRoomPacket({ roster: roster.slice(1), you: 1 }), null)
})
test('host frames are checked completely and guests cannot assert sender IDs', () => {
  const state = {
    pos: [1, 0, 4, 0],
    look: [3, 0, 0, 0, 0, 0, 0],
    club: false,
    action: 'idle',
    playing: false,
    sound: 0,
    time: 0,
    move: 0,
  }
  const frame = [
    { id: 0, state },
    { id: 2, state },
  ]
  assert.equal(readRoomPacket({ frame }).states.size, 2)
  assert.equal(readRoomPacket({ frame: [...frame, frame[0]] }), null)
  assert.equal(
    readRoomPacket({ frame: [...frame, { id: 1, state: { ...state, pos: [0, NaN, 0, 1] } }] }),
    null,
  )
  assert.equal(readRoomPacket({ from: 0, data: state }), null)
  assert.equal(readRoomPacket({ from: CAPACITY, data: { chat: 'yes' } }), null)
  assert.equal(decodeMessage({ from: 0, data: { chat: 'test' } }), null)
  assert.equal(decodeMessage({ frame }), null)
  assert.equal(readRoomPacket({ from: 4, data: { chat: 'hi' } }).message.text, 'hi')
})
test('send limits are separate for each sender and message kind', () => {
  const accept = createLimiter()
  assert.equal(accept('chat', 0), true)
  assert.equal(accept('chat', 100), false)
  assert.equal(accept('state', 100), true)
  assert.equal(accept('chat', 750), true)
  assert.equal(createLimiter()('chat', 100), true)
})
test('position interpolation takes the shortest heading and snaps on teleport', () => {
  const buffer = [],
    out = []
  trackPose(buffer, { pos: [0, 0, 0, 3] }, 100)
  trackPose(buffer, { pos: [2, 1, 5, -3] }, 200)
  readPose(buffer, 150, out)
  assert.deepEqual(out.slice(0, 3), [1, 0.5, 2.5])
  assert.ok(Math.abs(out[3] - Math.PI) < 0.001)
  trackPose(buffer, { pos: [9500, 0, 160, 0] }, 270)
  readPose(buffer, 190, out)
  assert.equal(out[0], 9500)
  assert.equal(buffer.length, 1)
})
