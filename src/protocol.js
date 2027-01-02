import { football } from './campusLayout.js'
import { validLife, validCommand } from './lifeRules.js'
import { validBoard, validOrder } from './boards.js'
import { validLook, actions, dances } from './appearance.js'
const integer = (value, max) => Number.isInteger(value) && value >= 0 && value <= max
const stamp = (v) => Number.isFinite(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER
const flag = (value) => typeof value === 'boolean'
const voiceMode = (value) => flag(value) || value === 'listen'
export const validAddress = (address) =>
  typeof address === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,254}$/.test(address)
const stateFields = ['pos', 'action', 'look', 'move', 'club', 'playing', 'sound', 'time']

// Decode only the player wire format. Pose packets contain a dance index
// under "move", while a standalone "move" is a tic-tac-toe square.
export function decodeMessage(data) {
  if (!data || typeof data !== 'object' || Object.getPrototypeOf(data) !== Object.prototype) return null
  const fields = Object.keys(data)
  if (fields.length === 1) {
    switch (fields[0]) {
      case 'life':
        return validCommand(data.life) ? { type: 'life', value: data.life } : null
      case 'shot':
        return Number.isFinite(data.shot) && Math.abs(data.shot) <= 2 * Math.PI
          ? { type: 'shot', yaw: data.shot }
          : null
      case 'ping':
        return stamp(data.ping) ? { type: 'ping', stamp: data.ping } : null
      case 'order':
        return validOrder(data.order) ? { type: 'order', order: data.order } : null
      case 'song':
        return integer(data.song, 1) ? { type: 'song', song: data.song } : null
      case 'chat':
        return typeof data.chat === 'string' &&
          data.chat.trim().length > 0 &&
          data.chat.length <= 150 &&
          !/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/u.test(data.chat)
          ? { type: 'chat', text: data.chat }
          : null
      case 'voice':
        return voiceMode(data.voice) ? { type: 'voice', ready: data.voice } : null
      case 'move':
        return integer(data.move, 8) ? { type: 'square', square: data.move } : null
      case 'reset':
        return data.reset === true ? { type: 'reset' } : null
      default:
        return null
    }
  }
  const held = data.item === 'rose' || data.item === 'hand'
  if (fields.length !== stateFields.length + Number(held) || !stateFields.every((k) => Object.hasOwn(data, k))) return null
  const { pos, action, look, move, club, playing, sound, time } = data
  if (!Array.isArray(pos) || pos.length !== 4) return null
  for (let i = 0; i < 4; i++) if (!Number.isFinite(pos[i]) || Math.abs(pos[i]) >= 10000) return null
  if (
    Math.abs(pos[3]) > Math.PI * 2 ||
    !validLook(look) ||
    !actions.has(action) ||
    !integer(move, dances.length - 1) ||
    (action === 'dance') !== move > 0
  )
    return null
  if (!flag(club) || !flag(playing) || !integer(sound, 2) || !Number.isFinite(time) || time < 0) return null
  // Local files can be longer than the shared 32-second tracks.
  if (sound !== 2 && time >= 33) return null
  return {
    type: 'state',
    ...(held ? { item: data.item } : {}),
    pos: [pos[0], pos[1], pos[2], pos[3]],
    action,
    look: [...look],
    move,
    club,
    playing,
    sound,
    time,
  }
}
import { CAPACITY } from './capacity.js'
export { CAPACITY }
export const MAX_CAMPUS = 64
export const validId = (id) => integer(id, CAPACITY - 1)
export const validName = (value) =>
  typeof value === 'string' &&
  value.length <= 18 &&
  value.trim() === value &&
  /^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]*$/u.test(value)
const record = (object, count) =>
  object !== null &&
  typeof object === 'object' &&
  Object.getPrototypeOf(object) === Object.prototype &&
  Object.keys(object).length === count
const boundedList = (list) => Array.isArray(list) && list.length >= 1 && list.length <= CAPACITY

export function uniqueName(base, players) {
  const taken = new Set(Array.from(players, (p) => p.name.toLowerCase()))
  let name = base
  for (let n = 2; taken.has(name.toLowerCase()); n++) {
    const suffix = '-' + n
    const stem = base
      .slice(0, 18 - suffix.length)
      .replace(/[\ud800-\udbff]$/, '')
      .trimEnd()
    name = stem + suffix
  }
  return name
}

export function readHello(raw) {
  return record(raw, 1) && validName(raw.hello) ? raw.hello : null
}

// Only the host sends envelopes. A guest cannot attach a sender ID.
export function readRoomPacket(raw, dedicated = false) {
  if (dedicated && record(raw, 1) && integer(raw.online, CAPACITY * MAX_CAMPUS) && raw.online > 0)
    return { type: 'population', count: raw.online }
  if (record(raw, 1) && validLife(raw.activities)) return { type: 'activities', value: raw.activities }
  if (record(raw, 1) && raw.kicked === true) return { type: 'kicked' }
  if (record(raw, 1) && raw.full === true) return { type: 'full' }
  if (record(raw, 2) && validId(raw.you) && (dedicated || raw.you !== 0) && boundedList(raw.roster)) {
    const roster = new Map(),
      names = new Set(),
      addresses = new Set()
    for (const player of raw.roster) {
      if (
        !record(player, 4) ||
        !validId(player.id) ||
        !validName(player.name) ||
        !voiceMode(player.voice) ||
        roster.has(player.id) ||
        names.has(player.name.toLowerCase())
      )
        return null
      const { id, name, voice, address } = player
      if (address !== null) {
        if (!voice || !validAddress(address) || addresses.has(address)) return null
        addresses.add(address)
      }
      roster.set(id, { id, name, voice, address })
      names.add(name.toLowerCase())
    }
    if ((!dedicated && raw.roster[0].id !== 0) || !roster.has(raw.you)) return null
    // The host only distributes audio endpoints among opted-in participants.
    for (const p of roster.values())
      if (Boolean(roster.get(raw.you).voice && p.voice) !== Boolean(p.address)) return null
    return { type: 'roster', you: raw.you, roster }
  }
  if (
    record(raw, 1) &&
    Array.isArray(raw.boards) &&
    raw.boards.length === 3 &&
    validBoard(raw.boards[0], 0) &&
    validBoard(raw.boards[1], 1) &&
    validBoard(raw.boards[2], 2) &&
    raw.boards.every((b, i) => b.seats.every((id) => raw.boards.findIndex((t) => t.seats.includes(id)) === i))
  )
    return { type: 'boards', boards: raw.boards }
  if (record(raw, 2) && stamp(raw.echo) && stamp(raw.server))
    return { type: 'pong', echo: raw.echo, server: raw.server }
  const ball = raw?.ball
  if (
    ball !== undefined &&
    (!Array.isArray(ball) ||
      ball.length !== 5 ||
      !Number.isFinite(ball[0]) ||
      Math.abs(ball[0]) > football.length / 2 + 2 ||
      !Number.isFinite(ball[1]) ||
      Math.abs(ball[1]) > football.width / 2 ||
      !integer(ball[2], Number.MAX_SAFE_INTEGER) ||
      !integer(ball[3], Number.MAX_SAFE_INTEGER) ||
      !flag(ball[4]))
  )
    return null
  const music = raw?.music
  const frameFormat = dedicated
    ? record(raw, 4) &&
      ball &&
      stamp(raw.sent) &&
      Array.isArray(music) &&
      music.length === 3 &&
      integer(music[0], 1) &&
      stamp(music[1]) &&
      music[1] < 32 &&
      flag(music[2])
    : record(raw, 1) || (record(raw, ball ? 3 : 2) && stamp(raw.sent))
  if (frameFormat && boundedList(raw.frame)) {
    const states = new Map()
    for (const item of raw.frame) {
      if (!record(item, 2) || !validId(item.id) || states.has(item.id)) return null
      const state = decodeMessage(item.state)
      if (state?.type !== 'state') return null
      states.set(item.id, state)
    }
    return dedicated || states.has(0) ? { type: 'frame', states, sent: raw.sent, ball, music } : null
  }
  if (record(raw, 2) && validId(raw.from)) {
    const message = decodeMessage(raw.data)
    if (message && message.type === 'chat') return { type: 'event', from: raw.from, message }
  }
  return null
}

export function firstSeat(players) {
  for (let i = 1; i < CAPACITY; i++) if (!players.has(i)) return i
  return null
}

// One public namespace per deployment, shared by all visits regardless of query or fragment.
export function roomKey(origin, campus) {
  return (
    'vitverse-v5-' +
    Array.from(new TextEncoder().encode(origin), (n) => n.toString(16).padStart(2, '0')).join('') +
    '-' +
    campus
  )
}
export function requestedCampus(hash) {
  const match = /^#campus-([1-9]\d?)$/.exec(hash)
  return match && Number(match[1]) <= MAX_CAMPUS ? Number(match[1]) : null
}

export function createLimiter() {
  const stamps = new Map()
  return (kind, now) => {
    const delay = {
      life: 80,
      ping: 500,
      shot: 250,
      state: 25,
      chat: 700,
      report: 3000,
      voice: 0,
      order: 0,
      song: 1000,
      reset: 800,
      square: 100,
    }[kind]
    if (delay === undefined || now - (stamps.get(kind) ?? -Infinity) < delay) return false
    stamps.set(kind, now)
    return true
  }
}
