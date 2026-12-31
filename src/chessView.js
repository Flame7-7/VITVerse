import { Chess, SQUARES } from 'chess.js'
import { puzzles } from './puzzles.js'

const icons = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
const names = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' }
export function drawChess(area, game, black, play, last = '', selected = '') {
  const all = play ? game.moves({ verbose: true }) : []
  const squares = black ? [...SQUARES].reverse() : SQUARES
  const grid = document.createElement('div')
  grid.className = 'chessBoard'
  const promote = document.createElement('div')
  promote.className = 'promotion'
  function highlight(square) {
    selected = square
    promote.replaceChildren()
    for (const cell of grid.children) {
      const target = cell.dataset.square
      const legal = all.some((m) => m.from === selected && m.to === target)
      cell.classList.toggle('legal', legal)
      cell.classList.toggle('picked', selected === target)
      cell.disabled = !legal && !all.some((m) => m.from === target)
    }
  }
  function choose(square) {
    const moves = all.filter((m) => m.from === selected && m.to === square)
    if (!moves.length) return highlight(square === selected ? '' : square)
    if (moves.length === 1) return play(moves[0])
    promote.replaceChildren()
    for (const move of moves) {
      const b = document.createElement('button')
      b.textContent = names[move.promotion]
      b.onclick = () => play(move)
      promote.append(b)
    }
    promote.firstChild.focus()
  }
  squares.forEach((square, i) => {
    const piece = game.get(square)
    const cell = document.createElement('button')
    cell.dataset.square = square
    cell.className = (Math.floor(i / 8) + i) % 2 ? 'darkSquare' : 'lightSquare'
    if (last && (last.slice(0, 2) === square || last.slice(2, 4) === square)) cell.classList.add('recent')
    if (piece) {
      cell.textContent = icons[piece.type] + '\ufe0e'
      cell.classList.add(piece.color === 'w' ? 'ivory' : 'onyx')
      if (piece.type === 'k' && piece.color === game.turn() && game.inCheck()) cell.classList.add('checked')
    }
    cell.ariaLabel =
      square + (piece ? ' ' + (piece.color === 'w' ? 'white ' : 'black ') + names[piece.type] : '')
    if (i % 8 === 0) cell.dataset.rank = square[1]
    if (i >= 56) cell.dataset.file = square[0]
    cell.onclick = () => choose(square)
    grid.append(cell)
  })
  area.replaceChildren(grid, promote)
  highlight(selected)
}

const today = () => Math.floor((Date.now() + 19800000) / 86400000)
function progress() {
  try {
    const data = JSON.parse(localStorage.getItem('vitverse.mates'))
    if (Number.isSafeInteger(data?.last) && Number.isSafeInteger(data?.total)) return data
  } catch {}
  return { last: -1, total: 0 }
}
export function puzzleLabel() {
  const { last, total } = progress()
  return (last === today() ? 'Solved today ✓' : 'Daily checkmate') + ' · ' + total + ' solved'
}
export function puzzle({ panel, $, btn, dlg }, menu) {
  const day = today(),
    game = new Chess(puzzles[day % puzzles.length])
  panel(
    'Daily checkmate',
    '<section id="match"><p id="status" role="status">White to move. Find checkmate in one move.</p><div id="surface"></div><div id="actions"></div><small>New puzzle at midnight in India. Progress saves on this browser.</small></section>',
  )
  const message = $('status'),
    actions = $('actions')
  function play(move) {
    if (!move.san.endsWith('#')) {
      message.textContent = move.san + ' leaves an escape. Try again.'
      drawChess($('surface'), game, false, play)
      return
    }
    game.move(move)
    drawChess($('surface'), game, false, null, move.lan)
    const data = progress()
    if (data.last !== day) {
      data.total++
      data.last = day
      try {
        localStorage.setItem('vitverse.mates', JSON.stringify(data))
      } catch {}
    }
    message.textContent = move.san + ' · Checkmate! ' + data.total + ' solved.'
    actions.replaceChildren()
    btn('More games', menu, actions)
    btn('Done', () => dlg.close(), actions)
  }
  drawChess($('surface'), game, false, play)
  btn(
    'Hint',
    () => {
      const move = game.moves({ verbose: true }).find((m) => m.san.endsWith('#'))
      message.textContent = 'Try the ' + names[move.piece].toLowerCase() + ' on ' + move.from + '.'
      drawChess($('surface'), game, false, play, '', move.from)
    },
    actions,
  )
  btn('All games', menu, actions)
}
