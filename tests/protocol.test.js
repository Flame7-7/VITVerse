import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeMessage } from '../src/protocol.js'

const pose = {
  pos: [72, 0, 101, -2.6],
  action: 'idle',
  look: [3, 0, 0, 0, 0, 0, 0],
  move: 0,
  club: false,
  playing: false,
  sound: 0,
  time: 0,
}

test('independent actions use the existing single-key format', () => {
  for (const [packet, result] of [
    [{ voice: false }, { type: 'voice', ready: false }],
    [{ chat: '<b>hello</b>' }, { type: 'chat', text: '<b>hello</b>' }],
    [{ song: 1 }, { type: 'song', song: 1 }],
    [{ move: 8 }, { type: 'square', square: 8 }],
    [{ reset: true }, { type: 'reset' }],
  ])
    assert.deepEqual(decodeMessage(packet), result)
})
test('a pose with a dance index cannot also be a board move', () => {
  assert.deepEqual(decodeMessage(pose), { type: 'state', ...pose })
  assert.equal(
    decodeMessage({ ...pose, action: 'dance', move: 5, club: true, sound: 2, time: 150 }).type,
    'state',
  )
  assert.equal(decodeMessage({ move: 0 }).type, 'square')
  assert.equal(decodeMessage({ ...pose, move: 8 }), null)
  assert.equal(decodeMessage({ ...pose, reset: true }), null)
})
test('malformed and mixed action packets are dropped', () => {
  for (const packet of [
    false,
    null,
    [],
    1,
    'chat',
    {},
    Object.create({ reset: true }),
    { chat: '' },
    { chat: [] },
    { chat: 'x'.repeat(151) },
    { chat: 'test', voice: true },
    { move: -1 },
    { move: 2.5 },
    { move: 9 },
    { move: '1' },
    { song: 2 },
    { song: '0' },
    { reset: 1 },
    { voice: 1 },
    { voice: 'true' },
    { voice: null },
  ])
    assert.equal(decodeMessage(packet), null)
})
test('invalid coordinates, animation, colors, flags and audio data are dropped', () => {
  for (const patch of [
    { pos: null },
    { pos: [1, 2, 3] },
    { pos: [0, 0, 0, Infinity] },
    { pos: [0, NaN, 0, 0] },
    { pos: Array(4) },
    { pos: [10000, 0, 0, 0] },
    { pos: [0, 0, 0, 7] },
    { action: 'unknown' },
    { action: 'dance', move: 12 },
    { action: 'dance', move: 0 },
    { action: 'jump', move: 1 },
    { club: 1 },
    { sound: 3 },
    { playing: 'yes' },
    { look: [] },
    { look: [-1, 0, 0, 0, 0, 0, 0] },
    { move: -1 },
    { time: -1 },
    { time: 33 },
    { time: Infinity },
  ]) {
    assert.equal(decodeMessage({ ...pose, ...patch }), null)
  }
})
