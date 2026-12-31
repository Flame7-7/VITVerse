import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Chess } from 'chess.js'
import { puzzles } from '../src/puzzles.js'
import { fresh, apply, validBoard, validOrder } from '../src/boards.js'
import { readRoomPacket } from '../src/protocol.js'

function setup() {
  const boards = [fresh(0), fresh(1), fresh(2)]
  const command = (id, a, value = 0) => apply(boards, id, [2, boards[2].rev, a, value])
  assert.ok(command(9, 'sit'))
  assert.ok(command(4, 'sit'))
  const play = (lan) => {
    const b = boards[2]
    assert.ok(command(b.seats[b.turn], 'play', lan), lan)
    assert.ok(readRoomPacket({ boards: structuredClone(boards) }), lan)
  }
  return { boards, command, play }
}
test('Chess rejects invalid moves, duplicate seats, out-of-turn commands and bad positions', () => {
  const { boards, command } = setup()
  assert.ok(!apply(boards, 4, [1, 0, 'sit', 0]))
  assert.ok(!command(2, 'sit'))
  for (const bad of [null, ['e2e4'], 'e2e8', 'e2e4q', 'a7a8z', 'g1g3', 'e1e2', '<b>'])
    assert.ok(!command(9, 'play', bad))
  assert.ok(!command(4, 'play', 'e7e5'))
  assert.ok(!command(8, 'play', 'e2e4'))
  assert.ok(!validOrder([2, 0, 'play', 0]))
  assert.ok(!apply(boards, 9, [2, 1, 'play', 'e2e4']))
  assert.equal(boards[2].rev, 2)
  for (const pieces of [[], null, ['x', 'h1h2'], ['8/8/8/8/8/8/8/8 w - - 0 1', 'f1h3']])
    assert.ok(!validBoard({ ...boards[2], pieces }, 2))
})
test('Mate, rematch, threefold repetition and departure reset', () => {
  const { boards, command, play } = setup()
  ;['f2f3', 'e7e5', 'g2g4', 'd8h4'].forEach(play)
  assert.equal(boards[2].win, 1)
  assert.ok(command(4, 'again'))
  for (let i = 0; i < 2; i++) ['g1f3', 'g8f6', 'f3g1', 'f6g8'].forEach(play)
  assert.equal(boards[2].win, 4)
  assert.ok(command(9, 'leave'))
  assert.deepEqual(boards[2].seats, [4])
  assert.ok(!boards[2].started)
})
test('Castling, en passant and promotion survive the network format', () => {
  const first = setup()
  ;['e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6', 'e7d6', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'e1g1'].forEach(
    first.play,
  )
  const second = setup()
  ;['a2a4', 'h7h5', 'a4a5', 'h5h4', 'a5a6', 'h4h3', 'a6b7', 'h3g2', 'b7a8n'].forEach(second.play)
  assert.equal(new Chess(second.boards[2].pieces[0]).get('a8').type, 'n')
})
test('All daily positions are unique and have one checkmating move', () => {
  assert.equal(new Set(puzzles).size, 72)
  for (const fen of puzzles) {
    const game = new Chess(fen)
    assert.ok(!game.isAttacked(game.findPiece({ type: 'k', color: 'b' })[0], 'w'))
    assert.equal(game.moves().filter((m) => m.endsWith('#')).length, 1)
  }
})
