import { randomUUID } from 'node:crypto'
import {
  CAPACITY,
  MAX_CAMPUS,
  decodeMessage,
  validName,
  uniqueName,
  createLimiter,
  validId,
} from './src/protocol.js'
import { kickoff, strike, advanceBall } from './src/ball.js'
import { fresh, apply } from './src/boards.js'
import { stageSite } from './src/stage.js'
import { scale } from './src/campusLayout.js'
import { timeline } from './src/stageTime.js'
import { competition, standings } from './src/lifeRules.js'

const stage = stageSite(scale)
function send(socket, data) {
  if (socket.readyState !== 1) return
  if (socket.bufferedAmount > 262144) return socket.terminate()
  socket.send(typeof data === 'string' ? data : JSON.stringify(data))
}
export function createCampusHub(stats) {
  const rooms = new Map()
  let paused = false
  const tickets = new Map()
  const news = []
  function updateNews({text, remove}) {
    if (remove !== undefined) {
      const index = news.findIndex(item => item.id === remove)
      if (index < 0) return false
      news.splice(index,1)
      return true
    }
    if (typeof text !== 'string' || !text.trim() || text.length > 240 || news.length >= 20) return false
    news.unshift({id:randomUUID(), text:text.trim(), at:Date.now()})
    return true
  }
  const confessions = []
  function moderateNote(id, action) {
    const index = confessions.findIndex(n => n.id === id)
    if (index < 0) return false
    if (action === 'remove') confessions.splice(index, 1)
    else if (action === 'publish') confessions[index].published = true
    else return false
    return true
  }
  function issue(ticket, active, expires) {
    for (const [key, grant] of tickets)
      if (grant.expires <= Date.now() || !grant.active()) tickets.delete(key)
    if (tickets.size >= 200) tickets.delete(tickets.keys().next().value)
    tickets.set(ticket, { active, expires })
  }
  function setPaused(value) {
    paused = value
    if (paused) for (const room of rooms.values())
      for (const p of room.people.values()) p.ws.close(4010)
  }
  const cup = standings()
  function population() {
    let online = 0
    for (const room of rooms.values()) online += room.people.size
    for (const room of rooms.values()) broadcast(room, { online })
  }
  function broadcast(room, data, except) {
    const encoded = JSON.stringify(data)
    for (const p of room.people.values()) if (p !== except) send(p.ws, encoded)
  }
  function roster(room) {
    room.life.roster(room.people)
    room.nextLife = 0
    const list = Array.from(room.people.values(), ({ id, name, voice, address }) => ({
      id,
      name,
      voice,
      address: voice ? address : null,
    }))
    const admins = [...room.people.values()].filter(v => v.owner).map(v => v.id)
    for (const p of room.people.values()) {
      if (admins.length) send(p.ws, { admins })
      send(p.ws, { roster: p.voice ? list : list.map((v) => ({ ...v, address: null })), you: p.id })
      send(p.ws, { boards: room.boards })
    }
  }
  function join(ws, name, target, browser, owner) {
    let n = target || 1
    if (target && !rooms.has(n) && n !== 1) return ws.close(4004)
    if (!target) while (rooms.get(n)?.people.size === CAPACITY) n++
    if (n > MAX_CAMPUS || rooms.get(n)?.people.size === CAPACITY) return ws.close(4003)
    if (!rooms.has(n))
      rooms.set(n, {
        people: new Map(),
        life: competition(cup),
        boards: [fresh(0), fresh(1), fresh(2)],
        ball: kickoff(),
        music: timeline(() => performance.now()),
        nextSong: 0,
        nextPause: 0,
      })
    const room = rooms.get(n)
    let id = 0
    while (room.people.has(id)) id++
    const p = {
      ws,
      owner,
      id,
      name: uniqueName(name, room.people.values()),
      voice: false,
      address: randomUUID(),
      room,
      number: n,
      allow: createLimiter(),
    }
    room.people.set(id, p)
    stats?.join(p, browser)
    room.nextFull = 0
    send(ws, { campus: n, endpoint: p.address })
    roster(room)
    population()
    return p
  }
  function canSlap(state) {
    return !state.club && ['idle','walk','run'].includes(state.action)
  }
  function route(p, data) {
    const { room, id } = p
    const now = performance.now()
    if (data.slap === true && Object.keys(data).length === 1) {
      if (p.state?.item !== 'hand' || now - p.last > 600 || now < p.nextSwing || !canSlap(p.state)) return
      p.nextSwing = now + 1250
      const [x,y,z,yaw] = p.state.pos
      let nearest = 3.6, hit = null
      for (const other of room.people.values()) {
        if (other === p || !other.state || now - other.last > 600 || now < other.safeUntil || !canSlap(other.state)) continue
        const [a,b,c] = other.state.pos
        const d = Math.hypot(a-x,c-z)
        if (d < .01 || d > nearest || Math.abs(y-b) > 1.2) continue
        if ((x-a)*Math.sin(yaw)+(z-c)*Math.cos(yaw) < .35*d) continue
        nearest = d
        hit = [other.id,(a-x)/d,(c-z)/d]
      }
      if (hit) room.people.get(hit[0]).safeUntil = now + 4000
      broadcast(room,{ swing:id, hit })
      return
    }
    if (typeof data.confess === 'string' && Object.keys(data).length === 1) {
      const text = data.confess.trim().replace(/\s+/g, ' ')
      if (now < p.nextNote || confessions.length >= 80)
        return send(p.ws, { noteResult: 'Please try again later.' })
      if (!text || text.length > 160 || /@|https?:|www\.|(?:\d[ .-]*){7}/i.test(text))
        return send(p.ws, { noteResult: 'Use 1–160 characters without handles, links or phone numbers.' })
      p.nextNote = now + 60000
      confessions.unshift({ id: randomUUID(), text, published: false })
      return send(p.ws, { noteResult: 'Sent for admin review.' })
    }
    if (Object.keys(data).length === 1 && typeof data.pause === 'boolean') {
      if (now >= room.nextPause && p.onStage && now - p.last < 1000) {
        room.music.set(room.music.track, room.music.time(), !data.pause)
        room.nextPause = now + 300
      }
      return
    }
    if (Array.isArray(data.report) && data.report.length === 2 && Object.keys(data).length === 1) {
      if (p.allow('report', now)) stats?.report(p, room.people.get(data.report[0]), data.report[1])
      return
    }
    const msg = decodeMessage(data)
    if (!msg || !p.allow(msg.type, now)) return
    switch (msg.type) {
      case 'life':
        room.life.command(id, msg.value)
        room.nextLife = 0
        break
      case 'state': {
        const { type, ...state } = msg
        const key = JSON.stringify([state.pos, state.action, state.look, state.move, state.club, state.item])
        p.changed = p.changed || key !== p.poseKey
        p.poseKey = key
        p.state = state
        p.last = now
        const [x, y, z] = state.pos
        p.onStage = state.club && stage.onStage({ x, y, z })
        break
      }
      case 'chat':
        broadcast(room, { from: id, data: { chat: msg.text } }, p)
        break
      case 'voice':
        if (p.voice !== msg.ready) {
          p.voice = msg.ready
          roster(room)
        }
        break
      case 'order':
        {
          const index = msg.order[0],
            before = room.boards[index].started
          if (apply(room.boards, id, msg.order)) {
            if (room.boards[index].started && (!before || msg.order[2] === 'again'))
              stats?.activity(['Tic-tac-toe', 'Ludo', 'Chess'][index])
            broadcast(room, { boards: room.boards })
          }
        }
        break
      case 'shot':
        if (now - p.last < 500 && strike(room.ball, p.state.pos, msg.yaw)) room.life.kick(id)
        break
      case 'song':
        if (p.onStage && now - p.last < 1000) room.request = { player: p, song: msg.song }
        break
      case 'ping':
        send(p.ws, { echo: msg.stamp, server: now })
    }
  }
  function connect(ws) {
    let p,
      burst = 0,
      start = performance.now()
    const timer = setTimeout(() => ws.terminate(), 10000)
    ws.alive = true
    ws.on('pong', () => (ws.alive = true))
    ws.on('error', () => ws.terminate())
    ws.on('message', (raw, binary) => {
      if (ws.readyState !== 1) return
      if (performance.now() - start > 1000) {
        burst = 0
        start = performance.now()
      }
      if (binary || ++burst > 55) return ws.close(1008)
      let data
      try {
        data = JSON.parse(raw.toString())
      } catch {
        return ws.close(1007)
      }
      if (!data || Object.getPrototypeOf(data) !== Object.prototype) return ws.close(1008)
      if (paused) return ws.close(4010)
      if (!p) {
        const grant = tickets.get(data.ticket)
        if (grant) tickets.delete(data.ticket)
        if ('ticket' in data) {
          if (!grant || grant.expires <= Date.now() || !grant.active()) return ws.close(4011)
          delete data.ticket
        }
        if (
          !(
            Object.keys(data).length === 2 ||
            (Object.keys(data).length === 3 &&
              typeof data.browser === 'string' &&
              /^[a-f0-9-]{36}$/.test(data.browser))
          ) ||
          !validName(data.hello) ||
          !Number.isInteger(data.target) ||
          data.target < 0 ||
          data.target > MAX_CAMPUS
        )
          return ws.close(1008)
        clearTimeout(timer)
        p = join(ws, data.hello, data.target, data.browser, grant?.active)
      } else route(p, data)
    })
    ws.on('close', () => {
      clearTimeout(timer)
      if (!p) return
      const { room, id } = p
      stats?.leave(p)
      room.people.delete(id)
      for (const i of room.boards.keys()) apply(room.boards, id, [i, 0, 'leave', 0])
      if (!room.people.size) rooms.delete(p.number)
      else {
        if (![...room.people.values()].some((v) => v.onStage) && !room.music.playing)
          room.music.set(room.music.track, room.music.time(), true)
        roster(room)
      }
      population()
    })
  }
  let last = performance.now()
  const tick = setInterval(() => {
    const now = performance.now(),
      dt = Math.min((now - last) / 1000, 0.15)
    for (const room of rooms.values())
      for (const p of room.people.values())
        if (p.owner && !p.owner()) p.ws.close(4011)
    stats?.tick(now - last)
    last = now
    for (const room of rooms.values()) {
      const { ball: b, music } = room
      for (let i = 0; i < 3; i++) advanceBall(b, dt / 3)
      if (now >= room.nextLife) {
        const activities = room.life.tick((id) => room.people.get(id)?.state, b.scores[0] + b.scores[1])
        const flags = [activities[3][0] > 0, activities[4][2].length > 0, activities[5][1] > 0]
        flags.forEach((active, i) => {
          if (active && !room.liveEvents?.[i]) stats?.activity(['Hide & seek', 'Group moves', 'Festivals'][i])
        })
        room.liveEvents = flags
        broadcast(room, { activities })
        room.nextLife = now + 200
      }
      const frame = []
      // Send changes immediately and refresh everyone periodically. Keep one
      // pose in quiet frames so the shared ball and music clock continue.
      const full = now >= room.nextFull
      if (full) room.nextFull = now + 375
      let first
      for (const p of room.people.values()) {
        if (!p.state) continue
        first ??= p
        if (full || p.changed) frame.push({ id: p.id, state: p.state })
        p.changed = false
      }
      if (!frame.length && first) frame.push({ id: first.id, state: first.state })
      if (!frame.length) continue
      if (room.request && now >= room.nextSong) {
        const { player, song } = room.request
        room.request = null
        if (room.people.get(player.id) === player && player.onStage) {
          music.set(song, 0, true)
          room.nextSong = now + 1200
        }
      }
      if (!music.playing && ![...room.people.values()].some((p) => p.onStage))
        music.set(music.track, music.time(), true)
      broadcast(room, {
        frame,
        sent: now,
        ball: [b.x, b.z, ...b.scores, Boolean(b.pause)],
        music: [music.track, music.time(), music.playing],
      })
    }
  }, 75)
  const kickPlayer = (number, id) => {
    const p = rooms.get(number)?.people.get(id)
    if (!validId(id) || !p) return false
    send(p.ws, { kicked: true })
    p.ws.close(4001)
    return true
  }
  return { news, updateNews, confessions, moderateNote, issue, setPaused, get paused() { return paused }, connect, kickPlayer, stop: () => clearInterval(tick) }
}
