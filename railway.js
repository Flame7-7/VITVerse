import { analytics } from './admin/stats.js'
import { dashboard } from './admin/access.js'
import page from './admin/index.html'
import { createCampusHub } from './campusHub.js'
import { CAPACITY, MAX_CAMPUS } from './src/protocol.js'

const origin = 'https://vitverse-campus-production.up.railway.app'
const assets = 'https://vitverse-campus-interiors.foggypretzel1024.chatgpt.site'
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', jpg: 'image/jpeg', wav: 'audio/wav', hdr: 'application/octet-stream', txt: 'text/plain' }
const files = new Map()
async function gameFile(req, path) {
  const name = path === '/' ? 'index.html' : path.slice(1)
  if (!/^[a-zA-Z0-9_-]+\.(html|js|jpg|wav|hdr|txt)$/.test(name) || !['GET','HEAD'].includes(req.method))
    return new Response('Not found', { status: 404 })
  const ext = name.split('.').pop()
  const code = ext === 'html' || ext === 'js'
  const range = req.headers.get('range')
  const headers = new Headers({ 'Content-Type': types[ext], 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': code ? 'no-cache' : 'public, max-age=3600' })
  const cached = files.get(name)
  if (cached?.until > Date.now() && !range) return new Response(cached.body, { headers })
  try {
    const res = await fetch(assets + (name === 'index.html' ? '/' : '/' + name), {
      headers: range ? { range } : {}, redirect: 'error', signal: AbortSignal.timeout(20000),
    })
    if (!res.ok || (ext !== 'html' && res.headers.get('content-type')?.includes('text/html')))
      return new Response('File unavailable', { status: res.status === 416 ? 416 : 404 })
    for (const key of ['content-range', 'accept-ranges'])
      if (res.headers.has(key)) headers.set(key, res.headers.get(key))
    if (code && !range && ['index.html','game.js'].includes(name)) {
      const body = ext === 'html'
        ? (await res.text()).replace('<html lang=en>', '<html lang=en data-server>')
        : await res.arrayBuffer()
      files.set(name, { body, until: Date.now() + 30000 })
      return new Response(body, { headers })
    }
    return new Response(res.body, { status: res.status, headers })
  } catch {
    return cached ? new Response(cached.body, { headers }) : new Response('Game temporarily unavailable', { status: 502 })
  }
}
const stats = analytics()
const hub = createCampusHub(stats)
const route = dashboard(stats, hub.kickPlayer, page, origin, undefined, hub)
Bun.serve({
  port: Number(Bun.env.PORT || 8080),
  hostname: '0.0.0.0',
  fetch(req, server) {
    const path = new URL(req.url).pathname
    if (path === '/chu' || path === '/chu/' || path.startsWith('/admin') || path === '/news' || path === '/confessions' || path === '/visit') return route(req)
    if (path === '/healthz') return new Response('ok')
    if (path !== '/campus') return gameFile(req, path)
    if (![origin, assets].includes(req.headers.get('origin')))
      return new Response('Forbidden', { status: 403 })
    if (server.pendingWebSockets >= CAPACITY * MAX_CAMPUS + 30) return new Response('Busy', { status: 503 })
    if (!server.upgrade(req, { data: { events: {} } }))
      return new Response('WebSocket required', { status: 426 })
  },
  websocket: {
    maxPayloadLength: 2048,
    backpressureLimit: 262144,
    closeOnBackpressureLimit: true,
    idleTimeout: 60,
    sendPings: true,
    open(ws) {
      hub.connect({
        get readyState() {
          return ws.readyState
        },
        get bufferedAmount() {
          return ws.getBufferedAmount()
        },
        on(event, callback) {
          ws.data.events[event] = callback
        },
        send(data) {
          ws.sendText(data)
        },
        close(code) {
          ws.close(code)
        },
        terminate() {
          ws.terminate()
        },
      })
    },
    message(ws, raw) {
      ws.data.events.message(raw, typeof raw !== 'string')
    },
    close(ws) {
      ws.data.events.close?.()
    },
  },
})
