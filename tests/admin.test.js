import { createCampusHub } from '../campusHub.js'
import { EventEmitter } from 'node:events'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analytics } from '../admin/stats.js'
import { dashboard } from '../admin/access.js'
import { randomUUID } from 'node:crypto'
test('visitor attribution, deduplication, play time and reports follow a session', () => {
  let t = Date.UTC(2026, 6, 2, 3)
  const stats = analytics(() => t)
  const id = randomUUID(),
    event = { id, kind: 'visit', device: 'Mobile', source: 'Reddit' }
  stats.event(event)
  stats.event(event)
  const a = { number: 1, id: 0 },
    b = { number: 1, id: 1, name: 'Test' }
  stats.join(a, id)
  stats.join(b, id)
  stats.report(a, b, 0)
  const d = stats.snapshot()
  assert.equal(d.online, 2)
  assert.equal(d.total, 1)
  assert.equal(d.sources.Reddit, 1)
  assert.equal(d.days.at(-1).players, 1)
  t += 12000
  stats.leave(b)
  assert.equal(stats.snapshot().avg, 12)
  stats.join({ ...b }, randomUUID())
  assert.equal(
    stats.moderate(d.reports[0].id, 'kick', () => assert.fail()),
    false,
  )
  t += 86400000
  stats.event(event)
  assert.equal(stats.snapshot().returning, 1)
  assert.equal(stats.snapshot().days.at(-2).visits, 1)
  assert.equal(stats.event({ ...event, source: '<img>' }), false)
})
test('dashboard needs owner approval, rejects wrong origins and expires on logout', async t => {
  const hub = createCampusHub()
  t.after(hub.stop)
  const root = 'https://vitverse-campus-production.up.railway.app'
  const route = dashboard(
    analytics(),
    () => false,
    'page',
    'https://example.org',
    async (token) => token === 'verified',
    hub,
  )
  assert.equal(await (await route(new Request(root + '/chu'))).text(), 'page')
  let cookie = ''
  const call = (path, body, token = '', origin = root) =>
    route(
      new Request(root + '/admin/' + path, {
        method: body ? 'POST' : 'GET',
        body,
        headers: {
          origin,
          cookie,
          authorization: 'Bearer ' + token,
          'content-length': String(body?.length || 0),
        },
      }),
    )
  assert.equal((await call('stats')).status, 403)
  assert.equal((await call('pause', '{}')).status, 403)
  assert.equal((await call('launch', '{}')).status, 403)
  assert.equal((await call('news', '{"text":"test"}')).status,403)
  const r = await call('start', '{}')
  cookie = r.headers.get('set-cookie').split(';')[0]
  const { code } = await r.json()
  assert.equal((await call('approve', code, 'fake')).status, 403)
  assert.equal((await call('stats')).status, 403)
  assert.equal((await call('approve', code, 'verified')).status, 200)
  assert.equal((await call('approve', code, 'verified')).status, 403)
  assert.equal((await call('stats')).status, 200)
  assert.equal((await call('review', '{}', '', 'https://example.org')).status, 403)
  const news = async () => (await route(new Request(root+'/news'))).json()
  assert.equal((await call('news', '{"text":"  "}')).status,400)
  assert.equal((await call('news', JSON.stringify({text:'a'.repeat(241)}))).status,400)
  assert.equal((await call('news', '{"text":"Hello campus"}')).status,200)
  const [item] = await news()
  assert.equal(item.text,'Hello campus')
  assert.equal((await call('news', JSON.stringify({remove:item.id}))).status,200)
  assert.deepEqual(await news(),[])
  function join(extra = {}) {
    const ws = new EventEmitter()
    ws.readyState = 1
    ws.packets = []
    ws.send = raw => ws.packets.push(JSON.parse(raw))
    ws.close = code => {
      ws.code = code
      ws.readyState = 3
      ws.emit('close')
    }
    hub.connect(ws)
    ws.emit('message', JSON.stringify({ hello: 'Player', target: 0, ...extra }))
    return ws
  }
  const { url } = await (await call('launch', '{}')).json()
  const ticket = new URL(url).hash.slice(7)
  const owner = join({ ticket })
  const guest = join()
  const wall = async () => (await route(new Request(root + '/confessions'))).json()
  guest.emit('message', JSON.stringify({ confess: 'I miss the canteen.' }))
  guest.emit('message', JSON.stringify({ confess: 'duplicate' }))
  assert.deepEqual(await wall(), [])
  const [pending] = (await (await call('stats')).json()).notes
  assert.equal(hub.confessions.length, 1)
  const review = action => JSON.stringify({ id: pending.id, action })
  assert.equal((await call('note', review('publish'), '', 'https://example.org')).status, 403)
  await call('note', review('publish'))
  assert.deepEqual(await wall(), ['I miss the canteen.'])
  await call('note', review('remove'))
  assert.deepEqual(await wall(), [])
  assert.deepEqual(guest.packets.find(p => p.admins).admins, [0])
  assert.equal(join({ admin: true }).code, 1008)
  assert.equal(join({ ticket }).code, 4011)
  hub.issue('expired', () => true, Date.now()-1)
  assert.equal(join({ ticket: 'expired' }).code, 4011)
  assert.equal((await call('pause', '{}')).status, 200)
  assert.equal(owner.code, 4010)
  assert.equal(guest.code, 4010)
  assert.equal(join().code, 4010)
  assert.equal((await (await call('stats')).json()).paused, true)
  await call('resume', '{}')
  const back = join()
  assert.ok(back.packets.some(p => p.roster))
  back.close(1000)
  await call('logout', '{}')
  assert.equal((await call('stats')).status, 403)
})

test('imported aggregates combine with live counts without fabricating sessions or chart points', () => {
  let t = Date.parse('2026-04-02T23:55:00+05:30')
  const seed = { since:t-600000, at:t, total:12, returning:2, activeToday:4, peak:3, avg:100,
    finished:2, visits:15, joins:2, reddit:5, redditJoins:1, solo:3 }
  const a = analytics(() => t, seed)
  const first = a.snapshot()
  assert.equal(first.online, 0)
  assert.equal(first.activeToday, 4)
  assert.equal(first.days.at(-1).players, 0)
  assert.equal(first.avg, 100)
  const id = randomUUID(), p = {}
  a.event({kind:'visit', id, device:'Mobile', source:'Reddit'})
  a.join(p,id)
  t += 40000
  a.leave(p)
  const d = a.snapshot()
  assert.equal(d.avg, 80)
  assert.equal(d.peak, 3)
  assert.equal(d.total, 13)
  assert.equal(d.activeToday, 5)
  assert.equal(d.redditJoins, 2)
  assert.equal(Object.values(d.sources).reduce((a,b)=>a+b), 16)
  t += 300000
  assert.equal(a.snapshot().activeToday, 0)
  assert.equal(analytics(() => t, seed).snapshot().total, 12)
})

test('CSV history retains chart data without counting active browsers twice', () => {
  const t = Date.UTC(2026, 6, 2, 3)
  const slot = Math.floor((t+19800000)/3600000)
  const seed = {since:t-600000, at:t, total:12, returning:2, activeToday:4, peak:3, avg:100,
    finished:5, visits:15, joins:5, reddit:3, redditJoins:1, solo:1,
    history:{sources:{Reddit:3,Direct:12},days:[[Math.floor(slot/24),8,3,4,3]],hours:[[slot,2,1,1,1]]}}
  const a = analytics(()=>t,seed)
  assert.equal(a.snapshot().activeToday,4)
  assert.equal(a.snapshot().days.at(-1).players,3)
  assert.equal(a.snapshot().hours.at(-1).visits,2)
  assert.equal(Object.values(a.snapshot().sources).reduce((x,y)=>x+y),15)
  a.join({number:1,id:0,name:'Test'},randomUUID())
  assert.equal(a.snapshot().activeToday,5)
})
