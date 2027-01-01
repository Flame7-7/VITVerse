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
test('dashboard needs owner approval, rejects wrong origins and expires on logout', async () => {
  const root = 'https://vitverse-campus-production.up.railway.app'
  const route = dashboard(
    analytics(),
    () => false,
    'page',
    'https://example.org',
    async (token) => token === 'verified',
  )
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
  const r = await call('start', '{}')
  cookie = r.headers.get('set-cookie').split(';')[0]
  const { code } = await r.json()
  assert.equal((await call('approve', code, 'fake')).status, 403)
  assert.equal((await call('stats')).status, 403)
  assert.equal((await call('approve', code, 'verified')).status, 200)
  assert.equal((await call('approve', code, 'verified')).status, 403)
  assert.equal((await call('stats')).status, 200)
  assert.equal((await call('review', '{}', '', 'https://example.org')).status, 403)
  await call('logout', '{}')
  assert.equal((await call('stats')).status, 403)
})
