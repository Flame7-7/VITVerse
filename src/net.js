import { hostClock } from './stageTime.js'
import Peer from 'peerjs'
import {
  CAPACITY,
  MAX_CAMPUS,
  readHello,
  decodeMessage,
  readRoomPacket,
  uniqueName,
  firstSeat,
  roomKey,
  validName,
  validAddress,
  validId,
  createLimiter,
} from './protocol.js'

const STALE_MS = 15000
const MAX_BUFFER = 65536

// One public PeerJS address per campus. Only the room host accepts new guests.
// Guests transmit their own state, never a list of other players.
export function createNetwork() {
  let callbacks,
    peer,
    upstream,
    active = false,
    joining = false,
    self = 0,
    campus = 0,
    nickname = '',
    deadline
  let roster = new Map(),
    lastFrame = 0,
    localLimit = createLimiter()
  const clock = hostClock()
  let nextPing = 0
  const guests = new Map(),
    pending = new Set(),
    latest = new Map()
  function update(next) {
    const previous = roster
    roster = next
    callbacks.roster(previous, next)
  }
  function disposePeer() {
    clock.reset()
    nextPing = 0
    clearTimeout(deadline)
    const prev = peer
    peer = null
    upstream = null
    for (const entry of pending) clearTimeout(entry.timer)
    pending.clear()
    guests.clear()
    latest.clear()
    prev?.destroy()
  }
  function leave(reason = '') {
    const wasActive = active
    active = false
    joining = false
    disposePeer()
    self = 0
    campus = 0
    if (wasActive) update(new Map())
    callbacks.status(reason)
  }

  function deadlineFor(message) {
    clearTimeout(deadline)
    deadline = setTimeout(() => leave(message), 18000)
  }
  function write(c, data, volatile = false) {
    if (!c?.open) return
    if (volatile && (c.bufferSize > 0 || c.dataChannel?.bufferedAmount > MAX_BUFFER)) return
    c.send(data)
  }
  function publishRoster() {
    const list = Array.from(roster.values())
    const withoutAddresses = list.map((p) => ({ ...p, address: null }))
    for (const [id, { link }] of guests) {
      write(link, { roster: roster.get(id).voice ? list : withoutAddresses, you: id })
    }
  }
  function updateVoice(id, mode) {
    const player = roster.get(id)
    if (!player || player.voice === mode) return
    const address = mode ? (id === 0 ? peer.id : guests.get(id)?.link.peer) : null
    if (mode && !validAddress(address)) return
    const next = new Map(roster)
    next.set(id, { ...player, voice: mode, address })
    update(next)
    publishRoster()
  }
  // This action exists only in the host's local UI. A data packet cannot request it.
  function kick(id) {
    if (!active || self !== 0 || !validId(id) || id === 0) return false
    const guest = guests.get(id)
    if (!guest) return false
    write(guest.link, { kicked: true })
    remove(id, guest.link, true)
    return true
  }
  function remove(id, link, kicked = false) {
    if (guests.get(id)?.link !== link) return
    guests.delete(id)
    latest.delete(id)
    const next = new Map(roster)
    next.delete(id)
    update(next)
    publishRoster()
    // Remove authority immediately. Leave the transport open just long enough
    // to deliver the notice. Any late data fails the membership check.
    if (kicked) setTimeout(() => link.close(), 500)
    else link.close()
  }
  function routeFromGuest(id, data, entry) {
    const message = decodeMessage(data)
    if (!message || !entry.allow(message.type, performance.now())) return
    if (message.type === 'ping') return write(entry.link, { echo: message.stamp, server: performance.now() })
    if (message.type === 'order') {
      const now = performance.now()
      if (!entry.window || now - entry.window > 1000) {
        entry.window = now
        entry.count = 0
      }
      if (++entry.count > 18 && message.order[2] !== 'leave') return
      return callbacks.event(id, message)
    }
    if (message.type === 'song' || message.type === 'life') return callbacks.event(id, message)
    if (message.type === 'shot' && performance.now() - entry.seen < 500)
      return callbacks.shot(latest.get(id)?.pos, message.yaw, id)
    if (message.type === 'voice') return updateVoice(id, message.ready)
    if (message.type === 'state') {
      entry.seen = performance.now()
      const { type, ...state } = message
      latest.set(id, state)
      callbacks.state(id, message)
      return
    }
    if (message.type === 'chat') {
      for (const [other, guest] of guests) if (id !== other) write(guest.link, { from: id, data })
    } else return
    callbacks.event(id, message)
  }
  function accept(link) {
    if (
      !active ||
      self !== 0 ||
      !validAddress(link.peer) ||
      pending.size >= CAPACITY ||
      link.serialization !== 'json'
    ) {
      link.close()
      return
    }
    const entry = { link, allow: createLimiter(), seen: performance.now() }
    let id
    pending.add(entry)
    const close = () => {
      pending.delete(entry)
      clearTimeout(entry.timer)
      if (id !== undefined) remove(id, link)
      else if (link.open) link.close()
    }
    entry.timer = setTimeout(() => {
      close()
      link.close()
    }, 12000)
    link.on('close', close)
    link.on('error', close)
    link.on('data', (data) => {
      if (!active || !link.open) return
      if (guests.get(id) === entry) return routeFromGuest(id, data, entry)
      if (!pending.delete(entry)) return
      clearTimeout(entry.timer)
      const name = readHello(data)
      if (!name || Array.from(guests.values()).some((g) => g.link.peer === link.peer)) return link.close()
      const free = firstSeat(roster)
      if (free === null) {
        write(link, { full: true })
        setTimeout(() => link.close(), 750)
        return
      }
      id = free
      entry.seen = performance.now()
      guests.set(id, entry)
      const next = new Map(roster)
      next.set(id, { id, name: uniqueName(name, roster.values()), voice: false, address: null })
      update(next)
      publishRoster()
    })
  }

  function handlePacket(data, preferred) {
    const packet = readRoomPacket(data)
    if (!packet) return
    if (packet.type === 'boards') {
      if (active && packet.boards.every((b) => b.seats.every((id) => roster.has(id))))
        callbacks.boards(packet.boards)
      return
    }
    if (packet.type === 'kicked') {
      if (active) leave('The host removed you from this campus.')
      return
    }
    if (packet.type === 'full') {
      if (joining) {
        if (preferred) leave('That campus is full. Join the next available campus instead.')
        else tryCampus(campus + 1, false)
      }
      return
    }
    if (packet.type === 'roster') {
      if (active && packet.you !== self) return
      for (const player of packet.roster.values()) {
        if (!player.address) continue
        if (player.id === 0 && player.address !== upstream.peer) return
        if (player.id === packet.you && player.address !== peer.id) return
        if (player.id !== 0 && player.id !== packet.you && !/^[A-Za-z0-9_-]{1,80}$/.test(player.address))
          return
        if (player.id !== packet.you && player.address === peer.id) return
      }
      if (joining) {
        clearTimeout(deadline)
        self = packet.you
        active = true
        joining = false
        lastFrame = performance.now()
      }
      update(packet.roster)
      callbacks.status()
      return
    }
    if (!active) return
    if (packet.type === 'activities') return callbacks.activities(packet.value)
    if (packet.type === 'pong') return clock.reply(packet.echo, packet.server, performance.now())
    if (packet.type === 'frame') {
      lastFrame = performance.now()
      if (packet.ball) callbacks.receiveBall(packet.ball)
      for (const [id, state] of packet.states)
        if (id !== self && roster.has(id)) callbacks.state(id, state, clock.age(packet.sent, lastFrame))
    } else if (packet.type === 'event' && packet.from !== self && roster.has(packet.from)) {
      if (packet.message.type === 'chat') {
        callbacks.event(packet.from, packet.message)
      }
    }
  }
  function connectToHost(p, preferred) {
    const link = p.connect(roomKey(location.origin, campus), { reliable: true, serialization: 'json' })
    upstream = link
    link.on('open', () => {
      if (link === upstream) write(link, { hello: nickname })
    })
    link.on('data', (data) => {
      if (link === upstream) handlePacket(data, preferred)
    })
    const lost = () => {
      if (upstream === link)
        leave(
          active ? 'Campus host left. Join a public campus again.' : 'Campus unavailable. Try joining again.',
        )
    }
    link.on('close', lost)
    link.on('error', lost)
  }
  function tryCampus(number, preferred, claim = false) {
    disposePeer()
    if (number > MAX_CAMPUS) return leave('All campuses are full. Please try again later.')
    campus = number
    deadlineFor('Campus connection timed out. Check your network and try again.')
    const p = claim ? new Peer(roomKey(location.origin, number)) : new Peer()
    peer = p
    p.on('connection', (c) => {
      if (peer === p && claim) accept(c)
      else c.close()
    })
    p.on('call', (c) => {
      const caller = Array.from(roster.values()).find(
        (player) => player.address === c.peer && player.id !== self && player.voice === true,
      )
      if (p === peer && active && roster.get(self)?.voice && caller) callbacks.acceptCall(caller.id, c)
      else c.close()
    })
    p.on('open', () => {
      if (peer !== p || !joining) return
      if (!claim) return connectToHost(p, preferred)
      clearTimeout(deadline)
      joining = false
      active = true
      self = 0
      update(new Map([[0, { id: 0, name: nickname, voice: false, address: null }]]))
      callbacks.status()
    })
    p.on('error', (e) => {
      if (peer !== p) return
      if (joining && e.type === 'peer-unavailable' && !claim) {
        // A link may point to an existing public room, but can't reserve an empty room.
        if (preferred && number !== 1)
          return leave('That campus has closed. Join an available campus instead.')
        tryCampus(number, false, true)
      } else if (joining && claim && e.type === 'unavailable-id') {
        // Another browser won the simultaneous host claim.
        tryCampus(number, false)
      } else if (joining || ['server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        leave('Connection failed. Check your network and try again.')
      }
    })
    p.on('disconnected', () => {
      if (peer !== p || !active) return
      try {
        p.reconnect()
      } catch {
        leave('Campus connection lost. Please rejoin.')
      }
    })
    p.on('close', () => {
      if (peer === p) leave('Campus connection closed. Please rejoin.')
    })
  }
  function join(name, number) {
    if (active || joining || !validName(name)) return
    if (number != null && (!Number.isInteger(number) || number < 1 || number > MAX_CAMPUS)) return
    nickname = name
    joining = true
    localLimit = createLimiter()
    tryCampus(number || 1, !!number)
    callbacks.status()
  }
  function send(data) {
    const message = decodeMessage(data)
    if (!active || !message || message.type === 'state' || !localLimit(message.type, performance.now()))
      return false
    if (message.type === 'voice') {
      if (self === 0) updateVoice(0, message.ready)
      else write(upstream, data)
      return true
    }
    if (
      message.type === 'song' ||
      message.type === 'order' ||
      message.type === 'shot' ||
      message.type === 'life'
    ) {
      if (self === 0) return false
      write(upstream, data)
      return true
    }
    if (message.type !== 'chat') return false
    if (self !== 0) write(upstream, data)
    else for (const { link } of guests.values()) write(link, { from: 0, data })
    return true
  }
  function tick() {
    if (!active) return
    const now = performance.now()
    if (self !== 0) {
      if (now - lastFrame > STALE_MS) return leave('Campus host stopped responding. Please rejoin.')
      if (now >= nextPing) {
        write(upstream, clock.ping(now))
        nextPing = now + 3000
      }
      write(upstream, callbacks.snapshot(), true)
      return
    }
    for (const [id, guest] of guests) if (now - guest.seen > STALE_MS) remove(id, guest.link)
    if (!guests.size) return
    const frame = [{ id: 0, state: callbacks.snapshot() }]
    for (const [id, state] of latest) frame.push({ id, state })
    const ball = callbacks.ball()
    for (const { link } of guests.values()) write(link, { frame, sent: now, ball }, true)
  }
  function start(events) {
    callbacks = events
    setInterval(tick, 75)
    window.addEventListener('pagehide', () => {
      if (active || joining) leave()
    })
  }
  function call(id, stream) {
    const target = roster.get(id)
    if (
      active &&
      peer.open &&
      roster.get(self)?.voice === true &&
      id !== self &&
      target?.voice &&
      target.address
    )
      return peer.call(target.address, stream)
  }
  return {
    activities(value) {
      if (active && self === 0) for (const { link } of guests.values()) write(link, { activities: value })
    },
    join,
    leave,
    kick,
    send,
    start,
    call,
    get host() {
      return self === 0
    },
    get online() {
      return active
    },
    get joining() {
      return joining
    },
    get self() {
      return self
    },
    get players() {
      return roster
    },
    publishBoards(boards) {
      if (active && self === 0) for (const { link } of guests.values()) write(link, { boards })
    },
    get campus() {
      return campus
    },
  }
}
