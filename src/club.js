import { stageOffsetForSeat } from './capacity.js'
import { dances } from './appearance.js'
import { stageSite, buildStage, heading, height } from './stage.js'
import { timeline, groupMove, difference } from './stageTime.js'

export function createClub({ world, me, controls, ui, net, navigation }) {
  const { view, resetView } = controls,
    { $, dlg, note, btn } = ui
  const activeGuests = new Set()
  let nextRequest = 0
  const site = stageSite(world.scale),
    illuminate = buildStage(world, site)
  const clock = timeline(() => performance.now())
  const songs = ['Dhol Rush', 'Midnight Circuit']
  const audio = new Audio()
  audio.loop = true
  audio.volume = 0.33
  let dance = 1,
    group = false,
    local = null,
    loaded = -1,
    active = false,
    blocked = false,
    muted = false,
    beat = 0,
    lastCheck = 0,
    attempt = 0
  const leader = () => !net.online || net.host
  function select(i) {
    group = false
    dance = i
    view.emote = null
    refresh()
  }
  function refresh() {
    Array.from($('moves').children).forEach((b, j) =>
      b.classList.toggle('selected', group ? j === dances.length : j === dance),
    )
    $('groupDance').setAttribute('aria-pressed', String(group))
  }
  dances.forEach((label, i) => btn(label, () => select(i), $('moves')))
  const together = btn(
    'Group',
    () => {
      group = !group
      view.emote = null
      if (group) {
        clearLocal()
        muted = false
        blocked = false
        syncAudio(true)
      }
      refresh()
    },
    $('moves'),
  )
  together.id = 'groupDance'
  together.title = 'Join the shared eight-beat routine'
  refresh()
  function clearLocal() {
    if (local) {
      URL.revokeObjectURL(local)
      local = null
    }
  }
  function syncAudio(force = false) {
    if (!active) return
    const index = local ? 2 : clock.track
    if (loaded !== index) {
      attempt++
      loaded = index
      audio.src = local || 'track' + index + '.wav'
      audio.playbackRate = 1
      blocked = false
      force = true
    }
    const shouldPlay = !muted && (local || clock.playing)
    if (!local) {
      const drift = difference(clock.time(), audio.currentTime)
      if (force || Math.abs(drift) > 0.2 || (!clock.playing && Math.abs(drift) > 0.02))
        audio.currentTime = clock.time()
      audio.playbackRate = force || !clock.playing ? 1 : 1 + Math.max(-0.035, Math.min(0.035, drift * 0.25))
    }
    if (!shouldPlay) {
      attempt++
      audio.pause()
    } else if (audio.paused && !blocked) {
      const token = ++attempt
      audio.play().catch(() => {
        if (token !== attempt || !active) return
        blocked = true
        note('Tap Play for stage audio.')
      })
    }
    $('song').textContent = local ? 'Local song' : songs[index]
    $('pause').textContent = blocked
      ? 'Play'
      : local || leader() || net.dedicated
        ? shouldPlay
          ? 'Pause'
          : 'Play'
        : muted
          ? 'Unmute'
          : 'Mute'
    $('next').textContent = local ? 'Shared' : 'Next ›'
  }
  function enter() {
    navigation.stopTour()
    view.inside = null
    view.firstPerson = false
    const i = net.online ? net.self : 0
    const [x, z] = site.point(...stageOffsetForSeat(i))
    me.position.set(x, height, z)
    resetView(heading)
    me.rotation.y = heading + Math.PI
    view.pitch = 0.065
    view.zoom = 12.4
    if (dlg.open) dlg.close()
    setActive(true)
  }
  function expandStage(open) {
    $('mix').classList.toggle('folded', !open)
    $('stageToggle').textContent = open ? 'Hide controls' : 'Music & dances'
    $('stageToggle').setAttribute('aria-expanded', String(open))
  }
  $('stageToggle').onclick = () => expandStage($('mix').classList.contains('folded'))
  function setActive(value) {
    if (value) expandStage(!matchMedia('(max-width:800px), (pointer:coarse), (max-height:510px)').matches)
    active = value
    view.onStage = value
    $('mix').hidden = !active
    $('club').hidden = active
    document.body.classList.toggle('dancing', active)
    if (active) {
      blocked = false
      view.dance = 0
      select(clock.track === 0 ? 9 : 1)
      syncAudio(true)
    } else {
      attempt++
      audio.pause()
      group = false
    }
  }
  $('club').onclick = enter
  $('offStage').onclick = () => {
    const [x, z] = site.point(0, 10.6)
    me.position.set(x, 0, z)
    resetView(heading)
    setActive(false)
  }
  $('next').onclick = () => {
    muted = false
    blocked = false
    if (local) clearLocal()
    else if (leader()) clock.set(1 - clock.track, 0, true)
    else if (!net.send({ song: 1 - clock.track })) note('Wait a moment before changing songs.')
    syncAudio(true)
  }
  $('pause').onclick = () => {
    if (blocked) {
      blocked = false
      muted = false
    } else if (!local && net.dedicated && net.online) {
      muted = false
      net.pause(clock.playing)
    } else if (!local && leader()) {
      muted = false
      clock.set(clock.track, clock.time(), !clock.playing)
    } else muted = !muted
    syncAudio(true)
  }
  $('vol').oninput = (e) => (audio.volume = e.target.value / 100)
  $('pick').onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    clearLocal()
    local = URL.createObjectURL(file)
    loaded = -1
    muted = false
    blocked = false
    group = false
    e.target.value = ''
    refresh()
    syncAudio(true)
    note('Local audio plays only for you.')
  }
  function frame() {
    const p = me.position,
      now = performance.now()
    const here = !navigation.touring && !view.inside && site.onStage(p)
    if (here !== active) setActive(here)
    if (active && now - lastCheck > 245) {
      syncAudio()
      lastCheck = now
    }
    const seconds = clock.time()
    beat = seconds * 4 * Math.PI
    illuminate(p, seconds * 2, clock.playing, now)
  }
  return {
    frame,
    danceMove: select,
    get active() {
      return active
    },
    get beat() {
      return beat
    },
    get dance() {
      return group ? groupMove(clock.time(), clock.track) : dance
    },
    receive(state, age) {
      if (leader() || state.sound >= 2) return
      const changed = clock.playing !== state.playing || clock.track !== state.sound
      clock.sync(state, age)
      if (changed && !local) syncAudio(true)
    },
    request(id, song) {
      if (net.host && activeGuests.has(id) && performance.now() >= nextRequest) {
        nextRequest = performance.now() + 1200
        clock.set(song, 0, true)
      }
    },
    presence(id, state) {
      const [x, y, z] = state.pos
      if (state.club && site.onStage({ x, y, z })) activeGuests.add(id)
      else activeGuests.delete(id)
    },
    roster(players) {
      for (const id of activeGuests) if (!players.has(id)) activeGuests.delete(id)
    },
    snapshot() {
      return { club: active, playing: clock.playing, sound: clock.track, time: clock.time() }
    },
  }
}
