import { randomUUID } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'
const issuer = 'https://token.actions.githubusercontent.com'
const keys = createRemoteJWKSet(new URL(issuer + '/.well-known/jwks'))
const host = 'https://vitverse-campus-production.up.railway.app'
export async function approve(token, code) {
  const { payload } = await jwtVerify(token, keys, {
    issuer,
    audience: host + '/admin/' + code,
    algorithms: ['RS256'],
    maxTokenAge: '3m',
  })
  return (
    payload.repository_id === '1520294323' &&
    payload.actor_id === '181438137' &&
    payload.repository_owner_id === '181438137' &&
    payload.event_name === 'workflow_dispatch' &&
    payload.ref === 'refs/heads/main' &&
    payload.workflow_ref === 'Flame7-7/VITVerse/.github/workflows/dashboard.yml@refs/heads/main' &&
    String(payload.run_attempt) === '1'
  )
}
export function dashboard(stats, kick, html, gameOrigin, verify = approve, hub) {
  const sessions = new Map()
  const headers = {
    'cache-control': 'private, no-store',
    'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff',
    'content-security-policy':
      "default-src 'none';script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none';form-action 'none'",
  }
  let epoch = 0,
    events = 0
  return async function route(req) {
    const path = new URL(req.url).pathname
    const respond = (data, status = 200, extra = {}) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...headers, 'content-type': 'application/json', ...extra },
      })
    const deny = () => respond(null, 403)
    const origin = req.headers.get('origin')
    const post = req.method === 'POST'
    const t = Date.now()
    if (path === '/visit') {
      if (!post || origin !== gameOrigin || Number(req.headers.get('content-length') || 9999) > 240)
        return deny()
      if (t > epoch) {
        epoch = t + 1000
        events = 0
      }
      if (++events > 100) return deny()
      try {
        return stats.event(await req.json()) ? respond(true) : deny()
      } catch {
        return deny()
      }
    }
    if (!post && req.method !== 'GET') return deny()
    if (!post && (path === '/chu' || path === '/chu/' || path === '/admin' || path === '/admin/'))
      return new Response(html, { headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } })
    if (hub && path === '/news' && !post) return respond(hub.news)
    if (hub && path === '/confessions' && !post)
      return respond(hub.confessions.filter(n => n.published).map(n => n.text))
    const id = req.headers.get('cookie')?.match(/(?:^|; *)__Host-vv=([a-f0-9-]+)/)?.[1]
    const cookie = (value) =>
      '__Host-vv=' + value + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + (value ? 43200 : 0)
    const s = sessions.get(id)
    if (post && path === '/admin/approve') {
      if (Number(req.headers.get('content-length') || 999) > 12) return deny()
      const code = await req.text()
      const login = [...sessions.values()].find((v) => v.code === code && !v.approved && v.until > t)
      if (!login) return deny()
      try {
        const token = req.headers.get('authorization')
        if (!token?.startsWith('Bearer ') || !(await verify(token.slice(7), code))) return deny()
      } catch {
        return deny()
      }
      login.approved = true
      login.until = t + 43200000
      return respond(true)
    }
    if (post && origin !== host) return deny()
    if (path === '/admin/start' && post) {
      for (const [k, v] of sessions) if (v.until <= t) sessions.delete(k)
      if (sessions.size >= 200) return respond(null, 429)
      if (s) sessions.delete(id)
      const session = randomUUID(),
        code = randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()
      sessions.set(session, { code, until: t + 600000 })
      return respond({ code }, 200, { 'set-cookie': cookie(session) })
    }
    if (post && path === '/admin/logout') {
      sessions.delete(id)
      return respond(true, 200, { 'set-cookie': cookie('') })
    }
    if (!s || s.until < t || !s.approved) return deny()
    if (path === '/admin/stats' && !post) return respond({ ...stats.snapshot(), paused: hub?.paused ?? false, news: hub?.news ?? [], notes: hub?.confessions ?? [] })
    if (hub && post && path === '/admin/news' && Number(req.headers.get('content-length') || Infinity) <= 1536) {
      try {
        return hub.updateNews(await req.json()) ? respond(true) : respond(false, 400)
      } catch { return deny() }
    }
    if (hub && post && path === '/admin/note' && Number(req.headers.get('content-length') || 999) < 140) {
      try {
        const { id, action } = await req.json()
        return hub.moderateNote(id, action) ? respond(true) : respond(false, 409)
      } catch { return deny() }
    }
    if (hub && post && path === '/admin/launch') {
      const ticket = randomUUID()
      const expires = t + 120000
      hub.issue(ticket, () => sessions.get(id) === s && s.until > Date.now(), expires)
      return respond({ url: gameOrigin + '/#owner=' + ticket })
    }
    if (hub && post && ['/admin/pause', '/admin/resume'].includes(path)) {
      hub.setPaused(path === '/admin/pause')
      return respond(true)
    }
    if (path === '/admin/review' && post && Number(req.headers.get('content-length') || 999) < 140) {
      try {
        const { id, action } = await req.json()
        return stats.moderate(id, action, kick) ? respond(true) : respond(false, 409)
      } catch {
        return deny()
      }
    }
    return deny()
  }
}
