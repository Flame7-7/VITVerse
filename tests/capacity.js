import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'

// Exercise the production networking module without loading 31 WebGL scenes.
const bundle = await build({
  stdin: {
    contents:
      "import {createNetwork} from './src/net.js'; import {createVoice} from './src/voice.js';import {createUI} from './src/ui.js';Object.assign(window,{createNetwork,createVoice,createUI})",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
})
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html')
  res.end(
    '<!doctype html><title>Room capacity</title><button id="chatMic"></button><button id="mic"></button><div id="notice"></div><dialog><div id="content"></div></dialog>',
  )
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  })
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:' + server.address().port + '/')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const result = await page.evaluate(async () => {
    const liveCalls = new Map()
    let voice
    async function until(condition, label) {
      const start = performance.now()
      while (!condition()) {
        if (performance.now() - start > 25000) throw Error(label)
        await new Promise((resolve) => setTimeout(resolve, 100))
      }
    }
    const clients = [],
      observed = new Map()
    function join(n) {
      return new Promise((resolve, reject) => {
        const net = window.createNetwork()
        clients.push(net)
        net.start({
          ball: () => [0, 0, 0, 0, false],
          receiveBall() {},
          snapshot: () => ({
            pos: [n, 0, 100, 0],
            look: [n % 6, n % 4, 0, n % 8, 0, 0, 0],
            move: 0,
            action: 'idle',
            sound: 0,
            club: false,
            playing: false,
            time: 0,
          }),
          state(id, message) {
            if (
              n === 1 &&
              message.look[0] === message.pos[0] % 6 &&
              message.look[1] === message.pos[0] % 4 &&
              message.look[3] === message.pos[0] % 8
            )
              observed.set(id, message.pos[0])
          },
          roster(prev, next) {
            if (n === 1) voice?.roster(prev, next)
          },
          event() {},
          acceptCall(id, c) {
            if (!net.online || id !== clients[1].self || net.campus !== 1) {
              c.close()
              return
            }
            c.on('stream', (media) => {
              if (media.getAudioTracks()[0]?.readyState === 'live') liveCalls.set(n, c)
            })
            c.answer()
          },
          status(reason) {
            if (net.online) resolve()
            else if (reason) reject(Error(n + ' ' + reason))
          },
        })
        net.join('Test' + n)
      })
    }
    try {
      await join(0)
      // A few clients at a time keeps the browser's signaling work bounded.
      for (let i = 1; i < 31; i += 3) await Promise.all([i, i + 1, i + 2].filter((j) => j < 30).map(join))
      await join(30)
      await new Promise((resolve) => setTimeout(resolve, 900))
      const group = clients.slice(0, 30),
        speaker = clients[1]
      // A guest can reach the full campus, even when the host is a listener.
      // Exercise the game’s offer pacing and retry logic on the sending side.
      voice = window.createVoice(window.createUI({ release() {} }), speaker, () => 1)
      document.querySelector('#mic').click()
      document.querySelector('#voiceChoices .primary').click()
      for (const c of group.slice(0, 29)) if (c !== speaker) c.send({ voice: 'listen' })
      await until(
        () => [...clients[29].players.values()].filter((p) => p.voice).length === 29,
        'Roster did not arrive',
      )
      if ([...clients[29].players.values()].some((p) => p.address))
        throw Error('Voice address visible before joining voice')
      clients[29].send({ voice: 'listen' })
      await until(
        () => group.every((c) => [...c.players.values()].every((p) => p.address)),
        'Missing voice addresses',
      )
      if (speaker.kick(2) || clients[0].kick(0)) throw Error('Invalid kick allowed')
      const received = new Set(),
        deadline = Date.now() + 45000
      while (received.size < 29 && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 250))
        for (const [n, call] of liveCalls) {
          if (received.has(n) || !call.peerConnection) continue
          const stats = await call.peerConnection.getStats()
          if (
            [...stats.values()].some(
              (item) => item.type === 'inbound-rtp' && item.kind === 'audio' && item.bytesReceived > 0,
            )
          )
            received.add(n)
        }
      }
      return {
        audio: received.size,
        connections: [...liveCalls.values()].map((call) => call.peerConnection?.connectionState),
        rooms: clients.map((c) => [c.campus, c.players.size]),
        poses: [...observed.values()].sort((a, b) => a - b),
      }
    } finally {
      if (document.querySelector('#mic.active')) document.querySelector('#mic').click()
      for (const c of clients.reverse()) c.leave()
    }
  })
  assert.equal(result.audio, 29, 'Remote audio failed. Connection states ' + result.connections.join(', '))
  console.log('PASS real WebRTC audio from a guest to 29 other players, with synthetic mic input')
  assert.deepEqual(
    result.rooms.slice(0, 30),
    Array.from({ length: 30 }, () => [1, 30]),
  )
  assert.deepEqual(result.rooms[30], [2, 1])
  assert.deepEqual(result.poses, [0, ...Array.from({ length: 28 }, (_, i) => i + 2)])
  console.log(
    'PASS 30 live clients, relayed outfits and positions from all 29 others, automatic second public campus for player 31',
  )
} finally {
  await browser?.close()
  server.close()
}
