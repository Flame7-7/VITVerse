import { competition, standings, stalls, gates, houses, promptAt } from './lifeRules.js'
import { personalRoom, choices } from './personalRoom.js'
import { festivalGround, booths } from './festival.js'
import { dances } from './appearance.js'
import { spawnOffset } from './capacity.js'

const themes = ['Marigold Mela', 'Midnight Lights'],
  routines = ['Bhangra crew', 'Garba circle', 'Team pose', 'Wave together']
const duration = (ms) => Math.ceil(ms / 1000) + 's'
export function campusLife(deps) {
  const { net, ui, world, me, controls, players, navigation, club, gestures } = deps
  const { $, dlg, note, btn, panel } = ui,
    { view, resetView } = controls
  const home = personalRoom(deps, () => open(0))
  const festival = festivalGround(deps)
  const solo = standings(),
    soloPlayer = new Map([[0, {}]]),
    remote = new Map()
  let game = competition(solo),
    lastTick = -Infinity,
    received = 0,
    watch = false,
    menu = -1,
    stamp = '',
    shared = false
  game.roster(soloPlayer)
  let data = game.tick(() => null)
  const mine = () => data[2].find((v) => v[0] === net.self) || [net.self, 10, 0, 0, 0, 0, 0, 0, 0]
  const name = (id) => net.players.get(id)?.name || 'Player'
  const queued = () => data[3][3].includes(net.self)
  const inRound = () => queued() && [1, 2].includes(data[3][0]) && !data[3][4].includes(net.self)
  const elapsed = () => Math.max(0, performance.now() - received)
  function roster(before, next) {
    if (!before.size || !next.size) {
      if (view.inside === home.room) home.leave()
      shared = watch = false
      $('blind').hidden = true
      view.frozen = view.seeking = false
      game = competition(next.size ? standings() : solo)
      remote.clear()
      game.roster(next.size ? next : soloPlayer)
      data = game.tick(() => null)
      received = performance.now()
      lastTick = -Infinity
    }
    for (const id of remote.keys()) if (!next.has(id)) remote.delete(id)
    if (net.host) game.roster(next.size ? next : soloPlayer)
  }
  function jump(x, z, yaw = 0) {
    if (view.atTable) return note('Stand up first.')
    navigation.stopTour()
    view.inside = null
    view.firstPerson = false
    me.position.set(x, 0, z)
    resetView(yaw)
    dlg.close()
  }
  function receive(d) {
    const previous = mine(),
      old = data[3],
      oldFest = data[5][1],
      wasPlaying = inRound()
    data = d
    received = performance.now()
    const [phase, , seeker, ids, found] = d[3],
      row = mine()
    view.seeking = inRound()
    if (phase === 1 && old[0] !== 1 && queued()) {
      if (view.atTable) {
        send('leave')
        return
      }
      const [x, z] = world.areas.AB2,
        [dx, dz] = spawnOffset(net.self)
      jump(x + dx, z + dz, Math.PI)
    }
    if (phase !== 2 || inRound()) watch = false
    if (view.inside) watch = false
    view.frozen = (phase === 1 && net.self === seeker && queued()) || watch
    $('blind').hidden = !(phase === 1 && net.self === seeker && queued())
    if (!wasPlaying && phase === 1 && old[0] === 0 && !queued()) note('Hide and seek has started at AB2.')
    if (phase !== old[0] && phase >= 3 && queued())
      note(['Seeker wins!', 'Hiders win!', 'Round cancelled'][phase - 3])
    if (wasPlaying && !queued()) note('You left the round. Stay outdoors and on foot while playing.')
    if (phase === 2 && found.includes(net.self) && !old[4].includes(net.self))
      note('Tagged! Watch the seeker from Campus life.')
    if (!oldFest && d[5][1]) note(themes[d[5][0]] + ' is open on the cricket ground.')
    if (row[5] !== previous[5] && row[5])
      note(
        row[5] === 7
          ? 'Festival passport complete!'
          : 'Stamp collected · ' + booths.find((_, i) => row[5] & ~previous[5] & (1 << i)),
      )
    if (previous[3] && !row[3])
      note(
        row[4]
          ? 'Lap complete · Best ' + (row[4] / 1000).toFixed(2) + 's'
          : 'Lap ended. Follow the gates on foot.',
      )
    if (row[8] > previous[8]) note('Five moves matched! Dance challenge complete.')
    if (row[2] > previous[2])
      note('+' + (row[2] - previous[2]) + ' for ' + houses[row[1]] + ' · ' + row[2] + ' personal points')
    if (dlg.open && $('lifeBody') && stamp !== signature()) render()
  }
  function send(key, n = 0) {
    if (net.host) {
      game.command(net.self, [key, n])
      lastTick = -Infinity
      return true
    }
    if (net.send({ life: [key, n] })) return true
    note('Try again in a moment.')
    return false
  }
  function text(tag, value, parent, cls = '') {
    const el = document.createElement(tag)
    el.textContent = value
    el.className = cls
    parent.append(el)
    return el
  }
  function arriveAtFestival() {
    const [dx, dz] = spawnOffset(net.self)
    jump(258 + dx * 1.5, 451 + dz)
    view.pitch = 0.2
  }
  const pages = ['My room', 'Hide & seek', 'Group moves', 'Hostel Cup', 'Festivals']
  function open(i = -1) {
    menu = i
    panel('Campus life', '<div id="lifeBody"></div>')
    render()
  }
  function signature() {
    const r = mine(),
      [phase, , seeker, ids, caught] = data[3]
    return JSON.stringify([
      menu,
      data[1],
      phase,
      seeker,
      ids,
      caught,
      data[4][2],
      !!data[5][1],
      data[2].map((v) => v.slice(0, 9)),
      r[7],
      r[8],
    ])
  }
  function render() {
    const root = $('lifeBody')
    if (!root) return
    stamp = signature()
    const saved = root.parentElement.closest('dialog').scrollTop
    root.replaceChildren()
    const row = mine(),
      [phase, , seeker, ids, found] = data[3],
      [style, , members] = data[4],
      [theme, left] = data[5]
    const paragraph = (s) => text('p', s, root)
    const button = (label, fn, primary = false, el = root) => {
      const b = btn(label, fn, el)
      if (primary) b.classList.add('primary')
      return b
    }
    const closeSend = (key, n) => {
      if (send(key, n)) dlg.close()
    }
    if (menu < 0) {
      const hints = [
        'Decorate your space or visit an open room',
        phase ? 'Round in progress' : ids.length + ' waiting · 2+ players',
        members.length ? members.length + ' performing' : 'Dance, wave or strike a pose',
        row[1] === 10 ? 'Pick a block and compete' : houses[row[1]] + ' · ' + row[2] + ' points',
        left ? themes[theme] : 'Open a five-minute campus festival',
      ]
      pages.forEach((title, i) => {
        const b = button('', () => open(i))
        b.className = 'lifeTile'
        text('span', ['⌂', '◎', '♫', '★', '☀'][i], b)
        const copy = text('div', '', b)
        text('strong', title, copy)
        text('small', hints[i], copy)
        text('b', '›', b)
      })
      return
    }
    button('‹ All activities', () => open()).className = 'lifeBack'
    text('h3', pages[menu], root)
    const blocked = () => {
      if (view.atTable || inRound()) {
        paragraph('Leave your current game first.')
        return true
      }
      return false
    }
    if (menu === 0 && !blocked()) {
      paragraph(
        'Your design saves on this browser. Open visits only while you want other campus players to join.',
      )
      choices.forEach(([title, ...options], i) => {
        const list = text('div', '', root, 'choiceRow')
        text('strong', title, list)
        options.forEach((opt, j) =>
          button(
            opt,
            () => {
              home.choose(i, j)
              if (shared) send('room', 1 + home.design)
              render()
            },
            Math.floor(home.design / 3 ** i) % 3 === j,
            list,
          ),
        )
      })
      button(
        view.inside === home.room && home.room.owner === net.self ? 'View room' : 'Enter my room',
        () => home.enter(),
        true,
      )
      if (net.online) {
        button(shared ? 'Close visits' : 'Allow visits', () => {
          if (send('room', shared ? 0 : home.design + 1)) {
            shared = !shared
            render()
          }
        })
        for (const [id, , , , , , code] of data[2])
          if (id !== net.self && code && net.players.has(id))
            button('Visit ' + name(id), () => home.enter(id, code - 1))
      }
    }
    if (menu === 1) {
      paragraph(
        'Meet at AB2. Hide outdoors for 30 seconds, then evade the seeker for 150 seconds. Get within 2.65 m to tag. Flying, riding, entering a building or teleporting ends your turn.',
      )
      if (!net.online) {
        button(
          'Play online',
          () => {
            $('invite').click()
          },
          true,
        )
        return
      }
      paragraph('Players · ' + (ids.map(name).join(', ') || 'Waiting for volunteers'))
      if (!phase && !queued())
        button(
          'Join round',
          () => {
            if (!blocked()) send('queue')
          },
          true,
        )
      if (!phase && queued() && ids.length >= 2) button('Start round', () => closeSend('start'), true)
      if (phase === 1 || phase === 2)
        paragraph('Seeker · ' + name(seeker) + '   /   ' + found.length + ' tagged')
      if (phase === 2 && !inRound() && !view.inside)
        button(
          watch ? 'Stop watching' : 'Watch seeker',
          () => {
            watch = !watch
            view.frozen = watch
            dlg.close()
          },
          true,
        )
      if (queued() && phase < 3) button('Leave round', () => closeSend('leave'))
      if (phase >= 3) paragraph(['Seeker wins!', 'Hiders win!', 'Round cancelled'][phase - 3])
    }
    if (menu === 2 && !blocked()) {
      paragraph(
        'Join the same 45-second routine from anywhere. Stand still to perform. Walk to leave. For handshakes and high fives, choose matching Emotes nearby.',
      )
      if (members.length) {
        paragraph(routines[style] + ' · ' + members.map(name).join(', '))
        if (members.includes(net.self)) button('Leave routine', () => closeSend('cancel'))
        else button('Join routine', () => closeSend('group', style), true)
      } else routines.forEach((s, i) => button(s, () => closeSend('group', i), i === 0))
    }
    if (menu === 3 && !blocked()) {
      paragraph(
        net.online
          ? 'Weekly standings · resets Monday at midnight in India or when the server restarts.'
          : 'Solo practice · join online for the public standings.',
      )
      if (!row[2] && !row[3] && !row[7]) {
        const line = text('div', '', root, 'teams')
        houses.forEach((s, i) => button(s, () => send('team', i), row[1] === i, line))
      }
      if (row[1] < 10) {
        paragraph(
          houses[row[1]] +
            '  ·  ' +
            row[2] +
            ' pts' +
            (row[4] ? '  ·  Best lap ' + (row[4] / 1000).toFixed(2) + 's' : '') +
            '  ·  ' +
            row[8] +
            ' dance wins',
        )
        button(
          row[3] ? 'End race' : 'Race the track',
          () => {
            if (row[3]) return closeSend('lap', 0)
            if (send('lap', 1)) jump(...gates[0], -Math.PI / 2 - 0.051)
          },
          true,
        )
        button('Play football', () => {
          navigation.travel('Football ground')
          dlg.close()
        })
        button(row[7] ? 'End challenge' : 'Dance challenge', () => {
          if (row[7]) return closeSend('dance', 0)
          if (send('dance', 1)) $('club').click()
        })
        paragraph(
          'Follow all 12 gates for 3 pts, or 5 under 21s. Last kick before a goal earns 3. Match five called moves at the AB2 stage for 4. Prompts change every 5s.',
        )
      } else paragraph('Choose a block above. Your first points lock your team for this session.')
      const list = text('ol', '', root, 'ranking')
      data[1]
        .map((n, i) => [n, i])
        .sort((a, b) => b[0] - a[0])
        .forEach(([n, i], j) => {
          const li = text('li', j + 1 + '   ' + houses[i], list, i === row[1] ? 'myTeam' : '')
          text('strong', n + ' pts', li)
        })
      const rivals = data[2].filter((v) => v[7] || v[8]).sort((a, b) => b[8] - a[8] || b[7] - a[7])
      if (rivals.length) {
        text('h3', 'Dance standings', root)
        for (const v of rivals)
          paragraph(name(v[0]) + ' · ' + v[8] + ' wins' + (v[7] ? ' · ' + (v[7] - 1) + '/5 moves' : ''))
      }
      const records = data[2].filter((v) => v[4]).sort((a, b) => a[4] - b[4])
      if (records.length)
        paragraph('Fastest lap · ' + name(records[0][0]) + '   ' + (records[0][4] / 1000).toFixed(2) + 's')
    }
    if (menu === 4 && !blocked()) {
      paragraph(
        'Celebrate on the cricket ground with lanterns, live dance performances and a three-stall passport. Walk up to each stall to collect its stamp.',
      )
      if (!left)
        themes.forEach((s, i) =>
          button(
            'Start ' + s,
            () => {
              if (send('festival', i)) arriveAtFestival()
            },
            i === 0,
          ),
        )
      else {
        button('Visit ' + themes[theme], arriveAtFestival, true)
        booths.forEach((b, i) => paragraph((row[5] & (1 << i) ? '✓  ' : '○  ') + b))
        button('Join the performers', () => {
          jump(258, 443.6, Math.PI)
          send('group', members.length ? style : 0)
        })
      }
    }
    dlg.scrollTop = saved
  }
  $('life').onclick = () => open()
  $('lifeStatus').onclick = () =>
    open(watch || view.seeking || queued() ? 1 : mine()[3] || mine()[7] ? 3 : data[4][2].length ? 2 : 4)
  window.addEventListener('keydown', (e) => {
    if (
      e.code === 'KeyL' &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      !dlg.open &&
      !e.target.closest?.('input,textarea,[contenteditable]')
    )
      open()
  })
  function routine(id, pose, now) {
    const [style, age, members] = data[4]
    if (!members.includes(id) || (pose.action !== 'idle' && pose.action !== 'dance')) return pose
    const t = (age + Math.max(0, now - received)) / 1000
    if (style > 1) return { action: style === 2 ? 'portrait' : 'wave', move: 0, clock: t }
    const moves = style ? [12, 13, 6, 12] : [9, 10, 11, 14]
    return { action: 'dance', move: moves[Math.floor(t / 5) % 4], clock: t, beat: t * 12 }
  }
  function frame(now, snapshot) {
    if (net.host && now - lastTick > 180) {
      lastTick = now
      const b = world.ball.snapshot()
      const value = game.tick((id) => (id === net.self ? snapshot() : remote.get(id)), b[2] + b[3])
      receive(value)
      if (net.online) net.activities?.(value)
    }
    const row = mine(),
      [phase, ms, seeker, ids, found] = data[3],
      [style, age, members] = data[4],
      [theme, left] = data[5]
    const t = data[0] + elapsed()
    home.frame(data[2])
    festival(t / 1000, theme, left > 0, row[5], row[3])
    const status = $('lifeStatus')
    let line = ''
    if (queued() && phase <= 2) {
      if (!phase) line = 'Hide & seek · ' + ids.length + ' waiting'
      else if (phase === 1) {
        line = (net.self === seeker ? 'Count down' : 'Hide') + ' · ' + duration(Math.max(0, ms - elapsed()))
        $('blind').textContent = 'You’re seeking · ' + line
      } else {
        line =
          (found.includes(net.self) ? 'Tagged' : net.self === seeker ? 'Seek' : 'Stay hidden') +
          ' · ' +
          duration(Math.max(0, ms - elapsed())) +
          ' · ' +
          (ids.length - found.length - 1) +
          ' left'
        if (net.self === seeker) {
          const near = Math.min(
            ...ids.filter((id) => id !== seeker && !found.includes(id)).map(players.distance),
          )
          if (Number.isFinite(near)) line += ' · ' + (near < 10 ? 'Hot' : near < 35 ? 'Warm' : 'Cold')
        }
      }
    } else if (watch) line = 'Watching ' + name(seeker) + ' · Stop'
    else if (row[3]) {
      const [x, z] = gates[row[3] % gates.length],
        p = me.position
      const turn = Math.atan2(p.x - x, p.z - z) - view.yaw
      line =
        ['↑', '↖', '←', '↙', '↓', '↘', '→', '↗'][((Math.round((turn * 4) / Math.PI) % 8) + 8) % 8] +
        '  Gate ' +
        row[3] +
        '/12 · ' +
        Math.round(Math.hypot(x - p.x, z - p.z)) +
        ' m'
    } else if (row[7])
      line = 'Match ' + dances[promptAt(t)] + ' · ' + (row[7] - 1) + '/5 · ' + duration(5000 - (t % 5000))
    else if (members.length) {
      const joined = members.includes(net.self)
      line = (joined ? '' : 'Join ') + routines[style] + ' · ' + duration(45000 - age)
      if (joined && view.walking && age > 500 && now - lastCancel > 350) {
        send('cancel')
        lastCancel = now
      }
    } else if (left)
      line =
        themes[theme] +
        ' · ' +
        duration(left) +
        ' · ' +
        booths.filter((_, i) => row[5] & (1 << i)).length +
        '/3'
    status.hidden = !line
    if (status.textContent !== line) status.textContent = line
  }
  let lastCancel = 0
  function camera() {
    if (!watch) return
    const s = players.position(data[3][2])
    if (!s) return
    world.cam.position.set(s.x + 5 * Math.sin(view.yaw), s.y + 3, s.z + 5 * Math.cos(view.yaw))
    world.cam.lookAt(s.x, s.y + 1.6, s.z)
  }
  return {
    frame,
    camera,
    receive,
    roster,
    routine,
    tagHidden: (id) =>
      [1, 2].includes(data[3][0]) && data[3][3].includes(id) && id !== data[3][2] && !data[3][4].includes(id),
    state(id, message) {
      remote.set(id, message)
    },
    command(id, msg) {
      game.command(id, msg)
      lastTick = -Infinity
    },
    kick: (id) => game.kick(id),
  }
}
