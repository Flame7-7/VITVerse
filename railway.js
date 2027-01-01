import { analytics } from './admin/stats.js'
import { dashboard } from './admin/access.js'
import page from './admin/index.html'
import { createCampusHub } from './campusHub.js'
import { CAPACITY, MAX_CAMPUS } from './src/protocol.js'

const origin = 'https://vitverse-campus-interiors.foggypretzel1024.chatgpt.site'
const stats = analytics()
const hub = createCampusHub(stats)
const route = dashboard(stats, hub.kickPlayer, page, origin)
Bun.serve({
  port: Number(Bun.env.PORT || 8080),
  hostname: '0.0.0.0',
  fetch(req, server) {
    const path = new URL(req.url).pathname
    if (path.startsWith('/admin') || path === '/visit') return route(req)
    if (path === '/healthz') return new Response('ok')
    if (path === '/') return Response.redirect(origin, 302)
    if (path !== '/campus' || req.headers.get('origin') !== origin)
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
