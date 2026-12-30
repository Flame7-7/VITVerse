import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { WebSocketServer } from 'ws'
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

const stage = stageSite(scale)
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  jpg: 'image/jpeg',
  wav: 'audio/wav',
  hdr: 'application/octet-stream',
  txt: 'text/plain',
}
function send(socket, data) {
  if (socket.readyState !== 1) return
  if (socket.bufferedAmount > 262144) return socket.terminate()
  socket.send(JSON.stringify(data))
}
export function campusServer() {
  const files = new Map()
  const server = createServer((req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html'
    if (name === 'healthz') return res.end('ok')
    if (!/^[\w-]+\.(html|js|jpg|wav|hdr|txt)$/.test(name) || !['GET', 'HEAD'].includes(req.method))
      return res.writeHead(404).end()
    try {
      if (!files.has(name)) {
        let file = readFileSync(new URL('./dist/' + name, import.meta.url))
        if (name === 'index.html')
          file = Buffer.from(file.toString().replace('<html lang=en>', '<html lang=en data-server>'))
        files.set(name, file)
      }
      let file = files.get(name)
      // Media elements seek to the room clock, including on a late join.
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
      if (range) {
        const start = Number(range[1])
        const end = Math.min(file.length - 1, range[2] ? Number(range[2]) : file.length - 1)
        if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + file.length }).end()
        res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + file.length)
        file = file.subarray(start, end + 1)
      }
      res.writeHead(range ? 206 : 200, {
        'Accept-Ranges': 'bytes',
        'Content-Type': types[name.split('.').pop()],
        'Content-Length': file.length,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': /\.(js|html)$/.test(name) ? 'no-cache' : 'public, max-age=3600',
      })
      res.end(file)
    } catch {
      res.writeHead(404).end()
    }
  })
  const io = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false })
  const rooms = new Map()
  server.on('upgrade', (req, socket, head) => {
    if (
      req.url !== '/campus' ||
      !['https://' + req.headers.host, 'http://' + req.headers.host].includes(req.headers.origin) ||
      io.clients.size >= CAPACITY * MAX_CAMPUS + 30
    )
      return socket.destroy()
    io.handleUpgrade(req, socket, head, (ws) => io.emit('connection', ws))
  })
  function broadcast(room, data, except) {
    for (const p of room.people.values()) if (p !== except) send(p.ws, data)
  }
  function roster(room) {
    const list = Array.from(room.people.values(), ({ id, name, voice, address }) => ({
      id,
      name,
      voice,
      address: voice ? address : null,
    }))
    for (const p of room.people.values()) {
      send(p.ws, { roster: p.voice ? list : list.map((v) => ({ ...v, address: null })), you: p.id })
      send(p.ws, { boards: room.boards })
    }
  }
  function join(ws, name, target) {
    let n = target || 1
    if (target && !rooms.has(n) && n !== 1) return ws.close(4004)
    if (!target) while (rooms.get(n)?.people.size === CAPACITY) n++
    if (n > MAX_CAMPUS || rooms.get(n)?.people.size === CAPACITY) return ws.close(4003)
    if (!rooms.has(n))
      rooms.set(n, {
        people: new Map(),
        boards: [fresh(0), fresh(1)],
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
      id,
      name: uniqueName(name, room.people.values()),
      voice: false,
      address: randomUUID(),
      room,
      number: n,
      allow: createLimiter(),
    }
    room.people.set(id, p)
    send(ws, { campus: n, endpoint: p.address })
    roster(room)
    return p
  }
  function route(p, data) {
    const { room, id } = p
    const now = performance.now()
    if (Object.keys(data).length === 1 && typeof data.pause === 'boolean') {
      if (now >= room.nextPause && p.onStage && now - p.last < 1000) {
        room.music.set(room.music.track, room.music.time(), !data.pause)
        room.nextPause = now + 300
      }
      return
    }
    const msg = decodeMessage(data)
    if (!msg || !p.allow(msg.type, now)) return
    switch (msg.type) {
      case 'state': {
        const { type, ...state } = msg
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
        if (apply(room.boards, id, msg.order)) broadcast(room, { boards: room.boards })
        break
      case 'shot':
        if (now - p.last < 500) strike(room.ball, p.state.pos, msg.yaw)
        break
      case 'song':
        if (p.onStage && now - p.last < 1000) room.request = { player: p, song: msg.song }
        break
      case 'ping':
        send(p.ws, { echo: msg.stamp, server: now })
    }
  }
  io.on('connection', (ws) => {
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
      if (!p) {
        if (
          Object.keys(data).length !== 2 ||
          !validName(data.hello) ||
          !Number.isInteger(data.target) ||
          data.target < 0 ||
          data.target > MAX_CAMPUS
        )
          return ws.close(1008)
        clearTimeout(timer)
        p = join(ws, data.hello, data.target)
      } else route(p, data)
    })
    ws.on('close', () => {
      clearTimeout(timer)
      if (!p) return
      const { room, id } = p
      room.people.delete(id)
      for (const i of [0, 1]) apply(room.boards, id, [i, 0, 'leave', 0])
      if (!room.people.size) rooms.delete(p.number)
      else {
        if (![...room.people.values()].some((v) => v.onStage) && !room.music.playing)
          room.music.set(room.music.track, room.music.time(), true)
        roster(room)
      }
    })
  })
  let last = performance.now()
  const tick = setInterval(() => {
    const now = performance.now(),
      dt = Math.min((now - last) / 1000, 0.15)
    last = now
    for (const room of rooms.values()) {
      const { ball: b, music } = room
      for (let i = 0; i < 3; i++) advanceBall(b, dt / 3)
      const frame = []
      for (const p of room.people.values()) if (p.state) frame.push({ id: p.id, state: p.state })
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
  const heartbeat = setInterval(() => {
    for (const ws of io.clients) {
      if (!ws.alive) ws.terminate()
      else {
        ws.alive = false
        ws.ping()
      }
    }
  }, 15000)
  server.on('close', () => {
    clearInterval(tick)
    clearInterval(heartbeat)
    io.close()
  })
  server.kickPlayer = (number, id) => {
    const p = rooms.get(number)?.people.get(id)
    if (!validId(id) || !p) return false
    send(p.ws, { kicked: true })
    p.ws.close(4001)
    return true
  }
  return server
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = campusServer()
  server.listen(Number(process.env.PORT || 4190), process.env.HOST || '0.0.0.0', () =>
    console.log('VITVerse listening on', server.address().port),
  )
  if (process.stdin.isTTY) {
    const { createInterface } = await import('node:readline')
    createInterface({ input: process.stdin }).on('line', (line) => {
      const m = /^kick (\d+) (\d+)$/.exec(line)
      if (m) console.log(server.kickPlayer(+m[1], +m[2]) ? 'Removed' : 'Player not found')
    })
  }
}
