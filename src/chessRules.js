import { Chess, DEFAULT_POSITION, validateFen } from 'chess.js'

// Only the host owns game history, including the repetition counters.
const matches = new WeakMap()
export const initialPosition = () => [DEFAULT_POSITION, '']
export const validMove = (v) => typeof v === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(v)
export function validPosition(b) {
  if (!Array.isArray(b.pieces) || b.pieces.length !== 2) return false
  const [fen, last] = b.pieces
  if (!last) return last === '' && fen === DEFAULT_POSITION && !b.turn && b.win === -1
  if (
    !b.started ||
    !validMove(last) ||
    typeof fen !== 'string' ||
    fen.length > 120 ||
    !/^[prnbqkPRNBQK1-8/]+ [wb] K?Q?k?q?-? (-|[a-h][36]) \d{1,3} \d{1,5}$/.test(fen) ||
    !validateFen(fen).ok ||
    fen.split(' ')[1] !== (b.turn ? 'b' : 'w')
  )
    return false
  try {
    const game = new Chess(fen)
    const kings = game.findPiece({ type: 'k', color: b.turn ? 'w' : 'b' })
    return game.fen() === fen && !game.isAttacked(kings[0], game.turn())
  } catch {
    return false
  }
}
export function chessMove(b, lan) {
  const game = matches.get(b) ?? new Chess(b.pieces[0])
  const move = game.moves({ square: lan.slice(0, 2), verbose: true }).find((m) => m.lan === lan)
  if (!move) return false
  game.move(move)
  matches.set(b, game)
  b.pieces = [game.fen(), lan]
  if (game.isCheckmate()) b.win = b.turn
  else if (game.isDraw()) b.win = 4
  b.turn = 1 - b.turn
  return true
}
const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
export function chessBot(b) {
  const game = new Chess(b.pieces[0])
  let best = -Infinity,
    choice
  for (const move of game.moves({ verbose: true })) {
    if (move.san.endsWith('#')) return move.lan
    game.move(move)
    const risk = game.isAttacked(move.to, game.turn()) ? value[move.promotion || move.piece] : 0
    game.undo()
    const score =
      (value[move.captured] || 0) +
      (value[move.promotion] || 0) -
      risk +
      (move.san.endsWith('+') ? 0.4 : 0) +
      (/[c-f][45]/.test(move.to) ? 0.35 : 0) +
      Math.random() * 0.35
    if (score > best) {
      choice = move.lan
      best = score
    }
  }
  return choice
}
