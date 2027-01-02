import { counterAt, shops } from './trek.js'
import { Chess } from 'chess.js'
import { chessBot } from './chessRules.js'
import { drawChess, puzzle, puzzleLabel } from './chessView.js'
import { sitAt } from './lounge.js'
import { fresh, apply, choices, safe, track, squareBot } from './boards.js'

const titles = ['Tic-tac-toe', 'Ludo', 'Chess']
const colors = ['Red', 'Green', 'Gold', 'Blue']
const blank = () => [fresh(0), fresh(1), fresh(2)]
function drawBoard(root, b) {
  const cells = new Map()
  function cell(seat, x, y, type = '') {
    for (let r = 0; r < seat; r++) [x, y] = [14 - y, x]
    const key = x + 15 * y
    if (!cells.has(key)) {
      const el = document.createElement('span')
      el.style.gridArea = y + 1 + ' / ' + (x + 1)
      el.className = type
      cells.set(key, el)
      root.append(el)
    }
    return cells.get(key)
  }
  const path = [],
    yards = [],
    lanes = []
  for (let s = 0; s < 4; s++) {
    const shade = 'tone' + s
    const base = cell(s, 2, 2, shade + ' yard')
    base.style.gridArea = (s < 2 ? 1 : 10) + ' / ' + (s === 0 || s === 3 ? 1 : 10) + ' / span 6 / span 6'

    yards.push([1, 4].flatMap((y) => [1, 4].map((x) => cell(s, x, y, 'nest'))))
    lanes.push(Array.from({ length: 6 }, (_, k) => cell(s, k + 1, 7, k === 5 ? 'goal' : shade)))
    for (let j = 0; j < 13; j++) {
      const [x, y] = j < 5 ? [1 + j, 6] : j < 11 ? [6, 10 - j] : [j - 4, 0]
      const spot = cell(s, x, y, j === 0 ? shade : '')
      if (safe(j)) spot.classList.add('safe')
      path.push(spot)
    }
  }
  b.pieces.forEach((p, k) => {
    const s = Math.floor(k / 4)
    if (s >= b.seats.length) return
    const spot = !p ? yards[s][k % 4] : p < 52 ? path[track(s, p)] : lanes[s][p - 52]
    const token = document.createElement('b')
    token.className = 'tone' + s
    token.textContent = (k % 4) + 1
    spot.append(token)
    if (spot.children.length > 1) spot.classList.add('stack')
    if (spot.children.length > 4) {
      spot.style.gridTemplate = 'repeat(4,1fr) / repeat(4,1fr)'
      spot.classList.add('crowd')
    }
  })
}

export function createGames({ $, dlg, panel, btn, note }, net, world, { view, resetView }, me, navigation) {
  const sites = world.gameSites
  let boards = blank(),
    current = -1,
    timer,
    positioned = '',
    pending = false
  const name = (id) => (id === net.self ? 'You' : (net.players.get(id)?.name ?? 'Computer'))
  function position(i, seat) {
    const key = i + ':' + seat
    if (key === positioned) return
    positioned = key
    const [x, z, a] = sites[i],
      side = seat % 2 === 0 ? 1 : -1
    const dx = seat < 0 ? -3.3 : 0,
      dz = seat < 0 ? 0 : side * 2
    navigation.stopTour()
    view.inside = null
    view.firstPerson = false
    me.position.set(x + dx * Math.cos(a) + dz * Math.sin(a), 0, z + dz * Math.cos(a) - dx * Math.sin(a))
    resetView(a + (seat < 0 ? -Math.PI / 2 : side > 0 ? 0 : Math.PI))
    if (i > 0 && seat >= 0) {
      view.seat = (i === 1 ? world.lounge.ludo : world.lounge.chess)[seat]
      sitAt(me.position, view.seat)
      me.rotation.y = view.yaw = view.seat.a
    }
    view.zoom = 5
    view.atTable = seat >= 0
    if (view.atTable) view.emote = 'sit'
  }
  function publish() {
    if (net.online) net.publishBoards(boards)
    paint()
    clearTimeout(timer)
    if (net.online || current < 0) return
    const i = current,
      b = boards[i]
    if (!b.started || b.turn !== 1 || b.win !== -1) return
    timer = setTimeout(() => {
      if (i === 2) return order(1, [i, b.rev, 'play', chessBot(b)])
      const action = i && !b.die ? 'roll' : 'play'
      order(1, [i, b.rev, action, i ? (choices(b)[0] ?? 0) : squareBot(b.pieces)])
    }, 450)
  }
  function order(id, o) {
    if (!net.host || !apply(boards, id, o)) return
    if (!net.online && o[2] === 'sit') {
      const i = o[0]
      apply(boards, 1, [i, 0, 'sit', 0])
      if (i === 1) apply(boards, 0, [i, boards[i].rev, 'start', 0])
    }
    publish()
  }
  function act(action, j = 0) {
    const i = current,
      o = [i, boards[i].rev, action, j]
    if (net.host) order(net.self, o)
    else if (!net.send({ order: o })) note('Table connection unavailable.')
  }
  function leave() {
    if (current < 0) return
    const i = current
    if (!net.online) boards = blank()
    else act('leave')
    clearTimeout(timer)
    current = -1
    positioned = ''
    view.atTable = false
    view.seat = null
    view.emote = null
    const [x, z, a] = sites[i]
    me.position.set(x - 3.1 * Math.cos(a), 0, z + 3.1 * Math.sin(a))
    resetView(a)
  }
  dlg.addEventListener('close', leave)
  function open(i, join) {
    if (view.seeking || view.frozen) return note('Finish hide & seek before taking a seat.')
    current = i
    panel(
      titles[i],
      '<section id="match"><div id="seats"></div><p id="status" aria-live="polite"></p><div id="surface"></div><div id="actions"></div></section>',
    )
    paint()
    if (join) act('sit')
  }
  function sit(seat) {
    navigation.stopTour()
    view.inside = null
    view.firstPerson = false
    resetView(seat.a)
    view.seat = seat
    view.emote = 'sit'
    view.zoom = 5
    view.pitch = 0.22
    sitAt(me.position, seat)
    dlg.close()
  }
  function menu() {
    panel(
      'Board games',
      '<div id="tables"></div><div id="puzzle"></div><h3>Beside the AB2 stage</h3><div id="hangout"></div>',
    )
    btn(puzzleLabel(), () => puzzle({ panel, $, btn, dlg }, menu), $('puzzle'))
    btn(
      'Go to tables',
      () => {
        dlg.close()
        navigation.travel('AB2 games')
      },
      $('hangout'),
    )
    for (const label of ['Bonfire', 'Swing', 'Chess']) {
      const options = world.lounge.seats.filter((s) => s.label === label)
      btn(
        label === 'Chess' ? 'Chess chairs' : label,
        () => sit(options[net.self % options.length] || options[0]),
        $('hangout'),
      )
    }
    paint()
  }
  $('games').onclick = () =>
    view.seat?.label === 'Chess' && !view.atTable ? open(2, !boards[2].started) : menu()
  const stamps = new Set()
  $('play').onclick = () => {
    const shop = counterAt(me.position)
    if (shop) {
      stamps.add(shop.name)
      const progress = stamps.size === shops.length ? 'All three offers collected!' : stamps.size + '/' + shops.length + ' summit stops'
      return note(shop.name + ' offered you ' + shop.offer + ' · ' + progress)
    }
    const board = !view.seat && world.noticeAt(me.position)
    if (board) return $(board.id).click()
    if (world.ball.canKick()) return world.ball.kick()
    if (view.seat) {
      view.emote = null
      return
    }
    const seat = world.lounge.nearest(me.position)
    if (seat) return sit(seat)
    const i = world.lounge.nearbyGame(me.position)
    if (i < 0) menu()
    else open(i, !boards[i].started)
  }
  let lastChessRevision = -1
  function paint() {
    const waiting = boards.findIndex(
      (b) =>
        !b.started &&
        b.seats.length > 0 &&
        b.seats.length < (b === boards[1] ? 4 : 2) &&
        !b.seats.includes(net.self),
    )
    $('games').classList.toggle('waiting', waiting >= 0)
    $('games').title = waiting >= 0 ? titles[waiting] + ' has an open seat' : 'Board games and seating'
    if (!dlg.open) return
    if ($('tables')) {
      $('tables').replaceChildren()
      for (const i of [2, 1, 0]) {
        const b = boards[i]
        const row = document.createElement('div')
        row.dataset.game = titles[i]
        $('tables').append(row)
        const title = document.createElement('strong')
        title.textContent = titles[i] + (i ? ' · AB2' : ' · Red shed')
        row.append(title)
        if (!b.started && b.seats.length < (i === 1 ? 4 : 2)) btn('Sit & play', () => open(i, true), row)
        if (net.online) btn('Watch', () => open(i, false), row)
        const info = document.createElement('small')
        info.textContent = !net.online
          ? 'Play against the computer'
          : b.seats.map(name).join(' · ') || 'Open table'
        if (waiting === i) {
          info.className = 'waiting'
          info.textContent = 'Join ' + info.textContent
        }
        row.append(info)
      }
      return
    }
    if (current < 0 || !$('match')) return
    const i = current,
      b = boards[i],
      mine = b.seats.indexOf(net.self)
    position(i, mine)
    // Other tables can send updates while a chess piece is selected.
    if (i === 2 && $('chess') && lastChessRevision === b.rev) return
    lastChessRevision = i === 2 ? b.rev : -1
    const surface = $('surface'),
      actions = $('actions'),
      seats = $('seats')
    for (const e of [surface, actions, seats]) e.replaceChildren()
    b.seats.forEach((id, s) => {
      const tag = document.createElement('span')
      tag.className = 'tone' + s
      tag.textContent = (i === 2 ? ['White', 'Black'][s] : i ? colors[s] : 'XO'[s]) + ' · ' + name(id)
      seats.append(tag)
    })
    const myTurn = b.started && b.win === -1 && mine === b.turn
    const who = (s) => name(b.seats[s])
    const status =
      b.win === 4
        ? 'Draw'
        : b.win >= 0
          ? mine === b.win
            ? 'You win!'
            : who(b.win) + ' wins'
          : !b.started
            ? b.seats.length < 2
              ? 'Waiting for players'
              : 'Waiting for ' + who(0) + ' to start'
            : myTurn
              ? 'Your turn'
              : who(b.turn) + '’s turn'
    $('status').textContent = (mine < 0 ? 'Watching · ' : '') + status + (b.last ? ' · Rolled ' + b.last : '')
    const area = document.createElement('div')
    surface.append(area)
    area.id = i === 2 ? 'chess' : i ? 'ludo' : 'grid'
    const action = (label, a, j) => btn(label, () => act(a, j), actions)
    if (i === 2) {
      const game = new Chess(b.pieces[0])
      if (b.started && game.inCheck()) $('status').textContent += b.win >= 0 ? ' · Checkmate' : ' · Check'
      drawChess(area, game, mine === 1, myTurn ? (move) => act('play', move.lan) : null, b.pieces[1])
      const help = document.createElement('small')
      help.textContent = myTurn
        ? 'Select a piece, then a highlighted square.'
        : b.pieces[1]
          ? 'Last move · ' + b.pieces[1]
          : b.started
            ? 'White moves first'
            : 'Two players · White moves first'
      surface.append(help)
    } else if (!i) {
      b.pieces.forEach((v, j) => {
        const sq = btn(['', 'X', 'O'][v], () => act('play', j), area)
        sq.ariaLabel = 'Square ' + (j + 1) + ' ' + sq.textContent
        sq.disabled = !myTurn || !!v
      })
    } else {
      drawBoard(area, b)
      if (myTurn) {
        if (!b.die) action('Roll dice', 'roll')
        else for (const j of choices(b)) action('Move ' + (j + 1), 'play', j)
      }
      if (mine === 0 && !b.started && b.seats.length >= 2) action('Start Ludo', 'start')
      const help = document.createElement('small')
      help.textContent =
        'Roll 6 to enter and roll again. Stars protect pieces. Land exactly at home with all four to win.'
      surface.append(help)
    }
    if (mine < 0 && !b.started && b.seats.length < (i === 1 ? 4 : 2)) action('Take seat', 'sit')
    if (mine >= 0 && (b.win >= 0 || (!i && mine === 0 && b.started))) action('New game', 'again')
    btn(mine < 0 ? 'Stop watching' : 'Stand up', () => dlg.close(), actions)
  }
  return {
    order,
    receive(next) {
      boards = next
      paint()
    },
    roster(prev, next) {
      if (!next.size || !prev.size) {
        if (current >= 0) {
          current = -1
          view.atTable = false
          view.seat = null
          view.emote = null
          positioned = ''
          dlg.close()
        }
        boards = blank()
        paint()
        clearTimeout(timer)
      }
      if (!net.host) return
      boards.forEach((b, i) => {
        for (const id of b.seats) if (!next.has(id)) apply(boards, id, [i, 0, 'leave', 0])
      })
      // Send after the membership packet so late arrivals can verify every seat.
      if (!pending) {
        pending = true
        queueMicrotask(() => {
          pending = false
          publish()
        })
      }
    },
  }
}
