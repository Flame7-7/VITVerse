import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { WebSocketServer } from 'ws'
import { CAPACITY, MAX_CAMPUS } from './src/protocol.js'
import { createCampusHub } from './campusHub.js'
import { analytics } from './admin/stats.js'
import { dashboard } from './admin/access.js'

const origin = 'https://vitverse-campus-production.up.railway.app'
async function adminRequest(req, res, route) {
  try {
    const chunks = []
    if (req.method === 'POST') {
      const length = Number(req.headers['content-length'])
      if (!Number.isInteger(length) || length < 0 || length > (req.url === '/admin/news' ? 1536 : 240))
        return res.writeHead(413).end()
      for await (const chunk of req) chunks.push(chunk)
    }
    const response = await route(new Request(origin + req.url, {
      method: req.method, headers: req.headers,
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    }))
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch {
    if (!res.headersSent) res.writeHead(400)
    res.end()
  }
}

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  jpg: 'image/jpeg',
  wav: 'audio/wav',
  hdr: 'application/octet-stream',
  txt: 'text/plain',
}
export function campusServer({ dedicated = true } = {}) {
  const files = new Map()
  const stats = dedicated && analytics(Date.now, JSON.parse(process.env.VITVERSE_BASELINE || 'null'))
  const hub = dedicated && createCampusHub(stats)
  const route = dedicated && dashboard(stats, hub.kickPlayer,
    readFileSync(new URL('./admin/index.html', import.meta.url), 'utf8'), origin, undefined, hub)
  const server = createServer((req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html'
    if (route && (name === 'chu' || name === 'chu/' || name === 'news' || name === 'confessions' || name === 'visit' || name === 'admin' || name.startsWith('admin/')))
      return adminRequest(req, res, route)
    if (name === 'healthz') return res.end('ok')
    if (!/^[\w-]+\.(html|js|jpg|wav|hdr|txt)$/.test(name) || !['GET', 'HEAD'].includes(req.method))
      return res.writeHead(404).end()
    try {
      if (!files.has(name)) {
        let file = readFileSync(new URL('./dist/' + name, import.meta.url))
        if (dedicated && name === 'index.html')
          file = Buffer.from(file.toString().replace('<html lang=en>', '<html lang=en data-server>'))
        files.set(name, file)
      }
      let file = files.get(name)
      // Media elements seek to the room clock, including on a late join.
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
      if (range) {
        const start = Number(range[1])
        const end = Math.min(file.length - 1, range[2] ? Number(range[2]) : file.length - 1)
        if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + file.length }).end()
        res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + file.length)
        file = file.subarray(start, end + 1)
      }
      res.writeHead(range ? 206 : 200, {
        'Accept-Ranges': 'bytes',
        'Content-Type': types[name.split('.').pop()],
        'Content-Length': file.length,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': /\.(js|html)$/.test(name) ? 'no-cache' : 'public, max-age=3600',
      })
      res.end(file)
    } catch {
      res.writeHead(404).end()
    }
  })
  if (!dedicated) return server
  const io = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false })
  io.on('connection', hub.connect)
  server.on('upgrade', (req, socket, head) => {
    if (
      req.url !== '/campus' ||
      !['https://' + req.headers.host, 'http://' + req.headers.host].includes(req.headers.origin) ||
      io.clients.size >= CAPACITY * MAX_CAMPUS + 30
    )
      return socket.destroy()
    io.handleUpgrade(req, socket, head, (ws) => io.emit('connection', ws))
  })
  const heartbeat = setInterval(() => {
    for (const ws of io.clients) {
      if (!ws.alive) ws.terminate()
      else {
        ws.alive = false
        ws.ping()
      }
    }
  }, 15000)
  server.on('close', () => {
    hub.stop()
    clearInterval(heartbeat)
    io.close()
  })
  server.kickPlayer = hub.kickPlayer
  return server
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = campusServer()
  server.listen(Number(process.env.PORT || 4190), process.env.HOST || '0.0.0.0', () =>
    console.log('VITVerse listening on', server.address().port),
  )
  if (process.stdin.isTTY) {
    const { createInterface } = await import('node:readline')
    createInterface({ input: process.stdin }).on('line', (line) => {
      const m = /^kick (\d+) (\d+)$/.exec(line)
      if (m) console.log(server.kickPlayer(+m[1], +m[2]) ? 'Removed' : 'Player not found')
    })
  }
}
