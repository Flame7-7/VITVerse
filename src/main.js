import { metric } from './metrics.js'
import { publicNetwork } from './publicNetwork.js'
import { spawnOffset } from './capacity.js'
import { createBall } from './ball.js'
import { createHud, startLoading } from './hud.js'
import { createWardrobe } from './wardrobe.js'
import { createEmotes } from './emotes.js'
import { createWorld } from './world.js'
import { createAvatarFactory } from './avatar.js'
import { createControls } from './controls.js'
import { createUI } from './ui.js'
import { createNavigation } from './navigation.js'
import { createNetwork } from './net.js'
import { createConfessions } from './confessions.js'
import { createChat } from './chat.js'
import { createVoice } from './voice.js'
import { createClub } from './club.js'
import { createGames } from './games.js'
import { createPlayers } from './players.js'
import { createRooms } from './rooms.js'
import { weather } from './weather.js'
import { walkingStudents } from './students.js'
import { campusAudio } from './ambience.js'

import { campusLife } from './campusLife.js'
metric('visit')
let readyForStats = false
window.addEventListener('error', () => metric(readyForStats ? 'Runtime' : 'Startup'))
let finishLoading = startLoading()
const world = createWorld()
const avatar = createAvatarFactory(world)
const me = avatar()
const controls = createControls(world, me)
const { view } = controls
const ui = createUI(controls)
const railway = ['https://vitverse-campus-production.up.railway.app', 'https://vitverse-campus-interiors.foggypretzel1024.chatgpt.site'].includes(location.origin)
const net = railway
  ? publicNetwork('wss://vitverse-campus-production.up.railway.app/campus')
  : document.documentElement.hasAttribute('data-server')
    ? publicNetwork()
    : createNetwork()
const ball = (world.ball = createBall(world, me, view, net))
const players = createPlayers(world, avatar, me, net)
const chat = createChat(ui, controls, net, players.speak)
const voice = createVoice(ui, net, players.distance)
const noteResult = createConfessions(ui, net)
const rooms = createRooms(ui, net, chat, voice)
const navigation = createNavigation({ world, me, controls, ui, chat, net })
const club = createClub({ world, avatar, me, controls, ui, net, navigation })
controls.bind(ui, navigation, club)
const drawPreview = createWardrobe(ui, view, avatar)
const gestures = createEmotes(ui, view, navigation, club, players, controls.gestureStep, net, me)
world.skyControls(ui)
const games = createGames(ui, net, world, controls, me, navigation)
world.addSpawn()
const outdoors = weather(world)
const students = walkingStudents(world, avatar)
const sounds = campusAudio(ui, world.cycle.climate)

const life = (world.life = campusLife({
  world,
  avatar,
  me,
  controls,
  ui,
  net,
  players,
  navigation,
  club,
  gestures,
}))
world.goalKick = life.kick
function population(count) {
  const badge = ui.$('population')
  badge.hidden = !count
  badge.textContent = count + ' online'
  ui.$('invite').dataset.online = count ? String(count) : ''
}
const events = {
  noteResult,
  population,
  activities: life.receive,
  music: club.receive,
  voiceFailed: voice.failed,
  shot: ball.remote,
  ball: ball.snapshot,
  receiveBall: ball.receive,
  status: rooms.status,
  boards: games.receive,
  roster(previous, next) {
    if (!net.dedicated || !previous.size || !next.size) population(next.size)
    life.roster(previous, next)
    if (!previous.size || !next.size) ball.reset()
    if (!previous.size && net.self !== 0 && !view.inside && view.grounded) {
      // Spread players around the shared spawn pad without moving players who join mid-walk.
      const [x, z] = world.areas.AB2
      if (Math.hypot(me.position.x - x, me.position.z - z) < 0.5) {
        const [dx, dz] = spawnOffset(net.self)
        me.position.set(x + dx, 0, z + dz)
      }
    }
    club.roster(next)
    games.roster(previous, next)
    players.roster(previous, next)
    voice.roster(previous, next)
    chat.roster(previous, next)
    rooms.refresh()
  },
  swing(id, hit) {
    players.swing(id, hit)
    if (hit?.[0] === net.self && !view.flying && !view.seat && !view.atTable) {
      Object.assign(view, { knock:.46, vx:14*hit[1], vz:14*hit[2], vy:7, grounded:false, grace:0, queued:0 })
    }
    if (id === net.self && !hit) ui.note('Face a player within reach and try again.')
  },
  acceptCall: voice.accept,
  snapshot() {
    const { x, y, z } = me.position
    return {
      pos: [x, y, z, me.rotation.y % (2 * Math.PI)],
      look: view.look,
      ...gestures.pose(),
      ...(me.item ? {item:me.item} : {}),
      ...club.snapshot(),
    }
  },
  state(id, message, age = 0) {
    players.state(id, message)
    life.state(id, message)
    if (net.dedicated) return
    if (id === 0) club.receive(message, age)
    else if (net.host) club.presence(id, message)
  },
  event(id, message) {
    switch (message.type) {
      case 'life':
        if (net.host) life.command(id, message.value)
        break
      case 'song':
        club.request(id, message.song)
        break
      case 'chat':
        chat.receive(id, message.text)
        break

      case 'order':
        games.order(id, message.order)
        break
    }
  },
}
net.start(events)
createHud(ui)

let last = performance.now()
function draw(now) {
  const dt = Math.min(0.055, Math.max(0, (now - last) / 1000))
  last = now
  controls.step(dt)
  ball.step(dt)
  gestures.update(now, dt)
  navigation.updateDoors()
  club.frame()
  const inClub = club.active
  const beat = club.beat
  life.frame(now, events.snapshot)
  const { action, move, beat: sync } = life.routine(net.self, gestures.pose(), now)
  me.pose(action, now / 1000, view.look, move, sync ?? (inClub ? beat : now * 0.012))
  controls.updateCamera(inClub, dt)
  life.camera()
  players.draw(now, inClub, beat, voice.speaking)
  navigation.updateHud()
  voice.updateVolumes()
  outdoors(now / 1000, view.inside)
  students(now / 1000, view.inside)
  sounds(action, view.inside, inClub, world.covered(me.position))
  world.render(me.position, view.inside)
  if (finishLoading && finishLoading()) {
    readyForStats = true
    finishLoading = null
    if (!navigation.touring) rooms.open()
  }
  drawPreview(now)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
