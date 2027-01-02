import { visitor, metric } from './metrics.js'
import Peer from 'peerjs'
import {
  MAX_CAMPUS,
  validName,
  validAddress,
  decodeMessage,
  readRoomPacket,
  createLimiter,
} from './protocol.js'
import { hostClock } from './stageTime.js'

export function publicNetwork(serverURL) {
  let ticket = location.hash.match(/^#owner=([a-f0-9-]{36})$/)?.[1]
  if (ticket) history.replaceState(null, '', location.pathname + location.search)
  let admins = []
  let events,
    socket,
    peer,
    deadline,
    endpoint,
    self = 0,
    campus = 0,
    players = new Map(),
    limit,
    nextPing = 0
  const clock = hostClock()
  function update(next) {
    const prev = players
    players = next
    events.roster(prev, next)
  }
  function leave(reason = '') {
    const old = socket
    socket = null
    clearTimeout(deadline)
    old?.close()
    const voice = peer
    peer = null
    voice?.destroy()
    clock.reset()
    pendingSwing = false
    nextPing = self = campus = 0
    endpoint = null
    if (players.size) update(new Map())
    events.status(reason)
  }
  let pendingSwing = false
  function write(data) {
    if (socket?.readyState !== 1 || socket.bufferedAmount > 65536) return false
    socket.send(JSON.stringify(data))
    return true
  }
  function receive(raw) {
    if (!endpoint) {
      if (
        !raw ||
        !validAddress(raw.endpoint) ||
        !Number.isInteger(raw.campus) ||
        raw.campus < 1 ||
        raw.campus > MAX_CAMPUS
      )
        return
      ticket = undefined
      endpoint = raw.endpoint
      campus = raw.campus
      return
    }
    if (players.has(raw?.swing)) return events.swing(raw.swing, raw.hit)
    if (typeof raw?.noteResult === 'string') return events.noteResult(raw.noteResult)
    if (Array.isArray(raw?.admins)) {
      admins = raw.admins
      return
    }
    const packet = readRoomPacket(raw, true)
    if (!packet) return
    if (packet.type === 'roster') {
      if (players.size && self !== packet.you) return
      self = packet.you
      if (packet.roster.get(self).voice && packet.roster.get(self).address !== endpoint) return
      clearTimeout(deadline)
      for (const id of admins) {
        const p = packet.roster.get(id)
        if (p) p.admin = true
      }
      admins = []
      update(packet.roster)
      events.status()
      return
    }
    if (!players.size) return
    switch (packet.type) {
      case 'population':
        events.population(packet.count)
        break
      case 'activities':
        events.activities(packet.value)
        break
      case 'kicked':
        leave('A moderator removed you from this campus.')
        break
      case 'pong':
        clock.reply(packet.echo, packet.server, performance.now())
        break
      case 'event':
        if (players.has(packet.from) && packet.from !== self) events.event(packet.from, packet.message)
        break
      case 'boards':
        if (packet.boards.every((b) => b.seats.every((id) => players.has(id)))) events.boards(packet.boards)
        break
      case 'frame': {
        const age = clock.age(packet.sent, performance.now())
        for (const [id, state] of packet.states)
          if (id !== self && players.has(id)) events.state(id, state, age)
        events.receiveBall(packet.ball)
        const [sound, time, playing] = packet.music
        events.music({ sound, time, playing }, age)
        break
      }
    }
  }
  function join(name, target) {
    if (socket || !validName(name)) return
    limit = createLimiter()
    const url = new URL('/campus', location.href)
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = (socket = new WebSocket(serverURL || url))
    deadline = setTimeout(() => leave('Campus connection timed out.'), 12000)
    ws.onopen = () => {
      if (ws === socket) write({ hello: name, ticket, target: target || 0, ...(visitor ? { browser: visitor } : {}) })
    }
    ws.onmessage = (e) => {
      if (ws !== socket || typeof e.data !== 'string' || e.data.length > 65536) return
      let raw
      try {
        raw = JSON.parse(e.data)
      } catch {
        return
      }
      receive(raw)
    }
    ws.onclose = (e) => {
      if (ws === socket && e.code === 4011) ticket = undefined
      if (ws === socket && e.code === 1006) metric('Connection')
      if (ws === socket)
        leave(
          e.code === 4010 ? 'Campus is closed for maintenance. Please try again later.'
          : e.code === 4011 ? 'Admin link expired. Launch again from /chu.'
          : e.code === 4003
            ? 'Campus full. Join another public campus.'
            : e.code === 4004
              ? 'This campus is empty. Join an open campus.'
              : 'Server disconnected. Select Play online to rejoin.',
        )
    }
    events.status()
  }
  function startVoice() {
    const p = (peer = new Peer(endpoint))
    p.on('connection', (c) => c.close())
    p.on('call', (call) => {
      const caller = [...players.values()].find(
        (v) => v.address === call.peer && v.voice === true && v.id !== self,
      )
      if (peer === p && caller && players.get(self)?.voice) events.acceptCall(caller.id, call)
      else call.close()
    })
    p.on('disconnected', () => {
      if (peer === p && !p.destroyed) p.reconnect()
    })
    p.on('error', (err) => {
      if (peer !== p || err.type === 'peer-unavailable' || err.type === 'webrtc') return
      peer = null
      p.destroy()
      write({ voice: false })
      events.voiceFailed()
    })
  }
  return {
    dedicated: true,
    slap: () => (pendingSwing = players.size > 0),
    confess: text => players.size > 0 && write({ confess: text }),
    report: (id, reason) => limit('report', performance.now()) && write({ report: [id, reason] }),
    join,
    leave,
    start(callbacks) {
      events = callbacks
      setInterval(() => {
        if (!players.size) return
        const now = performance.now()
        if (now >= nextPing) {
          write(clock.ping(now))
          nextPing = now + 3000
        }
        const state = events.snapshot()
        write(state)
        if (pendingSwing && state.item === 'hand') write({ slap:true })
        pendingSwing = false
      }, 75)
      window.addEventListener('pagehide', () => {
        if (socket) leave()
      })
    },
    send(data) {
      if (!players.size) return false
      const msg = decodeMessage(data)
      if (
        !msg ||
        !['chat', 'voice', 'shot', 'order', 'song', 'life'].includes(msg.type) ||
        !limit(msg.type, performance.now())
      )
        return false
      if (msg.type === 'voice' && msg.ready && !peer) startVoice()
      return write(data)
    },
    pause: (value) => write({ pause: value }),
    call(id, stream) {
      const address = players.get(id)?.address
      if (peer?.open && address && players.get(self)?.voice === true) return peer.call(address, stream)
    },
    get players() {
      return players
    },
    get online() {
      return players.size > 0
    },
    get joining() {
      return !!socket && !players.size
    },
    get host() {
      return !players.size
    },
    get self() {
      return self
    },
    get campus() {
      return campus
    },
  }
}
