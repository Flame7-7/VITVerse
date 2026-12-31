import { initialPosition, validMove, validPosition, chessMove } from './chessRules.js'
import { CAPACITY } from './capacity.js'
const within = (x, max) => Number.isInteger(x) && x >= 0 && x <= max
const list = (a, n, fn) => Array.isArray(a) && a.length === n && Array.from(a).every(fn)
const version = (n) => within(n, Number.MAX_SAFE_INTEGER)
export function validOrder(a) {
  return (
    Array.isArray(a) &&
    a.length === 4 &&
    within(a[0], 2) &&
    version(a[1]) &&
    ['sit', 'leave', 'start', 'roll', 'play', 'again'].includes(a[2]) &&
    (a[2] === 'play' && a[0] === 2 ? validMove(a[3]) : within(a[3], a[2] === 'play' ? (a[0] ? 3 : 8) : 0))
  )
}
export function validBoard(b, i) {
  if (!b || Object.getPrototypeOf(b) !== Object.prototype || Object.keys(b).length !== 8) return false
  const { rev, seats, turn, started, win, die, last, pieces } = b
  return (
    version(rev) &&
    Array.isArray(seats) &&
    seats.length <= (i === 1 ? 4 : 2) &&
    new Set(seats).size === seats.length &&
    Array.from(seats).every((x) => within(x, CAPACITY - 1)) &&
    typeof started === 'boolean' &&
    (!started || seats.length >= 2) &&
    within(turn, started ? seats.length - 1 : 0) &&
    (win === -1 || (started && (within(win, seats.length - 1) || (i !== 1 && win === 4)))) &&
    within(die, i === 1 && started ? 6 : 0) &&
    within(last, i === 1 && started ? 6 : 0) &&
    (i === 2
      ? started === (seats.length === 2) && validPosition(b)
      : list(pieces, i ? 16 : 9, (x) => within(x, i ? 57 : 2)) &&
        (started || pieces.every((v) => v === 0)) &&
        (!i ||
          (pieces.slice(seats.length * 4).every((v) => v === 0) &&
            (!die || (die === last && choices(b).length > 0)))))
  )
}
export function fresh(i, seats = [], rev = 0) {
  return {
    rev,
    seats,
    turn: 0,
    started: false,
    win: -1,
    die: 0,
    last: 0,
    pieces: i === 2 ? initialPosition() : Array(i ? 16 : 9).fill(0),
  }
}
const lines = ['012', '345', '678', '036', '147', '258', '048', '246']
const wins = (p, v) => lines.some((l) => [...l].every((j) => p[j] === v))
export function squareBot(p) {
  const open = [4, 0, 8, 2, 6, 1, 3, 5, 7].filter((j) => !p[j])
  for (const v of [2, 1])
    for (const j of open)
      if (
        wins(
          p.map((x, k) => (k === j ? v : x)),
          v,
        )
      )
        return j
  return open[0]
}
// Progress 0 is the yard, 1–51 the common path and 52–57 the home lane.
export const track = (seat, p) => (seat * 13 + p - 1) % 52
export const safe = (j) => j % 13 === 0 || j % 13 === 8
export function choices(b) {
  return [0, 1, 2, 3].filter((j) => {
    const p = b.pieces[b.turn * 4 + j]
    return b.die && (p ? p + b.die <= 57 : b.die === 6)
  })
}
function advance(b) {
  if (b.die !== 6) b.turn = (b.turn + 1) % b.seats.length
  b.die = 0
}
function ludo(b, action, j, dice) {
  if (action === 'roll' && !b.die) {
    b.last = b.die = dice()
    if (!choices(b).length) advance(b)
    return true
  }
  if (action !== 'play' || !choices(b).includes(j)) return false
  const offset = b.turn * 4
  const pos = (b.pieces[offset + j] = b.pieces[offset + j] ? b.pieces[offset + j] + b.die : 1)
  const cell = track(b.turn, pos)
  if (pos < 52 && !safe(cell))
    b.pieces.forEach((p, k) => {
      const seat = Math.floor(k / 4)
      if (seat !== b.turn && p > 0 && p < 52 && track(seat, p) === cell) b.pieces[k] = 0
    })
  if (b.pieces.slice(offset, offset + 4).every((x) => x === 57)) b.win = b.turn
  advance(b)
  return true
}
export function apply(boards, id, order, dice = () => 1 + Math.floor(Math.random() * 6)) {
  if (!validOrder(order) || !boards[order[0]]) return false
  const [i, rev, action, j] = order,
    b = boards[i],
    seat = b.seats.indexOf(id)
  if (action === 'leave') {
    if (seat < 0) return false
    boards[i] = fresh(
      i,
      b.seats.filter((x) => x !== id),
      b.rev + 1,
    )
    return true
  }
  if (action === 'sit') {
    if (b.started || b.seats.length >= (i === 1 ? 4 : 2) || boards.some((t) => t.seats.includes(id)))
      return false
    b.seats.push(id)
    b.started = i !== 1 && b.seats.length === 2
  } else if (seat < 0 || b.rev !== rev) return false
  else if (action === 'start' && !b.started && b.seats.length >= 2 && seat === 0) b.started = true
  else if (action === 'again' && (b.win !== -1 || (!i && seat === 0 && b.started))) {
    boards[i] = fresh(i, b.seats, b.rev + 1)
    boards[i].started = true
    return true
  } else if (!b.started || b.win !== -1 || seat !== b.turn) return false
  else if (i === 2) {
    if (action !== 'play' || !chessMove(b, j)) return false
  } else if (i) {
    if (!ludo(b, action, j, dice)) return false
  } else {
    if (action !== 'play' || b.pieces[j]) return false
    b.pieces[j] = seat + 1
    if (wins(b.pieces, seat + 1)) b.win = seat
    else if (b.pieces.every(Boolean)) b.win = 4
    b.turn = 1 - seat
  }
  b.rev++
  return true
}
