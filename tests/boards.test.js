import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, apply, choices, validBoard } from '../src/boards.js'
import { readRoomPacket, decodeMessage } from '../src/protocol.js'

function setup() {
  const boards = [fresh(0), fresh(1), fresh(2)]
  const move = (i, id, action, j = 0, die = 6) => apply(boards, id, [i, boards[i].rev, action, j], () => die)
  for (const id of [7, 4]) move(0, id, 'sit')
  for (const id of [2, 3, 1, 0]) move(1, id, 'sit')
  move(1, 2, 'start')
  return { boards, move }
}
test('two guests play, spectators cannot move or reset, revisions reject repeated moves', () => {
  const { boards, move } = setup()
  assert.equal(move(0, 0, 'play'), false)
  assert.equal(move(0, 0, 'again'), false)
  assert.equal(move(0, 4, 'play'), false)
  const rev = boards[0].rev
  for (const [id, j] of [
    [7, 0],
    [4, 3],
    [7, 1],
    [4, 5],
    [7, 2],
  ])
    assert.ok(move(0, id, 'play', j))
  assert.equal(boards[0].win, 0)
  assert.ok(move(0, 4, 'again'))
  assert.equal(apply(boards, 7, [0, rev, 'play', 0]), false)
  assert.ok(move(0, 4, 'leave'))
  assert.equal(move(0, 1, 'sit'), false)
  assert.ok(move(0, 8, 'sit'))
  assert.deepEqual(boards[0].seats, [7, 8])
  assert.equal(boards[1].started, true)
})
test('six enters, unsafe landing captures and safe star protects', () => {
  const { boards, move } = setup(),
    b = boards[1]
  assert.ok(move(1, 2, 'roll'))
  assert.equal(move(1, 2, 'roll'), false)
  assert.ok(move(1, 2, 'play'))
  assert.equal(b.pieces[0], 1)
  b.pieces[4] = 43
  move(1, 2, 'roll', 0, 3)
  move(1, 2, 'play')
  assert.equal(b.pieces[4], 0)
  assert.equal(b.turn, 1)
  b.pieces[4] = 46
  b.pieces[0] = 9
  move(1, 3, 'roll', 0, 2)
  move(1, 3, 'play')
  assert.equal(b.pieces[0], 9)
})
test('exact finish and no legal move', () => {
  const { boards, move } = setup(),
    b = boards[1]
  move(1, 2, 'roll', 0, 3)
  assert.equal(b.turn, 1)
  b.pieces.splice(4, 4, 57, 57, 57, 55)
  move(1, 3, 'roll', 0, 2)
  assert.deepEqual(choices(b), [3])
  move(1, 3, 'play', 3)
  assert.equal(b.win, 1)
  assert.equal(move(1, 1, 'roll'), false)
})
test('malformed packets, duplicate seats and forged host state are rejected', () => {
  const { boards } = setup()
  assert.ok(readRoomPacket({ boards }))
  assert.equal(decodeMessage({ boards }), null)
  for (const order of [
    [3, 0, 'sit', 0],
    [0, 0, 'play', 9],
    [1, 1, 'roll', 6],
    [1, 0, 'play', NaN],
    [1, 1, 'sit', 0, 2],
  ])
    assert.equal(decodeMessage({ order }), null)
  boards[1].seats[0] = 7
  assert.equal(readRoomPacket({ boards }), null)
  boards[1].pieces[0] = '<img>'
  assert.equal(validBoard(boards[1], 1), false)
})
test('four players can complete a whole match using only legal moves', () => {
  const { boards, move } = setup(),
    b = boards[1]
  let seed = 711
  for (let n = 0; n < 5000 && b.win === -1; n++) {
    const id = b.seats[b.turn]
    seed = (seed * 16807) % 2147483647
    assert.ok(b.die ? move(1, id, 'play', choices(b)[0]) : move(1, id, 'roll', 0, 1 + (seed % 6)))
    assert.ok(validBoard(b, 1))
  }
  assert.ok(b.win >= 0)
  assert.deepEqual(b.pieces.slice(b.win * 4, b.win * 4 + 4), [57, 57, 57, 57])
})
