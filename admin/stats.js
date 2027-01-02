import { randomUUID } from 'node:crypto'
const hour = 3600000
const slot = (t) => Math.floor((t + 19800000) / hour)
const day = (t) => Math.floor(slot(t) / 24)
export const reasons = ['Harassment', 'Spam', 'Unsafe behaviour', 'Cheating']
const validId = (s) => typeof s === 'string' && /^[a-f0-9-]{36}$/.test(s)
function bump(map, k, n = 1) {
  map[k] = (map[k] || 0) + n
}
function zone(p) {
  if (p.onStage) return 'AB2 stage'
  if (!p.state) return ''
  const [x, , z] = p.state.pos
  if (x > 630 && x < 780 && z > 360 && z < 530) return 'Hostel & track'
  if (x > 187 && x < 350 && z > 320 && z < 435) return 'Girls’ hostels'
  if (x > 354 && x < 471 && z > 395 && z < 440) return 'Football ground'
  if (x > 357 && x < 470 && z >= 440 && z < 510) return 'AB2'
  if (x > 30 && x < 156 && z > 60 && z < 175) return 'AB1'
  return 'Other areas'
}
export function analytics(now = Date.now, baseline = null) {
  const liveSince = now()
  const since = baseline?.since ?? liveSince,
    people = new Map(),
    active = new Map(),
    hours = new Map(),
    days = new Map(),
    reports = [],
    errors = {},
    areas = {},
    activities = {},
    sources = {},
    devices = {}
  let peak = 0,
    finished = 0,
    duration = 0,
    total = 0,
    returning = 0,
    joins = 0,
    missed = 0,
    maxLag = 0,
    solo = 0,
    redditJoins = 0
  let activeOffset = baseline?.activeToday ?? 0
  if (baseline) {
    const fields = ['since','at','total','returning','activeToday','peak','avg','finished','visits','joins','reddit','redditJoins','solo']
    if (!fields.every(key => Number.isSafeInteger(baseline[key]) && baseline[key] >= 0) ||
        baseline.reddit > baseline.visits || baseline.at < baseline.since)
      throw new Error('Invalid analytics baseline')
    ;({ peak, finished, total, returning, joins, solo, redditJoins } = baseline)
    duration = baseline.avg * finished * 1000
    sources.Reddit = baseline.reddit
    sources['Other imported visits'] = baseline.visits - baseline.reddit
    // Older exports contain totals only. A full export also carries the recorded chart buckets.
    const history = baseline.history
    if (history) {
      delete sources.Reddit
      delete sources['Other imported visits']
      for (const [key, target] of Object.entries({sources, devices, activities, areas, errors})) {
        const entries = Object.entries(history[key] ?? {})
        if (key === 'sources' && entries.reduce((sum, [,n]) => sum+n, 0) !== baseline.visits)
          throw new Error('Invalid source totals')
        for (const [name, n] of entries) {
          if (!Number.isSafeInteger(n) || n < 0 || name in Object.prototype) throw new Error('Invalid metric')
          target[name] = n
        }
      }
      for (const [key, map] of Object.entries({hours, days})) {
        for (const row of history[key] ?? []) {
          if (row.length !== 5 || !row.every(n => Number.isSafeInteger(n) && n >= 0))
            throw new Error('Invalid chart bucket')
          const [slot, visits, players, joins, peak] = row
          map.set(slot,{slot, visits, players, joins, peak})
        }
      }
      // Summary may include older imports missing from the daily chart.
      activeOffset = Math.max(0, activeOffset - (days.get(day(baseline.at))?.players ?? 0))
    }
  }
  function bucket(map, k, n) {
    if (!map.has(k)) {
      map.set(k, { slot: k, visits: 0, joins: 0, peak: 0, players: 0 })
      for (const key of map.keys()) if (key <= k - n) map.delete(key)
    }
    return map.get(k)
  }
  function count(t, k) {
    for (const row of [bucket(hours, slot(t), 24), bucket(days, day(t), 30)]) {
      if (k) row[k]++
      row.peak = Math.max(row.peak, active.size)
    }
  }
  function visitor(id, t, arrival = false) {
    let v = people.get(id)
    if (!v) {
      if (people.size >= 50000) people.delete(people.keys().next().value)
      v = { day: -1, hour: -1 }
      people.set(id, v)
    }
    if (!v.seen) {
      v.seen = true
      total++
    } else if (arrival && !v.returned && day(t) > v.first) {
      returning++
      v.returned = true
    }
    v.first ??= day(t)
    return v
  }
  function played(p, t) {
    const v = visitor(p.browser, t)
    if (v.day !== day(t)) {
      v.day = day(t)
      bucket(days, v.day, 30).players++
    }
    if (v.hour !== slot(t)) {
      v.hour = slot(t)
      bucket(hours, v.hour, 24).players++
    }
  }
  function event(data) {
    if (!data || !validId(data.id)) return false
    const t = now()
    if (
      data.kind === 'visit' &&
      ['Reddit', 'Direct', 'Other', 'Invite'].includes(data.source) &&
      ['Mobile', 'Desktop'].includes(data.device)
    ) {
      const v = visitor(data.id, t, true)
      if (t - (v.visit ?? -Infinity) < 5000) return true
      v.visit = t
      v.source = data.source
      count(t, 'visits')
      bump(sources, data.source)
      bump(devices, data.device)
    } else if (data.kind === 'solo') {
      solo++
    } else if (['Startup', 'Runtime', 'Connection'].includes(data.kind)) bump(errors, data.kind)
    else return false
    return true
  }
  function join(p, id) {
    const t = now()
    p.browser = validId(id) ? id : randomUUID()
    p.ticket = randomUUID()
    p.joined = t
    active.set(p.ticket, p)
    joins++
    peak = Math.max(peak, active.size)
    visitor(p.browser, t, true)
    count(t, 'joins')
    played(p, t)
    if (people.get(p.browser)?.source === 'Reddit') redditJoins++
  }
  function leave(p) {
    if (active.delete(p.ticket)) {
      finished++
      duration += now() - p.joined
    }
  }
  let lastSample = liveSince
  function tick(dt) {
    const t = now()
    if (dt > 200) missed++
    maxLag = Math.max(maxLag, Math.round(dt - 75))
    if (t - lastSample < 10000) return
    lastSample = t
    count(t)
    for (const p of active.values()) {
      played(p, t)
      const label = zone(p)
      if (label) bump(areas, label)
    }
  }
  function report(p, target, reason) {
    if (!target || p === target || !Number.isInteger(reason) || !reasons[reason]) return
    if (reports.some((r) => r.from === p.ticket && r.ticket === target.ticket)) return
    reports.unshift({
      id: randomUUID(),
      from: p.ticket,
      ticket: target.ticket,
      at: now(),
      campus: p.number,
      name: target.name,
      reason: reasons[reason],
    })
    if (reports.length > 100) reports.pop()
  }
  function moderate(id, action, kick) {
    const r = reports.find((r) => r.id === id)
    if (!r || r.result || !['kick', 'dismiss'].includes(action)) return false
    if (action === 'kick') {
      const player = active.get(r.ticket)
      if (!player || !kick(player.number, player.id)) return false
    }
    r.result = action === 'kick' ? 'Removed' : 'Dismissed'
    return true
  }
  function snapshot() {
    const t = now()
    count(t)
    for (const player of active.values()) played(player, t)
    const series = (map, k, n) =>
      Array.from(
        { length: n },
        (_, i) => map.get(k + i - n + 1) || { slot: k + i - n + 1, visits: 0, joins: 0, players: 0, peak: 0 },
      )
    return {
      since,
      liveSince,
      importedAt: baseline?.at ?? null,
      activeToday: days.get(day(t)).players + (baseline && day(t) === day(baseline.at) ? activeOffset : 0),
      now: t,
      online: active.size,
      peak,
      total,
      returning,
      joins,
      redditJoins,
      solo,
      finished,
      avg: finished ? Math.round(duration / finished / 1000) : 0,
      sources,
      devices,
      areas,
      activities,
      errors,
      missed,
      maxLag,
      heap: Math.round(process.memoryUsage().heapUsed / 1048576),
      hours: series(hours, slot(t), 24),
      days: series(days, day(t), 30),
      reports: reports.map(({ from, ticket, ...r }) => ({ ...r, connected: active.has(ticket) })),
    }
  }
  return { event, join, leave, tick, report, moderate, snapshot, activity: (name) => bump(activities, name) }
}
