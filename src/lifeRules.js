import { track, scale } from './campusLayout.js'
import { stageSite } from './stage.js'
import { CAPACITY } from './capacity.js'

export const houses = [
  'Block 1',
  'Block 2',
  'Block 3',
  'Block 4',
  'Block 5',
  'Block 6',
  'Block 7',
  'Block 8',
  'G1',
  'G2',
]
export const stalls = [
  [247, 434],
  [258, 430],
  [269, 434],
]
export const gates = []
const stage = stageSite(scale),
  r = track.radius - track.lane / 2,
  a = track.straight / 2
for (let k of [1, -1]) {
  for (const [x, z] of [
    [0, -r],
    [a, -r],
    [a + r * 0.707, -r * 0.707],
    [a + r, 0],
    [a + r * 0.707, r * 0.707],
    [a, r],
  ]) {
    const c = Math.cos(track.angle),
      s = Math.sin(track.angle)
    gates.push([track.x * scale + k * (x * c + z * s), track.z * scale + k * (z * c - x * s)])
  }
}
const num = (v, max) => Number.isInteger(v) && v >= 0 && v <= max
const uid = (id) => num(id, CAPACITY - 1)
const ids = (v) => Array.isArray(v) && v.length <= CAPACITY && new Set(v).size === v.length && v.every(uid)
const tuple = (arr, n) => Array.isArray(arr) && arr.length === n
const limits = {
  team: 9,
  queue: 0,
  start: 0,
  leave: 0,
  festival: 1,
  group: 3,
  cancel: 0,
  lap: 1,
  dance: 1,
  room: 81,
}
export const validCommand = (v) =>
  tuple(v, 2) && typeof v[0] === 'string' && Object.hasOwn(limits, v[0]) && num(v[1], limits[v[0]])
export function validLife(s) {
  if (!tuple(s, 7)) return false
  const [now, scores, rows, round, group, fest, week] = s
  if (
    !num(now, Number.MAX_SAFE_INTEGER) ||
    !num(week, 1e6) ||
    !tuple(scores, 10) ||
    !scores.every((n) => num(n, 1e9))
  )
    return false
  if (
    !Array.isArray(rows) ||
    rows.length > CAPACITY ||
    !rows.every(
      (v) =>
        tuple(v, 9) &&
        uid(v[0]) &&
        num(v[1], 10) &&
        num(v[2], 1e9) &&
        num(v[3], 12) &&
        num(v[4], 600000) &&
        num(v[5], 7) &&
        num(v[6], 81) &&
        num(v[7], 5) &&
        num(v[8], 1e9),
    ) ||
    !ids(rows.map((v) => v[0]))
  )
    return false
  return (
    tuple(round, 5) &&
    num(round[0], 5) &&
    num(round[1], 200000) &&
    uid(round[2]) &&
    ids(round[3]) &&
    ids(round[4]) &&
    tuple(group, 3) &&
    num(group[0], 3) &&
    num(group[1], 45000) &&
    ids(group[2]) &&
    tuple(fest, 2) &&
    num(fest[0], 1) &&
    num(fest[1], 300000)
  )
}
// Monday midnight in India. No player identity is needed for the team totals.
const weekNumber = () => Math.floor((Date.now() + 3 * 86400000 + 19800000) / 604800000)
export function standings() {
  return { week: weekNumber(), points: Array(10).fill(0) }
}
const distance = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[1])
const onFoot = (s) =>
  s &&
  s.pos[0] >= -59 &&
  s.pos[0] <= 807 &&
  s.pos[2] >= -11 &&
  s.pos[2] <= 641 &&
  s.pos[1] >= -0.15 &&
  s.pos[1] < 6 &&
  !['fly', 'glide', 'pedal', 'scoot', 'bike', 'scooter'].includes(s.action)
export const promptAt = (t) => [1, 3, 2, 5, 6, 8, 7, 4][Math.floor(t / 5000) % 8]
export function competition(totals = standings(), clock = () => performance.now()) {
  const people = new Map(),
    queue = new Set(),
    caught = new Set(),
    group = new Set()
  let phase = 0,
    until = 0,
    seeker = 0,
    next = 0,
    style = 0,
    started = 0,
    theme = 0,
    end = 0,
    scorer = null,
    previous = 0
  // Phases are lobby, hiding, search, seeker won, hiders won and cancelled.
  function finish(outcome, t) {
    phase = outcome
    until = t + 9000
  }
  function drop(id, t) {
    if (!queue.delete(id)) return
    caught.delete(id)
    if (phase === 1 || phase === 2) {
      if (id === seeker || queue.size < 2) finish(5, t)
      else if (caught.size === queue.size - 1) finish(3, t)
    }
  }
  function roster(ids) {
    const t = clock()
    for (const id of people.keys())
      if (!ids.has(id)) {
        drop(id, t)
        group.delete(id)
        people.delete(id)
        if (scorer === id) scorer = null
      }
    for (const id of ids.keys())
      if (!people.has(id))
        people.set(id, {
          id,
          week: weekNumber(),
          team: 10,
          points: 0,
          gate: 0,
          best: 0,
          mask: 0,
          room: 0,
          dance: 0,
          won: 0,
        })
  }
  function score(p, n) {
    if (p.team !== 10) {
      totals.points[p.team] += n
      p.points += n
    }
  }
  function command(id, value) {
    if (!validCommand(value)) return
    const p = people.get(id),
      t = clock(),
      [key, n] = value
    if (!p) return
    if (key === 'team' && !p.points && !p.gate && !p.dance) p.team = n
    if (key === 'room') p.room = n
    if (key === 'queue' && !phase) queue.add(id)
    if (key === 'leave') drop(id, t)
    if (key === 'start' && !phase && queue.has(id) && queue.size >= 2) {
      phase = 1
      until = t + 30000
      seeker = [...queue][next++ % queue.size]
      for (const who of queue) {
        const v = people.get(who)
        v.prev = null
        v.gate = v.dance = 0
        group.delete(who)
      }
    }
    if (key === 'festival' && t >= end) {
      end = t + 300000
      theme = n
      for (const v of people.values()) v.mask = 0
    }
    if (key === 'cancel') group.delete(id)
    if ((phase === 1 || phase === 2) && queue.has(id)) return
    if (key === 'group') {
      if (!group.size || t >= started + 45000) {
        style = n
        started = t
        group.clear()
      }
      if (style === n && !p.dance && !p.gate) group.add(id)
    }
    if (key === 'lap' || key === 'dance') group.delete(id)
    if (key === 'lap') {
      p.gate = n
      p.race = t
      p.split = t
      p.dance = 0
    }
    if (key === 'dance') {
      p.dance = n
      p.turn = -1
      p.gate = 0
    }
  }
  function tick(state, goals = 0) {
    const t = Math.floor(clock()),
      week = weekNumber()
    if (totals.week !== week) {
      totals.week = week
      totals.points.fill(0)
    }
    if (goals > previous && people.has(scorer)) {
      score(people.get(scorer), 3)
      scorer = null
    }
    previous = goals
    if (t - started >= 45000) group.clear()
    if (phase && t >= until) {
      if (phase === 1) {
        phase = 2
        until = t + 150000
      } else if (phase === 2) finish(4, t)
      else {
        phase = 0
        queue.clear()
        caught.clear()
        until = 0
      }
    }
    const hunter = state(seeker)
    for (const p of people.values()) {
      const id = p.id,
        s = state(id)
      if (p.week !== week) {
        p.week = week
        p.points = 0
      }
      if (!s) continue
      const pos = s.pos
      if (
        (phase === 1 || phase === 2) &&
        queue.has(id) &&
        !caught.has(id) &&
        t > (phase === 1 ? until - 27500 : 0)
      ) {
        const last = p.prev
        if (!onFoot(s) || (last && distance(pos, [last[0], last[2]]) > 6 + (22 * (t - p.when)) / 1000)) {
          drop(id, t)
        } else if (
          phase === 2 &&
          id !== seeker &&
          hunter &&
          onFoot(hunter) &&
          Math.hypot(...pos.slice(0, 3).map((v, i) => v - hunter.pos[i])) < 2.65
        ) {
          caught.add(id)
          if (caught.size === queue.size - 1) finish(3, t)
        }
        p.prev = pos
        p.when = t
      }
      if (p.gate) {
        const target = gates[p.gate % gates.length]
        if (t - p.race > 180000 || (t - p.race > 2000 && !onFoot(s))) p.gate = 0
        else if (onFoot(s) && pos[1] < 1 && distance(pos, target) < 4.1) {
          const last = gates[p.gate - 1],
            elapsed = t - p.split
          if (elapsed < (Math.hypot(last[0] - target[0], last[1] - target[1]) - 8.2) / 21) p.gate = 0
          else if (p.gate === gates.length) {
            const lap = Math.floor(t - p.race)
            p.best = Math.min(p.best || lap, lap)
            score(p, lap < 21000 ? 5 : 3)
            p.gate = 0
          } else {
            p.split = t
            p.gate++
          }
        }
      }
      if (p.dance) {
        const beat = Math.floor(t / 5000)
        if (
          p.turn !== beat &&
          t % 5000 > 900 &&
          s.action === 'dance' &&
          s.move === promptAt(t) &&
          s.club &&
          stage.onStage({ x: pos[0], y: pos[1], z: pos[2] })
        ) {
          p.turn = beat
          if (++p.dance === 6) {
            p.dance = 0
            p.won++
            score(p, 4)
          }
        }
      }
      if (end > t && onFoot(s))
        stalls.forEach((point, i) => {
          if (distance(pos, point) < 4.7) p.mask |= 1 << i
        })
    }
    const rows = Array.from(people.values(), (p) => [
      p.id,
      p.team,
      p.points,
      p.gate,
      p.best,
      p.mask,
      p.room,
      p.dance,
      p.won,
    ])
    return [
      t,
      [...totals.points],
      rows,
      [phase, Math.max(0, Math.round(until - t)), seeker, [...queue], [...caught]],
      [style, Math.max(0, Math.min(45000, Math.floor(t - started))), [...group]],
      [theme, Math.max(0, Math.round(end - t))],
      week,
    ]
  }
  return {
    roster,
    command,
    tick,
    kick(id) {
      scorer = id
    },
  }
}
