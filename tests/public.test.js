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
test('Thirteen arrivals fill one room and start another. Seat zero is replaceable.', async (t) => {
  const { connect, server } = await setup(t)
  const players = []
  for (let i = 0; i < 13; i++) {
    const p = await connect()
    players.push(p)
    assert.equal((await p.wait((v) => v.campus)).campus, i < 12 ? 1 : 2)
    assert.equal((await p.wait((v) => v.roster)).you, i % 12)
  }
  const full = await connect(1)
  assert.equal((await once(full.socket, 'close'))[0], 4003)
  players[0].socket.terminate()
  await players[1].wait((v) => v.roster?.length === 11 && v.roster[0].id === 1)
  players[1].socket.send(JSON.stringify({ chat: 'still here' }))
  await players[2].wait((v) => v.from === 1 && v.data.chat === 'still here')
  assert.equal(
    players[12].packets.some((v) => v.data),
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
