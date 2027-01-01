import { readRoomPacket } from '../src/protocol.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import WebSocket from 'ws'
import { campusServer } from '../server.js'

async function setup(t) {
  const server = campusServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const host = '127.0.0.1:' + server.address().port
  const sockets = []
  t.after(async () => {
    for (const s of sockets) s.terminate()
    server.close()
    await once(server, 'close')
  })
  async function connect(target = 0) {
    const socket = new WebSocket('ws://' + host + '/campus', { origin: 'http://' + host })
    sockets.push(socket)
    const packets = []
    socket.on('message', (raw) => packets.push(JSON.parse(raw.toString())))
    await once(socket, 'open')
    socket.send(JSON.stringify({ hello: 'Student', target }))
    return {
      socket,
      packets,
      async wait(check) {
        for (let i = 0; i < 200; i++) {
          const packet = packets.find(check)
          if (packet) return packet
          await new Promise((resolve) => setTimeout(resolve, 10))
        }
        throw new Error('Timed out waiting for campus response')
      },
    }
  }
  return { host, connect, server }
}
test('Dedicated host serves only public game assets', async (t) => {
  const { host } = await setup(t)
  const get = (path) => fetch('http://' + host + path)
  assert.match(await (await get('/')).text(), /data-server/)
  assert.equal((await get('/server.js')).status, 404)
  assert.equal((await get('/src/net.js')).status, 404)
  assert.equal(await (await get('/healthz')).text(), 'ok')
  const audio = await fetch('http://' + host + '/track1.wav', { headers: { Range: 'bytes=300-399' } })
  assert.equal(audio.status, 206)
  assert.equal((await audio.arrayBuffer()).byteLength, 100)
})
test('31 arrivals fill one room and start another. Seat zero is replaceable.', async (t) => {
  const { connect, server } = await setup(t)
  const players = []
  for (let i = 0; i < 31; i++) {
    const p = await connect()
    players.push(p)
    assert.equal((await p.wait((v) => v.campus)).campus, i < 30 ? 1 : 2)
    assert.equal((await p.wait((v) => v.roster)).you, i % 30)
  }

  await players[0].wait((v) => v.online === 31)
  await players[30].wait((v) => v.online === 31)
  const state = {
    pos: [400, 0, 418, 0],
    look: [0, 0, 0, 0, 0, 0, 0],
    action: 'idle',
    move: 0,
    club: false,
    playing: false,
    sound: 0,
    time: 0,
  }
  for (const p of players.slice(0, 30)) p.socket.send(JSON.stringify(state))
  await Promise.all(players.slice(0, 30).map((p) => p.wait((v) => v.frame?.length === 30)))
  players[29].socket.send(JSON.stringify({ order: [1, 0, 'sit', 0] }))
  const packet = await players[0].wait((v) => v.boards?.[1].seats.includes(29))
  assert.ok(readRoomPacket(packet, true))
  players[29].socket.send(JSON.stringify({ chat: 'last seat' }))
  await players[0].wait((v) => v.from === 29 && v.data.chat === 'last seat')
  const full = await connect(1)
  assert.equal((await once(full.socket, 'close'))[0], 4003)
  players[0].socket.terminate()
  await players[30].wait((v) => v.online === 30)
  await players[1].wait((v) => v.roster?.length === 29 && v.roster[0].id === 1)
  players[1].socket.send(JSON.stringify({ chat: 'still here' }))
  await players[2].wait((v) => v.from === 1 && v.data.chat === 'still here')
  assert.equal(
    players[30].packets.some((v) => v.data),
    false,
  )
  const p = await connect(1)
  assert.equal((await p.wait((v) => v.roster)).you, 0)
  assert.ok(server.kickPlayer(1, 0))
  await p.wait((v) => v.kicked)
})
test('No player can impersonate a moderator or send match state', async (t) => {
  const { connect } = await setup(t)
  const a = await connect(),
    b = await connect()
  await b.wait((v) => v.roster)
  for (const packet of [
    { kick: 1 },
    { kicked: true },
    { from: 1, data: { chat: 'fake' } },
    { boards: [] },
    { ball: [0, 0, 9, 9, false] },
  ])
    a.socket.send(JSON.stringify(packet))
  a.socket.send(JSON.stringify({ chat: 'real' }))
  await b.wait((v) => v.data?.chat === 'real')
  assert.ok(
    !b.packets.some(
      (v) => v.kicked || v.data?.chat === 'fake' || v.boards?.length === 0 || v.ball?.[2] === 9,
    ),
  )
})

import { spawnOffset, stageOffsetForSeat } from '../src/capacity.js'
test('30 distinct arrival positions and dance spots stay on the platform', () => {
  for (const offset of [spawnOffset, stageOffsetForSeat]) {
    const points = []
    for (let i = 0; i < 30; i++) {
      const [x, z] = offset(i)
      if (offset === stageOffsetForSeat) assert.ok(Math.abs(x) < 8.5 && Math.abs(z) < 5.5)
      for (const [u, v] of points) assert.ok(Math.hypot(x - u, z - v) > 0.92)
      points.push([x, z])
    }
  }
})

test('combined server serves admin, protects analytics and accepts production metrics', async t => {
  const server = campusServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const origin = 'https://vitverse-campus-production.up.railway.app'
  assert.match(await (await fetch(base + '/chu', { redirect: 'error' })).text(), /Play as admin/)
  assert.equal((await fetch(base + '/admin/stats')).status, 403)
  const post = { method: 'POST', body: '{}', headers: { origin } }
  const login = await fetch(base + '/admin/start', post)
  assert.match(login.headers.get('set-cookie'), /HttpOnly; Secure/)
  assert.match((await login.json()).code, /^[A-F0-9]{12}$/)
  assert.equal((await fetch(base + '/admin/pause', post)).status, 403)
  const body = JSON.stringify({ id: crypto.randomUUID(), kind: 'visit', device: 'Desktop', source: 'Reddit' })
  assert.equal((await fetch(base + '/visit', { ...post, body })).status, 200)
  assert.equal((await fetch(base + '/visit', { ...post, body: 'x'.repeat(241) })).status, 413)
})
